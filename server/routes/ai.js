import express from 'express';
import { GoogleGenerativeAI } from '@google/generative-ai';

const router = express.Router();
const apiKey = process.env.GEMINI_API_KEY;

// Initialize the API only if the key exists to prevent crashing the whole app
let genAI = null;
if (apiKey) {
    genAI = new GoogleGenerativeAI(apiKey);
}

router.post('/recommendations', async (req, res) => {
    try {
        if (!genAI) {
            return res.status(503).json({
                success: false,
                error: 'Gemini API key is not configured on the server.'
            });
        }

        const { history } = req.body;
        if (!history || !Array.isArray(history) || history.length === 0) {
            return res.status(400).json({
                success: false,
                error: 'Valid watch history array is required.'
            });
        }

        // Limit history slightly to prevent giant payload prompts
        const recentHistory = history.slice(-20);

        // Extract titles for simple reading
        const watchedTitles = recentHistory.map(item => `${item.title} (${item.type})`).join(', ');

        const prompt = `A user has recently watched the following movies and TV shows: ${watchedTitles}. 
        Analyze their apparent preferences and generate exactly 6 highly tailored, similar movies or shows that they would love. 
        Exclude anything from their watched list!
        Return ONLY a raw JSON array of strings containing just the absolute titles with no markdown formatting whatsoever. For example: ["Interstellar", "The Expanse", "Arrival", "Dune", "Prometheus", "Oblivion"]`;

        const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
        const result = await model.generateContent(prompt);
        const responseText = result.response.text();

        // Safely parse Gemini's potentially markdown-wrapped JSON
        const cleanJson = responseText.replace(/```json/g, '').replace(/```/g, '').trim();
        const recommendations = JSON.parse(cleanJson);

        res.json({
            success: true,
            data: recommendations
        });

    } catch (error) {
        console.error('[AI Recommendation Error]', error);
        res.status(500).json({
            success: false,
            error: error.message || 'Failed to generate recommendations.'
        });
    }
});

export default router;
