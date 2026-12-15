import { useEffect, useMemo, useRef, useState } from 'react';
import { getCommunityMessages, sendCommunityMessage } from '@/lib/learningStorage';
import { supabase } from '@/lib/supabaseClient';

// Deterministic pastel palette for member avatars, reusing the app's existing
// gradient/accent tokens so different members are visually distinguishable
// without inventing fake names from their UUIDs.
const AVATAR_PALETTE = [
  { bg: 'var(--color-gradient-sky)', text: 'var(--color-ink)' },
  { bg: 'var(--color-gradient-mint)', text: 'var(--color-ink)' },
  { bg: 'var(--color-gradient-peach)', text: 'var(--color-ink)' },
  { bg: 'var(--color-gradient-lavender)', text: 'var(--color-ink)' },
  { bg: 'var(--color-gradient-rose)', text: 'var(--color-ink)' },
  { bg: 'var(--color-accent)', text: 'var(--color-on-primary)' },
];

function hashToIndex(value, length) {
  let hash = 0;
  for (let i = 0; i < value.length; i++) {
    hash = (hash * 31 + value.charCodeAt(i)) >>> 0;
  }
  return hash % length;
}

function getMyInitials() {
  try {
    const userStr = localStorage.getItem('user');
    if (userStr) {
      const user = JSON.parse(userStr);
      const name = user?.user_metadata?.full_name || user?.email || 'You';
      const parts = name.split(/[\s@]/).filter(Boolean);
      if (parts.length > 1) return (parts[0][0] + parts[1][0]).toUpperCase();
      return name.slice(0, 2).toUpperCase();
    }
  } catch {
    // malformed profile in localStorage, fall back below
  }
  return 'ME';
}

function formatDayLabel(date) {
  const startOfDay = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const diffDays = Math.round((startOfDay(new Date()) - startOfDay(date)) / 86400000);
  if (diffDays === 0) return 'Today';
  if (diffDays === 1) return 'Yesterday';
  return date.toLocaleDateString([], { month: 'short', day: 'numeric' });
}

function ChatSkeleton() {
  return (
    <div className="space-y-6">
      {[0, 1, 2, 3].map((i) => (
        <div key={i} className={`flex gap-4 max-w-3xl animate-pulse ${i % 2 === 1 ? 'ml-auto flex-row-reverse' : ''}`}>
          <div className="w-10 h-10 rounded-[var(--rounded-pill)] bg-[var(--color-surface-strong)] shrink-0" />
          <div className={`flex flex-col gap-2 ${i % 2 === 1 ? 'items-end' : ''}`}>
            <div className="h-3 w-20 rounded-full bg-[var(--color-surface-strong)]" />
            <div className="h-12 w-56 rounded-[var(--rounded-xl)] bg-[var(--color-surface-strong)]" />
          </div>
        </div>
      ))}
    </div>
  );
}

