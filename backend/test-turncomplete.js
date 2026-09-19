require('dotenv').config();
const WebSocket = require('ws');

const key = process.env.GEMINI_LIVE_API_KEY1 || process.env.GEMINI_API_KEY;
const ws = new WebSocket(`wss://generativelanguage.googleapis.com/ws/google.ai.generativelanguage.v1beta.GenerativeService.BidiGenerateContent?key=${key}`);

ws.on('open', () => {
  ws.send(JSON.stringify({
    setup: {
      model: 'models/gemini-2.5-flash-native-audio-latest',
      generation_config: { response_modalities: ['AUDIO'] }
    }
  }));
  
  setTimeout(() => {
    ws.send(JSON.stringify({
      clientContent: { turns: [], turnComplete: true }
    }));
    console.log('[Test] Sent turnComplete with empty turns');
  }, 1000);
});

ws.on('message', (data) => console.log('Received:', JSON.parse(data.toString())));
ws.on('error', (e) => console.error(e));
ws.on('close', (code, reason) => console.log(`Closed: ${code} ${reason}`));
