require('dotenv').config();
const WebSocket = require('ws');

const key = process.env.GEMINI_LIVE_API_KEY1 || process.env.GEMINI_API_KEY;
const ws = new WebSocket(`wss://generativelanguage.googleapis.com/ws/google.ai.generativelanguage.v1beta.GenerativeService.BidiGenerateContent?key=${key}`);

ws.on('open', () => {
  console.log('[Test] Connected to Gemini. Sending setup...');
  ws.send(JSON.stringify({
    setup: {
      model: 'models/gemini-2.5-flash-native-audio-latest',
      generation_config: { response_modalities: ['AUDIO'] }
    }
  }));
  
  setTimeout(() => {
    console.log('[Test] Sending realtimeInput...');
    // Create 1 second of random noise PCM data so VAD detects something
    const noisePcm = new Int16Array(16000); 
    for(let i=0; i<noisePcm.length; i++) noisePcm[i] = (Math.random() - 0.5) * 32767;
    const uint8 = new Uint8Array(noisePcm.buffer);
    const b64 = Buffer.from(uint8).toString('base64');

    ws.send(JSON.stringify({
      realtimeInput: {
        mediaChunks: [{ mimeType: 'audio/pcm;rate=16000', data: b64 }]
      }
    }));

    // Tell it the turn is complete
    // setTimeout(() => {
    //     ws.send(JSON.stringify({
    //         clientContent: { turnComplete: true }
    //     }));
    //     console.log('[Test] Sent turnComplete');
    // }, 500);

  }, 1000);
});

ws.on('message', (data) => {
    try {
        const parsed = JSON.parse(data.toString());
        if (parsed.serverContent?.modelTurn) {
            console.log('[Test] SUCCESS: Received modelTurn (audio response). Length:', data.length);
            process.exit(0);
        } else {
            console.log('[Test] Received JSON:', JSON.stringify(parsed).slice(0, 150));
        }
    } catch (e) {
        console.log('[Test] Raw non-JSON:', data.toString());
    }
});

ws.on('error', (e) => console.error('[Test] Error:', e));
ws.on('close', (code, reason) => {
    console.log(`[Test] Closed: ${code} ${reason}`);
    process.exit(1);
});
