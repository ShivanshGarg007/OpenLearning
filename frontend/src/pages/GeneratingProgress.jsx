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

  return (
    <div className="redesign-root bg-[var(--color-canvas)] text-[var(--color-ink)] min-h-screen flex flex-col items-center justify-center relative overflow-hidden font-body">
      {/* Atmospheric Orbs */}
      <div className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] bg-[var(--color-gradient-mint)] rounded-full blur-[120px] opacity-40 mix-blend-multiply pointer-events-none"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[600px] h-[600px] bg-[var(--color-gradient-peach)] rounded-full blur-[150px] opacity-40 mix-blend-multiply pointer-events-none"></div>

      <div className="bg-[var(--color-surface-card)] rounded-[var(--rounded-xxl)] p-12 w-full max-w-[480px] shadow-[0_8px_32px_rgba(0,0,0,0.04)] border border-[var(--color-hairline)] relative z-10 flex flex-col items-center text-center">
        
        <div className="flex items-center gap-3 mb-8">
          <span className="material-symbols-outlined text-[var(--color-primary)] text-[28px]">school</span>
          <h2 className="text-sm font-medium tracking-wide text-[var(--color-body)] uppercase">Open Learning OS</h2>
        </div>

        <h1 className="text-[32px] font-display font-light text-[var(--color-ink)] mb-3">
          Building your roadmap
        </h1>
        <p className="text-[var(--color-body)] mb-10 h-6">
          {statusText}
        </p>

        {error ? (
          <div className="bg-[var(--color-error)]/10 border border-[var(--color-error)]/20 p-4 rounded-[var(--rounded-lg)] w-full mb-6">
            <p className="text-[var(--color-error)] text-sm mb-3">{error}</p>
            <button 
              onClick={() => navigate('/choose-path')}
              className="bg-[var(--color-error)] text-white px-4 py-2 rounded-[var(--rounded-pill)] text-sm font-medium hover:bg-red-700 transition-colors"
            >
              Try Again
            </button>
          </div>
        ) : progress === 100 ? (
          <div className="w-32 h-32 rounded-full bg-[var(--color-success)]/10 flex items-center justify-center mb-6">
            <span className="material-symbols-outlined text-[var(--color-success)] text-[64px] animate-bounce">check_circle</span>
          </div>
        ) : (
          <div className="relative w-32 h-32 mb-6 flex items-center justify-center">
            {/* SVG Circle Progress */}
            <svg className="w-full h-full -rotate-90 transform" viewBox="0 0 100 100">
              <circle
                cx="50"
                cy="50"
                r="45"
                fill="none"
                stroke="var(--color-hairline)"
                strokeWidth="4"
              />
              <circle
                cx="50"
                cy="50"
                r="45"
                fill="none"
                stroke="var(--color-primary)"
                strokeWidth="4"
                strokeDasharray="282.7"
                strokeDashoffset={282.7 - (282.7 * progress) / 100}
                className="transition-all duration-300 ease-out"
                strokeLinecap="round"
              />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center flex-col">
              <span className="text-2xl font-semibold text-[var(--color-ink)]">{progress}%</span>
            </div>
          </div>
        )}

        {!error && (
          <p className="text-sm text-[var(--color-muted)] font-medium">
            {progress === 100 ? 'Redirecting...' : 'Please wait while we assemble your resources.'}
          </p>
        )}
      </div>
    </div>
  );
}
