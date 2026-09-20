import { useEffect, useMemo, useState } from 'react';
import { getCurrentTopic, getRoadmap, flattenTopics } from '@/lib/learningStorage';
import { useNavigate } from 'react-router-dom';

export default function Mcq() {
  const navigate = useNavigate();
  const [quizSource, setQuizSource] = useState({
    topic: null,
    allTopics: [],
    currentIndex: 0,
  });
  const [selectedOption, setSelectedOption] = useState(-1);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    let mounted = true;

    const loadQuiz = async () => {
      const [current, roadmap] = await Promise.all([getCurrentTopic(), getRoadmap()]);
      const allTopics = flattenTopics(roadmap);

      if (!mounted) return;

      setQuizSource({
        topic: current?.topic || null,
        allTopics,
        currentIndex: current?.currentIndex || 0,
      });
      setSelectedOption(-1);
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

    const distractors = quizSource.allTopics
      .filter((item) => item.title !== activeTopic.title)
      .slice(0, 3)
      .map((item) => item.description || item.title);

    const correctAnswer = activeTopic.description || activeTopic.title;
    const options = [correctAnswer, ...distractors]
      .filter(Boolean)
      .slice(0, 4);

    while (options.length < 4) {
      options.push(`Key concept related to ${activeTopic.title}`);
    }

    const seed = (activeTopic.title || '').length % options.length;
    const shuffled = [...options];
    const [first] = shuffled.splice(0, 1);
    shuffled.splice(seed, 0, first);

    return {
      question: `Which option best summarizes the learning focus for "${activeTopic.title}"?`,
      options: shuffled,
      correctIndex: shuffled.findIndex((item) => item === correctAnswer),
      moduleTitle: activeTopic.module_title || 'Learning Module',
    };
  }, [quizSource]);

  const isCorrect = selectedOption === quiz.correctIndex;
  const options = quiz.options;
  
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

  return (
    <div className="redesign-root font-body bg-[var(--color-canvas)] min-h-screen flex flex-col items-center py-12 px-4 sm:px-6">
      <main className="w-full max-w-[640px] flex flex-col">
        <div className="bg-white rounded-[24px] p-8 sm:p-10 shadow-sm border border-[var(--color-hairline)] relative overflow-hidden">
            <div className="mb-8">
                <div className="flex items-center gap-3 mb-6">
                    <span className="inline-block px-3 py-1 bg-[var(--color-accent-soft)] text-[var(--color-accent)] text-xs font-semibold uppercase tracking-wider rounded-[var(--rounded-pill)]">
                        Quizzing on: {quizSource.topic?.title || 'Topic'}
                    </span>
                    <span className="text-[13px] text-[var(--color-muted)] font-medium truncate">
                        {quiz.moduleTitle}
                    </span>
                </div>
                
                <h1 className="text-[28px] leading-tight font-[300] text-[var(--color-ink)] mt-2 mb-8" style={{ fontFamily: "'Times New Roman', serif" }}>
                    {quiz.question}
                </h1>
            </div>

            <div className="space-y-3">
                {options.map((option, index) => {
                    const isSelected = selectedOption === index;
                    let optionClasses = "relative flex items-center p-4 rounded-[12px] border transition-all cursor-pointer ";
                    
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
                            <div className="flex-1">
                                <span className={`block text-[15px] leading-relaxed ${isSelected ? 'text-[var(--color-ink)] font-medium' : 'text-[var(--color-body)]'}`}>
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

            <div className="mt-10 pt-6 border-t border-[var(--color-hairline)] flex flex-col sm:flex-row items-center justify-between gap-4">
                {submitted ? (
                    <div className={`flex-1 text-sm font-medium px-4 py-3 rounded-[var(--rounded-lg)] ${isCorrect ? 'text-green-800 bg-green-50' : 'text-red-800 bg-red-50'}`}>
                        {isCorrect ? 'Correct! Good understanding.' : 'Not quite. Review the lesson summary.'}
                    </div>
                ) : (
                    <div className="flex-1 text-sm text-[var(--color-muted)]">Select an option to continue</div>
                )}
                
                <button
                    onClick={() => {
                        if (submitted) {
                            // Move to next question if we had real next logic, but we just reset here or they can go back
                            navigate('/roadmap');
                        } else {
                            if (selectedOption !== -1) setSubmitted(true);
                        }
                    }}
                    disabled={!submitted && selectedOption === -1}
                    className="w-full sm:w-auto flex items-center justify-center gap-2 bg-[var(--color-primary)] hover:bg-[var(--color-primary-active)] text-white font-medium text-sm px-8 py-3 rounded-[var(--rounded-pill)] transition-colors disabled:opacity-50 disabled:cursor-not-allowed shrink-0"
                >
                    {submitted ? 'Back to Roadmap' : 'Submit'}
                </button>
            </div>
        </div>
      </main>
    </div>
  );
}
