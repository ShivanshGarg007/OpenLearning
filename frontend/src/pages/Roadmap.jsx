import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getRoadmap, getProgress, flattenTopics, setCurrentTopicIndex } from '@/lib/learningStorage';
import { Skeleton } from '@/components/ui/Skeleton';

// ... (buildTopicResources and fetchBestFreeBook remain unchanged) ...
function buildTopicResources(topicTitle, moduleTitle, courseTitle) {
  const rawQuery = [topicTitle, moduleTitle, courseTitle].filter(Boolean).join(' ').trim();
  const topicOnly = String(topicTitle || '').trim();
  const query = encodeURIComponent(rawQuery);
  const topicQuery = encodeURIComponent(topicOnly);
  const gfgFocusedQuery = encodeURIComponent(`site:geeksforgeeks.org ${topicOnly} tutorial`);

  return [
    { label: 'GFG', url: `https://www.google.com/search?q=${gfgFocusedQuery}` },
    { label: 'Medium', url: `https://medium.com/search?q=${query}` },
    { label: 'Wikipedia', url: `https://en.wikipedia.org/w/index.php?search=${topicQuery}` },
    { label: 'Stack Overflow', url: `https://stackoverflow.com/search?q=${topicQuery}` },
    { label: 'Reddit', url: `https://www.reddit.com/search/?q=${query}` },
  ];
}

async function fetchBestFreeBook(topicTitle, moduleTitle, courseTitle) {
  const topicOnly = String(topicTitle || '').trim();
  const stopWords = new Set([
    'and', 'or', 'the', 'of', 'to', 'for', 'with', 'in', 'on', 'a', 'an',
    'introduction', 'overview', 'basics', 'fundamentals', 'module', 'lesson',
    'technology', 'analysis', 'role', 'responsibilities',
  ]);

  const keywords = topicOnly
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((token) => token.length > 2 && !stopWords.has(token));

  const compactKeywords = Array.from(new Set(keywords)).slice(0, 5).join(' ');
  const attempts = [
    topicOnly,
    compactKeywords,
    [topicOnly, moduleTitle].filter(Boolean).join(' '),
    [topicOnly, courseTitle].filter(Boolean).join(' '),
  ].map((q) => String(q || '').trim()).filter(Boolean);

  let best = null;

  for (const query of attempts) {
    const url = `https://openlibrary.org/search.json?q=${encodeURIComponent(query)}&language=eng&limit=30`;
    const res = await fetch(url);
    if (!res.ok) continue;

    const data = await res.json();
    const docs = Array.isArray(data?.docs) ? data.docs : [];
    if (docs.length === 0) continue;

    const scored = docs.map((doc) => {
      const title = String(doc?.title || '').toLowerCase();
      const subjects = Array.isArray(doc?.subject) ? doc.subject.join(' ').toLowerCase() : '';
      const hasArchive = Array.isArray(doc?.ia) && doc.ia.length > 0;
      const isReadable = doc?.ebook_access === 'public' || doc?.ebook_access === 'borrowable';

      let score = 0;
      if (hasArchive) score += 60;
      if (isReadable) score += 35;

      keywords.forEach((kw) => {
        if (title.includes(kw)) score += 10;
        if (subjects.includes(kw)) score += 6;
      });

      if (title.includes('handbook') || title.includes('textbook') || title.includes('guide')) score += 8;

      return { doc, score };
    }).sort((a, b) => b.score - a.score);

    if (scored[0]?.doc) {
      best = scored[0].doc;
      break;
    }
  }

  if (!best) {
    const fallbackQuery = encodeURIComponent(topicOnly || 'computer science');
    return {
      title: `Top free books for ${topicOnly || 'this topic'}`,
      authors: '',
      link: `https://openlibrary.org/search?q=${fallbackQuery}&mode=everything`,
      source: 'Open Library',
    };
  }

  const archiveId = Array.isArray(best.ia) && best.ia.length > 0 ? best.ia[0] : '';
  const workPath = best.key ? `https://openlibrary.org${best.key}` : '';
  const freeReadLink = archiveId
    ? `https://archive.org/details/${archiveId}`
    : (workPath || `https://openlibrary.org/search?q=${encodeURIComponent(topicOnly)}`);

  return {
    title: best.title || 'Recommended Free Book',
    authors: Array.isArray(best.author_name) && best.author_name.length > 0 ? best.author_name.slice(0, 3).join(', ') : 'Unknown author',
    link: freeReadLink,
    source: archiveId ? 'Internet Archive (Free) + Open Library' : 'Open Library',
  };
}

