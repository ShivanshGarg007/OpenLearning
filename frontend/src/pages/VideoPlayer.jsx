import { useEffect, useState } from 'react';
import { getCurrentTopic, markCurrentTopicComplete, navigateToNextTopic, navigateToPreviousTopic } from '@/lib/learningStorage';
import ChatBot from '@/components/ChatBot';
import QuizGenerator from '@/components/QuizGenerator';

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
  const [activeTab, setActiveTab] = useState('content'); // 'content', 'chat', 'quiz'

  useEffect(() => {
    let mounted = true;

    const loadCurrentTopic = async () => {
      const currentTopicData = await getCurrentTopic();
      if (!mounted) return;
      setCurrent(currentTopicData);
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

  const tabs = [
    { id: 'content', label: '📝 Notes' },
    { id: 'resources', label: '🔗 Resources' },
    { id: 'chat', label: '💬 Chat' },
    { id: 'quiz', label: '❓ Quiz' },
  ];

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
      <div className="p-8 max-w-5xl mx-auto space-y-6 animate-pulse">
        <div className="w-full aspect-video bg-gray-200 rounded-xl"></div>
        <div className="h-10 w-3/4 bg-gray-200 rounded"></div>
        <div className="h-32 bg-gray-200 rounded"></div>
      </div>
    );
  }

  return (
    <div className="bg-[#F4F0E4] min-h-screen flex flex-col h-screen overflow-hidden" style={{ fontFamily: "'Inter', sans-serif" }}>
      <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-6 z-20 shrink-0 shadow-sm">
        <div className="flex items-center gap-2">
          <span className="material-symbols-outlined text-[#44A194]">school</span>
          <span className="text-sm font-bold tracking-wider text-[#1a1a1a] uppercase" style={{ fontFamily: "'Lexend', sans-serif" }}>Open Learning OS</span>
        </div>
        <div className="text-xs text-gray-500">Lesson {Math.min(current.currentIndex + 1, current.totalTopics)} of {current.totalTopics || 0}</div>
      </header>

      <main className="flex-1 overflow-y-auto p-6 md:p-8">
        <div className="max-w-5xl mx-auto space-y-6">
          <div className="w-full aspect-video bg-black rounded-xl overflow-hidden shadow-2xl">
            {embedUrl ? (
              <iframe className="w-full h-full" src={embedUrl} title={topic?.title || 'Video'} allowFullScreen />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-white/80 text-sm">Video not available for this topic yet.</div>
            )}
          </div>

          <div className="bg-white p-6 rounded-2xl border border-gray-200">
            <h1 className="text-2xl font-bold text-[#1a1a1a] mb-2">{topic?.title || 'No active topic'}</h1>
            <p className="text-gray-700 leading-relaxed mb-6 whitespace-pre-wrap">{topic?.description || 'No description provided.'}</p>

            <div className="flex items-center justify-between gap-4">
              <div className="text-sm text-gray-500">{topic?.module_title || ''}</div>
              <div className="flex gap-2">
                <button onClick={onPreviousVideo} disabled={current.currentIndex <= 0 || isNavigating} className="px-4 py-2 rounded-lg border hover:bg-gray-50 text-sm font-medium disabled:opacity-50">Previous</button>
                <button onClick={onMarkComplete} disabled={!topic || isMarking} className="px-4 py-2 rounded-lg bg-[#537D96] text-white hover:bg-[#426478] text-sm font-medium disabled:opacity-50">{isMarking ? 'Saving...' : 'Mark Complete'}</button>
                <button onClick={onNextVideo} disabled={current.currentIndex >= current.totalTopics - 1 || isNavigating} className="px-4 py-2 rounded-lg border hover:bg-gray-50 text-sm font-medium disabled:opacity-50">Next</button>
              </div>
            </div>
          </div>

          {topic && (
            <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
              <div className="flex border-b overflow-x-auto">
                {tabs.map(t => (
                  <button key={t.id} onClick={() => setActiveTab(t.id)} className={`px-6 py-3 text-sm font-medium whitespace-nowrap ${activeTab === t.id ? 'text-[#44A194] border-b-2 border-[#44A194]' : 'text-gray-600 hover:bg-gray-50'}`}>
                    {t.label}
                  </button>
                ))}
              </div>

              <div className="p-6">
                {activeTab === 'content' && (
                  <div className="bg-gray-50 p-4 rounded-lg border">
                    <p className="text-sm text-gray-700 whitespace-pre-wrap">{topic.transcription || 'No transcription available. Relying on description.'}</p>
                  </div>
                )}
                {activeTab === 'resources' && (
                  <div className="flex flex-wrap gap-2">
                    {buildResources().map(r => (
                      <a key={r.label} href={r.url} target="_blank" rel="noreferrer" className="px-3 py-1.5 text-sm rounded-full border bg-white hover:bg-gray-50 text-gray-700 transition-colors">
                        {r.label}
                      </a>
                    ))}
                  </div>
                )}
                {activeTab === 'chat' && <ChatBot transcription={topic.transcription || topic.description} topicTitle={topic.title} />}
                {activeTab === 'quiz' && <QuizGenerator transcription={topic.transcription || topic.description} topicTitle={topic.title} />}
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
