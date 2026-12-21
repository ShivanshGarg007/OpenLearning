require('dotenv').config();
const crypto = require('crypto');
const express = require('express');
const compression = require('compression');
const { createClient } = require('@supabase/supabase-js');
const cors = require('cors');
const bodyParser = require('body-parser');
const axios = require('axios');
const multer = require('multer');
const FormData = require('form-data');

// Every outbound call below shares this timeout so a hanging upstream (Groq/Gemini/
// ElevenLabs/Google/insights-ai) can't tie up a request indefinitely.
const axiosClient = axios.create({ timeout: 20000 });

const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 15 * 1024 * 1024 } });

const app = express();
const port = process.env.PORT || 3000;

// Middleware
app.use(compression()); // gzip JSON responses (quiz/flashcards/roadmap payloads can be sizable)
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
const model = genAI.getGenerativeModel({ model: 'gemini-3.6-flash' });
const proModel = genAI.getGenerativeModel({ model: 'gemini-3.8-flash' });
const quizModel = genAI.getGenerativeModel({
    model: 'gemini-3.6-flash',
    generationConfig: {
        responseMimeType: 'application/json',
        temperature: 0.4,
    },
});

// Groq fallback: tries GROQ_API_KEY then GROQ_API_KEY1 via OpenAI-compatible API
const GROQ_KEYS = [process.env.GROQ_API_KEY, process.env.GROQ_API_KEY1].filter(Boolean);
async function groqGenerate(systemPrompt, userPrompt, json = false, maxTokens = 4096) {
    let lastErr;
    for (const key of GROQ_KEYS) {
        try {
            const body = {
                model: 'openai/gpt-oss-120b',
                messages: [
                    { role: 'system', content: systemPrompt },
                    { role: 'user', content: userPrompt },
                ],
                temperature: 0.4,
                max_tokens: maxTokens,
            };
            if (json) body.response_format = { type: 'json_object' };
            const r = await axiosClient.post('https://api.groq.com/openai/v1/chat/completions', body, {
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

async function insightsAiGenerate(systemPrompt, userPrompt, json = false) {
    try {
        let fullPrompt = `${systemPrompt}\n\n${userPrompt}`;
        if (json) {
            fullPrompt += '\n\nIMPORTANT: Return ONLY valid JSON. Do NOT wrap in markdown formatting or any other text.';
        }
        const response = await axiosClient.post(
            'https://insights-ai.info/api/apps/6960af55d740f6d891a60e24/integration-endpoints/Core/InvokeLLM',
            { prompt: fullPrompt, model: "gemini_3_8_flash" },
            { headers: { 'Content-Type': 'application/json', 'x-app-id': '6960af55d740f6d891a60e24' } }
        );
        return response.data;
    } catch (e) {
        console.error('[InsightsAI] failed:', e.message);
        throw e;
    }
}

// generateContent with InsightsAI -> Gemini -> Groq fallback
async function generateWithFallback(geminiModel, prompt, json = false, maxTokens = 4096) {
    const sys = json
        ? 'Return ONLY valid JSON matching the exact format requested.'
        : 'You are a strict educational assistant. Follow all instructions provided in the prompt precisely.';
    
    try {
        return await insightsAiGenerate(sys, prompt, json);
    } catch (insightsErr) {
        console.error('[InsightsAI] failed, trying Gemini:', insightsErr.message);
        try {
            const result = await geminiModel.generateContent(prompt);
            return result.response.text();
        } catch (geminiErr) {
            console.error('[Gemini] failed, trying Groq:', geminiErr.message);
            try {
                return await groqGenerate(sys, prompt, json, maxTokens);
            } catch (groqErr) {
                console.error('[Groq] failed too:', groqErr.message);
                throw groqErr;
            }
        }
    }
}


// Shared "stay on syllabus" tutor prompt — used by both /api/chat and /api/voice-chat.
// A past bug came from this guardrail drifting out of sync between duplicated copies,
// so it lives in one place and each caller only supplies what actually differs.
function buildStrictTutorPrompt({ courseContext, question, refusalPhrase, answerStyle }) {
    return `You are a STRICT and focused AI tutor for a student studying the following course.

COURSE OUTLINE / CONTEXT:
${courseContext}

CRITICAL INSTRUCTION:
Your primary directive is to ONLY answer questions directly related to the Course Outline above.
If the user asks a question that is NOT related to the course syllabus, topics, or general domain of the Course Context, you MUST decline to answer.

Examples of off-topic questions if the course is about Data Structures:
- "What is the French Revolution?" -> Refuse
- "How do I bake a cake?" -> Refuse
- "Who won the World Cup?" -> Refuse

If the question is out of scope, respond EXACTLY with this phrasing and nothing else:
"${refusalPhrase}"

If the question IS in scope, ${answerStyle}

Student Question: ${question}

Answer:`;
}

// --- ROUTES ---

// Health Check for UptimeRobot — also pings Supabase DB to keep it awake
app.get('/health', async (req, res) => {
    const { error, count } = await supabase.from('User').select('id', { count: 'exact', head: true });
    if (error) {
        return res.status(500).json({ status: 'error', service: 'backend', db: 'down', message: error.message });
    }
    res.status(200).json({ status: 'ok', service: 'backend', db: 'up', userCount: count, timestamp: new Date().toISOString() });
});

// 1. Email/Password Signup
app.post('/auth/signup', async (req, res) => {
    try {
        const { email, password } = req.body;
        const { data, error } = await supabase.auth.signUp({ email, password });
        if (error) return res.status(400).json({ error: error.message });
        res.status(200).json({ user: data.user, session: data.session });
    } catch (error) {
        console.error('Signup error:', error);
        res.status(500).json({ error: 'Signup failed' });
    }
});

// 2. Email/Password Login
app.post('/auth/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        const { data, error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) return res.status(401).json({ error: error.message });
        res.status(200).json({ user: data.user, session: data.session });
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ error: 'Login failed' });
    }
});

// 3. Social Login Provider URL Generator
app.get('/auth/oauth/:provider', async (req, res) => {
    try {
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
    } catch (error) {
        console.error('OAuth URL generation error:', error);
        res.status(500).json({ error: 'Failed to generate OAuth URL' });
    }
});

// 4. Chatbot — Answer questions about the course roadmap topics
app.post('/api/chat', requireSupabaseUser, async (req, res) => {
    try {
        const { context, question } = req.body;

        if (!question) {
            return res.status(400).json({ error: 'Question is required' });
        }

        const courseContext = context || 'a general learning course';

        const fullPrompt = buildStrictTutorPrompt({
            courseContext,
            question,
            refusalPhrase: 'I can only help with topics related to your current course. Your question seems to be outside this scope.',
            answerStyle: 'answer it clearly, educationally, and concisely.',
        });

        const answer = await generateWithFallback(model, fullPrompt);

        res.status(200).json({ answer });
    } catch (error) {
        console.error('Chat error:', error);
        res.status(500).json({ error: 'Failed to process chat request' });
    }
});

// 5. Quiz Generator — Generate 5 questions based on topic title
app.post('/api/quiz/generate', requireSupabaseUser, async (req, res) => {
    try {
        const { topicTitle } = req.body;

        if (!topicTitle) {
            return res.status(400).json({ error: 'Topic title is required' });
        }

        const fullPrompt = `You are an expert educational assessment designer. Create 5 high-quality, academic-level multiple choice questions about: "${topicTitle}".

REQUIREMENTS:
1. Questions should test understanding, not just memorization.
2. Each question should have 4 options (A, B, C, D).
3. Clearly mark the correct answer.
4. Provide a brief explanation for why the correct answer is right (1-2 sentences).
5. Make questions progressively challenging.

Return ONLY this exact JSON format, no other text:
{"questions":[{"id":1,"question":"Question text?","options":["Option A","Option B","Option C","Option D"],"correctAnswer":"A","explanation":"Why this is correct."}]}

Generate exactly 5 questions now:`;

        const responseText = await generateWithFallback(quizModel, fullPrompt, true);

        let quizData;
        try {
            const jsonText = responseText.replace(/^```(?:json)?\s*|\s*```$/g, '').trim();
            quizData = JSON.parse(jsonText);
        } catch (parseError) {
            console.error('Invalid quiz JSON:', parseError.message);
            return res.status(502).json({ error: 'The AI returned an invalid quiz. Please try again.' });
        }

        const questions = Array.isArray(quizData.questions)
            ? quizData.questions
                .filter(q => (
                    q &&
                    typeof q.question === 'string' &&
                    Array.isArray(q.options) &&
                    q.options.length === 4 &&
                    ['A', 'B', 'C', 'D'].includes(String(q.correctAnswer).toUpperCase())
                ))
                .slice(0, 5)
                .map((q, index) => ({
                    id: q.id || index + 1,
                    question: q.question.trim(),
                    options: q.options.map(o => String(o).trim()),
                    correctAnswer: String(q.correctAnswer).toUpperCase(),
                    explanation: String(q.explanation || 'Review the topic for the answer.').trim(),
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

// 5b. Interview Questions Generator
app.post('/api/interview-questions/generate', requireSupabaseUser, async (req, res) => {
    try {
        const { topicTitle, isDSA } = req.body;

        if (!topicTitle) {
            return res.status(400).json({ error: 'Topic title is required' });
        }

        const dsaRequirement = isDSA ? '\n4. Since this is a DSA topic, include a relevant LeetCode link for the question if applicable (e.g. "https://leetcode.com/problems/...").' : '';
        const dsaJson = isDSA ? ',"leetcodeLink":"https://leetcode.com/problems/..."' : '';

        const fullPrompt = `You are an expert technical interviewer. Generate 5 to 7 highly-asked interview questions specifically related to the topic: "${topicTitle}".

REQUIREMENTS:
1. Questions must be common in technical interviews.
2. Provide a clear, detailed, and optimal answer for each question.
3. Include both theoretical and coding/algorithmic questions if applicable.${dsaRequirement}

Return ONLY this exact JSON format, no other text:
{"questions":[{"id":1,"question":"Question text?","answer":"Detailed answer."${dsaJson}}]}

Generate questions now:`;

        const responseText = await generateWithFallback(quizModel, fullPrompt, true);

        let data;
        try {
            const jsonText = responseText.replace(/^```(?:json)?\s*|\s*```$/g, '').trim();
            data = JSON.parse(jsonText);
        } catch (parseError) {
            console.error('Invalid interview questions JSON:', parseError.message);
            return res.status(502).json({ error: 'The AI returned invalid format. Please try again.' });
        }

        const questions = Array.isArray(data.questions)
            ? data.questions
                .filter(q => (
                    q &&
                    typeof q.question === 'string' &&
                    typeof q.answer === 'string'
                ))
                .slice(0, 7)
                .map((q, index) => ({
                    id: q.id || index + 1,
                    question: q.question.trim(),
                    answer: q.answer.trim(),
                    leetcodeLink: q.leetcodeLink ? String(q.leetcodeLink).trim() : undefined,
                }))
            : [];

        if (questions.length === 0) {
            return res.status(502).json({ error: 'The AI returned no usable questions. Please try again.' });
        }

        res.status(200).json({ questions });
    } catch (error) {
        console.error('Interview questions error:', error);
        res.status(500).json({ error: 'Failed to generate interview questions' });
    }
});

// 6. Flashcard Generator — Generate flashcards based on topic title
app.post('/api/flashcards/generate', requireSupabaseUser, async (req, res) => {
    try {
        const { topicTitle } = req.body;

        if (!topicTitle) {
            return res.status(400).json({ error: 'Topic title is required' });
        }

        const fullPrompt = `You are an expert educational content creator. Generate 8 to 12 high-quality flashcards about: "${topicTitle}". Each flashcard should help a student memorize and understand key concepts.

REQUIREMENTS:
1. The "front" should be a clear question, term, or concept prompt.
2. The "back" should be a concise but complete answer or explanation (2-4 sentences max).
3. Assign a difficulty level to each card: "easy", "medium", or "hard".
4. Cover the most important concepts for this topic.
5. Make flashcards progressively more challenging.
6. Include a mix of definition-style, concept-understanding, and application-style cards.

Return ONLY this exact JSON format, no other text:
{"flashcards":[{"id":1,"front":"Question on front","back":"Answer on back","difficulty":"easy"}]}

Generate 8 to 12 flashcards now:`;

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
app.post('/api/study-guide/generate', requireSupabaseUser, async (req, res) => {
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
app.post('/api/voice-chat', requireSupabaseUser, upload.single('audio'), async (req, res) => {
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
                    const sttRes = await axiosClient.post('https://api.groq.com/openai/v1/audio/transcriptions', sttForm, {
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

        // Step 2: AI Response generation (using pro model for high reasoning)
        // Keep context short + cap output: voice is 2-3 sentences, not an essay
        const rawContext = context || '';
        const trimmedContext = rawContext.slice(0, 600);
        const courseContext = trimmedContext || 'a general learning course';
        const fullPrompt = buildStrictTutorPrompt({
            courseContext,
            question: userText,
            refusalPhrase: 'I can only help with topics related to your current course.',
            answerStyle: 'keep your answer conversational, educational, and strictly 2-3 sentences max.',
        });
        const aiText = await generateWithFallback(proModel, fullPrompt, false, 300);
        console.log('[Voice] AI Response:', aiText);



        // Step 3: ElevenLabs TTS — convert AI response to speech and stream back
        const ttsRes = await axiosClient.post(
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
        res.status(500).json({ error: 'Voice chat failed' });
    }
});

// --- GOOGLE CALENDAR (lifetime access via server-held refresh token) ---
// Reuses the same Google OAuth client as Supabase login (Client_ID/Client_Secret),
// just with its own redirect_uri + offline access so we get a refresh_token
// Supabase's own provider_token flow never gives us.
const GOOGLE_TOKEN_URL = 'https://oauth2.googleapis.com/token';
const GOOGLE_CALENDAR_REDIRECT_URI = `${(process.env.BACKEND_URL || `http://localhost:${port}`)}/auth/google-calendar/callback`;
// RLS on google_calendar_tokens blocks the anon key (by design, since it's public in the
// frontend bundle) — these refresh-token reads/writes need the secret service_role key.
if (!process.env.SUPABASE_SERVICE_ROLE_KEY) {
    console.error('FATAL: SUPABASE_SERVICE_ROLE_KEY is not set — calendar token storage will fail RLS checks.');
}
const supabaseAdmin = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_KEY);

async function requireSupabaseUser(req, res, next) {
    const token = (req.headers.authorization || '').replace(/^Bearer\s+/i, '');
    if (!token) return res.status(401).json({ error: 'Missing Authorization bearer token' });
    const { data, error } = await supabase.auth.getUser(token);
    if (error || !data?.user) return res.status(401).json({ error: 'Invalid or expired session' });
    req.userId = data.user.id;
    next();
}

// The OAuth `state` param round-trips through Google, so it must be tamper-proof —
// otherwise a forged state could bind an attacker's refresh_token to a victim's user_id.
// Reuses Client_Secret (already a backend-only secret) instead of adding a new env var.
const STATE_SECRET = process.env.Client_Secret;
function signState(payload) {
    const json = Buffer.from(JSON.stringify(payload)).toString('base64url');
    const sig = crypto.createHmac('sha256', STATE_SECRET).update(json).digest('base64url');
    return `${json}.${sig}`;
}
function verifyState(state) {
    const [json, sig] = String(state || '').split('.');
    if (!json || !sig) return null;
    const expected = crypto.createHmac('sha256', STATE_SECRET).update(json).digest('base64url');
    const sigBuf = Buffer.from(sig);
    const expectedBuf = Buffer.from(expected);
    if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) return null;
    try {
        return JSON.parse(Buffer.from(json, 'base64url').toString('utf8'));
    } catch {
        return null;
    }
}

function isAllowedReturnTo(url) {
    try {
        return new URL(url).origin === new URL(process.env.FRONTEND_URL || 'http://localhost:5173').origin;
    } catch {
        return false;
    }
}

// Short-lived, one-time ticket so the real Supabase access token never has to travel in a
// URL (browser history / server access logs / Referer headers) during the redirect-based
// OAuth kickoff below.
// ponytail: in-memory + single-instance, resets on restart. Move to Redis/DB if the
// backend ever runs more than one instance.
const calendarConnectTickets = new Map();
function issueCalendarTicket(userId) {
    const ticket = crypto.randomBytes(24).toString('hex');
    calendarConnectTickets.set(ticket, { userId, expires: Date.now() + 2 * 60 * 1000 });
    return ticket;
}
function consumeCalendarTicket(ticket) {
    const entry = calendarConnectTickets.get(ticket);
    calendarConnectTickets.delete(ticket);
    if (!entry || entry.expires < Date.now()) return null;
    return entry.userId;
}

// 9a0. Mint a ticket for the redirect-based consent flow below (keeps the real session
// token out of the URL).
app.post('/auth/google-calendar/ticket', requireSupabaseUser, (req, res) => {
    res.status(200).json({ ticket: issueCalendarTicket(req.userId) });
});

// 9a. Start Google Calendar consent (offline access, so we get a refresh_token)
app.get('/auth/google-calendar/connect', async (req, res) => {
    const userId = consumeCalendarTicket(req.query.ticket);
    if (!userId) return res.status(401).json({ error: 'Invalid or expired ticket' });

    const requestedReturnTo = typeof req.query.return_to === 'string' ? req.query.return_to : '';
    const returnTo = isAllowedReturnTo(requestedReturnTo) ? requestedReturnTo : (process.env.FRONTEND_URL || 'http://localhost:5173');

    const state = signState({ userId, returnTo });
    const authUrl = new URL('https://accounts.google.com/o/oauth2/v2/auth');
    authUrl.searchParams.set('client_id', process.env.Client_ID);
    authUrl.searchParams.set('redirect_uri', GOOGLE_CALENDAR_REDIRECT_URI);
    authUrl.searchParams.set('response_type', 'code');
    authUrl.searchParams.set('scope', 'https://www.googleapis.com/auth/calendar.events');
    authUrl.searchParams.set('access_type', 'offline');
    authUrl.searchParams.set('prompt', 'consent'); // forces a refresh_token every time
    authUrl.searchParams.set('state', state);

    res.redirect(authUrl.toString());
});

// 9b. Google redirects here with a code; exchange it for a refresh_token and store it
app.get('/auth/google-calendar/callback', async (req, res) => {
    const { code, state } = req.query;
    const parsedState = verifyState(state);
    if (!parsedState) return res.status(400).send('Invalid or tampered state');
    const { userId, returnTo } = parsedState;

    try {
        const { data: tokenData } = await axiosClient.post(GOOGLE_TOKEN_URL, new URLSearchParams({
            code,
            client_id: process.env.Client_ID,
            client_secret: process.env.Client_Secret,
            redirect_uri: GOOGLE_CALENDAR_REDIRECT_URI,
            grant_type: 'authorization_code',
        }));

        if (!tokenData.refresh_token) {
            // Happens if the user already granted consent before without `prompt=consent` sticking.
            throw new Error('Google did not return a refresh_token. Revoke access at https://myaccount.google.com/permissions and try again.');
        }

        const { error: upsertError } = await supabaseAdmin
            .from('google_calendar_tokens')
            .upsert({ user_id: userId, refresh_token: tokenData.refresh_token, updated_at: new Date().toISOString() });
        if (upsertError) throw upsertError;

        res.redirect(`${returnTo}${returnTo.includes('?') ? '&' : '?'}calendar_import=1`);
    } catch (error) {
        console.error('[Calendar] OAuth callback failed:', error.response?.data || error.message);
        res.redirect(`${returnTo}${returnTo.includes('?') ? '&' : '?'}calendar_error=1`);
    }
});

// 9c. Create calendar events using the stored refresh_token — frontend never sees a Google token
app.post('/api/calendar/events', requireSupabaseUser, async (req, res) => {
    const { events } = req.body;
    if (!Array.isArray(events) || events.length === 0) {
        return res.status(400).json({ error: 'events[] is required' });
    }

    const { data: tokenRow, error: lookupError } = await supabaseAdmin
        .from('google_calendar_tokens')
        .select('refresh_token')
        .eq('user_id', req.userId)
        .maybeSingle();
    if (lookupError) return res.status(500).json({ error: lookupError.message });
    if (!tokenRow) return res.status(428).json({ error: 'not_connected' });

    let accessToken;
    try {
        const { data: tokenData } = await axiosClient.post(GOOGLE_TOKEN_URL, new URLSearchParams({
            refresh_token: tokenRow.refresh_token,
            client_id: process.env.Client_ID,
            client_secret: process.env.Client_Secret,
            grant_type: 'refresh_token',
        }));
        accessToken = tokenData.access_token;
    } catch (error) {
        // invalid_grant = refresh_token was revoked by the user in their Google account; must reconnect.
        if (error.response?.data?.error === 'invalid_grant') {
            await supabaseAdmin.from('google_calendar_tokens').delete().eq('user_id', req.userId);
            return res.status(428).json({ error: 'not_connected' });
        }
        console.error('[Calendar] Refresh-token exchange failed:', error.response?.data || error.message);
        return res.status(502).json({ error: 'Failed to refresh Google access token' });
    }

    // Promise.allSettled (not a loop that aborts on the first failure) so one bad event
    // doesn't hide the fact that the others before it already landed in the user's calendar.
    const results = await Promise.allSettled(events.map(event =>
        axiosClient.post('https://www.googleapis.com/calendar/v3/calendars/primary/events', event, {
            headers: { Authorization: `Bearer ${accessToken}`, 'Content-Type': 'application/json' },
        })
    ));
    const created = results.filter(r => r.status === 'fulfilled').length;
    const failed = results.length - created;
    if (failed > 0) {
        const firstFailure = results.find(r => r.status === 'rejected');
        console.error('[Calendar] Some events failed to create:', firstFailure.reason?.response?.data || firstFailure.reason?.message);
    }
    if (created === 0) {
        return res.status(502).json({ error: 'Failed to create calendar events' });
    }
    res.status(200).json({ success: true, created, failed });
});

// 404 + global error handler (must be registered last)
app.use((req, res) => res.status(404).json({ error: 'Not found' }));
app.use((err, req, res, next) => {
    console.error('[Unhandled]', err);
    res.status(500).json({ error: 'Internal server error' });
});

// Guarded so `require('./server')` from a test file doesn't also bind a real port.
if (require.main === module) {
    app.listen(port, () => {
        console.log(`Server running on port ${port}`);
    });
}

module.exports = app;