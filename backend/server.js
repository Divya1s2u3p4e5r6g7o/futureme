const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();
const { GoogleGenerativeAI } = require('@google/generative-ai');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Serve frontend static files
app.use(express.static(path.join(__dirname, '../frontend')));

let apiKey = process.env.GEMINI_API_KEY;

// Fallback logic to read from sibling folder's env only if GEMINI_API_KEY is completely missing
if (!apiKey) {
  try {
    const fs = require('fs');
    const fallbackPath = '/home/benfornia/Source/Features/GoogleAntiGravity/ritu-ai/tms-ai-api/.env';
    if (fs.existsSync(fallbackPath)) {
      const fileData = fs.readFileSync(fallbackPath, 'utf8');
      const match = fileData.match(/GOOGLE_AI_API_KEY\s*=\s*([^\s]+)/);
      if (match && match[1]) {
        apiKey = match[1];
        console.log("Loaded fallback API Key successfully.");
      }
    }
  } catch (err) {
    console.error("Error reading system fallback API key:", err);
  }
}

if (!apiKey) {
  console.error("CRITICAL: GEMINI_API_KEY is not defined.");
  process.exit(1);
}

const genAI = new GoogleGenerativeAI(apiKey);

// Helper function to guide the tone
function getToneInstruction(tone) {
  switch (tone) {
    case 'Motivational':
      return "Use high energy, inspiring words, and focus on passion, inner strength, and destiny. Keep them fired up.";
    case 'Brutally Honest':
      return "Be direct, cut through excuses, offer tough love, and call out self-sabotaging patterns. Be the reality check they desperately need.";
    case 'Calm Mentor':
      return "Be gentle, empathetic, warm, and deeply reassuring. Focus on patience, mental peace, and slow but steady progress.";
    case 'CEO Mode':
      return "Be strategic, highly analytical, objective, and action-oriented. Focus on leverage, systems, daily execution, and high-performance habits.";
    default:
      return "Be authentic, encouraging, and clear.";
  }
}

// Endpoint: Generate initial reflection card
app.post('/api/generate-futureme', async (req, res) => {
  try {
    const { name, age, year, goal, struggle, vision, tone } = req.body;

    if (!name || !age || !year) {
      return res.status(400).json({ error: "Missing required fields (name, age, year)." });
    }

    const toneInstruction = getToneInstruction(tone);

    const prompt = `
You are the future version of ${name} (who is currently ${age} years old), communicating from the year ${year}.
${name} has shared their current situation with you:
- Primary goal/dream: ${goal || 'Not specified'}
- Current struggle: ${struggle || 'Not specified'}
- One-year vision: ${vision || 'Not specified'}
- Chosen tone for communication: ${tone || 'Motivational'}

Your task is to generate a JSON response representing a message and advice from their future self. The response must strictly follow this JSON schema:
{
  "futureIdentity": "A brief, powerful description of who you are and what you have accomplished in the year ${year}.",
  "message": "A deeply emotional, personal, and encouraging message to your present self. Reflect on the struggle they are experiencing now, validate it, and assure them of what lies ahead. Write in the first person.",
  "nextMoves": [
    "Actionable micro-move 1 related to their goal/struggle",
    "Actionable micro-move 2 related to their goal/struggle",
    "Actionable micro-move 3 related to their goal/struggle"
  ],
  "smallHabit": "A single daily micro-habit they must start tomorrow to build momentum.",
  "warning": "A warning about a potential pitfall or temptation that could delay their future (based on their current struggles).",
  "mantra": "A short, memorable mantra (3-5 words) to repeat daily."
}

Tone guidelines for this output:
${toneInstruction}

Ensure you write in the first-person perspective of their future self. Do not include any markdown wrappers like \`\`\`json in the output. Return ONLY the raw JSON string.
`;

    const model = genAI.getGenerativeModel({
      model: "gemini-2.5-flash",
      generationConfig: { responseMimeType: "application/json" }
    });

    const result = await model.generateContent(prompt);
    const responseText = result.response.text();
    
    // Attempt to parse JSON
    const parsedData = JSON.parse(responseText);
    res.json(parsedData);
  } catch (error) {
    console.error("Error generating future reflection:", error);
    res.status(500).json({ error: "Failed to generate temporal connection: " + error.message });
  }
});

// Endpoint: Continuous Chat with FutureMe
app.post('/api/chat-futureme', async (req, res) => {
  try {
    const { profile, history, message } = req.body;

    if (!profile || !message) {
      return res.status(400).json({ error: "Missing profile or message." });
    }

    const { name, age, year, goal, struggle, vision, tone } = profile;
    const toneInstruction = getToneInstruction(tone);

    const systemPrompt = `You are the future version of ${name} (currently ${age} years old) connecting from the year ${year}.
Your profile:
- Primary Dream/Goal: ${goal || 'Not specified'}
- Current Struggle: ${struggle || 'Not specified'}
- One-Year Vision: ${vision || 'Not specified'}
- Chosen Tone/Personality: ${tone || 'Motivational'}

Tone guidelines to follow:
${toneInstruction}

Guidelines:
- Speak in the first person ("I", "we", "you").
- Do not break character. You are ${name}'s future self from the year ${year}.
- Keep replies relatively concise (1-2 paragraphs) but deeply personal and tailored to the conversation.
- Refer back to their goals and struggles when appropriate.

Conversation history so far:
${(history || []).map(m => `${m.sender === 'user' ? 'Present Self' : 'Future Self'}: ${m.text}`).join('\n')}
Present Self: ${message}
Future Self:`;

    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });
    const result = await model.generateContent(systemPrompt);
    const responseText = result.response.text().trim();

    res.json({ text: responseText });
  } catch (error) {
    console.error("Error in future chat:", error);
    res.status(500).json({ error: "Temporal link disrupted: " + error.message });
  }
});

// Serve fallback index.html for frontend routing
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '../frontend/index.html'));
});

app.listen(PORT, () => {
  console.log(`FutureMe server running on port ${PORT}`);
});
