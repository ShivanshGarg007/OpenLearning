import { useEffect, useState } from 'react';
import { getCurrentTopic, markCurrentTopicComplete, navigateToNextTopic, navigateToPreviousTopic } from '@/lib/learningStorage';
import ChatBot from '@/components/ChatBot';
import QuizGenerator from '@/components/QuizGenerator';
import Flashcards from '@/components/Flashcards';
import StudyGuide from '@/components/StudyGuide';
import InterviewQuestions from '@/components/InterviewQuestions';
import { toTitle } from '@/lib/utils';
import { getCertificateData } from '@/lib/learningStorage';

function toEmbedUrl(url) {
  if (!url) return '';
  const videoIdFromWatch = url.includes('v=') ? url.split('v=')[1]?.split('&')[0] : '';
  const videoIdFromShort = url.includes('youtu.be/') ? url.split('youtu.be/')[1]?.split('?')[0] : '';
  const id = videoIdFromWatch || videoIdFromShort;
  return id ? `https://www.youtube.com/embed/${id}` : '';
}

export default function VideoPlayer() {
  const [refreshTick, setRefreshTick] = useState(0);
  const [current, setCurrent] = useState({ topic: null, currentIndex: 0, totalTopics: 0 });
  const [isMarking, setIsMarking] = useState(false);
  const [isNavigating, setIsNavigating] = useState(false);
  const [activeTab, setActiveTab] = useState('guide'); // 'guide', 'content', 'chat', 'quiz', 'flashcards'
  const [pendingChatQuestion, setPendingChatQuestion] = useState('');
  const [isGeneratingCertificate, setIsGeneratingCertificate] = useState(false);

  useEffect(() => {
    let mounted = true;

    const loadCurrentTopic = async () => {
      const currentTopicData = await getCurrentTopic();
      if (!mounted) return;
      setCurrent(currentTopicData);
      // VoiceTutor reads this to scope the AI tutor to the course being studied.
      localStorage.setItem('current_topic', JSON.stringify({
        topic: currentTopicData.topic,
        roadmap: currentTopicData.roadmap,
      }));
    };

    loadCurrentTopic();

    return () => {
      mounted = false;
    };
  }, [refreshTick]);

  const topic = current.topic;
  const embedUrl = toEmbedUrl(topic?.video?.url);

  const onMarkComplete = async () => {
    if (!topic || isMarking) return;

    setIsMarking(true);
    try {
      await markCurrentTopicComplete();
      setRefreshTick((prev) => prev + 1);
    } finally {
      setIsMarking(false);
    }
  };

  const onNextVideo = async () => {
    if (isNavigating || current.currentIndex >= current.totalTopics - 1) return;

    setIsNavigating(true);
    try {
      await navigateToNextTopic();
      setRefreshTick((prev) => prev + 1);
    } catch (error) {
      console.error('Failed to navigate to next video:', error);
    } finally {
      setIsNavigating(false);
    }
  };

  const onPreviousVideo = async () => {
    if (isNavigating || current.currentIndex <= 0) return;

    setIsNavigating(true);
    try {
      await navigateToPreviousTopic();
      setRefreshTick((prev) => prev + 1);
    } catch (error) {
      console.error('Failed to navigate to previous video:', error);
    } finally {
      setIsNavigating(false);
    }
  };

  const isDSACourse = /dsa|data structure|algorithm/i.test(current.roadmap?.course_title || '');

  const tabs = [
    { id: 'guide', label: 'Study Guide' },
    { id: 'content', label: 'Content' },
    { id: 'chat', label: 'AI Chat' },
    { id: 'quiz', label: 'Quiz' },
    { id: 'flashcards', label: 'Flashcards' },
    { id: 'interview', label: 'Interview Prep' },
  ];

  const handleAskFromGuide = (question) => {
    setPendingChatQuestion(question);
    setActiveTab('chat');
  };

  const buildResources = () => {
    if (!topic) return [];
    const q = encodeURIComponent(`${topic.title} ${current.roadmap?.course_title || ''}`.trim());
    const tq = encodeURIComponent(topic.title);
    return [
      { label: 'GeeksForGeeks', url: `https://www.google.com/search?q=site:geeksforgeeks.org+${tq}+tutorial` },
      { label: 'YouTube', url: `https://www.youtube.com/results?search_query=${q}` },
      { label: 'Medium', url: `https://medium.com/search?q=${q}` },
      { label: 'Wikipedia', url: `https://en.wikipedia.org/w/index.php?search=${tq}` },
      { label: 'Stack Overflow', url: `https://stackoverflow.com/search?q=${tq}` },
      { label: 'Reddit', url: `https://www.reddit.com/search/?q=${q}` },
    ];
  };

  if (!topic && refreshTick === 0) {
    return (
      <div className="redesign-root font-body bg-[var(--color-canvas)] min-h-screen flex flex-col h-screen overflow-hidden animate-pulse">
        <header className="h-16 bg-[var(--color-surface-card)] border-b border-[var(--color-hairline)] flex items-center px-6 z-20 shrink-0 gap-4">
          <div className="h-6 bg-[var(--color-surface-strong)] rounded w-1/4"></div>
          <div className="ml-auto h-8 bg-[var(--color-surface-strong)] rounded-[var(--rounded-pill)] w-24"></div>
        </header>
        <main className="flex-1 overflow-hidden p-4 lg:p-6 flex flex-col lg:flex-row gap-6">
          <div className="flex-1 lg:w-[65%] flex flex-col gap-6">
            <div className="w-full aspect-video bg-[var(--color-surface-strong)] rounded-[var(--rounded-xl)]"></div>
            <div className="bg-[var(--color-surface-card)] p-6 rounded-[var(--rounded-xl)] h-32 border border-[var(--color-hairline)] flex flex-col justify-between">
              <div className="h-4 bg-[var(--color-surface-strong)] rounded w-24"></div>
              <div className="flex gap-3">
                <div className="h-10 bg-[var(--color-surface-strong)] rounded-[var(--rounded-pill)] w-24"></div>
                <div className="h-10 bg-[var(--color-surface-strong)] rounded-[var(--rounded-pill)] w-32"></div>
                <div className="h-10 bg-[var(--color-surface-strong)] rounded-[var(--rounded-pill)] w-24"></div>
              </div>
            </div>
          </div>
          <div className="lg:w-[35%] flex flex-col h-full bg-[var(--color-surface-card)] rounded-[var(--rounded-xl)] border border-[var(--color-hairline)]">
            <div className="flex p-3 gap-2 border-b border-[var(--color-hairline)] bg-[var(--color-canvas-soft)] rounded-t-[var(--rounded-xl)]">
              <div className="h-8 bg-[var(--color-surface-strong)] rounded-[var(--rounded-pill)] w-20"></div>
              <div className="h-8 bg-[var(--color-surface-strong)] rounded-[var(--rounded-pill)] w-20"></div>
              <div className="h-8 bg-[var(--color-surface-strong)] rounded-[var(--rounded-pill)] w-20"></div>
            </div>
            <div className="p-5 space-y-4">
              <div className="h-6 bg-[var(--color-surface-strong)] rounded w-1/3 mb-4"></div>
              <div className="h-4 bg-[var(--color-surface-strong)] rounded w-full"></div>
              <div className="h-4 bg-[var(--color-surface-strong)] rounded w-5/6"></div>
              <div className="h-4 bg-[var(--color-surface-strong)] rounded w-4/6"></div>
            </div>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="redesign-root font-body bg-[var(--color-canvas)] min-h-screen flex flex-col h-screen overflow-hidden text-[var(--color-ink)]">
      <header className="h-16 bg-[var(--color-surface-card)] border-b border-[var(--color-hairline)] flex items-center px-6 z-20 shrink-0 gap-4">
        <div className="text-[18px] font-medium text-[var(--color-ink)] truncate flex-1">
          {topic?.title || 'Loading topic...'}
        </div>
        <div className="text-sm font-medium text-[var(--color-body)] bg-[var(--color-surface-strong)] px-3 py-1 rounded-[var(--rounded-pill)] shrink-0">
          Lesson {Math.min(current.currentIndex + 1, current.totalTopics)} of {current.totalTopics || 0}
        </div>
      </header>

      <main className="flex-1 min-h-0 overflow-hidden p-4 lg:p-6 flex flex-col lg:flex-row gap-6">
        <div className="flex-1 lg:w-[65%] flex flex-col min-h-0 space-y-6 overflow-y-auto pr-2 pb-12">
          <div className="w-full aspect-video bg-black rounded-[var(--rounded-xl)] overflow-hidden shadow-sm shrink-0 border border-[var(--color-hairline)]">
            {embedUrl ? (
              <iframe className="w-full h-full" src={embedUrl} title={topic?.title || 'Video'} allowFullScreen />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-white/80 text-sm">Video not available for this topic yet.</div>
            )}
          </div>

          <div className="bg-[var(--color-surface-card)] p-6 rounded-[var(--rounded-xl)] border border-[var(--color-hairline)] shadow-sm shrink-0">
            <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
              <div className="text-sm font-medium text-[var(--color-muted)] uppercase tracking-wide">{topic?.module_title || 'Module'}</div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button onClick={onPreviousVideo} disabled={current.currentIndex <= 0 || isNavigating} className="min-h-11 min-w-[118px] px-5 py-2.5 rounded-[var(--rounded-pill)] border border-[var(--color-hairline-strong)] bg-white hover:bg-[var(--color-canvas-soft)] text-sm font-semibold disabled:opacity-50 transition-colors text-[var(--color-ink)]">
                &larr; Previous
              </button>
              <button onClick={onMarkComplete} disabled={!topic || isMarking} className="min-h-11 px-6 py-2.5 rounded-[var(--rounded-pill)] bg-[var(--color-primary)] text-white hover:bg-[var(--color-primary-active)] text-sm font-semibold disabled:opacity-50 transition-colors flex-1 sm:flex-none text-center shadow-sm">
                {isMarking ? 'Saving...' : 'Mark Complete'}
              </button>
              <button onClick={onNextVideo} disabled={current.currentIndex >= current.totalTopics - 1 || isNavigating} className="min-h-11 min-w-[118px] px-5 py-2.5 rounded-[var(--rounded-pill)] border border-[var(--color-primary)] bg-white hover:bg-[var(--color-primary-soft)] text-sm font-semibold disabled:opacity-50 transition-colors text-[var(--color-primary)] shadow-sm">
                Next &rarr;
              </button>
              {current.currentIndex >= current.totalTopics - 1 && (
                <button 
                  onClick={async () => {
                    setIsGeneratingCertificate(true);
                    try {
                      const [data, { generateCertificate }] = await Promise.all([
                        getCertificateData(),
                        import('@/lib/certificateGenerator'),
                      ]);
                      generateCertificate(toTitle(data.userName), data.courseTitle);
                    } catch (err) {
                      console.error("Failed to generate certificate", err);
                    } finally {
                      setIsGeneratingCertificate(false);
                    }
                  }} 
                  disabled={isGeneratingCertificate}
                  className="min-h-11 min-w-[118px] px-5 py-2.5 rounded-[var(--rounded-pill)] border border-[#44A194] bg-[#44A194] text-white hover:bg-[#3b8c80] text-sm font-semibold transition-colors shadow-sm flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
                  title="Download Course Certificate"
                >
                  <span className="material-symbols-outlined text-[18px]">workspace_premium</span>
                  {isGeneratingCertificate ? 'Generating...' : 'Certificate'}
                </button>
              )}
            </div>
          </div>
        </div>

        <div className="lg:w-[35%] flex flex-col min-h-0 h-full overflow-hidden bg-[var(--color-surface-card)] rounded-[var(--rounded-xl)] border border-[var(--color-hairline)] shadow-sm">
          <div className="flex p-3 gap-2 border-b border-[var(--color-hairline)] shrink-0 bg-[var(--color-canvas-soft)] rounded-t-[var(--rounded-xl)] overflow-x-auto hide-scrollbar">
            {tabs.map(t => (
              <button key={t.id} onClick={() => setActiveTab(t.id)} className={`px-4 py-2 text-sm font-medium rounded-[var(--rounded-pill)] whitespace-nowrap transition-colors ${activeTab === t.id ? 'bg-white text-[var(--color-ink)] shadow-sm border border-[var(--color-hairline)]' : 'text-[var(--color-body)] hover:bg-[var(--color-surface-strong)]'}`}>
                {t.label}
              </button>
            ))}
          </div>

          {activeTab === 'content' && (
            <div className="flex-1 overflow-y-auto p-5 space-y-6">
              <div>
                <h3 className="text-lg font-medium text-[var(--color-ink)] mb-3">Topic Details</h3>
                <p className="text-sm text-[var(--color-body)] leading-relaxed whitespace-pre-wrap">{topic?.description || 'No description provided.'}</p>
              </div>

              <div>
                <h4 className="text-sm font-semibold text-[var(--color-ink)] mb-3">External Resources</h4>
                <div className="flex flex-wrap gap-2">
                  {buildResources().map(r => (
                    <a key={r.label} href={r.url} target="_blank" rel="noreferrer" className="px-3 py-1.5 text-xs font-medium rounded-[var(--rounded-pill)] border border-[var(--color-hairline-strong)] bg-white hover:border-[var(--color-primary)] hover:text-[var(--color-primary)] text-[var(--color-body)] transition-colors">
                      {r.label}
                    </a>
                  ))}
                </div>
              </div>

              <div>
                <h4 className="text-sm font-semibold text-[var(--color-ink)] mb-3">Video Summary</h4>
                <div className="bg-[var(--color-canvas-soft)] p-4 rounded-[var(--rounded-lg)] border border-[var(--color-hairline)]">
                  <p className="text-sm text-[var(--color-body)] whitespace-pre-wrap">{topic?.transcription || 'No summary available.'}</p>
                </div>
              </div>
            </div>
          )}
          {activeTab === 'chat' && (
            <div className="flex-1 flex flex-col min-h-0 overflow-hidden">
              <ChatBot
                roadmapContext={(() => {
                  const r = current.roadmap;
                  if (!r) return `Topic: ${topic?.title || 'General'}`;
                  const modules = (r.modules || []).map(m =>
                    `${m.module_title}: ${(m.topics || []).map(t => t.title).join(', ')}`
                  ).join(' | ');
                  return `Course: ${r.course_title}. Modules — ${modules}`;
                })()}
                topicTitle={topic?.title}
                initialQuestion={pendingChatQuestion}
              />
            </div>
          )}
          {activeTab === 'quiz' && (
            <div className="flex-1 flex flex-col min-h-0 overflow-hidden">
              <QuizGenerator topicTitle={topic?.title} />
            </div>
          )}
          {activeTab === 'flashcards' && (
            <div className="flex-1 flex flex-col min-h-0 overflow-hidden">
              <Flashcards topicTitle={topic?.title} />
            </div>
          )}
          {activeTab === 'guide' && (
            <div className="flex-1 flex flex-col min-h-0 overflow-hidden">
              <StudyGuide transcription={topic?.transcription || topic?.description} topicTitle={topic?.title} onAskQuestion={handleAskFromGuide} />
            </div>
          )}
          {activeTab === 'interview' && (
            <div className="flex-1 flex flex-col min-h-0 overflow-hidden">
              <InterviewQuestions topicTitle={topic?.title} isDSA={isDSACourse} />
            </div>
          )}

        </div>
      </main>
    </div>
  );
}
