import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getRoadmap, getProgress, getCertificateData } from '@/lib/learningStorage';
import { generateCertificate } from '@/lib/certificateGenerator';

function getUserDisplayInfo() {
  try {
    const raw = localStorage.getItem('user');
    if (!raw) {
      return { firstName: 'Learner', email: '' };
    }

    const parsed = JSON.parse(raw);
    const fullName =
      parsed.user_metadata?.full_name ||
      parsed.user_metadata?.name ||
      parsed.email ||
      'Learner';

    const firstName = fullName.split('@')[0].split(' ')[0] || 'Learner';

    return {
      firstName,
      email: parsed.email || '',
    };
  } catch {
    return { firstName: 'Learner', email: '' };
  }
}

function toTitle(value) {
  if (!value) return 'Topic';
  return String(value)
    .replace(/[-_]/g, ' ')
    .split(' ')
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}

export default function Dashboard() {
  const navigate = useNavigate();
  const user = getUserDisplayInfo();
  const [roadmap, setRoadmap] = useState({ modules: [], courseTitle: 'No roadmap generated yet' });
  const [stats, setStats] = useState({
    completedTopics: 0,
    learningMinutes: 0,
    learningStreak: 0,
    certificates: 0,
  });
  const [isGeneratingCertificate, setIsGeneratingCertificate] = useState(false);

  useEffect(() => {
    let mounted = true;

    const loadData = async () => {
      const roadmapData = await getRoadmap();
      const progress = await getProgress();

      if (!mounted) return;

      setRoadmap({
        modules: Array.isArray(roadmapData?.modules) ? roadmapData.modules : [],
        courseTitle: roadmapData?.course_title || 'Your learning roadmap',
      });

      setStats({
        completedTopics: progress.completed_topics || 0,
        learningMinutes: progress.learning_minutes || 0,
        learningStreak: progress.learning_streak || 0,
        certificates: progress.certificates || 0,
      });
    };

    loadData();

    return () => {
      mounted = false;
    };
  }, []);

  const moduleCount = roadmap.modules.length;
  const topicCount = roadmap.modules.reduce((sum, module) => {
    const topics = Array.isArray(module?.topics) ? module.topics.length : 0;
    return sum + topics;
  }, 0);

  const completedTopics = stats.completedTopics;
  const progressPercent = topicCount > 0 ? Math.min(100, Math.round((completedTopics / topicCount) * 100)) : 0;
  const learningMinutes = stats.learningMinutes;
  const learningHours = (learningMinutes / 60).toFixed(1);
  const dayStreak = stats.learningStreak;
  const certificates = stats.certificates;

  const upcomingModules = roadmap.modules.slice(0, 2);

  // Format current date
  const currentDate = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric'
  });

  return (
    <div className="w-full min-h-full redesign-root bg-transparent">
      
      {/* Page Header */}
      <div className="p-5 md:pt-8 md:px-12 md:pb-6 flex flex-col md:flex-row md:justify-between md:items-end gap-4">
        <div>
          <div className="text-[11px] tracking-widest text-[var(--color-muted)] uppercase mb-2 font-medium">
            Good morning, {user.firstName}
          </div>
          <h1 className="text-[24px] font-[300] text-[var(--color-ink)]" style={{ fontFamily: "'Waldenburg', 'Times New Roman', serif" }}>
            Your Learning Dashboard
          </h1>
        </div>
        <div className="text-sm text-[var(--color-muted)] font-medium">
          {currentDate}
        </div>
      </div>

      {/* Hero Progress Band */}
      <div className="px-5 md:px-12 pb-8">
        <div className="bg-[var(--color-surface-card)] border border-[var(--color-hairline)] rounded-[var(--rounded-xxl)] flex flex-col md:flex-row overflow-hidden">
          {/* Content Column */}
          <div className="w-full md:w-[60%] p-8 md:p-10 flex flex-col justify-center">
            <div>
              <span className="bg-[var(--color-primary-soft)] text-[var(--color-primary)] text-xs font-semibold uppercase tracking-wider px-3 py-1 rounded-[var(--rounded-pill)] inline-block mb-4">
                In Progress
              </span>
            </div>
            
            <h2 className="text-[32px] font-[300] text-[var(--color-ink)] max-w-lg mb-2 leading-tight" style={{ fontFamily: "'Waldenburg', 'Times New Roman', serif" }}>
              {roadmap.courseTitle}
            </h2>
            
            <p className="text-[var(--color-body)] text-base mb-8">
              {topicCount > 0
                ? `${moduleCount} modules and ${topicCount} topics ready to learn.`
                : 'Generate your first roadmap to start tracking real progress.'}
            </p>

            <div className="mb-8 w-full max-w-md">
              <div className="text-sm text-[var(--color-ink)] mb-2 font-medium">
                {progressPercent}% complete • {completedTopics}/{topicCount} lessons
              </div>
              <div className="h-[6px] w-full bg-[var(--color-hairline)] rounded-full overflow-hidden">
                <div 
                  className="h-full bg-[var(--color-primary)] rounded-full transition-all duration-500 ease-out"
                  style={{ width: `${progressPercent}%` }}
                ></div>
              </div>
            </div>

            <div className="flex flex-wrap gap-4">
              {progressPercent >= 100 && topicCount > 0 ? (
                <button
                  className="bg-[#44A194] text-white rounded-[var(--rounded-pill)] px-6 py-3 text-sm font-medium hover:bg-[#3b8c80] transition-colors flex items-center gap-2 shadow-sm disabled:opacity-70 disabled:cursor-not-allowed"
                  onClick={async () => {
                    setIsGeneratingCertificate(true);
                    try {
                      const data = await getCertificateData();
                      generateCertificate(toTitle(data.userName), data.courseTitle);
                    } catch (err) {
                      console.error("Failed to generate certificate", err);
                    } finally {
                      setIsGeneratingCertificate(false);
                    }
                  }}
                  disabled={isGeneratingCertificate}
                >
                  <span className="material-symbols-outlined text-[18px]">workspace_premium</span>
                  {isGeneratingCertificate ? 'Generating...' : 'Download Certificate'}
                </button>
              ) : (
                <button
                  className="bg-[var(--color-primary)] text-[var(--color-on-primary)] rounded-[var(--rounded-pill)] px-6 py-3 text-sm font-medium hover:bg-[var(--color-primary-active)] transition-colors flex items-center gap-2"
                  onClick={() => navigate('/video-player')}
                >
                  Resume Learning
                </button>
              )}
              <button
                className="bg-transparent border border-[var(--color-hairline-strong)] text-[var(--color-ink)] rounded-[var(--rounded-pill)] px-6 py-3 text-sm font-medium hover:bg-[var(--color-surface-strong)] transition-colors"
                onClick={() => navigate('/roadmap')}
              >
                View Roadmap
              </button>
              <button
                className="text-[var(--color-muted)] rounded-[var(--rounded-pill)] px-6 py-3 text-sm font-medium hover:text-[var(--color-ink)] transition-colors"
                onClick={() => navigate('/choose-path')}
              >
                New Roadmap
              </button>
            </div>
          </div>

          {/* Decorative Column */}
          <div className="w-full md:w-[40%] bg-[var(--color-surface-card)] relative flex items-center justify-center min-h-[250px] overflow-hidden border-t md:border-t-0 md:border-l border-[var(--color-hairline)]">
            <div className="absolute w-[200px] h-[200px] rounded-full bg-[var(--color-gradient-mint)] blur-[60px] opacity-50 mix-blend-multiply"></div>
            <span className="material-symbols-outlined text-[120px] text-[var(--color-primary)] opacity-15 relative z-10 select-none">
              auto_stories
            </span>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="px-5 md:px-12 pb-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Streak Card */}
          <div className="bg-[var(--color-surface-card)] border border-[var(--color-hairline)] rounded-[var(--rounded-xl)] p-6 hover:shadow-[0_4px_16px_rgba(0,0,0,0.06)] transition-shadow">
            <div className="w-[40px] h-[40px] rounded-[var(--rounded-lg)] bg-[var(--color-gradient-peach)]/30 flex items-center justify-center text-[var(--color-ink)] mb-4">
              <span className="material-symbols-outlined text-[22px]">local_fire_department</span>
            </div>
            <div className="text-[40px] font-bold text-[var(--color-ink)] leading-none mb-1 font-body">
              {dayStreak}
            </div>
            <div className="text-sm text-[var(--color-body)] font-medium">Day Streak</div>
          </div>

          {/* Hours Card */}
          <div className="bg-[var(--color-surface-card)] border border-[var(--color-hairline)] rounded-[var(--rounded-xl)] p-6 hover:shadow-[0_4px_16px_rgba(0,0,0,0.06)] transition-shadow">
            <div className="w-[40px] h-[40px] rounded-[var(--rounded-lg)] bg-[var(--color-gradient-mint)]/30 flex items-center justify-center text-[var(--color-ink)] mb-4">
              <span className="material-symbols-outlined text-[22px]">schedule</span>
            </div>
            <div className="text-[40px] font-bold text-[var(--color-ink)] leading-none mb-1 font-body">
              {learningHours}
            </div>
            <div className="text-sm text-[var(--color-body)] font-medium">Learning Hours</div>
          </div>

          {/* Certificates Card */}
          <div className="bg-[var(--color-surface-card)] border border-[var(--color-hairline)] rounded-[var(--rounded-xl)] p-6 hover:shadow-[0_4px_16px_rgba(0,0,0,0.06)] transition-shadow">
            <div className="w-[40px] h-[40px] rounded-[var(--rounded-lg)] bg-[var(--color-gradient-lavender)]/30 flex items-center justify-center text-[var(--color-ink)] mb-4">
              <span className="material-symbols-outlined text-[22px]">military_tech</span>
            </div>
            <div className="text-[40px] font-bold text-[var(--color-ink)] leading-none mb-1 font-body">
              {certificates}
            </div>
            <div className="text-sm text-[var(--color-body)] font-medium">Certificates</div>
          </div>
        </div>
      </div>

      {/* Continue Learning */}
      <div className="px-5 md:px-12 pb-12">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-[20px] font-medium text-[var(--color-ink)] font-body">
            Continue Learning
          </h3>
          <button 
            onClick={() => navigate('/roadmap')} 
            className="text-[var(--color-primary)] text-sm font-medium hover:underline flex items-center"
          >
            View all <span className="material-symbols-outlined text-[18px] ml-1">arrow_forward</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {upcomingModules.length > 0 ? (
            upcomingModules.map((module, index) => {
              const topicsInModule = Array.isArray(module?.topics) ? module.topics.length : 0;
              const moduleProgress = topicCount > 0 ? Math.min(100, Math.round((progressPercent / 100) * (index === 0 ? 60 : 30))) : 0;

              return (
                <div 
                  key={module?.module_title || index} 
                  onClick={() => navigate('/video-player')}
                  className="bg-[var(--color-surface-card)] border border-[var(--color-hairline)] rounded-[var(--rounded-xl)] p-5 flex flex-row items-center gap-5 hover:scale-[1.01] hover:shadow-[0_4px_16px_rgba(0,0,0,0.06)] transition-all cursor-pointer group"
                >
                  <div className="w-[80px] h-[80px] shrink-0 bg-[var(--color-surface-strong)] rounded-[var(--rounded-lg)] flex items-center justify-center">
                    <span className="material-symbols-outlined text-[32px] text-[var(--color-primary)]">menu_book</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="text-base font-medium text-[var(--color-ink)] truncate mb-1">
                      {module?.module_title || `Module ${index + 1}`}
                    </h4>
                    <p className="text-xs text-[var(--color-muted)] mb-3 font-medium">
                      {topicsInModule} topics • {toTitle(user.firstName)}'s path
                    </p>
                    <div className="h-[4px] w-full bg-[var(--color-hairline)] rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-[var(--color-primary)] rounded-full transition-all duration-500" 
                        style={{ width: `${moduleProgress}%` }}
                      ></div>
                    </div>
                  </div>
                </div>
              );
            })
          ) : (
            <div className="col-span-1 md:col-span-2 relative overflow-hidden bg-[var(--color-surface-card)] border border-[var(--color-hairline)] rounded-[var(--rounded-xl)] p-8 flex flex-col items-center justify-center text-center">
              <div className="absolute w-[150px] h-[150px] rounded-full bg-[var(--color-gradient-sky)] blur-[50px] opacity-40 mix-blend-multiply"></div>
              <div className="relative z-10 flex flex-col items-center">
                <span className="material-symbols-outlined text-[48px] text-[var(--color-muted)] mb-4 opacity-50">route</span>
                <p className="text-base text-[var(--color-ink)] font-medium mb-2">No roadmap yet. Start your journey.</p>
                <p className="text-sm text-[var(--color-body)] mb-6 max-w-md">Generate a personalized learning path and start tracking your progress here.</p>
                <button
                  onClick={() => navigate('/choose-path')}
                  className="bg-[var(--color-primary)] text-[var(--color-on-primary)] px-6 py-2.5 rounded-[var(--rounded-pill)] text-sm font-medium hover:bg-[var(--color-primary-active)] transition-colors"
                >
                  Choose Path
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

    </div>
  );
}