export default function CommunityChat() {
  const [messages, setMessages] = useState([]);
  const [message, setMessage] = useState('');
  const [currentUserId, setCurrentUserId] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSending, setIsSending] = useState(false);
  const [sendError, setSendError] = useState('');

  const bottomRef = useRef(null);
  const hasScrolledOnceRef = useRef(false);
  const myInitials = useMemo(() => getMyInitials(), []);

  useEffect(() => {
    let mounted = true;

    const loadChat = async () => {
      setIsLoading(true);
      const [{ data: authData }, loadedMessages] = await Promise.all([
        supabase?.auth.getUser?.() || Promise.resolve({ data: { user: null } }),
        getCommunityMessages(),
      ]);

      if (!mounted) return;
      setCurrentUserId(authData?.user?.id || null);
      setMessages(loadedMessages);
      setIsLoading(false);
    };

    loadChat();

    return () => {
      mounted = false;
    };
  }, []);

  // Flatten messages into render items, inserting a day divider whenever the
  // calendar day changes.
  const renderItems = useMemo(() => {
    if (messages.length === 0) return [];

    const items = [];
    let lastDayLabel = null;

    messages.forEach((item) => {
      const date = item.created_at ? new Date(item.created_at) : new Date();
      const dayLabel = formatDayLabel(date);
      if (dayLabel !== lastDayLabel) {
        items.push({ type: 'divider', id: `divider-${dayLabel}-${item.id}`, label: dayLabel });
        lastDayLabel = dayLabel;
      }

      const userId = item.user_id || 'anon';
      items.push({
        type: 'message',
        id: item.id,
        content: item.content,
        timeLabel: date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        isMine: Boolean(currentUserId) && userId === currentUserId,
        avatar: AVATAR_PALETTE[hashToIndex(userId, AVATAR_PALETTE.length)],
      });
    });

    return items;
  }, [messages, currentUserId]);

  useEffect(() => {
    if (isLoading) return;
    bottomRef.current?.scrollIntoView({ behavior: hasScrolledOnceRef.current ? 'smooth' : 'auto' });
    hasScrolledOnceRef.current = true;
  }, [renderItems, isLoading]);

  const handleSend = async () => {
    const text = message.trim();
    if (!text || isSending) return;

    setIsSending(true);
    setSendError('');
    try {
      await sendCommunityMessage(text);
      setMessage('');
      const refreshed = await getCommunityMessages();
      setMessages(refreshed);
    } catch (error) {
      setSendError(error?.message || 'Could not send your message. Please try again.');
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
              <span className="material-symbols-outlined text-[14px] text-[var(--color-muted)]">chat_bubble</span>
              <span className="text-xs text-[var(--color-body)] font-medium">
                {messages.length} {messages.length === 1 ? 'message' : 'messages'}
              </span>
            </div>
          </div>
        </div>
      </header>

      <div className="flex-1 min-h-0 overflow-y-auto p-8 space-y-6">
        {isLoading ? (
          <ChatSkeleton />
        ) : renderItems.length === 0 ? (
          <div className="flex flex-col items-center justify-center text-center py-20 gap-3">
            <div className="w-16 h-16 rounded-[var(--rounded-pill)] bg-[var(--color-primary-soft)] flex items-center justify-center">
              <span className="material-symbols-outlined text-[28px] text-[var(--color-primary)]">forum</span>
            </div>
            <h3 className="font-display text-xl text-[var(--color-ink)]">No messages yet</h3>
            <p className="text-sm text-[var(--color-muted)] font-body max-w-xs">
              Be the first to say hello and kick off the conversation with the community.
            </p>
          </div>
        ) : (
          renderItems.map((item) => {
            if (item.type === 'divider') {
              return (
                <div key={item.id} className="flex items-center justify-center py-2">
                  <div className="bg-[var(--color-surface-strong)] px-3 py-1 rounded-[var(--rounded-pill)] text-[10px] font-semibold tracking-wide text-[var(--color-muted)] uppercase">
                    {item.label}
                  </div>
                </div>
              );
            }

            return (
              <div
                key={item.id}
                className={`flex gap-4 max-w-3xl ${item.isMine ? 'ml-auto flex-row-reverse' : ''}`}
              >
                {item.isMine ? (
                  <div className="w-10 h-10 rounded-[var(--rounded-pill)] shrink-0 flex items-center justify-center text-xs font-semibold text-[var(--color-on-primary)] bg-[var(--color-primary)] shadow-sm">
                    {myInitials}
                  </div>
                ) : (
                  <div
                    className="w-10 h-10 rounded-[var(--rounded-pill)] shrink-0 flex items-center justify-center shadow-sm"
                    style={{ backgroundColor: item.avatar.bg, color: item.avatar.text }}
                  >
                    <span className="material-symbols-outlined text-[20px]">person</span>
                  </div>
                )}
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
                    <p className="whitespace-pre-wrap break-words">{item.content}</p>
                  </div>
                </div>
              </div>
            );
          })
        )}
        <div ref={bottomRef} />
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
          <div className="flex items-center justify-end px-3 pb-3">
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
          {sendError ? (
            <p className="text-[11px] text-[var(--color-error)] font-medium">{sendError}</p>
          ) : (
            <p className="text-[11px] text-[var(--color-muted)]">Press Enter to send, Shift + Enter for new line</p>
          )}
        </div>
      </div>
    </div>
  );
}
