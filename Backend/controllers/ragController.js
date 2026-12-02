import {
    getOrCreateConversation,
    getUserConversations,
    getConversationById,
    deleteConversation
} from '../services/conversationService.js';
import { searchDoctors } from '../services/doctorService.js';
import { determineSpecialty } from '../services/ragService.js';
import Doctor from '../models/Doctor.js';
import Appointment from '../models/Appointment.js';
import User from '../models/User.js';
import { generateHourlySlots } from '../utils/timeUtils.js';

import { ChatGoogleGenerativeAI } from '@langchain/google-genai';
import { HumanMessage, AIMessage, SystemMessage, ToolMessage } from '@langchain/core/messages';
import { z } from 'zod';

import { getMcpClient } from '../mcpServer.js';

// Schemas for tool binding (synced with MCP Tool definitions)
const searchDoctorsSchema = z.object({
    specialty: z.string().describe("The medical specialty required (e.g. General Physician)"),
    date: z.string().describe("The date for the appointment in YYYY-MM-DD format"),
    time: z.string().describe("The 1-hour time slot (e.g. 10:00-11:00)")
});

const checkAvailableSlotsSchema = z.object({
    doctorId: z.string().describe("The MongoDB ObjectId of the doctor"),
    date: z.string().describe("The date for the appointment in YYYY-MM-DD format")
});

const generateInvoiceSchema = z.object({
    doctorId: z.string(),
    date: z.string().describe("YYYY-MM-DD"),
    timeSlot: z.string().describe("10:00-11:00"),
});

const updateSlotsSchema = z.object({
    symptom: z.string().optional(),
    date: z.string().optional(),
    time: z.string().optional()
});

const determineSpecialtySchema = z.object({
    symptom: z.string().describe("The symptom described by the patient")
});

const bookAppointmentSchema = z.object({
    doctorId: z.string(),
    date: z.string().describe("YYYY-MM-DD"),
    timeSlot: z.string().describe("10:00-11:00"),
    symptoms: z.string().optional()
});

// Map MCP tool names to Zod schemas for LangChain binding
const schemaMap = {
    search_doctors: searchDoctorsSchema,
    check_available_slots: checkAvailableSlotsSchema,
    generate_invoice: generateInvoiceSchema,
    update_slots: updateSlotsSchema,
    determine_specialty: determineSpecialtySchema,
    book_appointment: bookAppointmentSchema
};

// Helper to convert DB messages to Langchain messages
const convertMessages = (messages) => {
    return messages.map(msg => {
        if (msg.role === 'system') return new SystemMessage(msg.content);
        if (msg.role === 'user') return new HumanMessage(msg.content);
        if (msg.role === 'ai') return new AIMessage(msg.content);
        return new HumanMessage(msg.content || "");
    });
};

