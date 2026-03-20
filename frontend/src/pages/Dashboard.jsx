import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getRoadmap, getProgress } from '@/lib/learningStorage';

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

  return (
    <div className="w-full min-h-full text-[#1a1a1a] selection:bg-[#537D96]/20 selection:text-[#537D96]">

      {/* Main Content */}
      <div className="w-full relative">
        <header className="sticky top-0 z-10 bg-[#F4F0E4]/80 backdrop-blur-md px-8 py-6 flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-[#1a1a1a]" style={{ fontFamily: "'Lexend', sans-serif" }}>Good morning, {user.firstName}</h1>
            <p className="text-neutral-500 text-sm mt-1">{user.email || 'Ready to continue your journey?'}</p>
          </div>
          <div className="flex items-center gap-4">
            <div className="relative">
              <span className="material-symbols-outlined text-neutral-500 p-2 hover:bg-white/50 rounded-full cursor-pointer transition-colors">notifications</span>
              <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full border border-[#F4F0E4]"></span>
            </div>
            <div className="relative group">
              <input className="pl-10 pr-4 py-2 bg-white/50 border-none rounded-full text-sm w-64 focus:ring-1 focus:ring-[#537D96]/30 shadow-sm transition-all placeholder:text-neutral-400" placeholder="Search..." type="text" />
              <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400 text-lg">search</span>
            </div>
          </div>
        </header>

        <div className="px-8 pb-12 space-y-8">
          {/* Current Course Card */}
          <div className="bg-white rounded-2xl p-8 flex flex-col md:flex-row gap-8 items-center md:items-start border border-[#E5E1D6] shadow-[0_4px_20px_-2px_rgba(0,0,0,0.05)]">
            <div className="flex-1 space-y-6">
              <div>
                <span className="inline-block px-3 py-1 bg-blue-50 text-[#537D96] text-xs font-bold uppercase tracking-wider rounded-full mb-3">In Progress</span>
                <h2 className="text-3xl font-bold text-[#1a1a1a] leading-tight" style={{ fontFamily: "'Lexend', sans-serif" }}>{roadmap.courseTitle}</h2>
                <p className="text-neutral-600 mt-2 max-w-lg">
                  {topicCount > 0
                    ? `${moduleCount} modules and ${topicCount} topics ready to learn. Keep building your momentum.`
                    : 'Generate your first roadmap from a topic or course link to start tracking real progress.'}
                </p>
              </div>
              <div className="space-y-2">
                <div className="flex justify-between text-sm font-medium">
                  <span className="text-[#1a1a1a]">{progressPercent}% Complete</span>
                  <span className="text-neutral-400">{completedTopics}/{topicCount} Lessons</span>
                </div>
                <div className="h-2 w-full bg-neutral-100 rounded-full overflow-hidden">
                  <div className="h-full bg-[#537D96] rounded-full" style={{ width: `${progressPercent}%` }}></div>
                </div>
              </div>
              <div className="flex gap-4 pt-2">
                <button
                  className="bg-[#537D96] text-white px-6 py-3 rounded-xl font-medium shadow-lg shadow-[#537D96]/20 hover:shadow-[#537D96]/30 hover:-translate-y-0.5 transition-all flex items-center gap-2"
                  onClick={() => navigate('/video-player')}
                >
                  <span className="material-symbols-outlined">play_circle</span>
                  Resume Learning
                </button>
                <button
                  className="px-6 py-3 rounded-xl font-medium text-neutral-600 hover:bg-neutral-50 transition-colors border border-transparent hover:border-neutral-200"
                  onClick={() => navigate('/roadmap')}
                >
                  View Syllabus
                </button>
                <button
                  className="px-6 py-3 rounded-xl font-medium text-[#537D96] hover:bg-[#537D96]/5 transition-colors border border-[#537D96]/20"
                  onClick={() => navigate('/choose-path')}
                >
                  New Roadmap
                </button>
              </div>
            </div>
            <div className="w-full md:w-1/3 aspect-[4/3] bg-gradient-to-br from-blue-50 to-indigo-50 rounded-2xl flex items-center justify-center relative overflow-hidden group">
              <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'radial-gradient(#537D96 1px, transparent 1px)', backgroundSize: '20px 20px' }}></div>
              <span className="material-symbols-outlined text-[#537D96] text-8xl opacity-80 group-hover:scale-110 transition-transform duration-500">architecture</span>
            </div>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-3 gap-6">
            <div className="bg-white p-6 rounded-2xl border border-[#E5E1D6] hover:border-[#537D96]/20 transition-colors shadow-[0_4px_20px_-2px_rgba(0,0,0,0.05)]">
              <div className="flex items-start justify-between mb-4">
                <div className="p-3 bg-orange-50 rounded-xl text-orange-600">
                  <span className="material-symbols-outlined">local_fire_department</span>
                </div>
                <span className="text-xs font-bold text-green-600 bg-green-50 px-2 py-1 rounded-md">+2 this week</span>
              </div>
              <h3 className="text-3xl font-bold text-[#1a1a1a]">{dayStreak}</h3>
              <p className="text-sm text-neutral-500 mt-1">Day Streak</p>
            </div>
            <div className="bg-white p-6 rounded-2xl border border-[#E5E1D6] hover:border-[#537D96]/20 transition-colors shadow-[0_4px_20px_-2px_rgba(0,0,0,0.05)]">
              <div className="flex items-start justify-between mb-4">
                <div className="p-3 bg-purple-50 rounded-xl text-purple-600">
                  <span className="material-symbols-outlined">schedule</span>
                </div>
              </div>
              <h3 className="text-3xl font-bold text-[#1a1a1a]">{learningHours}h</h3>
              <p className="text-sm text-neutral-500 mt-1">Total Learning Time</p>
            </div>
            <div className="bg-white p-6 rounded-2xl border border-[#E5E1D6] hover:border-[#537D96]/20 transition-colors shadow-[0_4px_20px_-2px_rgba(0,0,0,0.05)]">
              <div className="flex items-start justify-between mb-4">
                <div className="p-3 bg-blue-50 rounded-xl text-[#537D96]">
                  <span className="material-symbols-outlined">military_tech</span>
                </div>
              </div>
              <h3 className="text-3xl font-bold text-[#1a1a1a]">{certificates}</h3>
              <p className="text-sm text-neutral-500 mt-1">Certificates Earned</p>
            </div>
          </div>

          {/* Continue Learning */}
          <div>
            <div className="flex justify-between items-end mb-6">
              <h3 className="text-lg font-bold text-[#1a1a1a]" style={{ fontFamily: "'Lexend', sans-serif" }}>Continue Learning</h3>
              <button onClick={() => navigate('/roadmap')} className="text-sm text-[#537D96] font-medium hover:underline">View all courses</button>
            </div>
            <div className="grid grid-cols-2 gap-6">
              {upcomingModules.length > 0 ? (
                upcomingModules.map((module, index) => {
                  const topicsInModule = Array.isArray(module?.topics) ? module.topics.length : 0;
                  const moduleProgress = topicCount > 0 ? Math.min(100, Math.round((progressPercent / 100) * (index === 0 ? 60 : 30))) : 0;

                  return (
                    <div key={module?.module_title || index} className="bg-white p-5 rounded-2xl border border-[#E5E1D6] flex gap-4 hover:shadow-lg transition-all cursor-pointer group shadow-[0_4px_20px_-2px_rgba(0,0,0,0.05)]">
                      <div className="w-20 h-20 rounded-xl bg-teal-50 flex items-center justify-center flex-shrink-0 text-teal-600">
                        <span className="material-symbols-outlined text-3xl">menu_book</span>
                      </div>
                      <div className="flex-1 flex flex-col justify-center">
                        <h4 className="font-bold text-[#1a1a1a] group-hover:text-[#537D96] transition-colors">{module?.module_title || `Module ${index + 1}`}</h4>
                        <p className="text-xs text-neutral-500 mt-1 mb-3">{topicsInModule} topics • {toTitle(user.firstName)}'s path</p>
                        <div className="w-full bg-neutral-100 h-1.5 rounded-full overflow-hidden">
                          <div className="bg-teal-500 h-full" style={{ width: `${moduleProgress}%` }}></div>
                        </div>
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="col-span-2 bg-white p-6 rounded-2xl border border-[#E5E1D6] shadow-[0_4px_20px_-2px_rgba(0,0,0,0.05)]">
                  <p className="text-sm text-neutral-600">No modules yet. Complete onboarding and generate a roadmap to populate this section with real learning content.</p>
                  <button
                    onClick={() => navigate('/choose-path')}
                    className="mt-4 inline-flex items-center gap-2 bg-[#537D96] text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-[#456b82] transition-colors"
                  >
                    <span className="material-symbols-outlined text-[18px]">route</span>
                    Start From Choose Path
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Right Sidebar - Roadmap Preview */}
    </div>
  );
}
