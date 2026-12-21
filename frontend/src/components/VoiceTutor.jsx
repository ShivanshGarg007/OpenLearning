import { useEffect, useRef, useState, useCallback } from 'react';
import { Mic, Square, X, Sparkles } from 'lucide-react';
import { Lottie } from 'lottie-react';
import { motion, AnimatePresence } from 'framer-motion';
import aiBlob from '../assets/ai-blob.json';
import { getAuthHeader } from '@/lib/api';

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:3000';

const STATUS_LABEL = {
  idle: 'Ready',
  recording: 'Listening...',
  processing: 'Thinking...',
  speaking: 'Speaking...',
  error: 'Something went wrong',
};

const LOTTIE_SPEED = { idle: 0.4, recording: 1.0, processing: 0.5, speaking: 1.2, error: 0.2 };

const GLOW = {
  idle: { r: 68, g: 161, b: 148, base: 0.12 },
  recording: { r: 83, g: 125, b: 150, base: 0.35 },
  processing: { r: 68, g: 161, b: 148, base: 0.20 },
  speaking: { r: 83, g: 125, b: 150, base: 0.40 },
  error: { r: 220, g: 38, b: 38, base: 0.18 },
};

const BARS = [0.3, 0.6, 1.0, 0.6, 0.3, 0.5, 0.8, 0.5, 0.3, 0.6];

