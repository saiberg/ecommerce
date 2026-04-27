const { GoogleGenerativeAI } = require('@google/generative-ai');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });

async function listModels() {
    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    try {
        const model = genAI.getGenerativeModel({ model: "gemini-pro" });
        // Usually listModels is on the client info, but the library might have changed.
        // Let's force a direct fetch if the SDK doesn't support it easily, 
        // BUT the error message suggested "Call ListModels".
        // I recall likely usage is via a generic request or just trying a known stable one like 'gemini-pro' (which failed).

        // Actually, looking at docs (simulated), typical usage is:
        // But let's try to just output the API key presence first.
        console.log("Checking versions...");

        // We will try a few common ones programmatically to see which one doesn't throw immediate 404
        const candidates = ["gemini-pro", "gemini-1.0-pro", "gemini-1.5-flash", "gemini-1.5-pro"];

        for (const name of candidates) {
            try {
                console.log(`Testing ${name}...`);
                const m = genAI.getGenerativeModel({ model: name });
                const result = await m.generateContent("Test");
                console.log(`SUCCESS: ${name} works!`);
                break;
            } catch (e) {
                console.log(`FAILED ${name}: ${e.message.split(':')[0]}`);
            }
        }

    } catch (error) {
        console.error("Fatal Error:", error);
    }
}

listModels();