export default function Roadmap() {
  const navigate = useNavigate();
  const [roadmap, setRoadmap] = useState(null);
  const [completedTopics, setCompletedTopics] = useState(0);
  const [bookSuggestions, setBookSuggestions] = useState({});
  const [bookLoading, setBookLoading] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;

    const loadData = async () => {
      setLoading(true);
      try {
        const roadmapData = await getRoadmap();
        const progress = await getProgress();

        if (!mounted) return;
        setRoadmap(roadmapData);
        setCompletedTopics(progress.completed_topics || 0);
      } finally {
        if (mounted) setLoading(false);
      }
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

  const topicKey = (moduleTitle, topicTitle, topicIndex) => `${moduleTitle || 'module'}::${topicTitle || 'topic'}::${topicIndex}`;

  const handleSuggestBook = async (topic, moduleTitle, topicIndex) => {
    const key = topicKey(moduleTitle, topic?.title, topicIndex);
    if (bookLoading[key]) return;

    setBookLoading((prev) => ({ ...prev, [key]: true }));
    try {
      const suggestion = await fetchBestFreeBook(topic?.title, moduleTitle, roadmap?.course_title);
      setBookSuggestions((prev) => ({
        ...prev,
        [key]: suggestion || { title: 'No matching free book found yet', authors: '', link: '', source: 'Open Library' },
      }));
    } catch {
      setBookSuggestions((prev) => ({
        ...prev,
        [key]: { title: 'Could not load book now', authors: 'Please retry', link: '', source: 'Open Library / Internet Archive' },
      }));
    } finally {
      setBookLoading((prev) => ({ ...prev, [key]: false }));
    }
  };

  const handleTopicClick = async (topicIndex) => {
    try {
      await setCurrentTopicIndex(topicIndex);
      navigate('/video-player');
    } catch (error) {
      console.error('Failed to navigate to video:', error);
    }
  };

  if (loading) {
    return (
      <div className="w-full p-6 lg:p-10 space-y-6">
        <Skeleton className="h-10 w-64" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[1, 2, 3].map(i => <Skeleton key={i} className="h-24 rounded-2xl" />)}
        </div>
        {[1, 2].map(i => (
          <div key={i} className="bg-white p-6 rounded-2xl border space-y-3">
            <Skeleton className="h-6 w-48 mb-4" />
            {[1, 2, 3].map(j => <Skeleton key={j} className="h-24 w-full rounded-xl" />)}
          </div>
        ))}
      </div>
    );
  }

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
                    const resources = buildTopicResources(topic.title, module.module_title, roadmap?.course_title);
                    const key = topicKey(module.module_title, topic.title, topicIndex);
                    const suggestedBook = bookSuggestions[key];
                    const loadingBook = bookLoading[key];

                    return (
                      <div
                        key={`${topic.title}-${topicIndex}`}
                        onClick={() => handleTopicClick(flatIndex)}
                        className="p-4 rounded-xl border border-[#E5E1D6] bg-[#FDFBF7] cursor-pointer hover:bg-[#F5F1E8] transition-colors"
                      >
                        <div className="flex items-center justify-between gap-4 mb-1">
                          <h3 className="font-semibold text-[#1a1a1a]">{topic.title}</h3>
                          {done && (
                            <span className="text-xs px-2 py-1 rounded-full bg-green-100 text-green-700">
                              Completed
                            </span>
                          )}
                        </div>
                        <p className="text-sm text-[#525252]">{topic.description}</p>
                        <div className="mt-3 flex flex-wrap gap-2" onClick={(e) => e.stopPropagation()}>
                          {resources.map((resource) => (
                            <a
                              key={resource.label}
                              href={resource.url}
                              target="_blank"
                              rel="noreferrer"
                              className="text-xs px-2.5 py-1 rounded-full border border-[#D7D3C9] bg-white text-[#35556A] hover:bg-[#EFF5F8] transition-colors"
                            >
                              {resource.label}
                            </a>
                          ))}
                        </div>
                        <div className="mt-3" onClick={(e) => e.stopPropagation()}>
                          <p className="text-xs font-semibold uppercase tracking-wide text-[#6B7A85] mb-2">Best Free Book</p>

                          {!suggestedBook && (
                            <button
                              type="button"
                              onClick={() => handleSuggestBook(topic, module.module_title, topicIndex)}
                              disabled={loadingBook}
                              className="text-xs px-3 py-1.5 rounded-full border border-[#D8E4EB] bg-[#F4FAFD] text-[#1F5B7A] hover:bg-[#EAF5FB] transition-colors disabled:opacity-70"
                            >
                              {loadingBook ? 'Finding best free book...' : 'Suggest Best Free Book'}
                            </button>
                          )}

                          {suggestedBook && (
                            <div className="rounded-lg border border-[#D8E4EB] bg-[#F4FAFD] p-3">
                              <p className="text-sm font-semibold text-[#1A2F3A]">{suggestedBook.title}</p>
                              {suggestedBook.authors && <p className="text-xs text-[#476777] mt-1">by {suggestedBook.authors}</p>}
                              <p className="text-[11px] text-[#5D7D8D] mt-1">Source: {suggestedBook.source}</p>
                              {suggestedBook.link && (
                                <a
                                  href={suggestedBook.link}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="inline-block mt-2 text-xs px-2.5 py-1 rounded-full border border-[#BCD7E4] bg-white text-[#1F5B7A] hover:bg-[#ECF7FC]"
                                >
                                  Read Book
                                </a>
                              )}
                            </div>
                          )}
                        </div>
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
