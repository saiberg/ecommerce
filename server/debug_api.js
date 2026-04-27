const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });

const apiKey = process.env.GEMINI_API_KEY;
console.log("Using Key ending in:", apiKey ? apiKey.slice(-4) : "NONE");

async function check() {
    const url = `https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`;
    try {
        const resp = await fetch(url);
        const data = await resp.json();
        console.log("Status:", resp.status);
        if (data.error) {
            console.error("API Error:", JSON.stringify(data.error, null, 2));
        } else {
            console.log("Available Models:");
            console.log(data.models.map(m => m.name));
        }
    } catch (e) {
        console.error("Fetch error:", e);
    }
}

check();
