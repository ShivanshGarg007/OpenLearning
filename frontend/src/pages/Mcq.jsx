import { useEffect, useMemo, useState } from 'react';
import { getCurrentTopic, getRoadmap, flattenTopics } from '@/lib/learningStorage';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Brain, Check, Flame, Sparkles, Target } from 'lucide-react';

export default function Mcq() {
  const navigate = useNavigate();
  const [quizSource, setQuizSource] = useState({
    topic: null,
    allTopics: [],
    currentIndex: 0,
  });
  const [selectedOption, setSelectedOption] = useState(-1);
  const [submitted, setSubmitted] = useState(false);
    const [questionIndex, setQuestionIndex] = useState(0);
    const [score, setScore] = useState(0);
    const [isLoading, setIsLoading] = useState(true);
    const [loadError, setLoadError] = useState('');
    const [showResults, setShowResults] = useState(false);
    const [showHint, setShowHint] = useState(false);

  useEffect(() => {
    let mounted = true;

    const loadQuiz = async () => {
            try {
                setIsLoading(true);
                setLoadError('');
                const [current, roadmap] = await Promise.all([getCurrentTopic(), getRoadmap()]);
                const allTopics = flattenTopics(roadmap);

                if (!mounted) return;

                setQuizSource({
                    topic: current?.topic || null,
                    allTopics,
                    currentIndex: current?.currentIndex || 0,
                });
            } catch {
                if (mounted) setLoadError('We could not load your active quiz. Please try again.');
            } finally {
                if (mounted) setIsLoading(false);
            }
    };

    loadQuiz();

    return () => {
      mounted = false;
    };
  }, []);

  const quiz = useMemo(() => {
    const activeTopic = quizSource.topic;
    if (!activeTopic) {
      return {
        question: 'No active topic available for quiz generation.',
        options: ['Generate a roadmap first to unlock quizzes.'],
        correctIndex: 0,
        moduleTitle: 'No module selected',
      };
    }

        const otherTopics = quizSource.allTopics.filter((item) => item.title !== activeTopic.title);
        const questionType = questionIndex % 5;
        const distractors = otherTopics.slice(0, 3);
        const correctAnswer = questionType === 2
            ? activeTopic.module_title || 'Learning Module'
            : activeTopic.title;
        const optionValues = questionType === 2
            ? distractors.map((item) => item.module_title || 'Other module')
            : distractors.map((item) => item.title);
        const options = [correctAnswer, ...optionValues]
      .filter(Boolean)
      .slice(0, 4);

    while (options.length < 4) {
      options.push(`Key concept related to ${activeTopic.title}`);
    }

    const seed = (activeTopic.title || '').length % options.length;
    const shuffled = [...options];
    const [first] = shuffled.splice(0, 1);
    shuffled.splice(seed, 0, first);

        const questions = [
            `Which option best summarizes the learning focus for "${activeTopic.title}"?`,
            `Which topic is the current lesson focused on?`,
            `Which module contains this learning topic?`,
            `Which statement best captures what you should understand after this lesson?`,
            `Which topic would you review to revisit this exact concept?`,
        ];

        return {
            question: questions[questionType],
      options: shuffled,
      correctIndex: shuffled.findIndex((item) => item === correctAnswer),
      moduleTitle: activeTopic.module_title || 'Learning Module',
            hint: questionType === 2
                ? 'Look at the module label attached to the active topic.'
                : 'Use the active topic and its lesson context as your strongest clue.',
            explanation: questionType === 2
                ? `This topic belongs to the ${activeTopic.module_title || 'current learning'} module.`
                : `The active lesson is ${activeTopic.title}. Its learning focus is based on the lesson content shown in your roadmap.`,
    };
    }, [quizSource, questionIndex]);

    const questionPrompts = [
        `Which option best summarizes the learning focus for "${quizSource.topic?.title || 'this topic'}"?`,
        `What is the central idea a learner should take from "${quizSource.topic?.title || 'this topic'}"?`,
        `Which statement most accurately describes the key takeaway from this lesson?`,
        `If you had to explain this topic in one line, which option would be most useful?`,
        `Which answer shows the clearest understanding of this learning topic?`,
    ];
    const questionCount = questionPrompts.length;
    const questionText = quiz.question || questionPrompts[questionIndex] || questionPrompts[0];

    const restartQuiz = () => {
        setSelectedOption(-1);
        setSubmitted(false);
        setQuestionIndex(0);
        setScore(0);
        setShowResults(false);
        setShowHint(false);
    };

    const handleSubmit = () => {
        if (selectedOption === -1) return;
        if (selectedOption === quiz.correctIndex) setScore((value) => value + 1);
        setSubmitted(true);
    };

    const handleNext = () => {
        if (questionIndex === questionCount - 1) {
            setShowResults(true);
            return;
        }
        setQuestionIndex((value) => value + 1);
        setSelectedOption(-1);
        setSubmitted(false);
        setShowHint(false);
    };

  const isCorrect = selectedOption === quiz.correctIndex;
  const options = quiz.options;
    const answeredCount = questionIndex + (submitted ? 1 : 0);
  
    if (isLoading) {
        return (
            <div className="redesign-root min-h-screen flex flex-col items-center py-6 px-4 sm:px-6 animate-pulse">
                <main className="w-full max-w-5xl grid lg:grid-cols-[minmax(0,1fr)_230px] gap-5 items-start">
                    <div className="bg-white rounded-[var(--rounded-xxl)] p-5 sm:p-6 shadow-sm border border-[var(--color-hairline)]">
                        <div className="flex items-center justify-between gap-4 mb-5">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-[var(--rounded-lg)] bg-[var(--color-surface-strong)]" />
                                <div className="space-y-2">
                                    <div className="h-3 w-28 rounded bg-[var(--color-surface-strong)]" />
                                    <div className="h-3 w-36 rounded bg-[var(--color-surface-strong)]" />
                                </div>
                            </div>
                            <div className="h-7 w-24 rounded-full bg-[var(--color-surface-strong)]" />
                        </div>
                        <div className="h-6 w-56 rounded-full bg-[var(--color-surface-strong)] mb-5" />
                        <div className="flex items-center justify-between mb-3">
                            <div className="h-3 w-24 rounded bg-[var(--color-surface-strong)]" />
                            <div className="h-3 w-10 rounded bg-[var(--color-surface-strong)]" />
                        </div>
                        <div className="h-1.5 w-full rounded-full bg-[var(--color-surface-strong)] mb-5" />
                        <div className="space-y-2 mb-5">
                            <div className="h-7 w-full rounded bg-[var(--color-surface-strong)]" />
                            <div className="h-7 w-4/5 rounded bg-[var(--color-surface-strong)]" />
                        </div>
                        <div className="space-y-3">
                            {[1, 2, 3, 4].map((item) => (
                                <div key={item} className="h-14 rounded-[var(--rounded-lg)] border border-[var(--color-hairline)] bg-[var(--color-canvas-soft)]" />
                            ))}
                        </div>
                        <div className="mt-6 pt-4 border-t border-[var(--color-hairline)] flex items-center justify-between gap-4">
                            <div className="h-10 w-44 rounded-[var(--rounded-lg)] bg-[var(--color-surface-strong)]" />
                            <div className="h-10 w-32 rounded-full bg-[var(--color-surface-strong)]" />
                        </div>
                    </div>
                    <aside className="space-y-4 hidden lg:block">
                        <div className="h-32 rounded-[var(--rounded-xxl)] bg-[var(--color-surface-strong)]" />
                        <div className="h-40 rounded-[var(--rounded-xxl)] bg-white border border-[var(--color-hairline)]" />
                    </aside>
                </main>
                <p className="text-center text-sm text-[var(--color-body)] mt-4">Preparing your knowledge check...</p>
            </div>
        );
    }

    if (loadError) {
        return (
            <div className="redesign-root min-h-screen flex items-center justify-center p-6">
                <div className="bg-white p-8 rounded-[var(--rounded-xxl)] shadow-sm max-w-md w-full text-center border border-[var(--color-hairline)]">
                    <span className="material-symbols-outlined text-4xl text-red-500">error</span>
                    <h2 className="text-xl font-semibold mt-3 text-[var(--color-ink)]">Quiz unavailable</h2>
                    <p className="text-sm text-[var(--color-body)] mt-2 mb-6">{loadError}</p>
                    <button onClick={() => window.location.reload()} className="w-full px-6 py-3 bg-[var(--color-primary)] text-white rounded-[var(--rounded-pill)] font-medium">Try again</button>
                </div>
            </div>
        );
    }

    if (!quizSource.topic && options.length === 1) {
    return (
        <div className="redesign-root font-body bg-[var(--color-canvas)] min-h-screen flex items-center justify-center p-6 text-[var(--color-ink)]">
            <div className="bg-white p-12 rounded-[var(--rounded-xxl)] shadow-sm max-w-md w-full text-center border border-[var(--color-hairline)]">
                <span className="material-symbols-outlined text-[48px] text-[var(--color-primary)] mb-4">route</span>
                <h2 className="text-xl font-medium mb-3">No active roadmap</h2>
                <p className="text-[var(--color-body)] mb-8 text-sm">Create a roadmap first to unlock adaptive knowledge checks.</p>
                <button onClick={() => navigate('/')} className="px-6 py-3 w-full bg-[var(--color-primary)] text-white rounded-[var(--rounded-pill)] hover:bg-[var(--color-primary-active)] transition-colors font-medium">
                    Go to Home
                </button>
            </div>
        </div>
    )
  }

    if (showResults) {
        return (
            <div className="redesign-root min-h-screen flex items-center justify-center p-6 text-[var(--color-ink)]">
                <div className="bg-white p-8 sm:p-10 rounded-[var(--rounded-xxl)] shadow-sm max-w-md w-full text-center border border-[var(--color-hairline)]">
                    <span className="material-symbols-outlined text-5xl text-[var(--color-accent)]">emoji_events</span>
                    <p className="mt-4 text-xs font-bold uppercase tracking-widest text-[var(--color-muted)]">Knowledge check complete</p>
                    <h1 className="text-3xl font-semibold mt-2">{score} / {questionCount}</h1>
                    <p className="text-sm text-[var(--color-body)] mt-2 mb-8">Keep going. Every review strengthens your learning path.</p>
                    <div className="flex gap-3">
                        <button onClick={restartQuiz} className="flex-1 px-4 py-3 border border-[var(--color-hairline-strong)] rounded-[var(--rounded-pill)] font-medium">Retry quiz</button>
                        <button onClick={() => navigate('/roadmap')} className="flex-1 px-4 py-3 bg-[var(--color-primary)] text-white rounded-[var(--rounded-pill)] font-medium">View roadmap</button>
                    </div>
                </div>
            </div>
        );
    }

    return (
    <div className="redesign-root font-body bg-[var(--color-canvas)] min-h-screen flex flex-col items-center py-6 px-4 sm:px-6">
            <main className="w-full max-w-5xl grid lg:grid-cols-[minmax(0,1fr)_230px] gap-5 items-start">
        <div className="bg-white rounded-[var(--rounded-xxl)] p-5 sm:p-6 shadow-sm border border-[var(--color-hairline)] relative overflow-hidden">
                        <div className="absolute inset-x-0 top-0 h-1 bg-[var(--color-primary)]" />
            <div className="mb-5">
                                <div className="flex items-start justify-between gap-4 mb-6">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 rounded-[var(--rounded-lg)] bg-[var(--color-primary-soft)] text-[var(--color-primary)] flex items-center justify-center">
                                                <Brain size={20} />
                                            </div>
                                            <div>
                                                <p className="text-xs font-bold uppercase tracking-widest text-[var(--color-primary)]">Knowledge check</p>
                                                <p className="text-xs text-[var(--color-muted)] mt-1">{quiz.moduleTitle}</p>
                                            </div>
                                        </div>
                                        <span className="flex items-center gap-1.5 text-xs font-semibold text-[#B66B00] bg-[#FFF5D9] px-2.5 py-1.5 rounded-full whitespace-nowrap">
                                            <Flame size={14} /> Study session
                                        </span>
                </div>
                                <div className="inline-flex max-w-full px-3 py-1 bg-[var(--color-accent-soft)] text-[var(--color-accent)] text-xs font-semibold uppercase tracking-wider rounded-[var(--rounded-pill)] truncate">
                                        Topic: {quizSource.topic?.title || 'Topic'}
                                </div>
                <div className="flex items-end justify-between gap-4 mb-3">
                  <p className="text-xs font-bold uppercase tracking-widest text-[var(--color-muted)]">Question {questionIndex + 1} of {questionCount}</p>
                  <span className="text-sm font-semibold text-[var(--color-primary)]">{Math.round(((questionIndex + 1) / questionCount) * 100)}%</span>
                </div>
                <div className="h-1.5 bg-[var(--color-surface-strong)] rounded-full overflow-hidden mb-5">
                  <div className="h-full bg-[var(--color-primary)] rounded-full transition-all" style={{ width: `${((questionIndex + 1) / questionCount) * 100}%` }} />
                </div>
                <h1 className="text-xl sm:text-2xl leading-tight font-semibold text-[var(--color-ink)]">
                    {questionText}
                </h1>
            </div>

            <div className="space-y-3">
                {options.map((option, index) => {
                    const isSelected = selectedOption === index;
                    let optionClasses = "relative flex items-center gap-3 p-3 rounded-[12px] border transition-all cursor-pointer hover:-translate-y-0.5 hover:shadow-sm ";
                    
                    if (submitted) {
                        if (index === quiz.correctIndex) {
                            optionClasses += "border-green-500 bg-green-50";
                        } else if (isSelected && !isCorrect) {
                            optionClasses += "border-red-500 bg-red-50 opacity-80";
                        } else {
                            optionClasses += "border-[var(--color-hairline)] opacity-50 bg-white";
                        }
                    } else {
                        if (isSelected) {
                            optionClasses += "border-[var(--color-primary)] bg-[var(--color-primary-soft)]";
                        } else {
                            optionClasses += "border-[var(--color-hairline-strong)] hover:bg-[var(--color-canvas-soft)] bg-white";
                        }
                    }

                    return (
                        <label key={index} className={optionClasses}>
                            <input 
                                className="sr-only" 
                                name="quiz_option" 
                                type="radio" 
                                checked={isSelected} 
                                onChange={() => !submitted && setSelectedOption(index)} 
                                disabled={submitted}
                            />
                                                        <span className={`w-8 h-8 rounded-full border flex items-center justify-center text-xs font-bold shrink-0 ${isSelected ? 'border-[var(--color-primary)] bg-[var(--color-primary)] text-white' : 'border-[var(--color-hairline-strong)] text-[var(--color-muted)]'}`}>
                                                            {String.fromCharCode(65 + index)}
                                                        </span>
                                                        <div className="flex-1 min-w-0">
                                                            <span className={`block text-[15px] leading-snug ${isSelected ? 'text-[var(--color-ink)] font-medium' : 'text-[var(--color-body)]'}`}>
                                    {option}
                                </span>
                            </div>
                            {submitted && index === quiz.correctIndex && (
                                <span className="material-symbols-outlined text-green-600 ml-3">check_circle</span>
                            )}
                            {submitted && isSelected && !isCorrect && (
                                <span className="material-symbols-outlined text-red-600 ml-3">cancel</span>
                            )}
                        </label>
                    );
                })}
            </div>

                        {!submitted && (
                            <div className="mt-4 relative">
                                <button
                                    type="button"
                                    onClick={() => setShowHint((value) => !value)}
                                    className="text-sm font-medium text-[var(--color-primary)] hover:text-[var(--color-primary-active)] transition-colors"
                                >
                                    {showHint ? 'Hide hint' : 'Need a hint?'}
                                </button>
                                {showHint && (
                                    <div className="absolute left-0 top-full z-20 mt-2 w-full sm:w-[min(420px,calc(100vw-3rem))] flex gap-2 items-start rounded-[var(--rounded-lg)] bg-white border border-[var(--color-hairline)] p-3 text-sm text-[var(--color-body)] shadow-lg">
                                        <span className="material-symbols-outlined text-[var(--color-primary)] text-[18px]">lightbulb</span>
                                        <span>{quiz.hint}</span>
                                    </div>
                                )}
                            </div>
                        )}

                        {submitted && (
                            <div className="mt-5 rounded-[var(--rounded-lg)] bg-[var(--color-canvas-soft)] border border-[var(--color-hairline)] p-4">
                                <p className="text-xs font-bold uppercase tracking-wider text-[var(--color-muted)] mb-1">Why this matters</p>
                                <p className="text-sm leading-relaxed text-[var(--color-body)]">{quiz.explanation}</p>
                            </div>
                        )}

            <div className="mt-6 pt-4 border-t border-[var(--color-hairline)] flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
                {submitted ? (
                    <div className={`flex-1 text-sm font-medium px-4 py-3 rounded-[var(--rounded-lg)] ${isCorrect ? 'text-green-800 bg-green-50' : 'text-red-800 bg-red-50'}`}>
                        {isCorrect ? 'Correct! Good understanding.' : 'Not quite. Review the lesson summary.'}
                    </div>
                ) : (
                    <div className="flex-1 text-sm text-[var(--color-muted)]">Select an option to continue</div>
                )}
                
                <button
                    onClick={submitted ? handleNext : handleSubmit}
                    disabled={!submitted && selectedOption === -1}
                    className="w-full sm:w-auto flex items-center justify-center gap-2 bg-[var(--color-primary)] hover:bg-[var(--color-primary-active)] text-white font-medium text-sm px-8 py-3 rounded-[var(--rounded-pill)] transition-colors disabled:opacity-50 disabled:cursor-not-allowed shrink-0"
                >
                                        {submitted ? (questionIndex === questionCount - 1 ? 'See results' : 'Next question') : 'Check answer'}
                                        {submitted ? <ArrowRight size={16} /> : <Check size={16} />}
                </button>
            </div>
        </div>
                <aside className="space-y-4">
                    <div className="bg-[var(--color-primary)] text-white rounded-[var(--rounded-xxl)] p-5 shadow-sm overflow-hidden relative">
                        <div className="relative">
                            <div className="flex items-center justify-between mb-5">
                                <span className="text-xs uppercase tracking-widest text-white/75">Session progress</span>
                                <Target size={16} className="text-white/75" />
                            </div>
                            <p className="text-3xl font-semibold">{answeredCount}<span className="text-base text-white/50">/{questionCount}</span></p>
                            <p className="text-xs text-white/60 mt-1">questions explored</p>
                            <div className="h-1.5 bg-white/15 rounded-full mt-5 overflow-hidden">
                                <div className="h-full bg-white rounded-full transition-all" style={{ width: `${(answeredCount / questionCount) * 100}%` }} />
                            </div>
                        </div>
                    </div>
                    <div className="bg-white rounded-[var(--rounded-xxl)] p-5 border border-[var(--color-hairline)] shadow-sm">
                        <p className="text-xs font-bold uppercase tracking-widest text-[var(--color-muted)] mb-4">Your focus kit</p>
                        <div className="space-y-4">
                            <div className="flex items-start gap-3">
                                <Target size={17} className="text-[var(--color-primary)] mt-0.5" />
                                <div><p className="text-sm font-semibold text-[var(--color-ink)]">One idea at a time</p><p className="text-xs text-[var(--color-body)] mt-1">Read every option before choosing.</p></div>
                            </div>
                            <div className="flex items-start gap-3">
                                <Sparkles size={17} className="text-[#B66B00] mt-0.5" />
                                <div><p className="text-sm font-semibold text-[var(--color-ink)]">Hints are allowed</p><p className="text-xs text-[var(--color-body)] mt-1">Use them to learn, not just score.</p></div>
                            </div>
                        </div>
                    </div>
                </aside>
      </main>
    </div>
  );
}