const chat = async (req, res) => {
    const { conversationId, message, doctorId } = req.body;
    const userId = req.user?.id || req.user?._id;

    if (!userId) {
        return res.status(401).json({ error: 'User unauthorized' });
    }

    if (!message) {
        return res.status(400).json({ error: 'Message is required' });
    }

    try {
        const conversation = await getOrCreateConversation(conversationId, userId, message);

        // Push the new user message
        conversation.messages.push({ role: 'user', content: message });

        // If doctorId was passed from frontend (clicked on carousel), inject it into context
        if (doctorId) {
            conversation.messages.push({
                role: 'user',
                content: `(System Note: The user has selected doctorId: ${doctorId})`
            });
        }

        // 1. Get MCP Client connected to mcpServer
        const mcpClient = await getMcpClient();

        // 2. Discover available tools dynamically from MCP Server
        const mcpToolsList = await mcpClient.listTools();
        
        // 3. Map MCP tool definitions into LangChain compatible tools
        const tools = mcpToolsList.tools.map(mcpTool => ({
            name: mcpTool.name,
            description: mcpTool.description,
            schema: schemaMap[mcpTool.name] || z.object({})
        }));

        const model = new ChatGoogleGenerativeAI({
            modelName: 'gemini-flash-lite-latest',
            model: 'gemini-flash-lite-latest',
            apiKey: process.env.GEMINI_API_KEY,
            temperature: 0.1,
            maxRetries: 0
        });

        // 4. Bind MCP tools to Gemini via LangChain
        const modelWithTools = model.bindTools(tools);

        // Build the Sliding Window prompt (System Prompt + Last 6 messages)
        const recentMessages = conversation.messages.slice(-6);
        const currentSlots = JSON.stringify(conversation.slots || {});
        const today = new Date().toDateString();
        const systemPrompt = {
            role: 'system',
            content: `You are an intelligent medical appointment booking assistant. Today is ${today}.
Your goal is to collect the patient's symptom, date, and time slot, and then book an appointment.
Currently known information: ${currentSlots}
If you need information, ask the user NATURALLY (e.g., "What day and time works for you?"). Do NOT ask for strict formats like YYYY-MM-DD.
Instead, when you call a tool, YOU must convert their natural answer into YYYY-MM-DD and a 1-hour slot (e.g., "09:00-10:00") yourself.
CRITICAL RULES FOR DATES AND TIMES:
- If the user says "coming Saturday", "next week", or "tomorrow", accurately calculate the exact YYYY-MM-DD based on today's date (${today}).
- If the user only says a broad time like "morning", "afternoon", or "evening", do NOT finalize the time yet! You MUST ask them for a specific 1-hour time (e.g., "Would 9:00 AM, 10:00 AM, or 11:00 AM work better?").
Always be concise and polite.`
        };

        const langchainMessages = convertMessages([systemPrompt, ...recentMessages]);

        // INVOCATION: Let Gemini decide what to do!
        const aiResponse = await modelWithTools.invoke(langchainMessages);

        let uiComponent = null;
        let aiMessageText = aiResponse.content;

        // Check if Gemini decided to call a tool
        if (aiResponse.tool_calls && aiResponse.tool_calls.length > 0) {
            const toolCall = aiResponse.tool_calls[0]; // Handle first tool call

            // ⚡ EXECUTE TOOL CALL VIA MCP SERVER!
            const mcpToolResponse = await mcpClient.callTool({
                name: toolCall.name,
                arguments: toolCall.args
            });

            const mcpResultText = mcpToolResponse.content[0]?.text || "{}";
            const mcpResultData = JSON.parse(mcpResultText);

            if (toolCall.name === 'update_slots') {
                const { symptom, date, time } = toolCall.args;
                if (!conversation.slots) conversation.slots = {};
                if (symptom) conversation.slots.symptom = symptom;
                if (date) conversation.slots.date = date;
                if (time) conversation.slots.time = time;

                // Check if user provided only a broad period without a specific hour number
                const isBroadTime = (t) => {
                    if (!t) return false;
                    const lower = t.toLowerCase().trim();
                    return ['morning', 'afternoon', 'evening', 'night'].some(b => lower.includes(b)) && !(/\d/).test(lower);
                };

                const hasSpecificTime = conversation.slots.time && !isBroadTime(conversation.slots.time);
                
                // If all 3 required slots are filled with an exact time, trigger RAG and doctor search via MCP
                if (conversation.slots.symptom && conversation.slots.date && hasSpecificTime) {
                    
                    // Call determine_specialty via MCP Server!
                    const mcpSpecRes = await mcpClient.callTool({
                        name: 'determine_specialty',
                        arguments: { symptom: conversation.slots.symptom }
                    });
                    const specData = JSON.parse(mcpSpecRes.content[0].text);
                    const searchSpec = specData.specialty;

                    conversation.slots.specialty = searchSpec;

                    // Call search_doctors via MCP Server!
                    const mcpDocRes = await mcpClient.callTool({
                        name: 'search_doctors',
                        arguments: {
                            specialty: searchSpec || 'General Physician',
                            date: conversation.slots.date,
                            time: conversation.slots.time
                        }
                    });

                    const doctorsFound = JSON.parse(mcpDocRes.content[0].text);

                    if (doctorsFound.length > 0) {
                        aiMessageText = `I found the following ${searchSpec || 'General Physician'} specialists for your requested slot. Which doctor would you like to book with?`;
                        uiComponent = {
                            type: "doctor_carousel",
                            data: doctorsFound.map(d => ({
                                id: d._id,
                                name: d.name,
                                specialization: d.specialization,
                                hospital: d.hospital,
                                experience: d.experience,
                                fee: d.fee,
                                rating: d.rating,
                                languages: d.languages,
                                bio: d.bio,
                                address: d.address
                            }))
                        };
                    } else {
                        aiMessageText = `I couldn't find an available doctor for that exact time. Would you like to try another date or time?`;
                    }
                } else {
                    // Still missing info or broad time provided, so ask Gemini to generate the follow-up question
                    let followUpPrompt = "Slots updated successfully. Reply directly to the user to ask for any remaining missing information in a natural, conversational way. Do not mention tools or internal processes.";
                    
                    if (isBroadTime(conversation.slots.time)) {
                        followUpPrompt = `The user indicated they want an appointment in the "${conversation.slots.time}". Do not finalize the booking yet. Politely ask them to choose a specific 1-hour time slot (for morning, suggest 9:00 AM, 10:00 AM, or 11:00 AM; for afternoon, suggest 2:00 PM or 3:00 PM; for evening, suggest 5:00 PM or 6:00 PM).`;
                    }

                    langchainMessages.push(aiResponse); 
                    langchainMessages.push(new ToolMessage({ 
                        tool_call_id: toolCall.id, 
                        content: followUpPrompt
                    }));
                    
                    // Use plain model without tools so Gemini is forced to generate a conversational text reply
                    const followUpResponse = await model.invoke(langchainMessages);
                    aiMessageText = followUpResponse.content;
                    console.log("💬 [Chat] Follow-up question generated:", typeof aiMessageText === 'string' ? aiMessageText : JSON.stringify(aiMessageText));
                }
            }

            if (toolCall.name === 'search_doctors') {
                const { specialty, date, time } = toolCall.args;
                let searchSpec = specialty;
                
                if (specialty && specialty.toLowerCase() !== 'general physician') {
                    // Keep provided specialty
                } else if (conversation.slots?.symptom) {
                    const mcpSpecRes = await mcpClient.callTool({
                        name: 'determine_specialty',
                        arguments: { symptom: conversation.slots.symptom }
                    });
                    const specData = JSON.parse(mcpSpecRes.content[0].text);
                    searchSpec = specData.specialty;
                }

                const mcpDocRes = await mcpClient.callTool({
                    name: 'search_doctors',
                    arguments: {
                        specialty: searchSpec || 'General Physician',
                        date,
                        time
                    }
                });

                const doctorsFound = JSON.parse(mcpDocRes.content[0].text);

                if (doctorsFound.length > 0) {
                    aiMessageText = `I found the following ${searchSpec || 'General Physician'} specialists for your requested slot. Which doctor would you like to book with?`;
                    uiComponent = {
                        type: "doctor_carousel",
                        data: doctorsFound.map(d => ({
                            id: d._id,
                            name: d.name,
                            specialization: d.specialization,
                            hospital: d.hospital,
                            experience: d.experience,
                            fee: d.fee,
                            rating: d.rating,
                            languages: d.languages,
                            bio: d.bio,
                            address: d.address
                        }))
                    };
                } else {
                    aiMessageText = `I couldn't find an available doctor for that exact time. Would you like to try another date or time?`;
                }
            }

            if (toolCall.name === 'generate_invoice') {
                try {
                    const patientName = req.user?.name || "Patient";
                    const patientPhone = req.user?.phone || "N/A";

                    const { doctorId: docId, date, timeSlot } = toolCall.args;
                    
                    // Call generate_invoice via MCP Server!
                    const mcpInvoiceRes = await mcpClient.callTool({
                        name: 'generate_invoice',
                        arguments: { doctorId: docId, date, timeSlot }
                    });

                    const invoiceData = JSON.parse(mcpInvoiceRes.content[0].text);

                    aiMessageText = `Here is your booking summary with ${invoiceData.doctorName}. Please review and click Book Appointment to confirm.`;

                    uiComponent = {
                        type: "booking_invoice",
                        data: {
                            ...invoiceData,
                            patientName,
                            patientPhone,
                            symptom: conversation.slots?.symptom || 'General Consultation'
                        }
                    };
                } catch (error) {
                    aiMessageText = `An error occurred while generating the invoice. Please try again.`;
                }
            }
        }

        // Sanitize aiMessageText to ensure it's a string for MongoDB
        let finalMessage = "";
        if (typeof aiMessageText === 'string') {
            finalMessage = aiMessageText;
        } else if (Array.isArray(aiMessageText)) {
            const textBlock = aiMessageText.find(b => b.type === 'text');
            finalMessage = textBlock ? textBlock.text : "";
        }

        // Mongoose requires content to be a non-empty string. Fallback if empty.
        if (!finalMessage || finalMessage.trim() === "") {
            finalMessage = uiComponent ? "(Generated UI Component)" : "I am processing that for you...";
        }

        // Add AI message to history (including uiComponent if generated)
        conversation.messages.push({
            role: 'ai',
            content: finalMessage,
            uiComponent: uiComponent || null
        });

        // Update conversation title if still generic and slots have been filled
        if (conversation.title === 'New Consultation' && conversation.slots?.specialty) {
            conversation.title = `${conversation.slots.specialty} Consultation`;
        } else if (conversation.title === 'New Consultation' && conversation.slots?.symptom) {
            conversation.title = `${conversation.slots.symptom} Consultation`;
        }

        await conversation.save();

        // Return exact response expected by React Frontend
        return res.json({
            conversationId: conversation._id,
            title: conversation.title,
            message: finalMessage,
            uiComponent,
            state: { slots: conversation.slots || {} },
            status: "active"
        });

    } catch (error) {
        console.error('Chat Error:', error);
        return res.status(500).json({ error: 'Internal Server Error' });
    }
};

