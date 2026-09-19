require('dotenv').config();
const WebSocket = require('ws');

const key = process.env.GEMINI_LIVE_API_KEY1 || process.env.GEMINI_API_KEY;
if (!key) {
  console.error("No API key found in backend/.env!");
  process.exit(1);
}

const ws = new WebSocket(`wss://generativelanguage.googleapis.com/ws/google.ai.generativelanguage.v1beta.GenerativeService.BidiGenerateContent?key=${key}`);

ws.on('open', () => {
  console.log('Connected to Gemini WS');
  // Send setup
  ws.send(JSON.stringify({
    setup: {
      model: 'models/gemini-2.5-flash-native-audio-latest', // Testing this model
      generation_config: { response_modalities: ['AUDIO'] },
      system_instruction: {
        parts: [{ text: "Hello! Say hi." }]
      }
    }
  }));
  console.log('Sent setup message');
  
  // Request a turn completion immediately
  setTimeout(() => {
    ws.send(JSON.stringify({
        clientContent: {
            turns: [{ role: "user", parts: [{ text: "Please introduce yourself briefly." }] }],
            turnComplete: true
        }
    }));
    console.log('Sent prompt message');
  }, 1000);
});

ws.on('message', (data) => {
    try {
        const parsed = JSON.parse(data.toString());
        if (parsed.serverContent?.modelTurn) {
            console.log('Success! Received audio response chunk.');
            process.exit(0);
        } else {
            console.log('Received JSON:', JSON.stringify(parsed).slice(0, 300));
        }
    } catch (e) {
        console.log('Raw string:', data.toString());
    }
});

ws.on('error', (e) => {
    console.error('WS Error:', e.message);
});
ws.on('close', (code, reason) => {
    console.log(`WS Closed: Code ${code}, Reason: ${reason.toString()}`);
    process.exit(1);
});