export default function VoiceTutor({ onClose }) {
  const [status, setStatus] = useState('idle');
  const [transcript, setTranscript] = useState('');
  const [aiResponse, setAiResponse] = useState('');
  const [amplitude, setAmplitude] = useState(0);

  const mediaRecRef = useRef(null);
  const chunksRef = useRef([]);
  const audioRef = useRef(null);
  const audioCtxRef = useRef(null);
  const analyserRef = useRef(null);
  const rafRef = useRef(null);
  const ampRef = useRef(0);

  let topicInfo = {};
  try {
    topicInfo = JSON.parse(localStorage.getItem('current_topic') || '{}');
  } catch {
    topicInfo = {};
  }

  // Audio analysis
  const startAnalysis = useCallback((ctx, source) => {
    const analyser = ctx.createAnalyser();
    analyser.fftSize = 256;
    source.connect(analyser);
    analyserRef.current = analyser;
    const data = new Uint8Array(analyser.frequencyBinCount);
    const tick = () => {
      analyser.getByteFrequencyData(data);
      const raw = data.reduce((a, b) => a + b, 0) / data.length / 128;
      ampRef.current = 0.75 * ampRef.current + 0.25 * Math.min(raw, 1);
      setAmplitude(+ampRef.current.toFixed(3));
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
  }, []);

  const stopAnalysis = useCallback(() => {
    cancelAnimationFrame(rafRef.current);
    analyserRef.current = null;
    ampRef.current = 0;
    setAmplitude(0);
    if (audioCtxRef.current?.state !== 'closed') audioCtxRef.current?.close().catch(() => { });
    audioCtxRef.current = null;
  }, []);

  useEffect(() => () => {
    audioRef.current?.pause();
    if (mediaRecRef.current?.state === 'recording') mediaRecRef.current.stop();
    stopAnalysis();
  }, [stopAnalysis]);

  const buildContext = () => {
    const t = topicInfo?.topic;
    const r = topicInfo?.roadmap;
    if (!t) return '';
    if (!r) return `Topic: "${t.title}". Answer in 2-3 sentences.`;
    
    const modules = (r.modules || []).map(m =>
      `${m.module_title}: ${(m.topics || []).map(topic => topic.title).join(', ')}`
    ).join(' | ');
    return `Course: ${r.course_title}. Modules — ${modules}\nTopic: "${t.title}". Answer in 2-3 sentences.`;
  };

  const mimeTypeRef = useRef('audio/webm');

  const startRecording = async () => {
    setStatus('recording');
    setTranscript('');
    setAiResponse('');
    chunksRef.current = [];
    audioRef.current?.pause();
    stopAnalysis();
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const ctx = new AudioContext();
      audioCtxRef.current = ctx;
      startAnalysis(ctx, ctx.createMediaStreamSource(stream));

      // Pick the first supported mimeType — ElevenLabs accepts webm, mp4, ogg
      const preferred = ['audio/webm;codecs=opus', 'audio/webm', 'audio/ogg;codecs=opus', 'audio/mp4'];
      const mimeType = preferred.find(t => MediaRecorder.isTypeSupported(t)) || '';
      mimeTypeRef.current = mimeType || 'audio/webm';

      const mr = new MediaRecorder(stream, mimeType ? { mimeType } : {});
      mr.ondataavailable = (e) => { if (e.data.size > 0) chunksRef.current.push(e.data); };
      mr.start(100);
      mediaRecRef.current = mr;
    } catch {
      setStatus('error');
    }
  };

  const stopRecording = async () => {
    const mr = mediaRecRef.current;
    if (!mr) return;
    setStatus('processing');
    stopAnalysis();
    await new Promise((res) => { mr.onstop = () => { mr.stream.getTracks().forEach(t => t.stop()); res(); }; mr.stop(); });
    mediaRecRef.current = null;
    try {
      const mime = mimeTypeRef.current;
      const ext = mime.includes('ogg') ? 'ogg' : mime.includes('mp4') ? 'mp4' : 'webm';
      const form = new FormData();
      form.append('audio', new Blob(chunksRef.current, { type: mime }), `rec.${ext}`);
      form.append('context', buildContext());
      const res = await fetch(`${BACKEND_URL}/api/voice-chat`, { method: 'POST', headers: await getAuthHeader(), body: form });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      setTranscript(decodeURIComponent(res.headers.get('X-Transcript') || ''));
      setAiResponse(decodeURIComponent(res.headers.get('X-AI-Response') || ''));
      const url = URL.createObjectURL(await res.blob());
      const audio = new Audio(url);
      audio.crossOrigin = 'anonymous';
      audioRef.current = audio;
      const ctx = new AudioContext();
      audioCtxRef.current = ctx;
      const src = ctx.createMediaElementSource(audio);
      src.connect(ctx.destination);
      startAnalysis(ctx, src);
      setStatus('speaking');
      audio.onended = () => { setStatus('idle'); stopAnalysis(); URL.revokeObjectURL(url); };
      audio.onerror = () => { setStatus('idle'); stopAnalysis(); };
      audio.play();
    } catch (err) {
      console.error('[VoiceTutor]', err);
      setStatus('error');
      stopAnalysis();
    }
  };

  const g = GLOW[status];
  const glowOpacity = Math.min(g.base + amplitude * 0.45, 0.85);
  const glowSize = 160 + amplitude * 100;
  const waveActive = status === 'recording' || status === 'speaking';
  const waveColor = status === 'speaking' ? '#44A194' : '#537D96';

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-md z-50 flex items-center justify-center p-4 sm:p-6">
      <motion.div
        initial={{ scale: 0.96, opacity: 0, y: 10 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.96, opacity: 0, y: 10 }}
        transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
        className="bg-[#F4F0E4] rounded-[24px] w-full max-w-lg shadow-2xl overflow-hidden border border-[#E5E1D6] flex flex-col max-h-[90vh]"
      >
        <div className="p-6 sm:p-8 flex flex-col gap-6">

          {/* Header */}
          <div className="flex justify-between items-start shrink-0">
            <div>
              <h2 className="font-serif text-2xl font-light text-[#1a1a1a] tracking-tight">Interactive Tutor</h2>
              <p className="text-sm text-[#525252] mt-1 max-w-[280px] truncate">
                {topicInfo?.topic?.title || topicInfo?.roadmap?.course_title || 'General Discussion'}
              </p>
            </div>
            <button onClick={onClose} aria-label="Close" className="text-[#888078] hover:text-[#1a1a1a] p-2 -mr-2 -mt-2 rounded-full hover:bg-black/5 transition-colors">
              <X size={20} />
            </button>
          </div>

          {/* Avatar Stage */}
          <div className="relative flex flex-col items-center justify-center rounded-[20px] bg-white border border-[#E5E1D6] overflow-hidden shrink-0 shadow-sm" style={{ height: 320 }}>
            {/* Glow */}
            <div
              className="absolute rounded-full pointer-events-none"
              style={{
                width: glowSize * 1.5, height: glowSize * 1.5,
                background: `radial-gradient(circle, rgba(${g.r},${g.g},${g.b},${glowOpacity.toFixed(2)}) 0%, transparent 65%)`,
                filter: 'blur(24px)',
                transition: 'width 0.25s ease-out, height 0.25s ease-out',
              }}
            />

            {/* Lottie */}
            <div className="relative z-10" style={{ width: 240, height: 240 }}>
              <Lottie
                src={aiBlob}
                loop
                autoplay
                speed={LOTTIE_SPEED[status] ?? 0.4}
              />
            </div>

            {/* Status pill */}
            <div className="absolute bottom-4 z-20">
              <AnimatePresence mode="wait">
                <motion.span
                  key={status}
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.15 }}
                  className="text-xs uppercase tracking-widest font-semibold px-4 py-1.5 rounded-full bg-white/90 backdrop-blur-md text-[#537D96] border border-[#537D96]/10 shadow-[0_2px_8px_rgba(0,0,0,0.04)]"
                >
                  {STATUS_LABEL[status]}
                </motion.span>
              </AnimatePresence>
            </div>
          </div>

          {/* Transcript / Conversation */}
          {(transcript || aiResponse) && (
            <div className="overflow-y-auto max-h-[240px] pr-2 space-y-4 scrollbar-thin scrollbar-thumb-slate-200">
              <AnimatePresence>
                {transcript && (
                  <motion.div
                    initial={{ opacity: 0, x: 10, height: 0 }}
                    animate={{ opacity: 1, x: 0, height: 'auto' }}
                    className="flex flex-col items-end"
                  >
                    <span className="text-[10px] uppercase tracking-widest text-[#888078] mb-1.5 mr-1">You</span>
                    <div className="bg-[#537D96] text-white px-4 py-2.5 rounded-2xl rounded-tr-sm max-w-[85%] text-[15px] leading-relaxed shadow-sm">
                      {transcript}
                    </div>
                  </motion.div>
                )}
                {aiResponse && (
                  <motion.div
                    initial={{ opacity: 0, x: -10, height: 0 }}
                    animate={{ opacity: 1, x: 0, height: 'auto' }}
                    className="flex flex-col items-start mt-4"
                  >
                    <span className="text-[10px] uppercase tracking-widest text-[#44A194] mb-1.5 ml-1">Tutor</span>
                    <div className="bg-white border border-[#E5E1D6] text-[#1a1a1a] px-4 py-2.5 rounded-2xl rounded-tl-sm max-w-[90%] text-[15px] leading-relaxed shadow-sm">
                      {aiResponse}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )}

          {/* Controls Area */}
          <div className="shrink-0 flex flex-col gap-4 pt-2">

            {/* Waveform */}
            <div className="flex items-center justify-center gap-1.5" style={{ height: 24 }}>
              {BARS.map((rel, i) => {
                const h = waveActive ? Math.max(4, rel * amplitude * 24) + 4 : 3;
                return (
                  <motion.div
                    key={i}
                    animate={{ height: h, opacity: waveActive ? 0.7 + amplitude * 0.3 : 0.2 }}
                    transition={{ duration: 0.08, ease: 'easeOut' }}
                    style={{ width: 3, borderRadius: 99, background: waveColor, flexShrink: 0 }}
                  />
                );
              })}
            </div>

            {status === 'recording' ? (
              <button onClick={stopRecording} className="w-full bg-[#dc2626] hover:bg-[#b91c1c] text-white py-4 rounded-xl font-medium text-[15px] flex items-center justify-center gap-2 transition-all shadow-sm">
                <Square size={18} fill="currentColor" /> Stop Recording
              </button>
            ) : (
              <button
                onClick={startRecording}
                disabled={status === 'processing' || status === 'speaking'}
                className="w-full bg-[#537D96] hover:bg-[#456b82] text-white py-4 rounded-xl font-medium text-[15px] flex items-center justify-center gap-2 transition-all shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Mic size={18} /> {status === 'error' ? 'Try Again' : 'Ask a Question'}
              </button>
            )}
          </div>

        </div>
      </motion.div>
    </div>
  );
}
