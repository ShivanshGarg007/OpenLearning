require('dotenv').config();
const http = require('http');
const express = require('express');
const { createClient } = require('@supabase/supabase-js');
const cors = require('cors');
const bodyParser = require('body-parser');
const axios = require('axios');
const WebSocket = require('ws');
const multer = require('multer');
const FormData = require('form-data');

const upload = multer({ storage: multer.memoryStorage() });

const app = express();
const port = process.env.PORT || 3000;

// Middleware
app.use(cors({
    origin: function (origin, callback) {
        const allowed = [
            process.env.FRONTEND_URL || 'http://localhost:5173',
            /\.vercel\.app$/,
        ];
        if (!origin) return callback(null, true); // allow non-browser (curl/Postman)
        const ok = allowed.some(p => typeof p === 'string' ? p === origin : p.test(origin));
        callback(ok ? null : new Error('CORS not allowed'), ok);
    },
    credentials: true,
}));
app.use(bodyParser.json());

// Initialize Supabase
const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_KEY);

// Initialize Google Generative AI
const { GoogleGenerativeAI } = require('@google/generative-ai');
const genAI = new GoogleGenerativeAI(process.env.GOOGLE_API_KEY);
const model = genAI.getGenerativeModel({ model: 'gemini-3.5-flash' });
const quizModel = genAI.getGenerativeModel({
    model: 'gemini-3.5-flash',
    generationConfig: {
        responseMimeType: 'application/json',
        temperature: 0.4,
    },
});

// Groq fallback: tries GROQ_API_KEY then GROQ_API_KEY1 via OpenAI-compatible API
const GROQ_KEYS = [process.env.GROQ_API_KEY, process.env.GROQ_API_KEY1].filter(Boolean);
async function groqGenerate(systemPrompt, userPrompt, json = false) {
    let lastErr;
    for (const key of GROQ_KEYS) {
        try {
            const body = {
                model: 'llama-3.3-70b-versatile',
                messages: [
                    { role: 'system', content: systemPrompt },
                    { role: 'user', content: userPrompt },
                ],
                temperature: 0.4,
                max_tokens: 4096,
            };
            if (json) body.response_format = { type: 'json_object' };
            const r = await axios.post('https://api.groq.com/openai/v1/chat/completions', body, {
                headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
            });
            return r.data.choices[0].message.content;
        } catch (e) {
            lastErr = e;
            console.error('[Groq] key failed:', e.message);
        }
    }
    throw lastErr;
}

