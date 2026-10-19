import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js';
import { CallToolRequestSchema, ListToolsRequestSchema } from '@modelcontextprotocol/sdk/types.js';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Doctor from './models/Doctor.js';
import Appointment from './models/Appointment.js';
import User from './models/User.js';
import { searchDoctors } from './services/doctorService.js';
import { determineSpecialty } from './services/ragService.js';
import { generateHourlySlots } from './utils/timeUtils.js';

dotenv.config();

// Connect to DB if not connected
if (mongoose.connection.readyState === 0) {
    mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/mediq');
}

const server = new Server({
    name: 'mediq-mcp-server',
    version: '1.0.0',
}, {
    capabilities: {
        tools: {}
    }
});

server.setRequestHandler(ListToolsRequestSchema, async () => {
    return {
        tools: [
            {
                name: 'search_doctors',
                description: 'Search for available doctors by specialty, date, and time slot. Use this when the user is ready to see a list of doctors.',
                inputSchema: {
                    type: 'object',
                    properties: {
                        specialty: { type: 'string', description: 'The medical specialty required (e.g. General Physician)' },
                        date: { type: 'string', description: 'The date for the appointment in YYYY-MM-DD format' },
                        time: { type: 'string', description: 'The 1-hour time slot (e.g. 10:00-11:00)' }
                    }
                }
            },
            {
                name: 'check_available_slots',
                description: 'Check available 1-hour time slots for a specific doctor on a specific date',
                inputSchema: {
                    type: 'object',
                    properties: {
                        doctorId: { type: 'string', description: 'The MongoDB ObjectId of the doctor' },
                        date: { type: 'string', description: 'The date for the appointment in YYYY-MM-DD format' }
                    },
                    required: ['doctorId', 'date']
                }
            },
            {
                name: 'determine_specialty',
                description: 'Map a patient symptom to the correct medical specialty using RAG vector search',
                inputSchema: {
                    type: 'object',
                    properties: {
                        symptom: { type: 'string', description: 'The symptom described by the patient (e.g. fever, knee pain)' }
                    },
                    required: ['symptom']
                }
            },
            {
                name: 'book_appointment',
                description: 'Book an appointment for a patient with a specific doctor, date, and time',
                inputSchema: {
                    type: 'object',
                    properties: {
                        doctorId: { type: 'string' },
                        patientId: { type: 'string', description: 'Optional. Will default to first user if omitted.' },
                        date: { type: 'string', description: 'YYYY-MM-DD' },
                        timeSlot: { type: 'string', description: '10:00-11:00' },
                        symptoms: { type: 'string' }
                    },
                    required: ['doctorId', 'date', 'timeSlot']
                }
            },
            {
                name: 'generate_invoice',
                description: 'Generate a booking invoice summary for a patient with a specific doctor, date, and time. Use this when the user explicitly confirms they want to proceed with a doctor.',
                inputSchema: {
                    type: 'object',
                    properties: {
                        doctorId: { type: 'string' },
                        date: { type: 'string', description: 'YYYY-MM-DD' },
                        timeSlot: { type: 'string', description: '10:00-11:00' }
                    },
                    required: ['doctorId', 'date', 'timeSlot']
                }
            },
            {
                name: 'update_slots',
                description: 'Update the conversation\'s memory with the extracted symptom, date, or time as soon as the user provides it.',
                inputSchema: {
                    type: 'object',
                    properties: {
                        symptom: { type: 'string', description: 'The symptom described by the patient' },
                        date: { type: 'string', description: 'Date in YYYY-MM-DD format' },
                        time: { type: 'string', description: '1-hour time slot (e.g. 10:00-11:00)' }
                    }
                }
            }
        ]
    };
});

