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
    <div className="redesign-root w-full h-full flex flex-col bg-[var(--color-canvas)]">
      <header className="h-20 px-8 border-b border-[var(--color-hairline)] flex items-center justify-between shrink-0 bg-[var(--color-canvas)]/80 backdrop-blur-sm z-10 sticky top-0">
        <div className="flex flex-col">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-[var(--color-ink)] text-[20px]">forum</span>
            <h2 className="font-display text-2xl text-[var(--color-ink)]">Community</h2>
            <div className="flex items-center gap-1.5 ml-3 bg-[var(--color-surface-card)] px-2.5 py-1 rounded-[var(--rounded-pill)] border border-[var(--color-hairline)] shadow-sm">
              <div className="w-2 h-2 rounded-full bg-[var(--color-success)] animate-pulse"></div>
              <span className="text-xs text-[var(--color-body)] font-medium">{messages.length} Online</span>
            </div>
          </div>
        </div>
      </header>

      <div className="flex-1 overflow-y-auto p-8 space-y-6">
        <div className="flex items-center justify-center py-4">
          <div className="bg-[var(--color-surface-strong)] px-3 py-1 rounded-[var(--rounded-pill)] text-[10px] font-semibold tracking-wide text-[var(--color-muted)] uppercase">Today</div>
        </div>

        {groupedMessages.length === 0 ? (
          <div className="text-center text-sm text-[var(--color-muted)] py-8 font-body">No messages yet. Start the conversation.</div>
        ) : (
          groupedMessages.map((item) => (
            <div
              key={item.id}
              className={`flex gap-4 max-w-3xl ${item.isMine ? 'ml-auto flex-row-reverse' : ''}`}
            >
              <div className="w-10 h-10 rounded-[var(--rounded-pill)] shrink-0 flex items-center justify-center text-xs font-semibold text-[var(--color-on-primary)] bg-[var(--color-primary)] shadow-sm">
                {(item.user_id || 'U').slice(0, 2).toUpperCase()}
              </div>
              <div className={`flex flex-col gap-1.5 ${item.isMine ? 'items-end' : ''}`}>
                <div className={`flex items-baseline gap-2 ${item.isMine ? 'flex-row-reverse' : ''}`}>
                  <span className="font-semibold text-sm text-[var(--color-ink)]">{item.isMine ? 'You' : 'Member'}</span>
                  <span className="text-xs text-[var(--color-muted)]">{item.timeLabel}</span>
                </div>
                <div
                  className={`px-5 py-3.5 shadow-sm leading-relaxed text-sm font-body ${
                    item.isMine
                      ? 'bg-[var(--color-primary-soft)] rounded-[var(--rounded-xl)] rounded-tr-sm text-right text-[var(--color-ink)]'
                      : 'bg-[var(--color-surface-card)] rounded-[var(--rounded-xl)] rounded-tl-sm border border-[var(--color-hairline)] text-[var(--color-ink)]'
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

      <div className="p-6 bg-[var(--color-canvas)] border-t border-[var(--color-hairline)]">
        <div className="bg-[var(--color-surface-card)] rounded-[var(--rounded-xl)] border border-[var(--color-hairline)] flex flex-col gap-2 shadow-sm focus-within:border-[var(--color-primary)] focus-within:ring-1 focus-within:ring-[var(--color-primary)] transition-all">
          <textarea
            className="w-full bg-transparent border-0 focus:ring-0 text-[var(--color-ink)] placeholder-[var(--color-muted)] resize-none p-4 min-h-[60px] max-h-[150px] font-body"
            placeholder="Type your message..."
            rows="1"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyDown={onInputKeyDown}
          ></textarea>
          <div className="flex items-center justify-between px-3 pb-3">
            <div className="flex items-center gap-1">
              <button className="p-2 text-[var(--color-muted)] hover:text-[var(--color-primary)] hover:bg-[var(--color-primary-soft)] rounded-[var(--rounded-pill)] transition-all">
                <span className="material-symbols-outlined text-[20px]">add_circle</span>
              </button>
              <button className="p-2 text-[var(--color-muted)] hover:text-[var(--color-primary)] hover:bg-[var(--color-primary-soft)] rounded-[var(--rounded-pill)] transition-all">
                <span className="material-symbols-outlined text-[20px]">image</span>
              </button>
              <button className="p-2 text-[var(--color-muted)] hover:text-[var(--color-primary)] hover:bg-[var(--color-primary-soft)] rounded-[var(--rounded-pill)] transition-all">
                <span className="material-symbols-outlined text-[20px]">mood</span>
              </button>
            </div>
            <button
              onClick={handleSend}
              disabled={isSending || !message.trim()}
              className="bg-[var(--color-primary)] text-[var(--color-on-primary)] hover:bg-[var(--color-primary-active)] disabled:opacity-50 disabled:cursor-not-allowed px-6 py-2 rounded-[var(--rounded-pill)] text-sm font-medium transition-all flex items-center gap-2"
            >
              <span>{isSending ? 'Sending...' : 'Send'}</span>
              <span className="material-symbols-outlined text-[16px]">send</span>
            </button>
          </div>
        </div>
        <div className="text-center mt-3">
          <p className="text-[11px] text-[var(--color-muted)]">Press Enter to send, Shift + Enter for new line</p>
        </div>
      </div>
    </div>
  );
}
