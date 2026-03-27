import { GoogleGenAI } from '@google/genai';

// Initialize the SDK. It automatically picks up process.env.GEMINI_API_KEY
const ai = new GoogleGenAI({});

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { topic, difficulty } = req.body;

  if (!topic || !difficulty) {
    return res.status(400).json({ error: 'Topic and difficulty are required.' });
  }

  try {
    const prompt = `You are an expert educator. Generate exactly 10 flashcards about the topic: "${topic}" at a ${difficulty} level.`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        // Enforce strict JSON output to prevent markdown blocks or conversational text
        responseMimeType: 'application/json',
        systemInstruction: `Return a raw JSON array of objects. Each object must have exactly two keys: "question" and "answer". Do not include any formatting, markdown, or conversational text.`,
      }
    });

    const flashcards = JSON.parse(response.text());
    return res.status(200).json(flashcards);

  } catch (error) {
    console.error("Gemini API Error:", error);
    return res.status(500).json({ error: 'Failed to generate flashcards. Please try again.' });
  }
}