import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { generateRoadmapFromTopic, generateRoadmapFromUrl } from '@/lib/api';
import { saveRoadmap } from '@/lib/learningStorage';

export default function GeneratingProgress() {
  const navigate = useNavigate();
  const [progress, setProgress] = useState(0);
  const [statusText, setStatusText] = useState('Analyzing your request...');
  const [error, setError] = useState('');

  useEffect(() => {
    let interval;
    let mounted = true;

    const runGeneration = async () => {
      try {
        const rawRequest = localStorage.getItem('generation_request');
        if (!rawRequest) {
          navigate('/choose-path');
          return;
        }

        const request = JSON.parse(rawRequest);

        interval = setInterval(() => {
          setProgress((prev) => {
            if (prev >= 92) return prev;
            return prev + 1;
          });
        }, 180);

        setStatusText('Extracting curriculum structure...');
        let response;

        if (request.type === 'url') {
          response = await generateRoadmapFromUrl(request.value, request.language);
        } else {
          response = await generateRoadmapFromTopic(request.value, request.language);
        }

        if (!mounted) return;

        setStatusText('Matching the best free learning resources...');
        await saveRoadmap(response.data);
        localStorage.removeItem('generation_request');

        setProgress(100);
        setStatusText('Roadmap generated successfully! Redirecting...');

        setTimeout(() => {
          navigate('/dashboard');
        }, 700);
      } catch (err) {
        if (!mounted) return;
        setError(err.message || 'Failed to generate roadmap. Please try again.');
        setStatusText('Generation failed.');
      } finally {
        if (interval) clearInterval(interval);
      }
    };

    runGeneration();

    return () => {
      mounted = false;
      if (interval) clearInterval(interval);
    };
  }, [navigate]);

  const getStepStatus = (stepThreshold) => {
    if (progress >= stepThreshold + 25) return 'completed';
    if (progress >= stepThreshold) return 'active';
    return 'pending';
  };

  return (
    <div className="bg-[#F4F0E4] text-[#1A1A1A] min-h-screen flex flex-col overflow-x-hidden selection:bg-[#537D96] selection:text-white" style={{ fontFamily: "'Lexend', sans-serif" }}>
      <header className="flex items-center justify-between whitespace-nowrap border-b border-black/5 px-6 py-4 lg:px-10 bg-[#F4F0E4]/80 backdrop-blur-md sticky top-0 z-50">
        <div className="flex items-center gap-4">
          <div className="text-[#537D96] flex items-center justify-center">
            <span className="material-symbols-outlined" style={{ fontSize: '28px', fontVariationSettings: "'FILL' 1" }}>school</span>
          </div>
          <h2 className="text-base font-medium tracking-tight text-[#1A1A1A]/90">Open Learning OS</h2>
        </div>
        <div className="flex items-center gap-6">
          {(() => {
            let avatarUrl = '';
            let initials = 'OL';
            try {
              const raw = localStorage.getItem('user');
              if (raw) {
                const parsed = JSON.parse(raw);
                avatarUrl = parsed?.user_metadata?.avatar_url || '';
                const name = parsed?.user_metadata?.full_name || parsed?.email || '';
                const parts = name.split(/[\s@]/);
                initials = parts.length > 1
                  ? (parts[0][0] + parts[1][0]).toUpperCase()
                  : name.slice(0, 2).toUpperCase();
              }
            } catch { /* ignore */ }
            return avatarUrl ? (
              <div
                className="bg-center bg-no-repeat bg-cover rounded-full size-9 ring-1 ring-black/10 cursor-pointer hover:ring-[#537D96] transition-all opacity-90 hover:opacity-100"
                style={{ backgroundImage: `url(${avatarUrl})` }}
              />
            ) : (
              <div className="rounded-full size-9 ring-1 ring-black/10 bg-[#537D96] text-white flex items-center justify-center text-xs font-bold">
                {initials}
              </div>
            );
          })()}
        </div>
      </header>

      <main className="flex-grow flex flex-col items-center justify-center p-6 sm:px-10 relative">
        <div className="w-full max-w-[580px] flex flex-col gap-16 relative z-10">
          <div className="flex flex-col gap-4 text-center">
            <div className="inline-flex items-center justify-center gap-2 mx-auto px-3 py-1 rounded-full bg-white border border-black/5 text-xs font-medium text-[#525252] mb-2 shadow-sm">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#537D96] opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-[#537D96]"></span>
              </span>
              Generating Roadmap
            </div>
            <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-[#1A1A1A]">
              Crafting your path
            </h1>
            <p className="text-[#525252] text-base font-light max-w-md mx-auto">
              {statusText}
            </p>
            {error && <p className="text-red-600 text-sm">{error}</p>}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-[1fr_auto] gap-12 items-start">
            <div className="relative order-2 md:order-1">
              <div className="absolute left-[19px] top-4 bottom-4 w-[2px] bg-[#E5E1D5] rounded-full"></div>
              <div className="space-y-12 relative">
                {/* Step 1: Curriculum extraction */}
                <div className="relative grid grid-cols-[40px_1fr] gap-6 group">
                  <div className="flex flex-col items-center z-10">
                    <div className={`flex items-center justify-center rounded-full size-10 shadow-sm transition-colors duration-500 ${getStepStatus(0) !== 'pending' ? 'bg-[#537D96] text-white' : 'bg-white border border-[#E5E1D5] text-[#525252]/50'}`}>
                      {getStepStatus(0) === 'completed' ? (
                        <span className="material-symbols-outlined text-[20px]">check</span>
                      ) : getStepStatus(0) === 'active' ? (
                        <span className="material-symbols-outlined text-[20px] animate-spin">sync</span>
                      ) : (
                        <span className="text-sm font-bold">1</span>
                      )}
                    </div>
                  </div>
                  <div className="flex flex-col justify-center pt-1">
                    <h3 className={`text-lg font-medium transition-colors ${getStepStatus(0) !== 'pending' ? 'text-[#1A1A1A]' : 'text-[#525252]/50'}`}>Curriculum extraction</h3>
                    <p className={`text-sm mt-1 ${getStepStatus(0) === 'completed' ? 'text-[#525252]/60' : getStepStatus(0) === 'active' ? 'text-[#44A194] animate-pulse' : 'text-zinc-600'}`}>
                      {getStepStatus(0) === 'completed' ? 'Request parsed and validated' : getStepStatus(0) === 'active' ? 'Analyzing your input...' : 'Analyzing input'}
                    </p>
                  </div>
                </div>

                {/* Step 2: Structuring topics */}
                <div className={`relative grid grid-cols-[40px_1fr] gap-6 ${getStepStatus(25) === 'pending' ? 'opacity-40' : ''}`}>
                  <div className="flex flex-col items-center z-10 relative">
                    <div className={`flex items-center justify-center rounded-full size-10 shadow-sm transition-colors duration-500 ${getStepStatus(25) === 'completed' ? 'bg-[#537D96] text-white' : getStepStatus(25) === 'active' ? 'bg-[#537D96] text-white' : 'bg-white border border-[#E5E1D5] text-[#525252]/50'}`}>
                      {getStepStatus(25) === 'completed' ? (
                        <span className="material-symbols-outlined text-[20px]">check</span>
                      ) : getStepStatus(25) === 'active' ? (
                        <span className="material-symbols-outlined text-[20px] animate-spin">sync</span>
                      ) : (
                        <span className="text-sm font-bold">2</span>
                      )}
                    </div>
                  </div>
                  <div className="flex flex-col justify-center pt-1">
                    <h3 className={`text-lg font-medium ${getStepStatus(25) !== 'pending' ? 'text-[#1A1A1A]' : 'text-[#525252]/50'}`}>Structuring topics</h3>
                    <p className={`text-sm mt-1 ${getStepStatus(25) === 'completed' ? 'text-[#525252]/60' : getStepStatus(25) === 'active' ? 'text-[#44A194] animate-pulse' : 'text-zinc-600'}`}>
                      {getStepStatus(25) === 'active' ? 'Building module structure...' : 'Building module structure'}
                    </p>
                  </div>
                </div>

                {/* Step 3: Resource allocation */}
                <div className={`relative grid grid-cols-[40px_1fr] gap-6 ${getStepStatus(50) === 'pending' ? 'opacity-40' : ''}`}>
                  <div className="flex flex-col items-center z-10">
                    <div className={`flex items-center justify-center rounded-full size-10 ${getStepStatus(50) === 'completed' ? 'bg-[#537D96] text-white' : getStepStatus(50) === 'active' ? 'bg-[#537D96] text-white' : 'bg-white border border-[#E5E1D5] text-[#525252]/50'}`}>
                      {getStepStatus(50) === 'completed' ? (
                        <span className="material-symbols-outlined text-[20px]">check</span>
                      ) : getStepStatus(50) === 'active' ? (
                        <span className="material-symbols-outlined text-[20px] animate-spin">sync</span>
                      ) : (
                        <span className="text-sm font-bold">3</span>
                      )}
                    </div>
                  </div>
                  <div className="flex flex-col justify-center pt-1">
                    <h3 className={`text-lg font-medium ${getStepStatus(50) !== 'pending' ? 'text-[#1A1A1A]' : 'text-[#525252]/50'}`}>Resource allocation</h3>
                    <p className={`text-sm mt-1 ${getStepStatus(50) === 'active' ? 'text-[#44A194] animate-pulse' : 'text-zinc-600'}`}>Matching free video tutorials</p>
                  </div>
                </div>

                {/* Step 4: Finalizing roadmap */}
                <div className={`relative grid grid-cols-[40px_1fr] gap-6 ${getStepStatus(75) === 'pending' ? 'opacity-40' : ''}`}>
                  <div className="flex flex-col items-center z-10">
                    <div className={`flex items-center justify-center rounded-full size-10 ${getStepStatus(75) === 'completed' ? 'bg-[#537D96] text-white' : getStepStatus(75) === 'active' ? 'bg-[#537D96] text-white' : 'bg-white border border-[#E5E1D5] text-[#525252]/50'}`}>
                      {getStepStatus(75) === 'completed' ? (
                        <span className="material-symbols-outlined text-[20px]">check</span>
                      ) : getStepStatus(75) === 'active' ? (
                        <span className="material-symbols-outlined text-[20px] animate-spin">sync</span>
                      ) : (
                        <span className="text-sm font-bold">4</span>
                      )}
                    </div>
                  </div>
                  <div className="flex flex-col justify-center pt-1">
                    <h3 className={`text-lg font-medium ${getStepStatus(75) !== 'pending' ? 'text-[#1A1A1A]' : 'text-[#525252]/50'}`}>Finalizing roadmap</h3>
                    <p className={`text-sm mt-1 ${getStepStatus(75) === 'active' ? 'text-[#44A194] animate-pulse' : 'text-zinc-600'}`}>Saving roadmap for your account</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex flex-col items-center md:items-end justify-start pt-2 order-1 md:order-2 md:sticky md:top-24">
              <div className="relative">
                <span className="text-[120px] leading-[0.85] font-black text-transparent bg-clip-text bg-gradient-to-b from-[#1A1A1A] to-[#1A1A1A]/20 tracking-tighter">
                  {progress}
                </span>
                <span className="text-4xl font-bold text-[#537D96] absolute top-2 -right-6">%</span>
              </div>
              <div className="text-right mt-4 hidden md:block">
                <p className="text-[#525252] text-base font-light max-w-md mx-auto">Processing</p>
              </div>
            </div>
          </div>

          <div className="text-center pt-8 border-t border-black/5">
            <p className="text-[#525252] text-sm flex items-center justify-center gap-2">
              <span className="material-symbols-outlined text-[18px]">info</span>
              Estimated time remaining: {Math.max(0, Math.ceil((100 - progress) * 0.18))} seconds
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