const listUserConversations = async (req, res) => {
    try {
        const userId = req.user?.id || req.user?._id;
        if (!userId) {
            return res.status(401).json({ error: 'User unauthorized' });
        }
        const conversations = await getUserConversations(userId);
        return res.json(conversations);
    } catch (error) {
        console.error('List Conversations Error:', error);
        return res.status(500).json({ error: 'Failed to retrieve conversations' });
    }
};

const getSingleConversation = async (req, res) => {
    try {
        const userId = req.user?.id || req.user?._id;
        const { id } = req.params;
        const conversation = await getConversationById(id, userId);
        if (!conversation) {
            return res.status(404).json({ error: 'Conversation not found' });
        }
        return res.json(conversation);
    } catch (error) {
        console.error('Get Conversation Error:', error);
        return res.status(500).json({ error: 'Failed to retrieve conversation' });
    }
};

const removeConversation = async (req, res) => {
    try {
        const userId = req.user?.id || req.user?._id;
        const { id } = req.params;
        const deleted = await deleteConversation(id, userId);
        if (!deleted) {
            return res.status(404).json({ error: 'Conversation not found or unauthorized' });
        }
        return res.json({ message: 'Conversation deleted successfully', id });
    } catch (error) {
        console.error('Delete Conversation Error:', error);
        return res.status(500).json({ error: 'Failed to delete conversation' });
    }
};

export { chat, listUserConversations, getSingleConversation, removeConversation };
