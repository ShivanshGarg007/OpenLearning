import { useNavigate } from 'react-router-dom';

export default function LearningSpeed() {
  const navigate = useNavigate();

  return (
    <div className="bg-[#F4F0E4] min-h-screen flex flex-col items-center justify-center selection:bg-[#537D96]/20" style={{ fontFamily: "'Inter', sans-serif" }}>
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-[10%] -right-[10%] w-[600px] h-[600px] bg-white/40 blur-[80px] rounded-full mix-blend-soft-light"></div>
        <div className="absolute top-[20%] -left-[10%] w-[500px] h-[500px] bg-[#537D96]/5 blur-[100px] rounded-full"></div>
      </div>

      <main className="relative z-10 w-full max-w-5xl px-6 grid lg:grid-cols-[1fr_1.2fr] gap-12 items-center">
        <div className="space-y-8 lg:pr-10">
          <div>
            <div className="flex items-center gap-3 mb-6">
              <div className="w-8 h-8 rounded-full bg-[#537D96]/10 flex items-center justify-center text-[#537D96]">
                <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>school</span>
              </div>
              <span className="text-[10px] font-bold tracking-[0.2em] text-[#537D96]/80 uppercase" style={{ fontFamily: "'Lexend', sans-serif" }}>Open Learning OS</span>
            </div>
            <h1 className="text-5xl md:text-6xl font-bold text-[#1a1a1a] mb-6 tracking-tight leading-[1.1]" style={{ fontFamily: "'Lexend', sans-serif" }}>
              Choose your<br />learning style.
            </h1>
            <p className="text-zinc-600 text-lg leading-relaxed max-w-md">
              Select how you want to learn today. Customize your interface and tools based on your current focus mode.
            </p>
          </div>
          <div className="hidden lg:flex items-center gap-8 pt-8">
            <div className="flex -space-x-3">
              <div className="w-10 h-10 rounded-full border-2 border-[#F4F0E4] bg-zinc-200 overflow-hidden flex items-center justify-center text-xs font-medium text-zinc-500">JP</div>
              <div className="w-10 h-10 rounded-full border-2 border-[#F4F0E4] bg-zinc-300 overflow-hidden flex items-center justify-center text-xs font-medium text-zinc-500">AS</div>
              <div className="w-10 h-10 rounded-full border-2 border-[#F4F0E4] bg-[#537D96] text-white overflow-hidden flex items-center justify-center text-xs font-medium">+2k</div>
            </div>
            <p className="text-sm font-medium text-zinc-500">Active learners online</p>
          </div>
        </div>

        <div className="flex flex-col gap-5">
          {/* Accelerator Mode - selected */}
          <div className="group relative bg-white rounded-2xl p-1 transition-all duration-300 transform hover:-translate-y-1 cursor-pointer ring-2 ring-[#537D96]/10 hover:ring-[#537D96]/30" style={{ boxShadow: '0 10px 40px -10px rgba(83, 125, 150, 0.15)' }}>
            <div className="absolute top-6 right-6 z-10">
              <div className="w-6 h-6 rounded-full bg-[#537D96] flex items-center justify-center">
                <span className="material-symbols-outlined text-white" style={{ fontSize: '14px' }}>check</span>
              </div>
            </div>
            <div className="p-6 sm:p-8 flex items-start gap-6">
              <div className="w-14 h-14 rounded-xl bg-[#537D96]/10 text-[#537D96] flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform duration-300">
                <span className="material-symbols-outlined" style={{ fontSize: '28px' }}>rocket_launch</span>
              </div>
              <div className="flex-1">
                <h3 className="text-xl font-bold text-[#1a1a1a] mb-2" style={{ fontFamily: "'Lexend', sans-serif" }}>Accelerator Mode</h3>
                <p className="text-zinc-500 text-sm leading-relaxed mb-4">
                  Intensive, structured learning path designed for rapid skill acquisition. Includes mentorship and strict deadlines.
                </p>
                <div className="flex flex-wrap gap-2">
                  <span className="px-2.5 py-1 rounded-md bg-zinc-50 text-zinc-500 text-[10px] font-bold uppercase tracking-wider border border-zinc-100">Cohorts</span>
                  <span className="px-2.5 py-1 rounded-md bg-zinc-50 text-zinc-500 text-[10px] font-bold uppercase tracking-wider border border-zinc-100">Live</span>
                </div>
              </div>
            </div>
            <div className="absolute inset-0 border-2 border-[#537D96] rounded-2xl opacity-100 pointer-events-none"></div>
          </div>

          {/* Explorer Mode */}
          <div className="group relative bg-white/60 hover:bg-white rounded-2xl p-6 sm:p-8 hover:shadow-lg transition-all duration-300 transform hover:-translate-y-1 cursor-pointer border border-transparent hover:border-zinc-200" style={{ boxShadow: '0 4px 20px rgba(0, 0, 0, 0.03)' }}>
            <div className="flex items-start gap-6">
              <div className="w-14 h-14 rounded-xl bg-zinc-100 text-zinc-400 group-hover:bg-orange-50 group-hover:text-orange-500 flex items-center justify-center flex-shrink-0 transition-colors duration-300">
                <span className="material-symbols-outlined" style={{ fontSize: '28px' }}>library_books</span>
              </div>
              <div className="flex-1">
                <h3 className="text-xl font-bold text-[#1a1a1a] mb-2" style={{ fontFamily: "'Lexend', sans-serif" }}>Explorer Mode</h3>
                <p className="text-zinc-500 text-sm leading-relaxed">
                  Self-paced discovery through our vast library of resources. No deadlines, purely curiosity-driven.
                </p>
              </div>
            </div>
          </div>

          {/* Community Mode */}
          <div className="group relative bg-white/60 hover:bg-white rounded-2xl p-6 sm:p-8 hover:shadow-lg transition-all duration-300 transform hover:-translate-y-1 cursor-pointer border border-transparent hover:border-zinc-200" style={{ boxShadow: '0 4px 20px rgba(0, 0, 0, 0.03)' }}>
            <div className="flex items-start gap-6">
              <div className="w-14 h-14 rounded-xl bg-zinc-100 text-zinc-400 group-hover:bg-purple-50 group-hover:text-purple-500 flex items-center justify-center flex-shrink-0 transition-colors duration-300">
                <span className="material-symbols-outlined" style={{ fontSize: '28px' }}>groups</span>
              </div>
              <div className="flex-1">
                <h3 className="text-xl font-bold text-[#1a1a1a] mb-2" style={{ fontFamily: "'Lexend', sans-serif" }}>Community Mode</h3>
                <p className="text-zinc-500 text-sm leading-relaxed">
                  Focus on peer-to-peer learning, discussion forums, and collaborative projects.
                </p>
              </div>
            </div>
          </div>

          <div className="mt-4 flex justify-end">
            <button
              className="flex items-center gap-2 text-sm font-semibold text-[#537D96] hover:text-[#3d5d70] transition-colors group"
              onClick={() => navigate('/choose-path')}
            >
              Continue setup
              <span className="material-symbols-outlined group-hover:translate-x-1 transition-transform" style={{ fontSize: '16px' }}>arrow_forward</span>
            </button>
          </div>
        </div>
      </main>

      <div className="fixed bottom-8 left-0 right-0 text-center pointer-events-none">
        <p className="text-zinc-400 text-xs font-medium">© 2024 Open Learning OS • Premium Edition</p>
      </div>
    </div>
  );
}
