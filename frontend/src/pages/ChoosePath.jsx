import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

export default function ChoosePath() {
  const navigate = useNavigate();
  const [showLinkInput, setShowLinkInput] = useState(false);
  const [courseLink, setCourseLink] = useState('');
  const [languages, setLanguages] = useState({ english: true, hindi: false });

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
      const normalized = input.startsWith('http://') || input.startsWith('https://')
        ? input
        : `https://${input}`;
      const parsed = new URL(normalized);
      if (parsed.hostname.includes('.')) {
        res = { type: 'url', value: normalized };
      }
    } catch {
      // Fall back to topic mode when text is not a valid URL.
    }

    if (!res) {
      res = { type: 'topic', value: input };
    }

    if (language && language.trim()) {
      res.language = language.trim();
    }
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
    <div className="antialiased bg-[#F4F0E4] text-[#1A1A1A] selection:bg-[#537D96]/20" style={{ fontFamily: "'Lexend', sans-serif" }}>
      <div className="relative flex h-auto min-h-screen w-full flex-col overflow-x-hidden">
        <header className="flex items-center justify-between whitespace-nowrap border-b border-black/5 px-8 py-5 w-full max-w-[1440px] mx-auto z-10">
          <div className="flex items-center gap-4">
            <div className="size-8 text-[#537D96]">
              <svg fill="none" viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg">
                <path clipRule="evenodd" d="M39.475 21.6262C40.358 21.4363 40.6863 21.5589 40.7581 21.5934C40.7876 21.655 40.8547 21.857 40.8082 22.3336C40.7408 23.0255 40.4502 24.0046 39.8572 25.2301C38.6799 27.6631 36.5085 30.6631 33.5858 33.5858C30.6631 36.5085 27.6632 38.6799 25.2301 39.8572C24.0046 40.4502 23.0255 40.7407 22.3336 40.8082C21.8571 40.8547 21.6551 40.7875 21.5934 40.7581C21.5589 40.6863 21.4363 40.358 21.6262 39.475C21.8562 38.4054 22.4689 36.9657 23.5038 35.2817C24.7575 33.2417 26.5497 30.9744 28.7621 28.762C30.9744 26.5497 33.2417 24.7574 35.2817 23.5037C36.9657 22.4689 38.4054 21.8562 39.475 21.6262ZM4.41189 29.2403L18.7597 43.5881C19.8813 44.7097 21.4027 44.9179 22.7217 44.7893C24.0585 44.659 25.5148 44.1631 26.9723 43.4579C29.9052 42.0387 33.2618 39.5667 36.4142 36.4142C39.5667 33.2618 42.0387 29.9052 43.4579 26.9723C44.1631 25.5148 44.659 24.0585 44.7893 22.7217C44.9179 21.4027 44.7097 19.8813 43.5881 18.7597L29.2403 4.41187C27.8527 3.02428 25.8765 3.02573 24.2861 3.36776C22.6081 3.72863 20.7334 4.58419 18.8396 5.74801C16.4978 7.18716 13.9881 9.18353 11.5858 11.5858C9.18354 13.988 7.18717 16.4978 5.74802 18.8396C4.58421 20.7334 3.72865 22.6081 3.36778 24.2861C3.02574 25.8765 3.02429 27.8527 4.41189 29.2403Z" fill="currentColor" fillRule="evenodd"></path>
              </svg>
            </div>
            <h2 className="text-[#1A1A1A] text-lg font-bold leading-tight tracking-tight">Open Learning OS</h2>
          </div>
          <div className="flex gap-4">
            <button
              className="text-[#525252] hover:text-[#1A1A1A] text-sm font-medium transition-colors px-2"
              onClick={() => navigate(-1)}
            >
              Back
            </button>
            <div className="h-6 w-px bg-black/10"></div>
            <div className="text-sm font-medium text-[#525252]/60">Step 2 of 5</div>
          </div>
        </header>

        <main className="flex flex-1 justify-center py-10 px-6 lg:px-12 items-center relative z-0">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[500px] bg-[#537D96]/5 rounded-full blur-[120px] pointer-events-none opacity-40"></div>
          <div className="w-full max-w-[1100px] flex flex-col gap-16">
            <div className="flex flex-col gap-4 text-center max-w-3xl mx-auto">
              <span className="text-[#537D96] text-sm font-bold uppercase tracking-widest">Get Started</span>
              <h1 className="text-[#1A1A1A] text-5xl md:text-7xl font-black tracking-tight leading-[1.1]">
                Choose your path
              </h1>
              <p className="text-[#525252] text-lg md:text-xl font-light leading-relaxed max-w-2xl mx-auto">
                Select how you want to structure your learning journey today.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 w-full items-stretch">
              {/* Search a Topic Card */}
              <div
                className="lg:col-span-7 group relative flex flex-col justify-between p-8 md:p-10 rounded-2xl bg-white border border-black/[0.03] hover:border-[#537D96]/30 cursor-pointer transition-all duration-500 overflow-hidden"
                style={{ boxShadow: '0 10px 30px -10px rgba(0,0,0,0.05)' }}
                onClick={() => navigate('/topic-name')}
              >
                <div className="absolute inset-0 bg-gradient-to-br from-[#537D96]/5 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700"></div>
                <div className="absolute -right-20 -top-20 w-64 h-64 bg-[#537D96]/10 rounded-full blur-[80px] group-hover:bg-[#537D96]/20 transition-all duration-700"></div>
                <div className="relative z-10 flex flex-col gap-6 h-full justify-between">
                  <div>
                    <div className="h-14 w-14 rounded-xl bg-[#537D96]/10 border border-[#537D96]/5 flex items-center justify-center mb-6 group-hover:scale-110 group-hover:bg-[#537D96] group-hover:text-white transition-all duration-300 shadow-sm">
                      <span className="material-symbols-outlined text-[28px] text-[#537D96] group-hover:text-white">search</span>
                    </div>
                    <h3 className="text-[#1A1A1A] text-3xl font-bold mb-3 tracking-tight">Search a Topic</h3>
                    <p className="text-[#525252] text-lg md:text-xl font-light leading-relaxed max-w-2xl mx-auto">
                      Browse our extensive library of open source curriculums. Best for explorers looking for inspiration.
                    </p>
                  </div>
                  <div className="flex items-center gap-2 text-[#537D96] font-bold text-sm uppercase tracking-wider opacity-80 group-hover:opacity-100 transition-opacity translate-y-2 group-hover:translate-y-0 duration-300">
                    <span>Start Exploring</span>
                    <span className="material-symbols-outlined text-[28px] text-[#537D96] group-hover:text-white">arrow_forward</span>
                  </div>
                </div>
                <div className="absolute right-0 bottom-0 w-1/3 h-2/3 opacity-30 pointer-events-none translate-x-4 translate-y-4 group-hover:translate-x-2 group-hover:translate-y-2 transition-transform duration-500 hidden md:block">
                  <div className="w-full h-full bg-[#F4F0E4]/50 rounded-tl-xl border-l border-t border-black/[0.05] p-4 flex flex-col gap-3">
                    <div className="h-2 w-1/2 bg-black/10 rounded-full"></div>
                    <div className="h-2 w-1/2 bg-black/10 rounded-full"></div>
                    <div className="h-2 w-1/2 bg-black/10 rounded-full"></div>
                    <div className="mt-4 h-20 w-full bg-black/5 rounded-lg"></div>
                  </div>
                </div>
              </div>

              {/* Paste a Course Link Card */}
              <div
                className="lg:col-span-5 group relative flex flex-col justify-center p-8 md:p-10 rounded-2xl bg-white/60 border border-black/[0.03] hover:border-black/10 cursor-pointer transition-all duration-300 hover:bg-white"
                style={{ boxShadow: '0 10px 30px -10px rgba(0,0,0,0.05)' }}
                onClick={() => setShowLinkInput(true)}
              >
                <div className="relative z-10 flex flex-col gap-4">
                  <div className="h-12 w-12 rounded-lg bg-[#F4F0E4] border border-black/5 flex items-center justify-center mb-4 group-hover:bg-[#EAE5D5] transition-colors">
                    <span className="material-symbols-outlined text-[#525252] text-[24px]">link</span>
                  </div>
                  <h3 className="text-[#525252] text-2xl font-bold tracking-tight group-hover:text-[#1A1A1A] transition-colors">Paste a Course Link</h3>
                  <p className="text-[#525252]/70 text-base leading-relaxed group-hover:text-[#525252] transition-colors">
                    Already have a syllabus? Import it directly from a URL to instantly generate a learning path.
                  </p>

                  {showLinkInput && (
                    <form onSubmit={handleLinkSubmit} className="mt-4 flex flex-col gap-3" onClick={(e) => e.stopPropagation()}>
                      <input
                        type="text"
                        placeholder="Paste a course link or type a topic..."
                        className="w-full px-4 py-3 bg-white border border-[#537D96]/30 rounded-lg text-sm focus:ring-2 focus:ring-[#537D96]/20 focus:border-[#537D96] outline-none transition-all"
                        value={courseLink}
                        onChange={(e) => setCourseLink(e.target.value)}
                        autoFocus
                      />
                      <div className="flex gap-4 items-center px-1">
                        <span className="text-sm text-[#525252]">Language:</span>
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
                      <button
                        type="submit"
                        className="w-full py-2.5 bg-[#537D96] text-white rounded-lg text-sm font-medium hover:bg-[#456b82] transition-colors"
                      >
                        Continue
                      </button>
                    </form>
                  )}
                </div>
                <div className="absolute top-6 right-6 opacity-0 group-hover:opacity-100 transition-opacity transform group-hover:translate-x-0 translate-x-2 duration-300">
                  <span className="material-symbols-outlined text-[#537D96]">arrow_forward</span>
                </div>
              </div>
            </div>

            <div className="flex justify-center mt-4">
              <p className="text-[#525252]/60 text-sm">
                Not sure?{' '}
                <a className="text-zinc-400 hover:text-[#537D96] transition-colors underline decoration-zinc-700 underline-offset-4" href="#">Browse popular paths</a>
              </p>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
