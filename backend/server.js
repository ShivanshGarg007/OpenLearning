require('dotenv').config();
const express = require('express');
const { createClient } = require('@supabase/supabase-js');
const cors = require('cors');
const bodyParser = require('body-parser');
const axios = require('axios');

const app = express();
const port = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(bodyParser.json());

// Initialize Supabase
const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_KEY);

// Initialize Google Generative AI
const { GoogleGenerativeAI } = require('@google/generative-ai');
const genAI = new GoogleGenerativeAI(process.env.GOOGLE_API_KEY);
const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });

// --- ROUTES ---

// 1. Email/Password Signup
app.post('/auth/signup', async (req, res) => {
    const { email, password } = req.body;
    
    const { data, error } = await supabase.auth.signUp({
        email,
        password,
    });

    if (error) return res.status(400).json({ error: error.message });
    res.status(200).json({ user: data.user, session: data.session });
});

// 2. Email/Password Login
app.post('/auth/login', async (req, res) => {
    const { email, password } = req.body;

    const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
    });

    if (error) return res.status(401).json({ error: error.message });
    res.status(200).json({ user: data.user, session: data.session });
});

// 3. Social Login Provider URL Generator
// Since Social Auth redirects the browser, the backend generates the URL, 
// passes it to the frontend, and the frontend redirects the user.
app.get('/auth/oauth/:provider', async (req, res) => {
    const { provider } = req.params; // e.g., 'google', 'github', 'azure' (outlook)
    const requestedNext = req.query.next;
    const frontendBaseUrl = process.env.FRONTEND_URL || 'http://localhost:5173';
    const nextPath = typeof requestedNext === 'string' && requestedNext.startsWith('/') ? requestedNext : '/dashboard';
    
    const { data, error } = await supabase.auth.signInWithOAuth({
        provider: provider,
        options: {
            redirectTo: `${frontendBaseUrl}${nextPath}`
        }
    });

    if (error) return res.status(400).json({ error: error.message });
    res.status(200).json({ url: data.url });
});

// 4. Chatbot - Answer questions strictly based on video transcription
app.post('/api/chat', async (req, res) => {
    try {
        const { transcription, question } = req.body;

        if (!transcription || !question) {
            return res.status(400).json({ error: 'Transcription and question are required' });
        }

        const fullPrompt = `You are a strict educational assistant. Your role is to answer questions ONLY based on the provided video transcription. 

IMPORTANT RULES:
1. Only answer questions that are directly related to the transcription content.
2. If a question is outside the scope of the transcription, politely refuse and say: "This question is outside the scope of the current topic. Please ask something related to the video content."
3. Provide clear, concise, and academic explanations.
4. If the transcription doesn't contain information to answer the question, say: "This information is not covered in the video transcription."
5. Always be helpful and educational in tone.

Video Transcription:
${transcription}

---

User Question: ${question}

Please answer the above question based ONLY on the video transcription provided above.`;

        const result = await model.generateContent(fullPrompt);
        const answer = result.response.text();

        res.status(200).json({ answer });
    } catch (error) {
        console.error('Chat error:', error);
        res.status(500).json({ error: 'Failed to process chat request' });
    }
});

// 5. Quiz Generator - Generate 5 academic questions based on transcription
app.post('/api/quiz/generate', async (req, res) => {
    try {
        const { transcription, topicTitle } = req.body;

        if (!transcription || !topicTitle) {
            return res.status(400).json({ error: 'Transcription and topic title are required' });
        }

        const fullPrompt = `You are an expert educational assessment designer. Create 5 high-quality, academic-level multiple choice questions based on the provided video transcription.

REQUIREMENTS:
1. All 5 questions must be based ONLY on the video transcription content.
2. Questions should test understanding, not just memorization.
3. Each question should have 4 options (A, B, C, D).
4. Clearly mark the correct answer.
5. Provide a detailed explanation for why the correct answer is right (2-3 sentences).
6. Make questions progressively challenging.

Return the response in this exact JSON format:
{
  "questions": [
    {
      "id": 1,
      "question": "Question text here?",
      "options": ["Option A", "Option B", "Option C", "Option D"],
      "correctAnswer": "A",
      "explanation": "Detailed explanation of why this is correct..."
    }
  ]
}

Video Transcription for Topic: ${topicTitle}
${transcription}

---

Now generate exactly 5 academic multiple choice questions based on the above transcription. Return ONLY valid JSON in the format specified above. Do not include any other text.`;

        const result = await model.generateContent(fullPrompt);
        const responseText = result.response.text();
        
        // Extract JSON from response (in case there's extra text)
        const jsonMatch = responseText.match(/\{[\s\S]*\}/);
        if (!jsonMatch) {
            console.error('Failed to extract JSON. Response:', responseText);
            return res.status(500).json({ error: 'Failed to generate valid questions' });
        }

        const quizData = JSON.parse(jsonMatch[0]);
        res.status(200).json(quizData);
    } catch (error) {
        console.error('Quiz generation error:', error);
        res.status(500).json({ error: 'Failed to generate quiz questions' });
    }
});

// Start Server
app.listen(port, () => {
    console.log(`Server running on port ${port}`);
});