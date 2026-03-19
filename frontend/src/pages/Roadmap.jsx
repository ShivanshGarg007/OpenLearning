export default function Roadmap() {
  return (
    <div className="w-full min-h-full text-[#1a1a1a] selection:bg-[#537D96]/20">

      {/* Main Content */}
      <div className="w-full p-6 lg:p-10">
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-10">
          <div>
            <h1 className="text-3xl font-bold text-[#1a1a1a] mb-1" style={{ fontFamily: "'Lexend', sans-serif" }}>Learning Roadmap</h1>
            <p className="text-[#525252] text-sm">Track your progress and upcoming milestones.</p>
          </div>
          <div className="flex items-center gap-3">
            <button className="px-4 py-2 text-sm font-medium text-[#525252] bg-white border border-[#E5E5E5] rounded-lg hover:bg-gray-50 transition-colors shadow-sm">Export PDF</button>
            <button className="px-4 py-2 text-sm font-medium text-white bg-[#537D96] rounded-lg hover:bg-[#426a82] transition-colors shadow-sm flex items-center gap-2">
              <span className="material-symbols-outlined text-[18px]">add</span>Add Goal
            </button>
          </div>
        </header>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
          <div className="bg-white p-6 rounded-2xl shadow-[0_4px_20px_-2px_rgba(0,0,0,0.05)] border border-[#E5E1D6]">
            <div className="flex items-center justify-between mb-4">
              <div className="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center text-[#537D96]"><span className="material-symbols-outlined">trending_up</span></div>
              <span className="text-xs font-semibold px-2 py-1 bg-green-100 text-green-700 rounded-full">+12%</span>
            </div>
            <p className="text-[#525252] text-sm mb-1">Total Progress</p>
            <h3 className="text-2xl font-bold text-[#1a1a1a]">64%</h3>
          </div>
          <div className="bg-white p-6 rounded-2xl shadow-[0_4px_20px_-2px_rgba(0,0,0,0.05)] border border-[#E5E1D6]">
            <div className="flex items-center justify-between mb-4">
              <div className="w-10 h-10 rounded-full bg-orange-50 flex items-center justify-center text-orange-500"><span className="material-symbols-outlined">bolt</span></div>
              <span className="text-xs font-semibold px-2 py-1 bg-gray-100 text-[#525252] rounded-full">Current</span>
            </div>
            <p className="text-[#525252] text-sm mb-1">Daily Streak</p>
            <h3 className="text-2xl font-bold text-[#1a1a1a]">12 Days</h3>
          </div>
          <div className="bg-white p-6 rounded-2xl shadow-[0_4px_20px_-2px_rgba(0,0,0,0.05)] border border-[#E5E1D6]">
            <div className="flex items-center justify-between mb-4">
              <div className="w-10 h-10 rounded-full bg-purple-50 flex items-center justify-center text-purple-500"><span className="material-symbols-outlined">workspace_premium</span></div>
              <span className="text-xs font-semibold px-2 py-1 bg-gray-100 text-[#525252] rounded-full">Level 4</span>
            </div>
            <p className="text-[#525252] text-sm mb-1">Skills Mastered</p>
            <h3 className="text-2xl font-bold text-[#1a1a1a]">28</h3>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
            <h2 className="text-xl font-bold text-[#1a1a1a]" style={{ fontFamily: "'Lexend', sans-serif" }}>Current Path: Full Stack Developer</h2>
            <div className="relative pl-8 border-l-2 border-dashed border-gray-200 space-y-10">
              {/* Module 1 - Completed */}
              <div className="relative">
                <div className="absolute -left-[41px] top-1 w-6 h-6 rounded-full bg-[#537D96] border-4 border-[#F4F0E4] flex items-center justify-center">
                  <span className="material-symbols-outlined text-white text-[12px]">check</span>
                </div>
                <div className="bg-white p-6 rounded-2xl shadow-[0_4px_20px_-2px_rgba(0,0,0,0.05)] border border-[#E5E1D6] hover:shadow-md transition-shadow">
                  <div className="flex justify-between items-start mb-2">
                    <span className="text-xs font-semibold text-[#537D96] uppercase tracking-wider">Module 1 • Completed</span>
                    <span className="text-xs text-[#525252]">Oct 24</span>
                  </div>
                  <h3 className="text-lg font-bold text-[#1a1a1a] mb-2">HTML &amp; CSS Fundamentals</h3>
                  <p className="text-[#525252] text-sm leading-relaxed mb-4">Mastered the building blocks of the web. Semantic HTML, CSS Grid, Flexbox, and responsive design principles.</p>
                  <div className="flex items-center gap-4">
                    <div className="flex -space-x-2">
                      <img alt="User" className="w-6 h-6 rounded-full border-2 border-white" src="https://lh3.googleusercontent.com/aida-public/AB6AXuBR4rlC-rLwXoamWTqs4zbbOUScs494XsZ9z1iRvjHy119CJHZzNUVZMcDpWM-drIoiNrahklBsJrN11rZ91pjITmUjp0_CbJxc4Q3WOwGFc9lFd9OGGg5vPR8HPCfjdkZCKmuhPyVYK-qWos9OqM7Fbmst7QdIFH57psK_9VWHjWpYxenE-STvcfZ0lWkbOvlB1aCHbK7MA2961G-uXcMOocLmLrtoq2rF8FltfHigqlSyirPxTTYESPGhDy-BLRACWfZ3M6xA518e" />
                      <img alt="User" className="w-6 h-6 rounded-full border-2 border-white" src="https://lh3.googleusercontent.com/aida-public/AB6AXuCB-TBPRTpHBwR4p08eTWgYH6WgIYnH3dgQS_uLqKWv2mQAKUfzM_KnGmgDuG8S3o6vR5BjUAAZNYnm8JZIpFycy5SYvtDZPFD9Z97YpjT0yQa0rfly_mibnls930vJsv2YJFVXY6E_pAvfsMabecZhUcQzOahZkFOauJsr_Lw3vOQq4Mi4PTxJlfWAVPTXJ6GwfyHVLVXBFsLrT9T4B0FrhzU43dB4RPHpUsN_yNB5_DPc92B3VIwhDYKyEEiVngW18wZboA0pJTaJ" />
                    </div>
                    <span className="text-xs text-[#525252]">+124 others completed this</span>
                  </div>
                </div>
              </div>

              {/* Module 2 - In Progress */}
              <div className="relative">
                <div className="absolute -left-[41px] top-1 w-6 h-6 rounded-full bg-white border-4 border-[#537D96] flex items-center justify-center shadow-sm">
                  <div className="w-2 h-2 bg-[#537D96] rounded-full"></div>
                </div>
                <div className="bg-white p-6 rounded-2xl shadow-[0_4px_20px_-2px_rgba(0,0,0,0.05)] border-l-4 border-l-[#537D96] border border-[#E5E1D6]">
                  <div className="flex justify-between items-start mb-2">
                    <span className="text-xs font-bold text-[#1a1a1a] uppercase tracking-wider flex items-center gap-2">
                      <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>Module 2 • In Progress
                    </span>
                    <span className="text-xs text-[#525252]">Due Nov 15</span>
                  </div>
                  <h3 className="text-lg font-bold text-[#1a1a1a] mb-2">Advanced JavaScript Concepts</h3>
                  <p className="text-[#525252] text-sm leading-relaxed mb-4">Deep dive into closures, promises, async/await, and modern ES6+ features.</p>
                  <div className="mb-4">
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-[#1a1a1a] font-medium">Progress</span>
                      <span className="text-[#537D96] font-bold">75%</span>
                    </div>
                    <div className="w-full bg-gray-100 rounded-full h-2">
                      <div className="bg-[#537D96] h-2 rounded-full" style={{ width: '75%' }}></div>
                    </div>
                  </div>
                  <button className="w-full py-2.5 text-sm font-medium text-white bg-[#1a1a1a] rounded-lg hover:bg-black transition-colors">Continue Learning</button>
                </div>
              </div>

              {/* Module 3 - Locked */}
              <div className="relative">
                <div className="absolute -left-[41px] top-1 w-6 h-6 rounded-full bg-gray-200 border-4 border-[#F4F0E4] flex items-center justify-center">
                  <span className="material-symbols-outlined text-gray-400 text-[12px]">lock</span>
                </div>
                <div className="bg-white/60 p-6 rounded-2xl border border-dashed border-[#E5E1D6]">
                  <div className="flex justify-between items-start mb-2">
                    <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Module 3 • Locked</span>
                    <span className="text-xs text-gray-400">Est. 2 weeks</span>
                  </div>
                  <h3 className="text-lg font-bold text-gray-400 mb-2">React &amp; State Management</h3>
                  <p className="text-gray-400 text-sm leading-relaxed mb-4">Introduction to React ecosystem, component lifecycle, hooks, and Redux.</p>
                  <button className="px-4 py-2 text-xs font-medium text-gray-400 bg-gray-100 rounded-lg cursor-not-allowed" disabled>Prerequisites Pending</button>
                </div>
              </div>
            </div>
          </div>

          {/* Right sidebar */}
          <div className="space-y-6">
            <div className="bg-white p-5 rounded-2xl shadow-[0_4px_20px_-2px_rgba(0,0,0,0.05)] border border-[#E5E1D6]">
              <h3 className="font-bold text-[#1a1a1a] mb-4" style={{ fontFamily: "'Lexend', sans-serif" }}>Today's Focus</h3>
              <ul className="space-y-3">
                <li className="flex items-start gap-3"><input className="mt-1 rounded border-gray-300 text-[#537D96] focus:ring-[#537D96]" type="checkbox" /><span className="text-sm text-[#1a1a1a]">Complete Quiz: Array Methods</span></li>
                <li className="flex items-start gap-3"><input className="mt-1 rounded border-gray-300 text-[#537D96] focus:ring-[#537D96]" type="checkbox" /><span className="text-sm text-[#1a1a1a]">Watch: "Understanding 'this'"</span></li>
                <li className="flex items-start gap-3"><input className="mt-1 rounded border-gray-300 text-[#537D96] focus:ring-[#537D96]" type="checkbox" defaultChecked /><span className="text-sm text-[#525252] line-through">Read Documentation: Promises</span></li>
              </ul>
            </div>
            <div className="bg-white p-5 rounded-2xl shadow-[0_4px_20px_-2px_rgba(0,0,0,0.05)] border border-[#E5E1D6]">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold text-[#1a1a1a]" style={{ fontFamily: "'Lexend', sans-serif" }}>Resources</h3>
                <a className="text-xs text-[#537D96] font-medium hover:underline" href="#">View All</a>
              </div>
              <div className="space-y-4">
                <a className="flex gap-3 group" href="#">
                  <div className="w-12 h-12 rounded-lg bg-red-50 flex items-center justify-center flex-shrink-0 group-hover:bg-red-100 transition-colors"><span className="material-symbols-outlined text-red-500">play_circle</span></div>
                  <div><h4 className="text-sm font-semibold text-[#1a1a1a] group-hover:text-[#537D96] transition-colors">JS Event Loop Explained</h4><p className="text-xs text-[#525252]">Video • 15 mins</p></div>
                </a>
                <a className="flex gap-3 group" href="#">
                  <div className="w-12 h-12 rounded-lg bg-blue-50 flex items-center justify-center flex-shrink-0 group-hover:bg-blue-100 transition-colors"><span className="material-symbols-outlined text-blue-500">article</span></div>
                  <div><h4 className="text-sm font-semibold text-[#1a1a1a] group-hover:text-[#537D96] transition-colors">MDN Web Docs</h4><p className="text-xs text-[#525252]">Article • Reference</p></div>
                </a>
              </div>
            </div>
            <div className="bg-[#FDFBF7] p-5 rounded-2xl border border-[#E5E1D6]">
              <h3 className="font-bold text-[#1a1a1a] mb-2 flex items-center gap-2" style={{ fontFamily: "'Lexend', sans-serif" }}>
                <span className="material-symbols-outlined text-amber-500 text-[20px]">lightbulb</span>Tip of the day
              </h3>
              <p className="text-sm text-[#525252] italic">"Don't just memorize syntax. Understand the problem the code is solving."</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
