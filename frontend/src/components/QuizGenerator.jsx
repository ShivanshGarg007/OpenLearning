import { useState, useEffect, useCallback, useRef } from 'react';
import { RefreshCw, CheckCircle, XCircle, AlertCircle, Loader } from 'lucide-react';

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:3000';

export default function QuizGenerator({ transcription, topicTitle }) {
  const [questions, setQuestions] = useState([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [showExplanation, setShowExplanation] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [quizCompleted, setQuizCompleted] = useState(false);
  const requestControllerRef = useRef(null);

  // Load questions on component mount or when requested
  const loadQuestions = useCallback(async () => {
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
    setQuestions([]);
    setCurrentQuestionIndex(0);
    setSelectedAnswers({});
    setShowExplanation({});
    setQuizCompleted(false);

    try {
      const response = await fetch(`${BACKEND_URL}/api/quiz/generate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        signal: controller.signal,
        body: JSON.stringify({
          transcription,
          topicTitle,
        }),
      });

      const responseText = await response.text();
      let data;
      try {
        data = responseText ? JSON.parse(responseText) : {};
      } catch {
        throw new Error(`Quiz service returned an invalid response (${response.status})`);
      }

      if (!response.ok) {
        throw new Error(data.error || `Quiz generation failed (${response.status})`);
      }

      if (!data.questions || data.questions.length === 0) {
        throw new Error('No questions were generated');
      }

      setQuestions(data.questions);
    } catch (err) {
      if (err.name === 'AbortError') {
        if (timedOut) setError('Quiz generation timed out. Please try again.');
        return;
      }
      console.error('Quiz generation error:', err);
      setError(err.message || 'Failed to generate quiz questions. Please try again.');
    } finally {
      window.clearTimeout(timeoutId);
      if (requestControllerRef.current === controller) {
        requestControllerRef.current = null;
        setIsLoading(false);
      }
    }
  }, [topicTitle, transcription]);

  useEffect(() => {
    loadQuestions();
    return () => requestControllerRef.current?.abort();
  }, [loadQuestions]);

  const currentQuestion = questions[currentQuestionIndex];
  const isAnswered = selectedAnswers[currentQuestionIndex] !== undefined;
  const isCorrect = isAnswered && selectedAnswers[currentQuestionIndex] === currentQuestion?.correctAnswer;

  const handleAnswerSelect = (option) => {
    if (isAnswered) return;

    setSelectedAnswers((prev) => ({
      ...prev,
      [currentQuestionIndex]: option,
    }));

    // Auto-show explanation after selection
    setShowExplanation((prev) => ({
      ...prev,
      [currentQuestionIndex]: true,
    }));
  };

  const handleNextQuestion = () => {
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    } else {
      setQuizCompleted(true);
    }
  };

  const handlePreviousQuestion = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(currentQuestionIndex - 1);
    }
  };

  const calculateScore = () => {
    let correct = 0;
    questions.forEach((question, index) => {
      if (selectedAnswers[index] === question.correctAnswer) {
        correct++;
      }
    });
    return correct;
  };

  if (isLoading) {
    return (
      <div className="bg-[var(--color-surface-card)] flex-1 min-h-0 p-8 flex flex-col items-center justify-center overflow-hidden">
        <Loader size={40} className="text-[var(--color-ink)] animate-spin mb-4" />
        <p className="text-gray-600">Generating academic questions...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-[var(--color-surface-card)] flex-1 min-h-0 p-6 flex flex-col justify-center overflow-hidden">
        <div className="flex items-center gap-3 text-red-700 mb-4">
          <AlertCircle size={24} />
          <div>
            <h3 className="font-bold">Error Generating Quiz</h3>
            <p className="text-sm">{error}</p>
          </div>
        </div>
        <button
          onClick={loadQuestions}
          className="w-full bg-[var(--color-surface-strong)] hover:bg-[#2fa87e] text-[var(--color-on-primary)] py-2 rounded-[var(--rounded-lg)] transition-colors font-medium"
        >
          Try Again
        </button>
      </div>
    );
  }

  if (quizCompleted) {
    const score = calculateScore();
    const percentage = ((score / questions.length) * 100).toFixed(0);

    return (
      <div className="bg-[var(--color-surface-card)] flex-1 min-h-0 p-6 flex flex-col overflow-hidden">
        <div className="text-center mb-6">
          <h2 className="text-2xl font-bold text-[var(--color-ink)] mb-2">Quiz Completed!</h2>
          <div className="text-5xl font-bold text-[var(--color-ink)] mb-2">{percentage}%</div>
          <p className="text-lg text-gray-600">
            You scored <span className="font-bold">{score}</span> out of <span className="font-bold">{questions.length}</span> questions
          </p>
        </div>

        {/* Score breakdown */}
        <div className="bg-gradient-to-r from-[var(--color-surface-strong)]/10 to-[#2fa87e]/10 rounded-[var(--rounded-lg)] p-4 mb-6">
          <h3 className="font-bold text-gray-800 mb-3">Your Answers:</h3>
          <div className="space-y-2">
            {questions.map((question, index) => (
              <div key={index} className="flex items-center gap-2 text-sm">
                {selectedAnswers[index] === question.correctAnswer ? (
                  <CheckCircle size={16} className="text-[var(--color-ink)]" />
                ) : (
                  <XCircle size={16} className="text-red-600" />
                )}
                <span className="text-gray-700">
                  Question {index + 1}: {selectedAnswers[index] === question.correctAnswer ? 'Correct' : 'Incorrect'}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="flex gap-3">
          <button
            onClick={loadQuestions}
            className="flex-1 bg-[var(--color-surface-strong)] hover:bg-[#2fa87e] text-[var(--color-on-primary)] py-2 rounded-[var(--rounded-lg)] transition-colors font-medium flex items-center justify-center gap-2"
          >
            <RefreshCw size={18} />
            Generate New Quiz
          </button>
          <button
            onClick={() => {
              setCurrentQuestionIndex(0);
              setSelectedAnswers({});
              setShowExplanation({});
              setQuizCompleted(false);
            }}
            className="flex-1 border border-[var(--color-surface-strong)] text-[var(--color-ink)] hover:bg-[var(--color-surface-strong)]/5 py-2 rounded-[var(--rounded-lg)] transition-colors font-medium"
          >
            Review Answers
          </button>
        </div>
      </div>
    );
  }

  if (questions.length === 0) {
    return (
      <div className="bg-[var(--color-surface-card)] flex-1 min-h-0 p-8 flex items-center justify-center text-center overflow-hidden">
        <p className="text-gray-600">No questions loaded</p>
      </div>
    );
  }

  return (
    <div className="bg-[var(--color-surface-card)] flex flex-col h-full overflow-hidden">
      {/* Quiz Header */}
      <div className="bg-gradient-to-br from-[#65b397] to-[#44a194] text-[var(--color-on-primary)] px-5 py-5 shrink-0 shadow-sm">
        <div className="flex items-start justify-between gap-4 mb-4">
          <h3 className="min-w-0 flex-1 font-bold text-[17px] leading-6 tracking-[-0.01em]">
            Quiz: {topicTitle}
          </h3>
          <span className="shrink-0 text-right text-xs font-semibold leading-5 opacity-95 whitespace-nowrap">
            Question {currentQuestionIndex + 1} of {questions.length}
          </span>
        </div>
        <div className="w-full bg-white/25 rounded-[var(--rounded-pill)] h-2 overflow-hidden">
          <div
            className="bg-white rounded-[var(--rounded-pill)] h-2 transition-all shadow-sm"
            style={{ width: `${((currentQuestionIndex + 1) / questions.length) * 100}%` }}
          ></div>
        </div>
      </div>

      {/* Question Content */}
      <div className="p-5 flex-1 min-h-0 overflow-y-auto overscroll-contain">
        <h4 className="text-base font-semibold text-[var(--color-ink)] mb-4">{currentQuestion?.question}</h4>

        {/* Options */}
        <div className="space-y-2 mb-6">
          {currentQuestion?.options?.map((option, index) => {
            const optionLetter = String.fromCharCode(65 + index);
            const isSelected = selectedAnswers[currentQuestionIndex] === optionLetter;
            const isCorrectOption = currentQuestion.correctAnswer === optionLetter;
            const showCorrect = isAnswered && isCorrectOption;

            return (
              <button
                key={index}
                onClick={() => handleAnswerSelect(optionLetter)}
                disabled={isAnswered}
                className={`w-full p-3 rounded-[var(--rounded-lg)] text-left transition-all border disabled:cursor-not-allowed ${
                  !isAnswered
                    ? 'border-gray-200 hover:border-[var(--color-surface-strong)] hover:bg-[var(--color-surface-strong)]/5'
                    : showCorrect
                    ? 'border-green-500 bg-[var(--color-surface-strong)]'
                    : isSelected && !isCorrect
                    ? 'border-red-500 bg-red-50'
                    : 'border-gray-200 opacity-50'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`w-6 h-6 text-sm rounded-[var(--rounded-pill)] border flex items-center justify-center font-semibold ${
                      !isAnswered
                        ? 'border-gray-300 text-gray-600'
                        : showCorrect
                        ? 'border-green-500 bg-green-500 text-[var(--color-on-primary)]'
                        : isSelected && !isCorrect
                        ? 'border-red-500 bg-red-500 text-[var(--color-on-primary)]'
                        : 'border-gray-300 text-gray-500'
                    }`}
                  >
                    {optionLetter}
                  </div>
                  <span className="flex-1 text-sm font-medium text-gray-800">{option}</span>
                  {showCorrect && <CheckCircle size={18} className="text-[var(--color-ink)]" />}
                  {isSelected && !isCorrect && <XCircle size={18} className="text-red-600" />}
                </div>
              </button>
            );
          })}
        </div>

        {/* Explanation */}
        {showExplanation[currentQuestionIndex] && (
          <div
            className={`p-4 rounded-[var(--rounded-lg)] mb-6 ${
              isCorrect ? 'bg-[var(--color-surface-strong)] border border-green-200' : 'bg-[var(--color-surface-strong)] border border-blue-200'
            }`}
          >
            <div className="flex gap-2 items-start">
              <div className="mt-1">
                {isCorrect ? (
                  <CheckCircle size={20} className="text-[var(--color-ink)] shrink-0" />
                ) : (
                  <AlertCircle size={20} className="text-[var(--color-ink)] shrink-0" />
                )}
              </div>
              <div>
                <p
                  className={`font-bold mb-1 ${
                    isCorrect ? 'text-[var(--color-ink)]' : 'text-[var(--color-ink)]'
                  }`}
                >
                  {isCorrect ? 'Correct!' : 'Explanation:'}
                </p>
                <p className={isCorrect ? 'text-[var(--color-ink)] text-sm' : 'text-[var(--color-ink)] text-sm'}>
                  {currentQuestion?.explanation}
                </p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Navigation Buttons */}
      <div className="bg-gray-50 border-t border-gray-200 p-3 grid grid-cols-3 gap-2 shrink-0 sticky bottom-0 z-10">
        <button
          onClick={handlePreviousQuestion}
          disabled={currentQuestionIndex === 0}
          className="min-w-0 min-h-11 px-2 py-2 border border-gray-300 text-gray-700 rounded-[var(--rounded-lg)] hover:bg-gray-100 transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-xs sm:text-sm font-medium whitespace-nowrap"
        >
          <span className="block truncate">Previous</span>
        </button>
        <button
          onClick={loadQuestions}
          className="min-w-0 min-h-11 px-2 py-2 border border-gray-300 text-gray-700 rounded-[var(--rounded-lg)] hover:bg-gray-100 transition-colors text-xs sm:text-sm font-medium whitespace-nowrap"
        >
          <span className="flex items-center justify-center gap-1.5 truncate">
            <RefreshCw size={15} className="shrink-0" />
            <span className="truncate">New Quiz</span>
          </span>
        </button>
        <button
          onClick={handleNextQuestion}
          disabled={!isAnswered}
          className="min-w-0 min-h-11 px-2 py-2 bg-[var(--color-primary)] hover:bg-[var(--color-primary-active)] text-[var(--color-on-primary)] rounded-[var(--rounded-lg)] transition-colors disabled:opacity-50 disabled:cursor-not-allowed font-semibold text-xs sm:text-sm whitespace-nowrap shadow-sm"
        >
          <span className="block truncate">{currentQuestionIndex === questions.length - 1 ? 'Finish' : 'Next'} <span aria-hidden="true">-&gt;</span></span>
        </button>
      </div>
    </div>
  );
}