// generateContent with Groq fallback — works for both model and quizModel calls
async function generateWithFallback(geminiModel, prompt, json = false) {
    try {
        const result = await geminiModel.generateContent(prompt);
        return result.response.text();
    } catch (e) {
        console.error('[Gemini] failed, trying Groq:', e.message);
        const sys = json
            ? 'You are a helpful AI. Return ONLY valid JSON matching the exact format requested.'
            : 'You are a helpful AI tutor. Answer clearly and in detail.';
        return groqGenerate(sys, prompt, json);
    }
}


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
app.get('/auth/oauth/:provider', async (req, res) => {
    const { provider } = req.params;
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

// 4. Chatbot — Answer questions based on video transcription + topic context
app.post('/api/chat', async (req, res) => {
    try {
        const { transcription, question } = req.body;

        if (!transcription || !question) {
            return res.status(400).json({ error: 'Transcription and question are required' });
        }

        const fullPrompt = `You are a knowledgeable and encouraging personal AI tutor. Your role is to answer questions based on the provided context.

IMPORTANT RULES:
1. Primarily answer based on the provided context (video transcription or topic description).
2. If the question goes slightly beyond the context but is related to the topic, you can answer from general knowledge while mentioning it.
3. If the question is completely unrelated to learning or the topic, politely redirect: "Let's focus on your learning. Ask me something related to the current topic!"
4. Provide clear, detailed, and educational explanations — not just one-liners.
5. Use examples where helpful. Be encouraging and supportive.

Context (Video Transcription / Topic Description):
${transcription}

---

Student Question: ${question}

Please provide a helpful, detailed answer:`;

        const answer = await generateWithFallback(model, fullPrompt);

        res.status(200).json({ answer });
    } catch (error) {
        console.error('Chat error:', error);
        res.status(500).json({ error: 'Failed to process chat request' });
    }
});

// 5. Quiz Generator — Generate 5 academic questions based on transcription
app.post('/api/quiz/generate', async (req, res) => {
    try {
        const { transcription, topicTitle } = req.body;

        if (!transcription || !topicTitle) {
            return res.status(400).json({ error: 'Transcription and topic title are required' });
        }

        const fullPrompt = `You are an expert educational assessment designer. Create 5 high-quality, academic-level multiple choice questions based on the provided content.

REQUIREMENTS:
1. All 5 questions must be based on the provided content (transcription or description).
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

Content for Topic: ${topicTitle}
${transcription}

---

Now generate exactly 5 academic multiple choice questions. Return ONLY valid JSON in the format specified above. Do not include any other text.`;

        const responseText = await generateWithFallback(quizModel, fullPrompt, true);

        let quizData;
        try {
            const jsonText = responseText.replace(/^```(?:json)?\s*|\s*```$/g, '').trim();
            quizData = JSON.parse(jsonText);
        } catch (parseError) {
            console.error('Invalid quiz JSON from Gemini:', parseError.message);
            return res.status(502).json({ error: 'The AI returned an invalid quiz. Please try again.' });
        }

        const questions = Array.isArray(quizData.questions)
            ? quizData.questions
                .filter(question => (
                    question &&
                    typeof question.question === 'string' &&
                    Array.isArray(question.options) &&
                    question.options.length === 4 &&
                    ['A', 'B', 'C', 'D'].includes(String(question.correctAnswer).toUpperCase())
                ))
                .slice(0, 5)
                .map((question, index) => ({
                    id: question.id || index + 1,
                    question: question.question.trim(),
                    options: question.options.map(option => String(option).trim()),
                    correctAnswer: String(question.correctAnswer).toUpperCase(),
                    explanation: String(question.explanation || 'Review the topic content for the reasoning behind this answer.').trim(),
                }))
            : [];

        if (questions.length === 0) {
            return res.status(502).json({ error: 'The AI returned no usable quiz questions. Please try again.' });
        }

        res.status(200).json({ questions });
    } catch (error) {
        console.error('Quiz generation error:', error);
        res.status(500).json({ error: 'Failed to generate quiz questions' });
    }
});

// 6. Flashcard Generator — Generate flashcards from transcription
app.post('/api/flashcards/generate', async (req, res) => {
    try {
        const { transcription, topicTitle } = req.body;

        if (!transcription || !topicTitle) {
            return res.status(400).json({ error: 'Transcription and topic title are required' });
        }

        const fullPrompt = `You are an expert educational content creator. Generate 8 to 12 high-quality flashcards based on the provided content. Each flashcard should help a student memorize and understand key concepts.

REQUIREMENTS:
1. All flashcards must be based on the provided content.
2. The "front" should be a clear question, term, or concept prompt.
3. The "back" should be a concise but complete answer or explanation (2-4 sentences max).
4. Assign a difficulty level to each card: "easy", "medium", or "hard".
5. Cover the most important concepts from the content.
6. Make flashcards progressively more challenging.
7. Include a mix of definition-style, concept-understanding, and application-style cards.

Return the response in this exact JSON format:
{
  "flashcards": [
    {
      "id": 1,
      "front": "Question or term on the front of the card",
      "back": "Answer or explanation on the back of the card",
      "difficulty": "easy"
    }
  ]
}

Content for Topic: ${topicTitle}
${transcription}

---

Now generate 8 to 12 flashcards. Return ONLY valid JSON in the format specified above.`;

        const responseText = await generateWithFallback(quizModel, fullPrompt, true);

        let cardData;
        try {
            const jsonText = responseText.replace(/^```(?:json)?\s*|\s*```$/g, '').trim();
            cardData = JSON.parse(jsonText);
        } catch (parseError) {
            console.error('Invalid flashcard JSON from Gemini:', parseError.message);
            return res.status(502).json({ error: 'The AI returned invalid flashcard data. Please try again.' });
        }

        const flashcards = Array.isArray(cardData.flashcards)
            ? cardData.flashcards
                .filter(c => c && typeof c.front === 'string' && typeof c.back === 'string')
                .slice(0, 12)
                .map((c, i) => ({
                    id: c.id || i + 1,
                    front: c.front.trim(),
                    back: c.back.trim(),
                    difficulty: ['easy', 'medium', 'hard'].includes(c.difficulty) ? c.difficulty : 'medium',
                }))
            : [];

        if (flashcards.length === 0) {
            return res.status(502).json({ error: 'The AI returned no usable flashcards. Please try again.' });
        }

        res.status(200).json({ flashcards });
    } catch (error) {
        console.error('Flashcard generation error:', error);
        res.status(500).json({ error: 'Failed to generate flashcards' });
    }
});

// 7. Study Guide Generator — NotebookLM-style briefing doc
app.post('/api/study-guide/generate', async (req, res) => {
    try {
        const { transcription, topicTitle } = req.body;

        if (!transcription || !topicTitle) {
            return res.status(400).json({ error: 'Transcription and topic title are required' });
        }

        const fullPrompt = `You are an expert educational content synthesizer, similar to Google NotebookLM. Create a comprehensive study guide based on the provided content.

REQUIREMENTS:
1. Extract 4-6 key topics/concepts from the content, each with a brief explanation (1-2 sentences).
2. Write a clear, well-structured summary of the content (2-3 paragraphs).
3. Generate 3 thought-provoking follow-up questions that would help a student deepen their understanding.

Return the response in this exact JSON format:
{
  "keyTopics": [
    {
      "title": "Concept Name",
      "explanation": "Brief explanation of the concept"
    }
  ],
  "summary": "A 2-3 paragraph summary of the content...",
  "suggestedQuestions": [
    "Question that helps deepen understanding?"
  ]
}

Content for Topic: ${topicTitle}
${transcription}

---

Return ONLY valid JSON in the format specified above.`;

        const responseText = await generateWithFallback(quizModel, fullPrompt, true);

        let guideData;
        try {
            const jsonText = responseText.replace(/^```(?:json)?\s*|\s*```$/g, '').trim();
            guideData = JSON.parse(jsonText);
        } catch (parseError) {
            console.error('Invalid study guide JSON from Gemini:', parseError.message);
            return res.status(502).json({ error: 'The AI returned invalid study guide data. Please try again.' });
        }

        const keyTopics = Array.isArray(guideData.keyTopics)
            ? guideData.keyTopics
                .filter(t => t && typeof t.title === 'string')
                .map(t => ({ title: t.title.trim(), explanation: String(t.explanation || '').trim() }))
            : [];

        const summary = typeof guideData.summary === 'string' ? guideData.summary.trim() : '';
        const suggestedQuestions = Array.isArray(guideData.suggestedQuestions)
            ? guideData.suggestedQuestions.filter(q => typeof q === 'string').map(q => q.trim())
            : [];

        if (!summary && keyTopics.length === 0) {
            return res.status(502).json({ error: 'The AI returned an empty study guide. Please try again.' });
        }

        res.status(200).json({ keyTopics, summary, suggestedQuestions });
    } catch (error) {
        console.error('Study guide generation error:', error);
        res.status(500).json({ error: 'Failed to generate study guide' });
    }
});

// 8. Voice Chat — ElevenLabs STT + Gemini AI + ElevenLabs TTS pipeline
app.post('/api/voice-chat', upload.single('audio'), async (req, res) => {
    try {
        const { context, text } = req.body;
        if (!req.file && !text) return res.status(400).json({ error: 'No audio file or text provided' });

        const elKey = process.env.ELEVEN_LABS_API_KEY;
        let userText = text;

        if (!userText) {
            // Step 1: Groq STT — transcribe user audio
            const fileMime = (req.file.mimetype || 'audio/webm').split(';')[0];
            const fileExt = fileMime.includes('ogg') ? 'ogg' : fileMime.includes('mp4') ? 'mp4' : 'webm';
            const sttForm = new FormData();
            sttForm.append('file', req.file.buffer, {
                filename: `audio.${fileExt}`,
                contentType: fileMime,
            });
            sttForm.append('model', 'whisper-large-v3-turbo');

            let sttErr;
            for (const key of GROQ_KEYS) {
                try {
                    const sttRes = await axios.post('https://api.groq.com/openai/v1/audio/transcriptions', sttForm, {
                        headers: { 'Authorization': `Bearer ${key}`, ...sttForm.getHeaders() },
                    });
                    userText = sttRes.data.text?.trim();
                    break;
                } catch (e) { sttErr = e; console.error('[Voice] STT key failed:', e.message); }
            }
            if (!userText && sttErr) throw sttErr;
            console.log('[Voice] Transcribed:', userText);
        } else {
            console.log('[Voice] Received text directly:', userText);
        }

        if (!userText) return res.status(400).json({ error: 'Could not transcribe audio' });

        // Step 2: Groq LLM — generate AI response (with key fallback)
        const systemPrompt = context || 'You are a helpful AI tutor. Answer concisely in 2-3 sentences.';
        const aiText = await groqGenerate(systemPrompt, userText);
        console.log('[Voice] AI Response:', aiText);


        // Step 3: ElevenLabs TTS — convert AI response to speech and stream back
        const ttsRes = await axios.post(
            `https://api.elevenlabs.io/v1/text-to-speech/EXAVITQu4vr4xnSDxMaL/stream`,
            {
                text: aiText,
                model_id: 'eleven_flash_v2_5',
                voice_settings: { stability: 0.5, similarity_boost: 0.8 },
            },
            {
                headers: { 'xi-api-key': elKey, 'Content-Type': 'application/json' },
                responseType: 'stream',
            }
        );

        res.setHeader('Content-Type', 'audio/mpeg');
        res.setHeader('X-Transcript', encodeURIComponent(userText));
        res.setHeader('X-AI-Response', encodeURIComponent(aiText));
        ttsRes.data.pipe(res);

    } catch (error) {
        const detail = error.response?.data;
        console.error('[Voice] Error:', error.message, detail ? JSON.stringify(detail) : '');
        res.status(500).json({ error: 'Voice chat failed', detail });
    }
});

// --- HTTP SERVER (supports WebSocket upgrade) ---
const server = http.createServer(app);

// --- GEMINI LIVE API WEBSOCKET PROXY ---
const wss = new WebSocket.Server({ noServer: true });

// Gemini Live API endpoint (key stays server-side — never sent to browser)
const GEMINI_LIVE_WS_BASE = `wss://generativelanguage.googleapis.com/ws/google.ai.generativelanguage.v1beta.GenerativeService.BidiGenerateContent?key=`;

wss.on('connection', (clientWs, req) => {
    // Extract topic context from query param
    let topicContext = 'You are a helpful, encouraging personal AI tutor. Answer questions clearly and concisely.';
    try {
        const urlParams = new URLSearchParams(req.url.split('?')[1] || '');
        const rawContext = urlParams.get('context');
        if (rawContext) topicContext = decodeURIComponent(rawContext);
    } catch (e) {
        console.error('Failed to parse context param:', e.message);
    }

    const geminiWsUrl = `${GEMINI_LIVE_WS_BASE}${process.env.GEMINI_LIVE_API_KEY1}`;
    const geminiWs = new WebSocket(geminiWsUrl);

    geminiWs.on('open', () => {
        // Send setup message with system instruction (topic context)
        geminiWs.send(JSON.stringify({
            setup: {
                model: 'models/gemini-2.5-flash-native-audio-latest',
                generation_config: { response_modalities: ['AUDIO'] },
                system_instruction: {
                    parts: [{ text: topicContext }]
                },
            }
        }));
    });

    // Relay browser audio → Gemini
    clientWs.on('message', (data) => {
        try {
            const parsed = JSON.parse(data.toString());
            console.log(`[WS Proxy] Frontend -> Gemini:`, Object.keys(parsed));
            if (parsed.clientContent?.turns) {
                console.log(`[WS Proxy] Forwarding clientContent turn. Parts:`, parsed.clientContent.turns[0].parts.map(p => Object.keys(p)));
            }
        } catch (e) { /* ignore */ }

        if (geminiWs.readyState === WebSocket.OPEN) {
            geminiWs.send(data);
        }
    });

    // Relay Gemini response → browser
    geminiWs.on('message', (data) => {
        try {
            const parsed = JSON.parse(data.toString());
            if (!parsed.serverContent?.modelTurn) {
                console.log(`[WS Proxy] Gemini -> Frontend:`, Object.keys(parsed));
            }
        } catch (e) { /* ignore */ }

        if (clientWs.readyState === WebSocket.OPEN) {
            clientWs.send(data);
        }
    });

    geminiWs.on('close', () => {
        if (clientWs.readyState === WebSocket.OPEN) clientWs.close();
    });
    clientWs.on('close', () => {
        if (geminiWs.readyState === WebSocket.OPEN) geminiWs.close();
    });
    geminiWs.on('error', (e) => {
        console.error('Gemini WS error:', e.message);
        if (clientWs.readyState === WebSocket.OPEN) clientWs.close();
    });
    clientWs.on('error', (e) => {
        console.error('Client WS error:', e.message);
        if (geminiWs.readyState === WebSocket.OPEN) geminiWs.close();
    });
});

// Handle WebSocket upgrade requests
server.on('upgrade', (req, socket, head) => {
    if (req.url && req.url.startsWith('/live-proxy')) {
        wss.handleUpgrade(req, socket, head, (ws) => {
            wss.emit('connection', ws, req);
        });
    } else {
        socket.destroy();
    }
});

server.listen(port, () => {
    console.log(`Server running on port ${port}`);
    console.log(`WebSocket proxy available at ws://localhost:${port}/live-proxy`);
});