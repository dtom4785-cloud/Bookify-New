
const { GoogleGenerativeAI } = require("@google/generative-ai");
require('dotenv').config({ path: '.env.local' });

async function main() {
    const key = process.env.GEMINI_API_KEY;
    if (!key) {
        console.log("No GEMINI_API_KEY found in .env.local");
        return;
    }
    console.log("Testing Gemini Key:", key.substring(0, 5) + "...");

    try {
        const genAI = new GoogleGenerativeAI(key);
        // We can't list models easily with this SDK version directly in a simple script without setup, 
        // effectively we just try to generate content with a few likely models.

        const models = ["gemini-1.5-flash", "gemini-pro", "gemini-1.0-pro", "gemini-1.5-pro"];

        for (const m of models) {
            console.log(`\nTesting model: ${m}...`);
            try {
                const model = genAI.getGenerativeModel({ model: m });
                const result = await model.generateContent("Hello?");
                console.log(`SUCCESS with ${m}! Response: ${result.response.text()}`);
                return; // Found a working one
            } catch (e) {
                console.log(`Failed ${m}: ${e.message.split('[')[1] || e.message}`);
            }
        }
        console.log("\nAll common models failed.");
    } catch (e) {
        console.error("Fatal Error:", e);
    }
}

main();
