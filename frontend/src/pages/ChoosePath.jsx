import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

export default function ChoosePath() {
  const navigate = useNavigate();
  const [showLinkInput, setShowLinkInput] = useState(false);
  const [courseLink, setCourseLink] = useState('');
  const [languages, setLanguages] = useState({ english: true, hindi: false });
  const [selectedPath, setSelectedPath] = useState(null);

  const getLanguageString = () => {
    if (languages.hindi && languages.english) return 'Hindi and English';
    if (languages.hindi) return 'Hindi';
    if (languages.english) return 'English';
    return '';
  };

  const parseRequestType = (value, language) => {
    const input = value.trim();
    if (!input) return null;
    let res = null;
    try {
      const normalized = input.startsWith('http://') || input.startsWith('https://') ? input : `https://${input}`;
      const parsed = new URL(normalized);
      if (parsed.hostname.includes('.')) {
        res = { type: 'url', value: normalized };
      }
    } catch {}
    if (!res) res = { type: 'topic', value: input };
    if (language && language.trim()) res.language = language.trim();
    return res;
  };

  const handleLinkSubmit = (e) => {
    e.preventDefault();
    const request = parseRequestType(courseLink, getLanguageString());
    if (!request) return;
    localStorage.setItem('generation_request', JSON.stringify(request));
    navigate('/generating-progress');
  };

  return (
    <div className="bg-[var(--color-canvas)] min-h-screen flex flex-col font-['Inter',sans-serif] text-[var(--color-ink)] relative overflow-hidden">
      {/* Background Orbs */}
      <div className="absolute top-[-10%] right-[-10%] w-[500px] h-[500px] rounded-full bg-[var(--color-gradient-lavender)]/20 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] left-[-10%] w-[500px] h-[500px] rounded-full bg-[var(--color-gradient-mint)]/20 blur-[120px] pointer-events-none" />
      
      {/* Top Progress Bar */}
      <div className="w-full h-1 bg-[var(--color-surface-strong)]">
        <div className="h-full bg-[var(--color-primary)] w-2/5" />
      </div>

      {/* Top Nav */}
      <header className="flex items-center justify-between px-8 py-6 w-full max-w-7xl mx-auto relative z-10">
        <div className="flex items-center gap-3 cursor-pointer" onClick={() => navigate(-1)}>
          <div className="w-8 h-8 rounded-full bg-[var(--color-surface-card)] shadow-sm flex items-center justify-center text-[var(--color-ink)] border border-[var(--color-hairline)]">
            <span className="material-symbols-outlined text-[18px]">school</span>
          </div>
          <span className="text-sm font-medium tracking-wide">Open Learning OS</span>
        </div>
        <div className="text-sm font-medium text-[var(--color-muted)]">Step 2 of 5</div>
      </header>

      <main className="flex-1 flex flex-col items-center justify-center px-6 relative z-10 w-full max-w-[640px] mx-auto py-12">
        <div className="w-full text-center mb-10">
          <h1 className="text-[36px] font-light mb-3 font-['Waldenburg','Times_New_Roman',serif]">How do you want to learn?</h1>
          <p className="text-[var(--color-body)] text-[16px]">Choose a starting point for your curriculum.</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full mb-8">
          <div 
            onClick={() => { setSelectedPath('search'); setShowLinkInput(false); }}
            className={`flex flex-col items-center justify-center p-8 rounded-[16px] text-center cursor-pointer transition-all min-h-[220px] ${
              selectedPath === 'search' 
                ? 'bg-[var(--color-primary)]/5 border-2 border-[var(--color-primary)]' 
                : 'bg-[var(--color-surface-card)] border border-[var(--color-hairline)] hover:border-[var(--color-hairline-strong)]'
            }`}
          >
            <div className={`w-12 h-12 rounded-xl flex items-center justify-center mb-4 transition-colors ${
                selectedPath === 'search' ? 'bg-[var(--color-primary)]/10 text-[var(--color-primary)]' : 'bg-[var(--color-canvas)] text-[var(--color-muted)]'
            }`}>
              <span className="material-symbols-outlined text-[28px]">menu_book</span>
            </div>
            <h3 className="text-[18px] font-semibold text-[var(--color-ink)] mb-2">Search a Topic</h3>
            <p className="text-[14px] text-[var(--color-body)] leading-relaxed">Enter any topic and we'll build a custom curriculum</p>
          </div>

          <div 
            onClick={() => { setSelectedPath('import'); setShowLinkInput(true); }}
            className={`flex flex-col items-center justify-center p-8 rounded-[16px] text-center cursor-pointer transition-all min-h-[220px] ${
              selectedPath === 'import' 
                ? 'bg-[var(--color-primary)]/5 border-2 border-[var(--color-primary)]' 
                : 'bg-[var(--color-surface-card)] border border-[var(--color-hairline)] hover:border-[var(--color-hairline-strong)]'
            }`}
          >
            <div className={`w-12 h-12 rounded-xl flex items-center justify-center mb-4 transition-colors ${
                selectedPath === 'import' ? 'bg-[var(--color-primary)]/10 text-[var(--color-primary)]' : 'bg-[var(--color-canvas)] text-[var(--color-muted)]'
            }`}>
              <span className="material-symbols-outlined text-[28px]">link</span>
            </div>
            <h3 className="text-[18px] font-semibold text-[var(--color-ink)] mb-2">Import a Course</h3>
            <p className="text-[14px] text-[var(--color-body)] leading-relaxed">Paste a YouTube playlist, course page, or resource link</p>
          </div>
        </div>

        {selectedPath === 'import' && (
          <form onSubmit={handleLinkSubmit} className="w-full animate-in fade-in slide-in-from-top-4 duration-300">
            <input
              type="text"
              placeholder="Paste a link here..."
              className="w-full px-5 py-4 mb-4 bg-[var(--color-surface-card)] border border-[var(--color-hairline)] rounded-[12px] text-[16px] text-[var(--color-ink)] focus:outline-none focus:border-[var(--color-primary)] focus:ring-1 focus:ring-[var(--color-primary)] transition-all"
              value={courseLink}
              onChange={(e) => setCourseLink(e.target.value)}
              autoFocus
            />
            
            <div className="flex flex-wrap items-center justify-center gap-3 mb-6 bg-[var(--color-surface-card)] p-3 rounded-[12px] border border-[var(--color-hairline)] w-max mx-auto">
              <span className="text-[14px] text-[var(--color-body)] font-medium pr-2 border-r border-[var(--color-hairline)]">Preferred language</span>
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
            
            <button 
              type="submit"
              disabled={!courseLink}
              className="w-full py-4 rounded-full bg-[var(--color-primary)] text-white font-medium text-[16px] hover:bg-[var(--color-primary-active)] transition-colors shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Continue
            </button>
          </form>
        )}

        {selectedPath === 'search' && (
          <button 
            onClick={() => navigate('/topic-name')}
            className="w-full py-4 rounded-full bg-[var(--color-primary)] text-white font-medium text-[16px] hover:bg-[var(--color-primary-active)] transition-colors shadow-sm animate-in fade-in slide-in-from-top-4 duration-300"
          >
            Continue
          </button>
        )}
      </main>
    </div>
  );
}
