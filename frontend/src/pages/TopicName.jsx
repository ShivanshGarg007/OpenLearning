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
    <div className="bg-[#F4F0E4] min-h-screen flex flex-col items-center justify-center selection:bg-[#537D96]/20" style={{ fontFamily: "'Inter', sans-serif" }}>
      <main className="relative z-10 w-full max-w-[640px] px-6">
        <div className="mb-12 text-center">
          <div className="flex items-center justify-center gap-2 mb-8">
            <span className="material-symbols-outlined text-[#1a1a1a]/80" style={{ fontSize: '24px' }}>school</span>
            <span className="text-[11px] font-bold tracking-[0.2em] text-[#1a1a1a]/60 uppercase" style={{ fontFamily: "'Lexend', sans-serif" }}>Open Learning OS</span>
          </div>
          <h1 className="text-4xl sm:text-5xl font-bold text-[#1a1a1a] mb-4 tracking-tight" style={{ fontFamily: "'Lexend', sans-serif" }}>What do you want to learn?</h1>
          <p className="text-gray-600 text-lg">Explore thousands of courses, articles, and resources.</p>
        </div>

        <form className="w-full relative group" onSubmit={handleSearch}>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-5 flex items-center pointer-events-none">
              <span className="material-symbols-outlined text-gray-400 group-focus-within:text-[#537D96] transition-colors duration-300">search</span>
            </div>
            <input
              autoFocus
              className="block w-full pl-14 pr-24 py-5 bg-white border-0 text-[#1a1a1a] text-lg rounded-2xl placeholder-gray-400 focus:ring-2 focus:ring-[#537D96] focus:outline-none transition-all duration-300"
              placeholder="Search for Python, History, Design..."
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{ boxShadow: '0 4px 20px -2px rgba(0, 0, 0, 0.05)' }}
            />
            <div className="absolute inset-y-0 right-3 flex items-center">
              <button className="bg-[#1a1a1a] hover:bg-gray-800 text-white rounded-xl px-4 py-2 text-sm font-medium transition-colors duration-200" type="submit">
                Search
              </button>
            </div>
          </div>
          <div className="mt-4 flex gap-4 px-4 items-center justify-center">
            <span className="text-sm text-gray-500">Video Language:</span>
            <label className="flex items-center gap-2 text-sm text-[#1A1A1A] cursor-pointer">
              <input
                type="checkbox"
                className="rounded border-[#537D96]/30 text-[#537D96] focus:ring-[#537D96]"
                checked={languages.english}
                onChange={() => setLanguages(prev => ({ ...prev, english: !prev.english }))}
              />
              English
            </label>
            <label className="flex items-center gap-2 text-sm text-[#1A1A1A] cursor-pointer">
              <input
                type="checkbox"
                className="rounded border-[#537D96]/30 text-[#537D96] focus:ring-[#537D96]"
                checked={languages.hindi}
                onChange={() => setLanguages(prev => ({ ...prev, hindi: !prev.hindi }))}
              />
              Hindi
            </label>
          </div>
        </form>

        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <span className="text-sm text-gray-500 py-1">Trending:</span>
          <button
            className="px-3 py-1 bg-white/50 hover:bg-white border border-transparent hover:border-gray-200 rounded-full text-sm text-gray-700 transition-all duration-200"
            onClick={() => handleTrendingClick('UX Design')}
          >
            UX Design
          </button>
          <button
            className="px-3 py-1 bg-white/50 hover:bg-white border border-transparent hover:border-gray-200 rounded-full text-sm text-gray-700 transition-all duration-200"
            onClick={() => handleTrendingClick('Machine Learning')}
          >
            Machine Learning
          </button>
          <button
            className="px-3 py-1 bg-white/50 hover:bg-white border border-transparent hover:border-gray-200 rounded-full text-sm text-gray-700 transition-all duration-200"
            onClick={() => handleTrendingClick('World History')}
          >
            World History
          </button>
        </div>

        <div className="mt-16 text-center">
          <p className="text-gray-500 text-xs">© 2024 Open Learning OS</p>
        </div>
      </main>
    </div>
  );
}
