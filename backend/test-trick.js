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
    // Send 1 second of random noise PCM data so VAD detects something
    const noisePcm = new Int16Array(16000); 
    for(let i=0; i<noisePcm.length; i++) noisePcm[i] = (Math.random() - 0.5) * 32767;
    const uint8 = new Uint8Array(noisePcm.buffer);
    const b64 = Buffer.from(uint8).toString('base64');

    ws.send(JSON.stringify({
      realtimeInput: {
        mediaChunks: [{ mimeType: 'audio/pcm;rate=16000', data: b64 }]
      }
    }));
  }, 1000);

  setTimeout(() => {
    ws.send(JSON.stringify({
      clientContent: {
        turns: [{ role: 'user', parts: [{ text: " " }] }],
        turnComplete: true
      }
    }));
    console.log('[Test] Sent turnComplete with empty text part');
  }, 2000);
});

ws.on('message', (data) => console.log('Received:', JSON.parse(data.toString())));
ws.on('error', (e) => console.error(e));
ws.on('close', (code, reason) => console.log(`Closed: ${code} ${reason}`));
