import { useState, useEffect, useRef } from 'react';
import { MessageCircle, X, Send, Bot } from 'lucide-react';
import { getCurrentTopic } from '@/lib/learningStorage';

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:3000';

export default function GlobalChatBot() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [context, setContext] = useState(null);
  const endRef = useRef(null);
  const idRef = useRef(1);

  useEffect(() => {
    if (!isOpen) return;
    getCurrentTopic().then(({ topic, roadmap }) => {
      setContext({ topic, roadmap });
      const greeting = topic
        ? `Hi! I'm your AI tutor for **${roadmap?.course_title || 'your course'}**. Currently on: **${topic.title}**. Ask me anything!`
        : `Hi! I'm your AI learning assistant. Generate a roadmap to get topic-aware help. I can answer general questions in the meantime!`;
      setMessages([{ id: idRef.current++, type: 'bot', text: greeting }]);
    });
  }, [isOpen]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const send = async (e) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;
    const q = input.trim();
    setInput('');
    setMessages(prev => [...prev, { id: idRef.current++, type: 'user', text: q }]);
    setIsLoading(true);

    // Build context: use transcription → description → general course tutor
    const transcription = context?.topic?.transcription
      || context?.topic?.description
      || (context?.roadmap?.course_title
        ? `Course: ${context.roadmap.course_title}. Topic: ${context.topic?.title || 'General'}. Act as a helpful personal tutor for this course.`
        : 'Act as a helpful general learning assistant.');

    try {
      const res = await fetch(`${BACKEND_URL}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ transcription, question: q }),
      });
      const data = await res.json();
      setMessages(prev => [...prev, { id: idRef.current++, type: 'bot', text: data.answer || 'No response received.' }]);
    } catch {
      setMessages(prev => [...prev, { id: idRef.current++, type: 'bot', text: 'Connection error. Please try again.', isError: true }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      {/* Floating toggle button */}
      <button
        onClick={() => setIsOpen(o => !o)}
        className="fixed bottom-6 right-6 z-50 bg-[#44A194] text-white p-4 rounded-full shadow-xl hover:bg-[#3b8c80] transition-all hover:scale-110 active:scale-95"
        title="AI Course Tutor"
        aria-label="Toggle AI Chat"
      >
        {isOpen ? <X size={22} /> : <MessageCircle size={22} />}
      </button>

      {/* Chat drawer */}
      {isOpen && (
        <div className="fixed bottom-20 right-6 z-50 w-80 h-[480px] bg-white rounded-2xl shadow-2xl border border-gray-200 flex flex-col overflow-hidden">
          {/* Header */}
          <div className="bg-gradient-to-r from-[#44A194] to-[#3b8c80] text-white p-4 flex items-center gap-3 shrink-0">
            <div className="bg-white/20 p-1.5 rounded-full shrink-0">
              <Bot size={16} />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold" style={{ fontFamily: "'Lexend', sans-serif" }}>
                AI Course Tutor
              </p>
              <p className="text-xs opacity-80 truncate">
                {context?.topic?.title || 'No topic active'}
              </p>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-3 space-y-3 bg-[#faf9f6]">
            {messages.map(m => (
              <div key={m.id} className={`flex gap-2 ${m.type === 'user' ? 'justify-end' : 'justify-start'}`}>
                {m.type === 'bot' && (
                  <div className="bg-[#44A194] text-white p-1.5 rounded-full h-7 w-7 flex items-center justify-center shrink-0 mt-0.5">
                    <Bot size={13} />
                  </div>
                )}
                <div className={`text-xs px-3 py-2 rounded-xl max-w-[85%] leading-relaxed whitespace-pre-wrap ${
                  m.type === 'user'
                    ? 'bg-[#44A194] text-white rounded-tr-sm'
                    : m.isError
                    ? 'bg-red-50 border border-red-100 text-red-700 rounded-tl-sm'
                    : 'bg-white border border-gray-100 text-gray-700 rounded-tl-sm'
                }`}>
                  {m.text}
                </div>
              </div>
            ))}
            {isLoading && (
              <div className="flex gap-1 pl-9 items-center h-7">
                {[0, 0.2, 0.4].map((d, i) => (
                  <span
                    key={i}
                    className="w-1.5 h-1.5 bg-[#44A194] rounded-full animate-bounce"
                    style={{ animationDelay: `${d}s` }}
                  />
                ))}
              </div>
            )}
            <div ref={endRef} />
          </div>

          {/* Input */}
          <form onSubmit={send} className="p-3 border-t bg-white flex gap-2 shrink-0">
            <input
              value={input}
              onChange={e => setInput(e.target.value)}
              placeholder="Ask anything about your course..."
              className="flex-1 text-xs px-3 py-2 border border-gray-200 rounded-full focus:outline-none focus:ring-2 focus:ring-[#44A194] bg-gray-50 transition-all"
              autoComplete="off"
            />
            <button
              type="submit"
              disabled={isLoading || !input.trim()}
              className="bg-[#44A194] text-white p-2 rounded-full disabled:opacity-50 shrink-0 hover:bg-[#3b8c80] transition-colors"
            >
              <Send size={13} />
            </button>
          </form>
        </div>
      )}
    </>
  );
}
