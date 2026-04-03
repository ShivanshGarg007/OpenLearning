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
        <div className="max-w-5xl mx-auto space-y-8">
          <div className="w-full aspect-video bg-black rounded-xl overflow-hidden shadow-2xl">
            {embedUrl ? (
              <iframe
                className="w-full h-full"
                src={embedUrl}
                title={topic?.title || 'Learning Video'}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-white/80 text-sm px-6 text-center">
                Video is not available for this topic yet. Regenerate roadmap or try the next topic.
              </div>
            )}
          </div>

          <div className="bg-white p-6 rounded-2xl border border-gray-200">
            <h1 className="text-2xl md:text-3xl font-bold text-[#1a1a1a] mb-2" style={{ fontFamily: "'Lexend', sans-serif" }}>
              {topic?.title || 'No active topic'}
            </h1>
            <p className="text-gray-600 mb-6">{topic?.description || 'Generate a roadmap to start learning with real content.'}</p>

            <div className="flex items-center justify-between gap-4">
              <div className="text-sm text-gray-500">{topic?.module_title || 'No module selected'}</div>
              <div className="flex items-center gap-3">
                <button
                  onClick={onPreviousVideo}
                  className="flex items-center gap-2 px-4 py-2 rounded-lg border border-gray-300 bg-white hover:bg-gray-50 text-gray-700 text-sm font-medium transition-colors shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
                  disabled={current.currentIndex <= 0 || isNavigating}
                >
                  <span className="material-symbols-outlined text-[18px]">arrow_back</span>
                  Previous
                </button>
                <button
                  onClick={onMarkComplete}
                  className="flex items-center gap-2 px-4 py-2 rounded-lg bg-[#537D96] hover:bg-[#426478] text-white text-sm font-medium transition-colors shadow-sm disabled:opacity-50"
                  disabled={!topic || isMarking}
                >
                  <span className="material-symbols-outlined text-[18px]">check_circle</span>
                  {isMarking ? 'Saving...' : 'Mark Complete'}
                </button>
                <button
                  onClick={onNextVideo}
                  className="flex items-center gap-2 px-4 py-2 rounded-lg border border-gray-300 bg-white hover:bg-gray-50 text-gray-700 text-sm font-medium transition-colors shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
                  disabled={current.currentIndex >= current.totalTopics - 1 || isNavigating}
                >
                  Next
                  <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
                </button>
              </div>
            </div>
          </div>

          {topic?.transcription && topic.transcription.trim().length > 0 ? (
            <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
              {/* Tab Navigation */}
              <div className="flex border-b border-gray-200">
                <button
                  onClick={() => setActiveTab('content')}
                  className={`flex-1 px-6 py-3 text-sm font-medium transition-colors ${
                    activeTab === 'content'
                      ? 'text-[#44A194] border-b-2 border-[#44A194] bg-white'
                      : 'text-gray-600 hover:text-gray-900 bg-gray-50'
                  }`}
                >
                  📝 Transcription
                </button>
                <button
                  onClick={() => setActiveTab('chat')}
                  className={`flex-1 px-6 py-3 text-sm font-medium transition-colors ${
                    activeTab === 'chat'
                      ? 'text-[#44A194] border-b-2 border-[#44A194] bg-white'
                      : 'text-gray-600 hover:text-gray-900 bg-gray-50'
                  }`}
                >
                  💬 Smart Chat
                </button>
                <button
                  onClick={() => setActiveTab('quiz')}
                  className={`flex-1 px-6 py-3 text-sm font-medium transition-colors ${
                    activeTab === 'quiz'
                      ? 'text-[#44A194] border-b-2 border-[#44A194] bg-white'
                      : 'text-gray-600 hover:text-gray-900 bg-gray-50'
                  }`}
                >
                  ❓ Quiz
                </button>
              </div>

              {/* Tab Content */}
              <div className="p-6">
                {activeTab === 'content' && (
                  <div>
                    <h2 className="text-lg font-bold text-[#1a1a1a] mb-4" style={{ fontFamily: "'Lexend', sans-serif" }}>
                      Transcription
                    </h2>
                    <div className="max-h-96 overflow-y-auto p-4 bg-[#F9F8F6] rounded-lg border border-[#E5E1D6]">
                      <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-wrap">
                        {topic.transcription}
                      </p>
                    </div>
                  </div>
                )}

                {activeTab === 'chat' && (
                  <ChatBot transcription={topic.transcription} topicTitle={topic.title} />
                )}

                {activeTab === 'quiz' && (
                  <QuizGenerator transcription={topic.transcription} topicTitle={topic.title} />
                )}
              </div>
            </div>
          ) : (
            <div className="bg-white p-6 rounded-2xl border border-gray-200">
              <h2 className="text-lg font-bold text-[#1a1a1a] mb-4" style={{ fontFamily: "'Lexend', sans-serif" }}>
                Summary
              </h2>
              <div className="p-4 bg-[#F9F8F6] rounded-lg border border-[#E5E1D6]">
                <p className="text-sm text-gray-700 leading-relaxed">
                  {topic?.description || 'No transcription available for this lesson.'}
                </p>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
