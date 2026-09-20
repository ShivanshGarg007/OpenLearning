import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

export default function TopicName() {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [languages, setLanguages] = useState({ english: true, hindi: false });

  const getLanguageString = () => {
    if (languages.hindi && languages.english) return 'Hindi and English';
    if (languages.hindi) return 'Hindi';
    if (languages.english) return 'English';
    return '';
  };

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      localStorage.setItem('generation_request', JSON.stringify({
        type: 'topic',
        value: searchQuery.trim(),
        language: getLanguageString()
      }));
      navigate('/generating-progress');
    }
  };

  const handleTrendingClick = (topic) => {
    setSearchQuery(topic);
    localStorage.setItem('generation_request', JSON.stringify({
      type: 'topic',
      value: topic,
      language: getLanguageString()
    }));
    navigate('/generating-progress');
  };

  return (
    <div className="bg-[var(--color-canvas)] min-h-screen flex flex-col font-['Inter',sans-serif] text-[var(--color-ink)] relative overflow-hidden">
      {/* Background Orbs */}
      <div className="absolute top-[20%] left-[-10%] w-[600px] h-[600px] rounded-full bg-[var(--color-gradient-sky)]/20 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-20%] right-[-10%] w-[500px] h-[500px] rounded-full bg-[var(--color-gradient-mint)]/20 blur-[120px] pointer-events-none" />
      
      {/* Top Progress Bar */}
      <div className="w-full h-1 bg-[var(--color-surface-strong)]">
        <div className="h-full bg-[var(--color-primary)] w-3/5" />
      </div>

      {/* Top Nav */}
      <header className="flex items-center justify-between px-8 py-6 w-full max-w-7xl mx-auto relative z-10">
        <div className="flex items-center gap-3 cursor-pointer" onClick={() => navigate(-1)}>
          <div className="w-8 h-8 rounded-full bg-[var(--color-surface-card)] shadow-sm flex items-center justify-center text-[var(--color-ink)] border border-[var(--color-hairline)]">
            <span className="material-symbols-outlined text-[18px]">school</span>
          </div>
          <span className="text-sm font-medium tracking-wide">Open Learning OS</span>
        </div>
        <div className="text-sm font-medium text-[var(--color-muted)]">Step 3 of 5</div>
      </header>

      <main className="flex-1 flex flex-col items-center justify-center px-6 relative z-10 w-full max-w-[600px] mx-auto py-12">
        <div className="w-full text-center mb-10">
          <h1 className="text-[36px] font-light mb-3 font-['Waldenburg','Times_New_Roman',serif]">What do you want to learn?</h1>
          <p className="text-[var(--color-body)] text-[16px]">Explore any topic, skill, or field</p>
        </div>

        <form onSubmit={handleSearch} className="w-full mb-8">
          <div className="relative flex items-center w-full">
            <div className="absolute left-4 text-[var(--color-muted)] pointer-events-none flex items-center justify-center">
              <span className="material-symbols-outlined">search</span>
            </div>
            <input
              type="text"
              className="w-full bg-[var(--color-surface-card)] h-[56px] pl-12 pr-14 rounded-[12px] text-[18px] text-[var(--color-ink)] border border-[var(--color-hairline)] placeholder-[var(--color-muted)] focus:outline-none focus:border-2 focus:border-[var(--color-primary)] transition-all shadow-sm"
              placeholder="e.g. Python, Machine Learning, UI Design..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              autoFocus
            />
            <button 
              type="submit"
              className="absolute right-2 w-[40px] h-[40px] rounded-[8px] bg-[var(--color-primary)] hover:bg-[var(--color-primary-active)] text-white flex items-center justify-center transition-colors"
            >
              <span className="material-symbols-outlined text-[20px]">arrow_forward</span>
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-3 mt-6 justify-center bg-[var(--color-surface-card)] p-3 rounded-[12px] border border-[var(--color-hairline)] w-max mx-auto shadow-sm">
            <span className="text-[14px] text-[var(--color-body)] font-medium pr-2 border-r border-[var(--color-hairline)]">Video Language</span>
            <label className="flex items-center gap-2 text-[14px] text-[var(--color-ink)] cursor-pointer hover:text-[var(--color-primary)] transition-colors">
              <input
                type="checkbox"
                className="w-4 h-4 rounded border-[var(--color-hairline-strong)] text-[var(--color-primary)] focus:ring-[var(--color-primary)]"
                checked={languages.english}
                onChange={() => setLanguages(prev => ({ ...prev, english: !prev.english }))}
              />
              English
            </label>
            <label className="flex items-center gap-2 text-[14px] text-[var(--color-ink)] cursor-pointer hover:text-[var(--color-primary)] transition-colors">
              <input
                type="checkbox"
                className="w-4 h-4 rounded border-[var(--color-hairline-strong)] text-[var(--color-primary)] focus:ring-[var(--color-primary)]"
                checked={languages.hindi}
                onChange={() => setLanguages(prev => ({ ...prev, hindi: !prev.hindi }))}
              />
              Hindi
            </label>
          </div>
        </form>

        <div className="w-full text-center">
          <p className="text-[14px] text-[var(--color-muted)] mb-4 font-medium uppercase tracking-wider">Popular topics</p>
          <div className="flex flex-wrap justify-center gap-2">
            {['Python', 'Machine Learning', 'UX Design', 'World History', 'Financial Literacy'].map(topic => (
              <button
                key={topic}
                type="button"
                onClick={() => handleTrendingClick(topic)}
                className="px-4 py-2 bg-[var(--color-surface-card)] border border-[var(--color-hairline)] rounded-full text-[14px] text-[var(--color-body)] hover:border-[var(--color-primary)] hover:text-[var(--color-primary)] transition-all shadow-sm"
              >
                {topic}
              </button>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
