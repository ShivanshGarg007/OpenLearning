import { useState, useEffect, useCallback, useRef } from 'react';
import { Loader, AlertCircle, BookOpen, Lightbulb, MessageCircleQuestion, ChevronRight } from 'lucide-react';
import { getAuthHeader } from '@/lib/api';

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:3000';

export default function StudyGuide({ transcription, topicTitle, onAskQuestion }) {
  const [guide, setGuide] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const requestControllerRef = useRef(null);

  const loadGuide = useCallback(async () => {
    if (!transcription || !topicTitle) {
      setError('Topic and transcription data are required');
      return;
    }

    requestControllerRef.current?.abort();
    const controller = new AbortController();
    requestControllerRef.current = controller;
    let timedOut = false;
    const timeoutId = window.setTimeout(() => {
      timedOut = true;
      controller.abort();
    }, 60000);

    setIsLoading(true);
    setError('');
    setGuide(null);

    try {
      const response = await fetch(`${BACKEND_URL}/api/study-guide/generate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...(await getAuthHeader()) },
        signal: controller.signal,
        body: JSON.stringify({ transcription, topicTitle }),
      });

      const responseText = await response.text();
      let data;
      try {
        data = responseText ? JSON.parse(responseText) : {};
      } catch {
        throw new Error(`Study guide service returned an invalid response (${response.status})`);
      }

      if (!response.ok) {
        throw new Error(data.error || `Study guide generation failed (${response.status})`);
      }

      setGuide(data);
    } catch (err) {
      if (err.name === 'AbortError') {
        if (timedOut) setError('Study guide generation timed out. Please try again.');
        return;
      }
      console.error('Study guide error:', err);
      setError(err.message || 'Failed to generate study guide. Please try again.');
    } finally {
      window.clearTimeout(timeoutId);
      if (requestControllerRef.current === controller) {
        requestControllerRef.current = null;
        setIsLoading(false);
      }
    }
  }, [topicTitle, transcription]);

  useEffect(() => {
    loadGuide();
    return () => requestControllerRef.current?.abort();
  }, [loadGuide]);

  // Loading
  if (isLoading) {
    return (
      <div className="bg-[var(--color-surface-card)] flex-1 min-h-0 p-8 flex flex-col items-center justify-center overflow-hidden">
        <Loader size={40} className="text-[var(--color-ink)] animate-spin mb-4" />
        <p className="text-[var(--color-body)] text-sm">Generating study guide...</p>
      </div>
    );
  }

  // Error
  if (error) {
    return (
      <div className="bg-[var(--color-surface-card)] flex-1 min-h-0 p-6 flex flex-col justify-center overflow-hidden">
        <div className="flex items-center gap-3 text-red-700 mb-4">
          <AlertCircle size={24} />
          <div>
            <h3 className="font-bold">Error Generating Study Guide</h3>
            <p className="text-sm">{error}</p>
          </div>
        </div>
        <button
          onClick={loadGuide}
          className="w-full bg-[var(--color-surface-strong)] hover:bg-[var(--color-hairline-strong)] text-[var(--color-ink)] py-2 rounded-[var(--rounded-lg)] transition-colors font-medium"
        >
          Try Again
        </button>
      </div>
    );
  }

  if (!guide) {
    return (
      <div className="bg-[var(--color-surface-card)] flex-1 min-h-0 p-8 flex items-center justify-center text-center overflow-hidden">
        <p className="text-[var(--color-body)]">No study guide loaded</p>
      </div>
    );
  }

  const { keyTopics = [], summary = '', suggestedQuestions = [] } = guide;

  return (
    <div className="bg-[var(--color-surface-card)] flex flex-col h-full overflow-hidden">
      {/* Header */}
      <div className="bg-gradient-to-br from-[#537D96] to-[#44A194] text-white px-5 py-4 shrink-0 shadow-sm">
        <div className="flex items-center gap-2.5 mb-1">
          <BookOpen size={18} className="opacity-90" />
          <h3 className="font-bold text-[15px] leading-6">Study Guide</h3>
        </div>
        <p className="text-xs opacity-80 leading-snug">{topicTitle}</p>
      </div>

      {/* Content */}
      <div className="flex-1 min-h-0 overflow-y-auto p-5 space-y-6">
        {/* Key Topics */}
        {keyTopics.length > 0 && (
          <section>
            <div className="flex items-center gap-2 mb-3">
              <Lightbulb size={16} className="text-[var(--color-accent)]" />
              <h4 className="text-sm font-semibold text-[var(--color-ink)]">Key Concepts</h4>
            </div>
            <div className="space-y-2.5">
              {keyTopics.map((topic, i) => (
                <div
                  key={i}
                  className="bg-[var(--color-canvas-soft)] border border-[var(--color-hairline)] rounded-[var(--rounded-lg)] p-3.5 transition-colors hover:border-[var(--color-hairline-strong)]"
                >
                  <h5 className="text-sm font-semibold text-[var(--color-ink)] mb-1">{topic.title}</h5>
                  {topic.explanation && (
                    <p className="text-xs text-[var(--color-body)] leading-relaxed">{topic.explanation}</p>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Summary */}
        {summary && (
          <section>
            <div className="flex items-center gap-2 mb-3">
              <BookOpen size={16} className="text-[var(--color-primary)]" />
              <h4 className="text-sm font-semibold text-[var(--color-ink)]">Summary</h4>
            </div>
            <div className="bg-[var(--color-canvas-soft)] border border-[var(--color-hairline)] rounded-[var(--rounded-lg)] p-4">
              <p className="text-sm text-[var(--color-body)] leading-relaxed whitespace-pre-wrap">{summary}</p>
            </div>
          </section>
        )}

        {/* Suggested Questions */}
        {suggestedQuestions.length > 0 && (
          <section>
            <div className="flex items-center gap-2 mb-3">
              <MessageCircleQuestion size={16} className="text-[var(--color-accent)]" />
              <h4 className="text-sm font-semibold text-[var(--color-ink)]">Dig Deeper</h4>
            </div>
            <div className="space-y-2">
              {suggestedQuestions.map((q, i) => (
                <button
                  key={i}
                  onClick={() => onAskQuestion?.(q)}
                  className="w-full text-left flex items-start gap-2.5 bg-[var(--color-canvas-soft)] border border-[var(--color-hairline)] rounded-[var(--rounded-lg)] p-3.5 transition-all hover:border-[var(--color-primary)] hover:bg-[var(--color-primary-soft)] group"
                >
                  <span className="flex-1 text-xs text-[var(--color-body)] leading-relaxed group-hover:text-[var(--color-primary)]">{q}</span>
                  <ChevronRight size={14} className="text-[var(--color-muted)] mt-0.5 shrink-0 group-hover:text-[var(--color-primary)] transition-colors" />
                </button>
              ))}
            </div>
            {onAskQuestion && (
              <p className="text-[10px] text-[var(--color-muted)] mt-2 text-center">Click a question to ask the AI Chat</p>
            )}
          </section>
        )}
      </div>
    </div>
  );
}
