import { ChatGoogleGenerativeAI } from '@langchain/google-genai';
import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';
dotenv.config();

const candidates = [
    'gemini-flash-lite-latest',
    'gemini-3.5-flash-lite',
    'gemini-pro-latest',
    'gemini-2.5-pro'
];

async function checkModels() {
    console.log('Testing Lite and Pro clusters...\n');

    // 1. Test via GoogleGenAI SDK directly
    console.log('--- Test 1: Using official @google/genai SDK ---');
    try {
        const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
        const res = await ai.models.generateContent({ model: 'gemini-3.8-flash', contents: 'Hi' });
        console.log(`🎉 SUCCESS with @google/genai on gemini-3.8-flash: "${res.text?.trim()}"\n`);
        return 'gemini-3.8-flash';
    } catch (e) {
        console.log(`❌ @google/genai on gemini-3.8-flash: ${e.message}\n`);
    }

    // 2. Test Lite & Pro models via LangChain
    console.log('--- Test 2: Testing Lite & Pro models via LangChain ---');
    for (const name of candidates) {
        try {
            console.log(`Trying ${name}...`);
            const model = new ChatGoogleGenerativeAI({
                modelName: name,
                model: name,
                apiKey: process.env.GEMINI_API_KEY,
                maxRetries: 0
            });
            const res = await model.invoke("Hello");
            console.log(`\n🎉 BINGO! ${name} is WORKING! Response: "${res.content.trim()}"`);
            return name;
        } catch (e) {
            console.log(`❌ ${name} failed: ${e.message}\n`);
        }
    }
}

checkModels();
