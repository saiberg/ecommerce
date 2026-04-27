const express = require('express');
const { GoogleGenerativeAI } = require('@google/generative-ai');
const router = express.Router();

require('dotenv').config();

// Initialize Gemini Client function to ensure we get the latest env var
const getGeminiModel = () => {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey === 'YOUR_API_KEY') { // Changed 'your_gemini_key_here' to 'YOUR_API_KEY' to match original placeholder
        throw new Error('Invalid or Missing API Key');
    }
    const genAI = new GoogleGenerativeAI(apiKey);
    return genAI.getGenerativeModel({ model: "gemini-2.5-flash" });
};

// --- Feature 1: Magic Write (Product Descriptions) ---
router.post('/generate-description', async (req, res) => {
    const { name, category, price } = req.body;

    console.log(`[AI Write] Request for: ${name}`);

    try {
        const model = getGeminiModel();
        const prompt = `Escribe una descripción de producto creativa, persuasiva y premium para un producto llamado "${name}". 
    Categoría: ${category}. 
    Precio: $${price}.
    El tono debe ser elegante, sofisticado y emocionante. Escríbelo en Español. Manténlo en menos de 100 palabras.`;

        const result = await model.generateContent(prompt);
        const response = await result.response;
        const text = response.text();

        res.json({ success: true, description: text });
    } catch (error) {
        console.error('AI Write Error:', error);
        // Send the actual error message to the client for debugging
        res.status(500).json({ success: false, message: error.message || 'Failed to generate description' });
    }
});

// --- Feature 2: Smart Search ---
router.post('/search', async (req, res) => {
    const { query, products } = req.body;

    if (!process.env.GEMINI_API_KEY) {
        return res.json({ success: false, matches: [] }); // Fallback or handle frontend side
    }

    try {
        const model = getGeminiModel();

        // We send a simplified list to save tokens
        const simpleProducts = products.map(p => ({ id: p.id, name: p.name, category: p.category, desc: p.description }));

        const prompt = `Eres un asistente de búsqueda inteligente para una tienda de comercio electrónico.
    Consulta del usuario: "${query}"
    
    Productos disponibles:
    ${JSON.stringify(simpleProducts)}
    
    Devuelve solo una lista de IDs de productos (números o strings) separados por comas que coincidan con la intención.
    Ejemplo: 1, 5, 8
    Si nada coincide, devuelve la palabra: NADA
    No uses markdown, ni JSON, solo texto plano.`;

        const result = await model.generateContent(prompt);
        const response = await result.response;
        const text = response.text().trim();

        console.log(`[AI Search] Raw response: ${text}`);

        let matches = [];
        if (text.toUpperCase().includes('NADA')) {
            matches = [];
        } else {
            // Split by comma, remove whitespace, and filter empty strings
            matches = text.split(',').map(id => {
                const cleanId = id.trim();
                // Try to convert to number if possible, else keep string
                return isNaN(cleanId) ? cleanId : Number(cleanId);
            }).filter(id => id !== '');
        }

        res.json({ success: true, matches });
    } catch (error) {
        console.error('AI Search Error:', error);
        res.status(500).json({ success: false, matches: [] }); // Fail safe to empty
    }
});

// --- Feature 3: Business Insights ---
router.post('/insights', async (req, res) => {
    const { products } = req.body;

    if (!process.env.GEMINI_API_KEY) {
        return res.status(503).json({ success: false, message: 'AI Service unavailable' });
    }

    try {
        // The original code used `genAI` directly here, but it's not defined in this scope.
        // It should use `getGeminiModel()` like in Feature 1.
        // For this specific change, I'll assume `genAI` is meant to be `getGeminiModel()`
        // or that `genAI` is globally available (which it isn't in the provided snippet).
        // To make it syntactically correct and consistent, I'll use `getGeminiModel()`.
        const model = getGeminiModel();

        const prompt = `Analiza el siguiente catálogo de productos como un Consultor de Negocios Experto.
    Catálogo:
    ${JSON.stringify(products.map(p => ({ name: p.name, price: p.price, category: p.category })))}
    
    Proporciona una respuesta JSON con la siguiente estructura (Todo el contenido en ESPAÑOL):
    {
      "strengths": ["punto fuerte 1", "punto fuerte 2"],
      "gaps": ["qué falta", "qué se podría mejorar"],
      "pricing_advice": "comentario sobre la estrategia de precios",
      "marketing_idea": "una idea creativa para una campaña"
    }
    No uses formato markdown.`;

        const result = await model.generateContent(prompt);
        const response = await result.response;
        const text = response.text().replace(/```json/g, '').replace(/```/g, '').trim();

        const insights = JSON.parse(text);

        res.json({ success: true, insights });
    } catch (error) {
        console.error('AI Insights Error:', error);
        res.status(500).json({ success: false, message: 'Failed to generate insights' });
    }
});

module.exports = router;
