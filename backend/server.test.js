const request = require('supertest');
const app = require('./server');

// Regression test for the "every AI route was unauthenticated" finding from the audit —
// these endpoints proxy billed third-party APIs (Gemini/Groq/ElevenLabs), so an auth gap
// here is a cost/abuse bug, not just a correctness one.
describe('AI generation routes require a Supabase bearer token', () => {
    const jsonRoutes = [
        ['/api/chat', { question: 'What is a variable?' }],
        ['/api/quiz/generate', { topicTitle: 'Variables' }],
        ['/api/interview-questions/generate', { topicTitle: 'Variables' }],
        ['/api/flashcards/generate', { topicTitle: 'Variables' }],
        ['/api/study-guide/generate', { transcription: 'text', topicTitle: 'Variables' }],
    ];

    test.each(jsonRoutes)('%s rejects a request with no Authorization header', async (path, body) => {
        const res = await request(app).post(path).send(body);
        expect(res.status).toBe(401);
    });

    test('/api/voice-chat rejects a request with no Authorization header', async () => {
        const res = await request(app).post('/api/voice-chat');
        expect(res.status).toBe(401);
    });

    test('/api/calendar/events rejects a request with no Authorization header', async () => {
        const res = await request(app).post('/api/calendar/events').send({ events: [] });
        expect(res.status).toBe(401);
    });
});