server.setRequestHandler(CallToolRequestSchema, async (request) => {
    const { name, arguments: args } = request.params;
    
    try {
        if (name === 'determine_specialty') {
            const specialty = await determineSpecialty(args.symptom);
            return {
                content: [{ type: 'text', text: JSON.stringify({ specialty: specialty || 'General Physician' }) }]
            };
        }

        if (name === 'update_slots') {
            return {
                content: [{ type: 'text', text: JSON.stringify({ 
                    symptom: args.symptom || null,
                    date: args.date || null,
                    time: args.time || null
                }) }]
            };
        }
        
        if (name === 'search_doctors') {
            const doctors = await searchDoctors({ 
                specialty: args.specialty, 
                date: args.date, 
                time: args.time 
            });
            return {
                content: [{ type: 'text', text: JSON.stringify(doctors) }]
            };
        }

        if (name === 'check_available_slots') {
            const doctor = await Doctor.findById(args.doctorId);
            if (!doctor || doctor.status !== 'approved') {
                throw new Error('Doctor not found or not approved');
            }
            let allSlots = [];
            doctor.availableTime.forEach(range => {
                allSlots = allSlots.concat(generateHourlySlots(range));
            });
            const bookedAppointments = await Appointment.find({
                doctor: args.doctorId,
                date: args.date,
                status: 'scheduled'
            });
            const bookedSlots = bookedAppointments.map(app => app.timeSlot);
            const formattedSlots = allSlots.map(timeSlot => ({
                timeSlot,
                isBooked: bookedSlots.includes(timeSlot)
            }));
            
            return {
                content: [{ type: 'text', text: JSON.stringify({ 
                    doctorName: doctor.name, 
                    date: args.date, 
                    slots: formattedSlots 
                }) }]
            };
        }

        if (name === 'generate_invoice') {
            const doctor = await Doctor.findById(args.doctorId);
            if (!doctor) {
                throw new Error('Doctor not found');
            }
            const fee = doctor.fee || 500;
            const tax = Math.round(fee * 0.18);
            const total = fee + tax;

            return {
                content: [{ type: 'text', text: JSON.stringify({
                    doctorId: doctor._id,
                    doctorName: doctor.name,
                    specialization: doctor.specialization,
                    date: args.date,
                    timeSlot: args.timeSlot,
                    hospital: doctor.hospital,
                    address: doctor.address,
                    fee,
                    tax,
                    total
                }) }]
            };
        }

        if (name === 'book_appointment') {
            const existingBooking = await Appointment.findOne({
                doctor: args.doctorId,
                date: args.date,
                timeSlot: args.timeSlot,
                status: 'scheduled'
            });
            
            if (existingBooking) {
                return {
                    content: [{ type: 'text', text: JSON.stringify({ error: 'This time slot has already been booked by another patient' }) }],
                    isError: true
                };
            }

            let patientId = args.patientId;
            if (!patientId) {
                const defaultUser = await User.findOne({});
                patientId = defaultUser?._id;
            }

            const appointment = await Appointment.create({
                patient: patientId,
                doctor: args.doctorId,
                date: args.date,
                timeSlot: args.timeSlot,
                symptoms: args.symptoms || 'General Consultation',
                status: 'scheduled'
            });

            return {
                content: [{ type: 'text', text: JSON.stringify({ success: true, appointmentId: appointment._id }) }]
            };
        }

        throw new Error(`Tool not found: ${name}`);
    } catch (error) {
        return {
            content: [{ type: 'text', text: error.message }],
            isError: true
        };
    }
});

// Helper for In-Process MCP Client connection
let connectedMcpClient = null;

export const getMcpClient = async () => {
    if (connectedMcpClient) return connectedMcpClient;

    const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();
    const client = new Client({
        name: 'mediq-internal-client',
        version: '1.0.0'
    }, {
        capabilities: {}
    });

    await server.connect(serverTransport);
    await client.connect(clientTransport);

    connectedMcpClient = client;
    return connectedMcpClient;
};

// If executed directly from command line, run stdio server
if (process.argv[1] && process.argv[1].includes('mcpServer.js')) {
    const transport = new StdioServerTransport();
    await server.connect(transport);
    console.error('MediQ MCP Server running on stdio');
}

export { server };
