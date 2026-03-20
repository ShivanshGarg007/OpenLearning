import { useEffect, useMemo, useState } from 'react';
import { getCommunityMessages, sendCommunityMessage } from '@/lib/learningStorage';
import { supabase } from '@/lib/supabaseClient';

export default function CommunityChat() {
  const [messages, setMessages] = useState([]);
  const [message, setMessage] = useState('');
  const [currentUserId, setCurrentUserId] = useState(null);
  const [isSending, setIsSending] = useState(false);

  useEffect(() => {
    let mounted = true;

    const loadChat = async () => {
      const [{ data: authData }, loadedMessages] = await Promise.all([
        supabase?.auth.getUser?.() || Promise.resolve({ data: { user: null } }),
        getCommunityMessages(),
      ]);

      if (!mounted) return;
      setCurrentUserId(authData?.user?.id || null);
      setMessages(loadedMessages);
    };

    loadChat();

    return () => {
      mounted = false;
    };
  }, []);

  const groupedMessages = useMemo(() => {
    if (messages.length === 0) return [];

    return messages.map((item) => {
      const date = item.created_at ? new Date(item.created_at) : new Date();
      return {
        id: item.id,
        user_id: item.user_id,
        content: item.content,
        timeLabel: date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        isMine: currentUserId && item.user_id === currentUserId,
      };
    });
  }, [messages, currentUserId]);

  const handleSend = async () => {
    const text = message.trim();
    if (!text || isSending) return;

    setIsSending(true);
    try {
      await sendCommunityMessage(text);
      setMessage('');
      const refreshed = await getCommunityMessages();
      setMessages(refreshed);
    } finally {
      setIsSending(false);
    }
  };

  const onInputKeyDown = async (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      await handleSend();
    }
  };

  return (
    <div className="w-full min-h-full">
      <main className="flex-1 flex flex-col min-h-full relative bg-[#F4F0E4]">
        <header className="h-20 px-8 border-b border-[#E5E1D6]/60 flex items-center justify-between shrink-0 bg-[#F4F0E4]/80 backdrop-blur-sm z-10 sticky top-0">
          <div className="flex flex-col">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-[#537D96] text-[20px]">tag</span>
              <h2 className="font-bold text-lg text-[#1a1a1a]" style={{ fontFamily: "'Lexend', sans-serif" }}>General-Chat</h2>
            </div>
            <p className="text-xs text-[#1a1a1a]/50 pl-7">Live community discussion powered by your database.</p>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-xs text-[#1a1a1a]/50">{messages.length} messages</span>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-8 space-y-6">
          <div className="flex items-center justify-center py-4">
            <div className="bg-black/5 px-3 py-1 rounded-full text-[10px] font-semibold tracking-wide text-[#1a1a1a]/40 uppercase">Today</div>
          </div>

          {groupedMessages.length === 0 ? (
            <div className="text-center text-sm text-[#1a1a1a]/45 py-8">No messages yet. Start the conversation.</div>
          ) : (
            groupedMessages.map((item) => (
              <div
                key={item.id}
                className={`flex gap-4 max-w-3xl ${item.isMine ? 'ml-auto flex-row-reverse' : ''}`}
              >
                <div className="w-10 h-10 rounded-full border border-white shadow-sm shrink-0 mt-1 bg-[#537D96]/15 flex items-center justify-center text-xs font-semibold text-[#537D96]">
                  {(item.user_id || 'U').slice(0, 2).toUpperCase()}
                </div>
                <div className={`flex flex-col gap-1 ${item.isMine ? 'items-end' : ''}`}>
                  <div className={`flex items-baseline gap-2 ${item.isMine ? 'flex-row-reverse' : ''}`}>
                    <span className="font-semibold text-[#1a1a1a]">{item.isMine ? 'You' : 'Member'}</span>
                    <span className="text-xs text-[#1a1a1a]/40">{item.timeLabel}</span>
                  </div>
                  <div
                    className={`p-4 rounded-2xl shadow-sm border leading-relaxed ${item.isMine
                      ? 'bg-[#537D96]/10 rounded-tr-sm text-right border-[#537D96]/20 text-[#1a1a1a]'
                      : 'bg-white rounded-tl-sm border-black/5 text-[#1a1a1a]'
                    }`}
                  >
                    <p>{item.content}</p>
                  </div>
                </div>
              </div>
            ))
          )}
          <div className="h-4"></div>
        </div>

        <div className="p-6 bg-[#F4F0E4]/95 backdrop-blur-md">
          <div className="bg-white rounded-2xl border border-[#E5E1D6] p-2 flex flex-col gap-2 relative z-20 shadow-[0_4px_20px_-2px_rgba(0,0,0,0.05)]">
            <textarea
              className="w-full bg-transparent border-0 focus:ring-0 text-[#1a1a1a] placeholder-[#1a1a1a]/30 resize-none py-3 px-4 min-h-[50px] max-h-[150px]"
              placeholder="Type your message..."
              rows="1"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              onKeyDown={onInputKeyDown}
            ></textarea>
            <div className="flex items-center justify-between px-2 pb-1">
              <div className="flex items-center gap-1">
                <button className="p-2 text-[#1a1a1a]/40 hover:text-[#537D96] hover:bg-[#537D96]/5 rounded-full transition-all">
                  <span className="material-symbols-outlined text-[20px]">add_circle</span>
                </button>
                <button className="p-2 text-[#1a1a1a]/40 hover:text-[#537D96] hover:bg-[#537D96]/5 rounded-full transition-all">
                  <span className="material-symbols-outlined text-[20px]">image</span>
                </button>
                <button className="p-2 text-[#1a1a1a]/40 hover:text-[#537D96] hover:bg-[#537D96]/5 rounded-full transition-all">
                  <span className="material-symbols-outlined text-[20px]">mood</span>
                </button>
                <div className="h-4 w-px bg-[#DCDCDC] mx-1"></div>
                <button className="p-2 text-[#1a1a1a]/40 hover:text-[#537D96] hover:bg-[#537D96]/5 rounded-full transition-all">
                  <span className="material-symbols-outlined text-[20px]">mic</span>
                </button>
              </div>
              <button
                onClick={handleSend}
                disabled={isSending || !message.trim()}
                className="bg-[#537D96] text-white hover:bg-[#456b82] disabled:opacity-50 disabled:cursor-not-allowed px-6 py-2 rounded-xl text-sm font-medium shadow-md shadow-[#537D96]/20 transition-all flex items-center gap-2"
              >
                <span>{isSending ? 'Sending...' : 'Send'}</span>
                <span className="material-symbols-outlined text-[16px]">send</span>
              </button>
            </div>
          </div>
          <div className="text-center mt-3">
            <p className="text-[10px] text-[#1a1a1a]/30">Enter to send, Shift + Enter for new line</p>
          </div>
        </div>
      </main>
    </div>
  );
}
