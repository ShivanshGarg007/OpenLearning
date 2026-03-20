import { useEffect, useMemo, useState } from 'react';
import { getRoadmap, getProgress, flattenTopics } from '@/lib/learningStorage';

export default function Roadmap() {
  const [roadmap, setRoadmap] = useState(null);
  const [completedTopics, setCompletedTopics] = useState(0);

  useEffect(() => {
    let mounted = true;

    const loadData = async () => {
      const roadmapData = await getRoadmap();
      const progress = await getProgress();

      if (!mounted) return;
      setRoadmap(roadmapData);
      setCompletedTopics(progress.completed_topics || 0);
    };

    loadData();

    return () => {
      mounted = false;
    };
  }, []);

  const { topicCount, percent, modules } = useMemo(() => {
    const data = roadmap || { modules: [] };
    const totalTopics = flattenTopics(data).length;
    const progress = totalTopics > 0 ? Math.min(100, Math.round((completedTopics / totalTopics) * 100)) : 0;

    return {
      topicCount: totalTopics,
      percent: progress,
      modules: Array.isArray(data.modules) ? data.modules : [],
    };
  }, [roadmap, completedTopics]);

  return (
    <div className="w-full min-h-full text-[#1a1a1a] selection:bg-[#537D96]/20">
      <div className="w-full p-6 lg:p-10">
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-10">
          <div>
            <h1 className="text-3xl font-bold text-[#1a1a1a] mb-1" style={{ fontFamily: "'Lexend', sans-serif" }}>
              {roadmap?.course_title || 'Learning Roadmap'}
            </h1>
            <p className="text-[#525252] text-sm">Track your progress and upcoming milestones.</p>
          </div>
          <div className="px-4 py-2 text-sm font-medium text-[#525252] bg-white border border-[#E5E5E5] rounded-lg shadow-sm">
            Difficulty: {roadmap?.estimated_difficulty || 'Not available'}
          </div>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
          <div className="bg-white p-6 rounded-2xl shadow-[0_4px_20px_-2px_rgba(0,0,0,0.05)] border border-[#E5E1D6]">
            <p className="text-[#525252] text-sm mb-1">Total Progress</p>
            <h3 className="text-2xl font-bold text-[#1a1a1a]">{percent}%</h3>
          </div>
          <div className="bg-white p-6 rounded-2xl shadow-[0_4px_20px_-2px_rgba(0,0,0,0.05)] border border-[#E5E1D6]">
            <p className="text-[#525252] text-sm mb-1">Modules</p>
            <h3 className="text-2xl font-bold text-[#1a1a1a]">{modules.length}</h3>
          </div>
          <div className="bg-white p-6 rounded-2xl shadow-[0_4px_20px_-2px_rgba(0,0,0,0.05)] border border-[#E5E1D6]">
            <p className="text-[#525252] text-sm mb-1">Lessons Completed</p>
            <h3 className="text-2xl font-bold text-[#1a1a1a]">{completedTopics}/{topicCount}</h3>
          </div>
        </div>

        {modules.length === 0 ? (
          <div className="bg-white p-8 rounded-2xl border border-[#E5E1D6] shadow-[0_4px_20px_-2px_rgba(0,0,0,0.05)]">
            <p className="text-[#525252]">No roadmap found yet. Generate one from topic search or URL import.</p>
          </div>
        ) : (
          <div className="space-y-8">
            {modules.map((module, moduleIndex) => (
              <section key={`${module.module_title}-${moduleIndex}`} className="bg-white p-6 rounded-2xl border border-[#E5E1D6] shadow-[0_4px_20px_-2px_rgba(0,0,0,0.05)]">
                <h2 className="text-xl font-bold text-[#1a1a1a] mb-4" style={{ fontFamily: "'Lexend', sans-serif" }}>
                  Module {moduleIndex + 1}: {module.module_title}
                </h2>
                <div className="space-y-3">
                  {(module.topics || []).map((topic, topicIndex) => {
                    const flatIndex = modules
                      .slice(0, moduleIndex)
                      .reduce((sum, item) => sum + (item.topics?.length || 0), 0) + topicIndex;
                    const done = flatIndex < completedTopics;

                    return (
                      <div key={`${topic.title}-${topicIndex}`} className="p-4 rounded-xl border border-[#E5E1D6] bg-[#FDFBF7]">
                        <div className="flex items-center justify-between gap-4 mb-1">
                          <h3 className="font-semibold text-[#1a1a1a]">{topic.title}</h3>
                          <span className={`text-xs px-2 py-1 rounded-full ${done ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'}`}>
                            {done ? 'Completed' : 'Pending'}
                          </span>
                        </div>
                        <p className="text-sm text-[#525252]">{topic.description}</p>
                      </div>
                    );
                  })}
                </div>
              </section>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
