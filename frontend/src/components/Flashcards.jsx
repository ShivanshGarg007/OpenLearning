import { useState, useEffect, useCallback, useRef } from 'react';
import { RefreshCw, Shuffle, ChevronLeft, ChevronRight, Loader, AlertCircle, Check, RotateCcw } from 'lucide-react';
import { getAuthHeader } from '@/lib/api';

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:3000';

const DIFFICULTY_COLORS = {
  easy: '#16a34a',
  medium: '#d97706',
  hard: '#dc2626',
};

const DIFFICULTY_BG = {
  easy: 'rgba(22, 163, 74, 0.08)',
  medium: 'rgba(217, 119, 6, 0.08)',
  hard: 'rgba(220, 38, 38, 0.08)',
};

export default function Flashcards({ topicTitle }) {
  const [allCards, setAllCards] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [knownIds, setKnownIds] = useState(new Set());
  const [learningIds, setLearningIds] = useState(new Set());
  const [viewMode, setViewMode] = useState('all'); // 'all' | 'learning' | 'known'
  const requestControllerRef = useRef(null);

  const loadFlashcards = useCallback(async () => {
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
    setAllCards([]);
    setCurrentIndex(0);
    setIsFlipped(false);
    setKnownIds(new Set());
    setLearningIds(new Set());
    setViewMode('all');

    try {
      const response = await fetch(`${BACKEND_URL}/api/flashcards/generate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...(await getAuthHeader()) },
        signal: controller.signal,
        body: JSON.stringify({ topicTitle }),
      });

      const responseText = await response.text();
      let data;
      try {
        data = responseText ? JSON.parse(responseText) : {};
      } catch {
        throw new Error(`Flashcard service returned an invalid response (${response.status})`);
      }

      if (!response.ok) {
        throw new Error(data.error || `Flashcard generation failed (${response.status})`);
      }

      if (!data.flashcards || data.flashcards.length === 0) {
        throw new Error('No flashcards were generated');
      }

      setAllCards(data.flashcards);
    } catch (err) {
      if (err.name === 'AbortError') {
        if (timedOut) setError('Flashcard generation timed out. Please try again.');
        return;
      }
      console.error('Flashcard generation error:', err);
      setError(err.message || 'Failed to generate flashcards. Please try again.');
    } finally {
      window.clearTimeout(timeoutId);
      if (requestControllerRef.current === controller) {
        requestControllerRef.current = null;
        setIsLoading(false);
      }
    }
  }, [topicTitle]);

  useEffect(() => {
    loadFlashcards();
    return () => requestControllerRef.current?.abort();
  }, [loadFlashcards]);

  // Filtered deck based on viewMode
  const visibleCards = allCards.filter((card) => {
    if (viewMode === 'known') return knownIds.has(card.id);
    if (viewMode === 'learning') return learningIds.has(card.id);
    return true;
  });

  const currentCard = visibleCards[currentIndex];

  const goToNext = useCallback(() => {
    setCurrentIndex((i) => (i < visibleCards.length - 1 ? i + 1 : i));
    setIsFlipped(false);
  }, [visibleCards.length]);

  const goToPrev = useCallback(() => {
    setCurrentIndex((i) => (i > 0 ? i - 1 : i));
    setIsFlipped(false);
  }, []);

  // Keyboard navigation — only re-subscribes when the handlers it calls actually change,
  // instead of adding/removing this listener on every render.
  useEffect(() => {
    const handleKey = (e) => {
      if (e.key === 'ArrowLeft') goToPrev();
      else if (e.key === 'ArrowRight') goToNext();
      else if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        setIsFlipped((f) => !f);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [goToNext, goToPrev]);

  const shuffleCards = () => {
    const shuffled = [...allCards].sort(() => Math.random() - 0.5);
    setAllCards(shuffled);
    setCurrentIndex(0);
    setIsFlipped(false);
  };

  const markKnown = () => {
    if (!currentCard) return;
    setKnownIds((prev) => {
      const next = new Set(prev);
      next.add(currentCard.id);
      return next;
    });
    setLearningIds((prev) => {
      const next = new Set(prev);
      next.delete(currentCard.id);
      return next;
    });
    goToNext();
  };

  const markLearning = () => {
    if (!currentCard) return;
    setLearningIds((prev) => {
      const next = new Set(prev);
      next.add(currentCard.id);
      return next;
    });
    setKnownIds((prev) => {
      const next = new Set(prev);
      next.delete(currentCard.id);
      return next;
    });
    goToNext();
  };

  // Loading state
  if (isLoading) {
    return (
      <div className="bg-[var(--color-surface-card)] flex-1 min-h-0 p-8 flex flex-col items-center justify-center overflow-hidden">
        <Loader size={40} className="text-[var(--color-ink)] animate-spin mb-4" />
        <p className="text-[var(--color-body)] text-sm">Generating flashcards...</p>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="bg-[var(--color-surface-card)] flex-1 min-h-0 p-6 flex flex-col justify-center overflow-hidden">
        <div className="flex items-center gap-3 text-red-700 mb-4">
          <AlertCircle size={24} />
          <div>
            <h3 className="font-bold">Error Generating Flashcards</h3>
            <p className="text-sm">{error}</p>
          </div>
        </div>
        <button
          onClick={loadFlashcards}
          className="w-full bg-[var(--color-surface-strong)] hover:bg-[var(--color-hairline-strong)] text-[var(--color-ink)] py-2 rounded-[var(--rounded-lg)] transition-colors font-medium"
        >
          Try Again
        </button>
      </div>
    );
  }

  // Empty state
  if (allCards.length === 0) {
    return (
      <div className="bg-[var(--color-surface-card)] flex-1 min-h-0 p-8 flex items-center justify-center text-center overflow-hidden">
        <p className="text-[var(--color-body)]">No flashcards loaded</p>
      </div>
    );
  }

  // No cards in current filter
  if (visibleCards.length === 0) {
    return (
      <div className="bg-[var(--color-surface-card)] flex flex-col h-full overflow-hidden">
        <FlashcardHeader
          viewMode={viewMode}
          setViewMode={setViewMode}
          setCurrentIndex={setCurrentIndex}
          setIsFlipped={setIsFlipped}
          knownCount={knownIds.size}
          learningCount={learningIds.size}
          totalCount={allCards.length}
        />
        <div className="flex-1 flex flex-col items-center justify-center p-6 text-center">
          <p className="text-[var(--color-body)] mb-3">No cards in this category yet.</p>
          <button
            onClick={() => { setViewMode('all'); setCurrentIndex(0); setIsFlipped(false); }}
            className="text-sm text-[var(--color-primary)] hover:underline font-medium"
          >
            View all cards
          </button>
        </div>
      </div>
    );
  }

  const difficulty = currentCard?.difficulty || 'medium';

  return (
    <div className="bg-[var(--color-surface-card)] flex flex-col h-full overflow-hidden">
      {/* Category tabs */}
      <FlashcardHeader
        viewMode={viewMode}
        setViewMode={setViewMode}
        setCurrentIndex={setCurrentIndex}
        setIsFlipped={setIsFlipped}
        knownCount={knownIds.size}
        learningCount={learningIds.size}
        totalCount={allCards.length}
      />

      {/* Card area */}
      <div className="flex-1 min-h-0 p-5 flex flex-col overflow-hidden">
        {/* Progress + counter */}
        <div className="flex items-center justify-between mb-3 shrink-0">
          <span className="text-xs font-semibold text-[var(--color-muted)]">
            {currentIndex + 1} of {visibleCards.length}
          </span>
          <div className="flex items-center gap-1.5">
            <span
              className="inline-block w-2 h-2 rounded-full"
              style={{ backgroundColor: DIFFICULTY_COLORS[difficulty] }}
            />
            <span className="text-xs font-medium capitalize" style={{ color: DIFFICULTY_COLORS[difficulty] }}>
              {difficulty}
            </span>
          </div>
        </div>

        {/* Progress bar */}
        <div className="w-full h-1.5 rounded-full bg-[var(--color-surface-strong)] mb-4 shrink-0 overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-300"
            style={{
              width: `${((currentIndex + 1) / visibleCards.length) * 100}%`,
              backgroundColor: 'var(--color-primary)',
            }}
          />
        </div>

        {/* Flip card */}
        <div
          className="flex-1 min-h-0 cursor-pointer select-none"
          style={{ perspective: '1200px' }}
          onClick={() => setIsFlipped((f) => !f)}
        >
          <div
            className="relative w-full h-full transition-transform duration-500"
            style={{
              transformStyle: 'preserve-3d',
              transform: isFlipped ? 'rotateY(180deg)' : 'rotateY(0deg)',
            }}
          >
            {/* Front */}
            <div
              className="absolute inset-0 rounded-[var(--rounded-xl)] border border-[var(--color-hairline)] p-6 flex flex-col items-center justify-center text-center overflow-y-auto"
              style={{
                backfaceVisibility: 'hidden',
                WebkitBackfaceVisibility: 'hidden',
                background: `linear-gradient(135deg, var(--color-surface-card) 0%, ${DIFFICULTY_BG[difficulty]} 100%)`,
              }}
            >
              <div className="text-xs font-semibold uppercase tracking-wider text-[var(--color-muted)] mb-4">Question</div>
              <p className="text-base font-semibold text-[var(--color-ink)] leading-relaxed">{currentCard?.front}</p>
              <div className="mt-6 text-xs text-[var(--color-muted)]">Click to reveal answer</div>
            </div>

            {/* Back */}
            <div
              className="absolute inset-0 rounded-[var(--rounded-xl)] border border-[var(--color-primary)] p-6 flex flex-col items-center justify-center text-center overflow-y-auto"
              style={{
                backfaceVisibility: 'hidden',
                WebkitBackfaceVisibility: 'hidden',
                transform: 'rotateY(180deg)',
                background: `linear-gradient(135deg, var(--color-canvas-soft) 0%, rgba(83,125,150,0.06) 100%)`,
              }}
            >
              <div className="text-xs font-semibold uppercase tracking-wider text-[var(--color-primary)] mb-4">Answer</div>
              <p className="text-sm text-[var(--color-ink)] leading-relaxed">{currentCard?.back}</p>
            </div>
          </div>
        </div>

        {/* Mark buttons */}
        <div className="flex gap-2 mt-4 shrink-0">
          <button
            onClick={(e) => { e.stopPropagation(); markLearning(); }}
            className="flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-[var(--rounded-lg)] border border-amber-300 bg-amber-50 hover:bg-amber-100 text-amber-700 text-xs font-semibold transition-colors"
          >
            <RotateCcw size={14} />
            Still Learning
          </button>
          <button
            onClick={(e) => { e.stopPropagation(); markKnown(); }}
            className="flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-[var(--rounded-lg)] border border-green-300 bg-green-50 hover:bg-green-100 text-green-700 text-xs font-semibold transition-colors"
          >
            <Check size={14} />
            Got It
          </button>
        </div>
      </div>

      {/* Footer navigation */}
      <div className="bg-[var(--color-canvas-soft)] border-t border-[var(--color-hairline)] p-3 grid grid-cols-3 gap-2 shrink-0">
        <button
          onClick={goToPrev}
          disabled={currentIndex === 0}
          className="min-h-10 flex items-center justify-center gap-1 px-2 py-2 border border-[var(--color-hairline-strong)] text-[var(--color-body)] rounded-[var(--rounded-lg)] hover:bg-[var(--color-surface-strong)] transition-colors disabled:opacity-40 disabled:cursor-not-allowed text-xs font-medium"
        >
          <ChevronLeft size={15} />
          Prev
        </button>
        <button
          onClick={shuffleCards}
          className="min-h-10 flex items-center justify-center gap-1 px-2 py-2 border border-[var(--color-hairline-strong)] text-[var(--color-body)] rounded-[var(--rounded-lg)] hover:bg-[var(--color-surface-strong)] transition-colors text-xs font-medium"
        >
          <Shuffle size={15} />
          Shuffle
        </button>
        <button
          onClick={goToNext}
          disabled={currentIndex >= visibleCards.length - 1}
          className="min-h-10 flex items-center justify-center gap-1 px-2 py-2 bg-[var(--color-primary)] hover:bg-[var(--color-primary-active)] text-white rounded-[var(--rounded-lg)] transition-colors disabled:opacity-40 disabled:cursor-not-allowed text-xs font-semibold shadow-sm"
        >
          Next
          <ChevronRight size={15} />
        </button>
      </div>
    </div>
  );
}

function FlashcardHeader({ viewMode, setViewMode, setCurrentIndex, setIsFlipped, knownCount, learningCount, totalCount }) {
  const tabs = [
    { id: 'all', label: `All (${totalCount})` },
    { id: 'learning', label: `Learning (${learningCount})` },
    { id: 'known', label: `Known (${knownCount})` },
  ];

  return (
    <div className="flex p-2.5 gap-1.5 border-b border-[var(--color-hairline)] shrink-0 bg-[var(--color-canvas-soft)] overflow-x-auto hide-scrollbar">
      {tabs.map((t) => (
        <button
          key={t.id}
          onClick={() => {
            setViewMode(t.id);
            setCurrentIndex(0);
            setIsFlipped(false);
          }}
          className={`px-3 py-1.5 text-xs font-medium rounded-[var(--rounded-pill)] whitespace-nowrap transition-colors ${
            viewMode === t.id
              ? 'bg-white text-[var(--color-ink)] shadow-sm border border-[var(--color-hairline)]'
              : 'text-[var(--color-body)] hover:bg-[var(--color-surface-strong)]'
          }`}
        >
          {t.label}
        </button>
      ))}
    </div>
  );
}
