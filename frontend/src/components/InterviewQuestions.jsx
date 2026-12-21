import { useState, useEffect, useCallback, useRef } from 'react';
import { RefreshCw, AlertCircle, Loader, ChevronDown, ChevronUp } from 'lucide-react';
import { getAuthHeader } from '@/lib/api';

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:3000';

export default function InterviewQuestions({ topicTitle, isDSA }) {
  const [questions, setQuestions] = useState([]);
  const [expandedIndex, setExpandedIndex] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const requestControllerRef = useRef(null);

  const loadQuestions = useCallback(async () => {
    if (!topicTitle) {
      setError('Topic title is required');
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
    setQuestions([]);
    setExpandedIndex(null);

    try {
      const response = await fetch(`${BACKEND_URL}/api/interview-questions/generate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(await getAuthHeader()),
        },
        signal: controller.signal,
        body: JSON.stringify({
          topicTitle,
          isDSA,
        }),
      });

      const responseText = await response.text();
      let data;
      try {
        data = responseText ? JSON.parse(responseText) : {};
      } catch {
        throw new Error(`Interview questions service returned an invalid response (${response.status})`);
      }

      if (!response.ok) {
        throw new Error(data.error || `Generation failed (${response.status})`);
      }

      if (!data.questions || data.questions.length === 0) {
        throw new Error('No questions were generated');
      }

      setQuestions(data.questions);
    } catch (err) {
      if (err.name === 'AbortError') {
        if (timedOut) setError('Generation timed out. Please try again.');
        return;
      }
      console.error('Interview generation error:', err);
      setError(err.message || 'Failed to generate interview questions. Please try again.');
    } finally {
      window.clearTimeout(timeoutId);
      if (requestControllerRef.current === controller) {
        requestControllerRef.current = null;
        setIsLoading(false);
      }
    }
  }, [topicTitle, isDSA]);

  useEffect(() => {
    loadQuestions();
    return () => requestControllerRef.current?.abort();
  }, [loadQuestions]);

  const toggleExpand = (index) => {
    setExpandedIndex(expandedIndex === index ? null : index);
  };

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center p-12 h-full">
        <Loader className="w-8 h-8 text-[var(--color-primary)] animate-spin mb-4" />
        <p className="text-[var(--color-ink)] font-medium">Curating interview questions...</p>
        <p className="text-[var(--color-body)] text-sm mt-2 text-center max-w-xs">
          AI is gathering highly-asked interview questions for {topicTitle}.
        </p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center p-8 h-full text-center">
        <AlertCircle className="w-10 h-10 text-red-500 mb-4" />
        <p className="text-[var(--color-ink)] font-medium mb-2">{error}</p>
        <button
          onClick={loadQuestions}
          className="mt-4 flex items-center gap-2 px-4 py-2 bg-[var(--color-surface-strong)] hover:bg-[#e2e8f0] text-[var(--color-ink)] rounded-[var(--rounded-pill)] transition-colors text-sm font-medium"
        >
          <RefreshCw className="w-4 h-4" />
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-[var(--color-surface-card)] rounded-[var(--rounded-xl)]">
      <div className="p-5 border-b border-[var(--color-hairline)] shrink-0 flex items-center justify-between bg-white rounded-t-[var(--rounded-xl)]">
        <div>
          <h3 className="text-lg font-semibold text-[var(--color-ink)]">Interview Prep</h3>
          <p className="text-sm text-[var(--color-body)]">Commonly asked questions on {topicTitle}</p>
        </div>
        <button
          onClick={loadQuestions}
          className="p-2 text-[var(--color-body)] hover:text-[var(--color-primary)] hover:bg-[var(--color-primary-soft)] rounded-full transition-colors"
          title="Regenerate questions"
        >
          <RefreshCw className="w-5 h-5" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-5 space-y-4">
        {questions.length === 0 ? (
          <p className="text-[var(--color-body)] text-center text-sm py-8">
            No questions available for this topic.
          </p>
        ) : (
          questions.map((q, index) => (
            <div 
              key={q.id} 
              className="border border-[var(--color-hairline-strong)] rounded-lg overflow-hidden bg-white shadow-sm"
            >
              <button
                onClick={() => toggleExpand(index)}
                className="w-full text-left px-4 py-4 flex items-start justify-between bg-[var(--color-canvas-soft)] hover:bg-[#f1f5f9] transition-colors"
              >
                <span className="font-medium text-[var(--color-ink)] pr-4">
                  {index + 1}. {q.question}
                </span>
                {expandedIndex === index ? (
                  <ChevronUp className="w-5 h-5 text-[var(--color-muted)] shrink-0 mt-0.5" />
                ) : (
                  <ChevronDown className="w-5 h-5 text-[var(--color-muted)] shrink-0 mt-0.5" />
                )}
              </button>
              
              {expandedIndex === index && (
                <div className="px-4 py-4 border-t border-[var(--color-hairline-strong)] bg-white text-sm text-[var(--color-body)] leading-relaxed whitespace-pre-wrap">
                  <span className="font-semibold text-[#44A194] block mb-2">Suggested Answer:</span>
                  {q.answer}
                  {q.leetcodeLink && (
                    <div className="mt-4 pt-3 border-t border-[var(--color-hairline-strong)]">
                      <a href={q.leetcodeLink} target="_blank" rel="noreferrer" className="text-[#44A194] hover:underline font-medium inline-flex items-center gap-1">
                        Solve on LeetCode <span className="material-symbols-outlined text-[16px]">open_in_new</span>
                      </a>
                    </div>
                  )}
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
