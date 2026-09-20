import { useState, useRef, useEffect } from 'react';
import { Mic, MicOff, Volume2, X, Loader, Square, Sparkles } from 'lucide-react';
import { getCurrentTopic } from '@/lib/learningStorage';

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:3000';

export default function VoiceTutor({ onClose }) {
  const [status, setStatus] = useState('idle'); // idle | recording | processing | speaking | error
  const [transcript, setTranscript] = useState('');
  const [aiResponse, setAiResponse] = useState('');
  const [topicInfo, setTopicInfo] = useState(null);

  const mediaRecorderRef = useRef(null);
  const chunksRef = useRef([]);
  const audioRef = useRef(null);

  useEffect(() => {
    getCurrentTopic().then(({ topic, roadmap }) => setTopicInfo({ topic, roadmap }));
  }, []);

  const buildContext = (info) => {
    if (!info?.topic) return 'You are a helpful AI tutor. Answer concisely in 2-3 sentences.';
    const t = info.topic;
    return `You are a personal AI tutor for "${info.roadmap?.course_title || 'this course'}".
Current topic: "${t.title}". Description: ${t.description || ''}
${t.transcription ? `Context: ${t.transcription.slice(0, 1500)}` : ''}
Answer concisely in 2-3 sentences.`;
  };

  const startRecording = async () => {
    setStatus('recording');
    setTranscript('');
    setAiResponse('');
    chunksRef.current = [];

    // Stop any currently playing audio
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mr = new MediaRecorder(stream, { mimeType: 'audio/webm' });
      mr.ondataavailable = (e) => { if (e.data.size > 0) chunksRef.current.push(e.data); };
      mr.start(100);
      mediaRecorderRef.current = mr;
    } catch (err) {
      console.error(err);
      setStatus('error');
    }
  };

  const stopRecording = async () => {
    const mr = mediaRecorderRef.current;
    if (!mr) return;

    setStatus('processing');

    await new Promise((resolve) => {
      mr.onstop = resolve;
      mr.stop();
      mr.stream.getTracks().forEach(t => t.stop());
    });

    const audioBlob = new Blob(chunksRef.current, { type: 'audio/webm' });
    mediaRecorderRef.current = null;

    try {
      const form = new FormData();
      form.append('audio', audioBlob, 'recording.webm');
      form.append('context', buildContext(topicInfo));

      const res = await fetch(`${BACKEND_URL}/api/voice-chat`, {
        method: 'POST',
        body: form,
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || `HTTP ${res.status}`);
      }

      // Read transcript headers
      const userSaid = decodeURIComponent(res.headers.get('X-Transcript') || '');
      const aiSaid = decodeURIComponent(res.headers.get('X-AI-Response') || '');
      setTranscript(userSaid);
      setAiResponse(aiSaid);

      // Play back the MP3 audio stream
      const audioBlob2 = await res.blob();
      const url = URL.createObjectURL(audioBlob2);
      const audio = new Audio(url);
      audioRef.current = audio;
      setStatus('speaking');
      audio.onended = () => {
        setStatus('idle');
        URL.revokeObjectURL(url);
      };
      audio.onerror = () => setStatus('idle');
      audio.play();

    } catch (err) {
      console.error('[VoiceTutor]', err);
      setStatus('error');
    }
  };

  const av = {
    idle: { ring: 'border-gray-300', icon: <Mic size={32} className="text-gray-400" />, pulse: false },
    recording: { ring: 'border-red-500', icon: <Mic size={32} className="text-red-500" />, pulse: true },
    processing: { ring: 'border-[var(--color-surface-strong)]', icon: <Loader size={32} className="text-[var(--color-ink)] animate-spin" />, pulse: false },
    speaking: { ring: 'border-blue-500', icon: <Volume2 size={32} className="text-[var(--color-ink)]" />, pulse: true },
    error: { ring: 'border-red-400', icon: <MicOff size={32} className="text-red-500" />, pulse: false },
  }[status];

  const statusLabel = {
    idle: 'Ready',
    recording: 'Recording...',
    processing: 'Processing...',
    speaking: 'Speaking...',
    error: 'Error — try again',
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-[var(--color-surface-card)] rounded-[var(--rounded-xxl)] w-full max-w-md shadow-2xl relative overflow-hidden border border-white/70">
        <div className="h-1.5 bg-gradient-to-r from-[#44A194] via-[#537D96] to-[#44A194]" />
        <div className="p-6 sm:p-7">
          <div className="flex justify-between items-start gap-4 mb-6">
            <div className="flex items-start gap-3 min-w-0">
              <div className="w-10 h-10 rounded-[var(--rounded-lg)] bg-[#44A194]/10 text-[#44A194] flex items-center justify-center shrink-0">
                <Sparkles size={20} />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <h2 className="font-bold text-lg text-[var(--color-ink)]">Voice Tutor</h2>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#44A194] bg-[#44A194]/10 px-2 py-1 rounded-full">AI</span>
                </div>
                <p className="text-xs text-gray-500 truncate mt-1">
                  {topicInfo?.topic?.title || topicInfo?.roadmap?.course_title || 'General Tutor'}
                </p>
              </div>
            </div>
            <button onClick={onClose} aria-label="Close voice tutor" className="text-gray-400 hover:text-gray-700 p-2 -mr-2 -mt-2 rounded-[var(--rounded-lg)] hover:bg-gray-100 transition-colors">
            <X size={18} />
            </button>
          </div>

          <div className="bg-[#F7FAF8] border border-[#DCEFEA] rounded-[var(--rounded-xl)] p-6 flex flex-col items-center gap-4 mb-5">
            <div className="relative flex items-center justify-center w-24 h-24">
            {av.pulse && <div className={`absolute w-36 h-36 rounded-[var(--rounded-pill)] border-2 ${av.ring} opacity-20 animate-ping`} />}
            {av.pulse && <div className={`absolute w-28 h-28 rounded-[var(--rounded-pill)] border ${av.ring} opacity-40 animate-pulse`} />}
              <div className={`w-24 h-24 rounded-[var(--rounded-pill)] border-4 ${av.ring} bg-white flex items-center justify-center transition-all z-10 shadow-sm`}>
              {av.icon}
              </div>
            </div>
            <div className="text-center">
              <p className="text-sm font-bold text-[var(--color-ink)]">{statusLabel[status]}</p>
              <p className="text-xs text-gray-500 mt-1">
                {status === 'idle' ? 'Speak naturally and ask about your lesson' : status === 'recording' ? 'Tap stop when you are finished' : 'Your tutor is preparing a response'}
              </p>
            </div>
          </div>

        {(transcript || aiResponse) && (
          <div className="mb-5 space-y-3 max-h-52 overflow-y-auto">
            {transcript && (
              <div className="bg-gray-50 rounded-[var(--rounded-lg)] p-3.5 border border-gray-100">
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wide mb-1.5">You said</p>
                <p className="text-sm leading-relaxed text-gray-700">{transcript}</p>
              </div>
            )}
            {aiResponse && (
              <div className="bg-[#44A194]/5 rounded-[var(--rounded-lg)] p-3.5 border border-[#44A194]/20">
                <p className="text-[10px] font-bold text-[#44A194] uppercase tracking-wide mb-1.5">Tutor response</p>
                <p className="text-sm leading-relaxed text-gray-700">{aiResponse}</p>
              </div>
            )}
          </div>
        )}

        {status === 'recording' ? (
          <button
            onClick={stopRecording}
            className="w-full bg-red-500 hover:bg-red-600 text-[var(--color-on-primary)] py-3.5 rounded-[var(--rounded-lg)] font-semibold flex items-center justify-center gap-2 shadow-sm transition-colors"
          >
            <Square size={18} fill="currentColor" /> Stop Recording
          </button>
        ) : (
          <button
            onClick={startRecording}
            disabled={status === 'processing' || status === 'speaking'}
            className="w-full bg-[#44A194] hover:bg-[#37877D] text-white py-3.5 rounded-[var(--rounded-lg)] font-semibold flex items-center justify-center gap-2 shadow-sm transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Mic size={18} /> {status === 'error' ? 'Try Again' : 'Start Recording'}
          </button>
        )}
        <p className="text-center text-[11px] text-gray-400 mt-3">Your lesson context is used to personalize the response.</p>
        </div>
      </div>
    </div>
  );
}
