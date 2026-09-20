import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getRoadmap, getProgress, flattenTopics, setCurrentTopicIndex } from '@/lib/learningStorage';
import { Skeleton } from '@/components/ui/Skeleton';
import { CheckCircle, Circle, PlayCircle } from 'lucide-react';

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
      <div className="w-full max-w-5xl mx-auto p-6 lg:p-12 space-y-8 bg-[var(--color-canvas)] redesign-root font-body min-h-screen">
        <div className="flex justify-between items-center">
            <Skeleton className="h-10 w-64 bg-[var(--color-surface-strong)]" />
            <Skeleton className="h-8 w-24 rounded-[var(--rounded-pill)] bg-[var(--color-surface-strong)]" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[1, 2, 3].map(i => <Skeleton key={i} className="h-28 rounded-[var(--rounded-xl)] bg-[var(--color-surface-strong)]" />)}
        </div>
        {[1, 2].map(i => (
          <div key={i} className="bg-[var(--color-surface-card)] p-8 rounded-[var(--rounded-xl)] border border-[var(--color-hairline)] space-y-6">
            <Skeleton className="h-6 w-48 bg-[var(--color-surface-strong)]" />
            {[1, 2, 3].map(j => <Skeleton key={j} className="h-16 w-full bg-[var(--color-surface-strong)]" />)}
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="w-full min-h-screen bg-[var(--color-canvas)] redesign-root font-body text-[var(--color-ink)] selection:bg-[var(--color-primary-soft)]">
      <div className="w-full max-w-5xl mx-auto p-6 lg:p-12">
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
          <div>
            <h1 className="text-[28px] font-[300] text-[var(--color-ink)] mb-2 tracking-tight" style={{ fontFamily: "'Times New Roman', serif" }}>
              {roadmap?.course_title || 'Learning Roadmap'}
            </h1>
            <p className="text-[var(--color-body)] text-base">Track your progress and upcoming milestones.</p>
          </div>
          <div className="px-4 py-1.5 text-sm font-medium text-[var(--color-primary)] bg-[var(--color-primary-soft)] rounded-[var(--rounded-pill)] border border-[var(--color-primary)]/20">
            Difficulty: {roadmap?.estimated_difficulty || 'Not available'}
          </div>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          {[
            { label: 'Total Progress', value: `${percent}%` },
            { label: 'Modules', value: modules.length },
            { label: 'Lessons Completed', value: `${completedTopics}/${topicCount}` },
          ].map((stat, idx) => (
            <div key={idx} className="bg-[var(--color-surface-card)] p-6 rounded-[var(--rounded-xl)] border border-[var(--color-hairline)] shadow-sm hover:shadow-md transition-shadow">
              <p className="text-[var(--color-body)] text-sm mb-2">{stat.label}</p>
              <h3 className="text-3xl font-[300] text-[var(--color-ink)] tracking-tight" style={{ fontFamily: "'Times New Roman', serif" }}>
                {stat.value}
              </h3>
            </div>
          ))}
        </div>

        {modules.length === 0 ? (
          <div className="bg-[var(--color-surface-card)] flex flex-col items-center justify-center p-16 rounded-[var(--rounded-xxl)] border border-[var(--color-hairline)] shadow-sm text-center">
             <div className="w-24 h-24 mb-6 rounded-full bg-[var(--color-canvas)] flex items-center justify-center border border-[var(--color-hairline-strong)]">
               <span className="material-symbols-outlined text-[var(--color-primary)] text-4xl">travel_explore</span>
             </div>
            <h3 className="text-xl font-medium text-[var(--color-ink)] mb-3">No roadmap found</h3>
            <p className="text-[var(--color-body)] mb-6 max-w-md">Generate one from topic search or URL import to begin your learning journey.</p>
            <button onClick={() => navigate('/')} className="px-6 py-2.5 bg-[var(--color-primary)] hover:bg-[var(--color-primary-active)] text-white rounded-[var(--rounded-pill)] transition-colors">
                Create Roadmap
            </button>
          </div>
        ) : (
          <div className="space-y-12">
            {modules.map((module, moduleIndex) => (
              <section key={`${module.module_title}-${moduleIndex}`} className="bg-[var(--color-surface-card)] rounded-[var(--rounded-xxl)] border border-[var(--color-hairline)] shadow-sm overflow-hidden">
                <div className="p-8 pb-4 border-b border-[var(--color-hairline)]">
                    <div className="inline-block px-3 py-1 mb-4 text-xs font-semibold tracking-wider uppercase text-[var(--color-accent)] bg-[var(--color-accent-soft)] rounded-[var(--rounded-pill)]">
                        Module {moduleIndex + 1}
                    </div>
                    <h2 className="text-[20px] font-medium text-[var(--color-ink)] leading-snug">
                    {module.module_title}
                    </h2>
                </div>
                <div className="flex flex-col">
                  {(module.topics || []).map((topic, topicIndex) => {
                    const flatIndex = modules
                      .slice(0, moduleIndex)
                      .reduce((sum, item) => sum + (item.topics?.length || 0), 0) + topicIndex;
                    const done = flatIndex < completedTopics;
                    const active = flatIndex === completedTopics;
                    const resources = buildTopicResources(topic.title, module.module_title, roadmap?.course_title);
                    const key = topicKey(module.module_title, topic.title, topicIndex);
                    const suggestedBook = bookSuggestions[key];
                    const loadingBook = bookLoading[key];

                    return (
                      <div
                        key={`${topic.title}-${topicIndex}`}
                        onClick={() => handleTopicClick(flatIndex)}
                        className={`group relative p-6 sm:p-8 cursor-pointer transition-colors flex gap-6 ${topicIndex !== module.topics.length - 1 ? 'border-b border-[var(--color-hairline)]' : ''} ${active ? 'bg-[var(--color-canvas-soft)]' : 'hover:bg-[var(--color-canvas-soft)]/50'}`}
                      >
                        {active && (
                            <div className="absolute left-0 top-0 bottom-0 w-1 bg-[var(--color-primary)]"></div>
                        )}
                        <div className="shrink-0 pt-1">
                            {done ? (
                                <CheckCircle className="text-green-600" size={24} strokeWidth={1.5} />
                            ) : active ? (
                                <PlayCircle className="text-[var(--color-primary)]" size={24} strokeWidth={1.5} />
                            ) : (
                                <Circle className="text-[var(--color-muted)]" size={24} strokeWidth={1.5} />
                            )}
                        </div>
                        <div className="flex-1">
                            <h3 className={`text-lg font-medium mb-2 ${done ? 'text-[var(--color-muted)]' : 'text-[var(--color-ink)]'}`}>{topic.title}</h3>
                            <p className="text-sm text-[var(--color-body)] leading-relaxed max-w-3xl mb-4">{topic.description}</p>
                            
                            <div className="flex flex-wrap gap-2 mb-4" onClick={(e) => e.stopPropagation()}>
                            {resources.map((resource) => (
                                <a
                                key={resource.label}
                                href={resource.url}
                                target="_blank"
                                rel="noreferrer"
                                className="text-xs px-3 py-1 rounded-[var(--rounded-pill)] border border-[var(--color-hairline-strong)] bg-white text-[var(--color-body)] hover:text-[var(--color-primary)] hover:border-[var(--color-primary)] transition-colors"
                                >
                                {resource.label}
                                </a>
                            ))}
                            </div>

                            <div className="mt-2" onClick={(e) => e.stopPropagation()}>
                            {!suggestedBook && (
                                <button
                                type="button"
                                onClick={() => handleSuggestBook(topic, module.module_title, topicIndex)}
                                disabled={loadingBook}
                                className="text-xs font-medium px-4 py-1.5 rounded-[var(--rounded-pill)] bg-[var(--color-surface-strong)] text-[var(--color-ink)] hover:bg-[#e2dfd9] transition-colors disabled:opacity-70 flex items-center gap-2"
                                >
                                <span className="material-symbols-outlined text-[16px]">menu_book</span>
                                {loadingBook ? 'Finding free book...' : 'Suggest a book'}
                                </button>
                            )}

                            {suggestedBook && (
                                <div className="rounded-[var(--rounded-lg)] border border-[var(--color-hairline)] bg-[var(--color-canvas)] p-4 max-w-xl">
                                    <div className="flex items-start justify-between gap-4">
                                        <div>
                                            <p className="text-sm font-medium text-[var(--color-ink)] leading-snug">{suggestedBook.title}</p>
                                            {suggestedBook.authors && <p className="text-xs text-[var(--color-body)] mt-1">by {suggestedBook.authors}</p>}
                                            <p className="text-[11px] text-[var(--color-muted)] mt-2">Source: {suggestedBook.source}</p>
                                        </div>
                                        {suggestedBook.link && (
                                            <a
                                            href={suggestedBook.link}
                                            target="_blank"
                                            rel="noreferrer"
                                            className="shrink-0 mt-1 text-xs px-4 py-1.5 rounded-[var(--rounded-pill)] bg-[var(--color-primary)] text-white hover:bg-[var(--color-primary-active)] transition-colors"
                                            >
                                            Read
                                            </a>
                                        )}
                                    </div>
                                </div>
                            )}
                            </div>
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
