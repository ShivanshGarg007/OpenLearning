import { useState, useRef, useEffect } from 'react';
import { Send, AlertCircle, Bot, User } from 'lucide-react';

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:3000';

export default function ChatBot({ transcription, topicTitle }) {
  const [messages, setMessages] = useState([
    {
      id: 1,
      type: 'bot',
      text: `Hi! I'm your learning assistant for "${topicTitle}". Ask me anything about this topic based on the video transcription!`,
    },
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const messagesEndRef = useRef(null);
  const messageIdRef = useRef(2);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = async (e) => {
    e.preventDefault();

    if (!input.trim() || !transcription) {
      setError('Please enter a question');
      return;
    }

    // Add user message
    const userMessage = {
      id: messageIdRef.current++,
      type: 'user',
      text: input,
    };
    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setError('');
    setIsLoading(true);

    try {
      const response = await fetch(`${BACKEND_URL}/api/chat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          transcription,
          question: input,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to get response from chatbot');
      }

      const data = await response.json();
      const botMessage = {
        id: messageIdRef.current++,
        type: 'bot',
        text: data.answer,
      };
      setMessages((prev) => [...prev, botMessage]);
    } catch (err) {
      console.error('Chat error:', err);
      setError('Failed to send message. Please try again.');
      const errorMessage = {
        id: messageIdRef.current++,
        type: 'bot',
        text: 'Sorry, I encountered an error processing your question. Please try again.',
        isError: true,
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-xl border border-gray-100 shadow-sm flex flex-col h-[500px]">
      {/* Header */}
      <div className="bg-gradient-to-r from-[#f4f0e4] to-[#e8e4d8] text-gray-800 p-4 border-b border-gray-200 flex items-center gap-3 shrink-0 rounded-t-xl">
        <div className="bg-white p-2 rounded-full shadow-sm flex items-center justify-center">
          <Bot size={20} className="text-[#44A194]" />
        </div>
        <div>
          <h3 className="font-semibold text-sm" style={{ fontFamily: "'Lexend', sans-serif" }}>Topic Assistant</h3>
          <p className="text-xs text-gray-500">Ask questions about: {topicTitle}</p>
        </div>
      </div>

      {/* Messages Container */}
      <div className="flex-1 overflow-y-auto p-4 space-y-6 bg-[#faf9f6]">
        {messages.map((message) => (
          <div
            key={message.id}
            className={`flex items-start gap-3 ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            {message.type === 'bot' && (
              <div className="bg-[#44A194] text-white p-2 rounded-full shrink-0 shadow-sm mt-1 flex items-center justify-center">
                <Bot size={16} />
              </div>
            )}
            
            <div
              className={`relative max-w-[85%] lg:max-w-[75%] px-4 py-3 text-sm leading-relaxed shadow-sm ${
                message.type === 'user'
                  ? 'bg-[#44A194] text-white rounded-2xl rounded-tr-sm'
                  : message.isError
                  ? 'bg-red-50 text-red-800 border border-red-100 rounded-2xl rounded-tl-sm'
                  : 'bg-white text-gray-700 border border-gray-100 rounded-2xl rounded-tl-sm'
              }`}
            >
              {message.text}
            </div>

            {message.type === 'user' && (
              <div className="bg-[#537D96] text-white p-2 rounded-full shrink-0 shadow-sm mt-1 flex items-center justify-center">
                <User size={16} />
              </div>
            )}
          </div>
        ))}
        {isLoading && (
          <div className="flex items-start gap-3 justify-start">
            <div className="bg-[#44A194] text-white p-2 rounded-full shrink-0 shadow-sm mt-1 flex items-center justify-center">
              <Bot size={16} />
            </div>
            <div className="bg-white text-gray-500 border border-gray-100 px-4 py-3 rounded-2xl rounded-tl-sm shadow-sm flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 bg-[#44A194] rounded-full animate-bounce"></span>
              <span className="w-1.5 h-1.5 bg-[#44A194] rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></span>
              <span className="w-1.5 h-1.5 bg-[#44A194] rounded-full animate-bounce" style={{ animationDelay: '0.4s' }}></span>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Error Display */}
      {error && (
        <div className="px-4 py-2.5 bg-red-50 text-red-600 text-xs font-medium flex items-center gap-2 border-t border-red-100">
          <AlertCircle size={14} />
          {error}
        </div>
      )}

      {/* Input Form */}
      <form
        onSubmit={handleSendMessage}
        className="p-4 bg-white border-t border-gray-100 shrink-0 rounded-b-xl"
      >
        <div className="relative flex items-center">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask a question about this topic..."
            disabled={isLoading || !transcription}
            className="w-full pl-5 pr-12 py-3 bg-gray-50 border border-gray-200 rounded-full text-gray-700 placeholder-gray-400 text-sm focus:outline-none focus:ring-2 focus:ring-[#44A194] focus:bg-white focus:border-transparent disabled:opacity-50 transition-all shadow-inner"
          />
          <button
            type="submit"
            disabled={isLoading || !transcription || !input.trim()}
            className="absolute right-2 bg-[#44A194] hover:bg-[#3b8c80] text-white p-2 rounded-full transition-colors disabled:opacity-50 disabled:hover:bg-[#44A194] shadow-sm flex items-center justify-center h-8 w-8"
          >
            <Send size={14} className="ml-0.5" />
          </button>
        </div>
      </form>
    </div>
  );
}
