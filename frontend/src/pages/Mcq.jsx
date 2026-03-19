import { useState } from 'react';

export default function Mcq() {
  const [selectedOption, setSelectedOption] = useState(1);

  const options = [
    'Increasing the size of touch targets to reduce selection time.',
    'Breaking complex tasks into smaller steps to reduce the number of choices at any one time.',
    'Using contrasting colors to draw attention to the primary call-to-action button.',
    'Ensuring that system status is always visible to the user through feedback.',
  ];

  return (
    <div className="bg-[#F4F0E4] min-h-screen flex items-center justify-center p-6 selection:bg-[#537D96]/20" style={{ fontFamily: "'Inter', sans-serif" }}>
      <main className="w-full max-w-5xl grid grid-cols-1 md:grid-cols-[280px_1fr] gap-8 md:gap-16 items-start">
        <aside className="hidden md:block sticky top-8">
          <div className="mb-10">
            <div className="flex items-center gap-2 mb-4">
              <span className="material-symbols-outlined text-[#537D96]" style={{ fontSize: '24px' }}>school</span>
              <span className="text-[10px] font-bold tracking-[0.2em] text-zinc-500 uppercase" style={{ fontFamily: "'Lexend', sans-serif" }}>Open Learning OS</span>
            </div>
            <h2 className="text-xl font-semibold text-zinc-900 leading-tight" style={{ fontFamily: "'Lexend', sans-serif" }}>Advanced UX Design Principles</h2>
            <p className="text-zinc-500 text-sm mt-2">Module 4: Cognitive Psychology</p>
          </div>
          <div className="relative pl-4 border-l-2 border-zinc-200 space-y-8">
            <div className="relative">
              <div className="absolute -left-[21px] top-1 h-3 w-3 rounded-full bg-[#537D96] ring-4 ring-[#F4F0E4]"></div>
              <p className="text-xs font-bold text-[#537D96] uppercase tracking-wider mb-1">Question 09</p>
              <p className="text-sm font-medium text-zinc-800">Hick's Law Application</p>
            </div>
            {[{q:'Question 10',t:'Fitts\'s Law Scenarios'},{q:'Question 11',t:'Gestalt Principles'},{q:'Question 12',t:'Final Review'}].map((item,i)=>(
              <div key={i} className="relative opacity-40">
                <div className="absolute -left-[21px] top-1 h-3 w-3 rounded-full bg-zinc-300 ring-4 ring-[#F4F0E4]"></div>
                <p className="text-xs font-bold text-zinc-500 uppercase tracking-wider mb-1">{item.q}</p>
                <p className="text-sm font-medium text-zinc-800">{item.t}</p>
              </div>
            ))}
          </div>
          <div className="mt-12 pt-8 border-t border-zinc-200">
            <div className="flex items-center gap-3 text-zinc-500">
              <span className="material-symbols-outlined" style={{ fontSize: '20px' }}>timer</span>
              <span className="text-sm font-medium">14:20 remaining</span>
            </div>
          </div>
        </aside>

        <div className="w-full">
          <div className="md:hidden flex justify-between items-center mb-6">
            <span className="text-[10px] font-bold tracking-[0.2em] text-zinc-500 uppercase" style={{ fontFamily: "'Lexend', sans-serif" }}>Question 9/12</span>
            <div className="flex items-center gap-2 text-zinc-500">
              <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>timer</span>
              <span className="text-xs font-medium">14:20</span>
            </div>
          </div>
          <div className="bg-white rounded-3xl p-8 md:p-12 relative overflow-hidden" style={{ boxShadow: '0 10px 40px rgba(0, 0, 0, 0.04)' }}>
            <div className="absolute -right-20 -top-20 w-64 h-64 bg-[#537D96]/5 rounded-full blur-3xl pointer-events-none"></div>
            <div className="relative z-10">
              <span className="inline-block px-3 py-1 rounded-full bg-[#537D96]/10 text-[#537D96] text-xs font-bold uppercase tracking-wider mb-6">Multiple Choice</span>
              <h1 className="text-2xl md:text-3xl font-semibold text-zinc-900 mb-8 leading-snug" style={{ fontFamily: "'Lexend', sans-serif" }}>
                Which of the following best describes the practical application of Hick's Law in user interface design?
              </h1>
              <div className="space-y-4">
                {options.map((option, index) => (
                  <label key={index} className={`group flex items-start gap-4 p-5 rounded-xl border-2 cursor-pointer transition-all duration-200 ${selectedOption === index ? 'border-[#537D96] bg-[#537D96]/[0.02]' : 'border-zinc-100 hover:border-[#537D96]/30 bg-white'}`}>
                    <input className="mt-1 w-5 h-5 text-[#537D96] border-zinc-300 focus:ring-[#537D96]/20" name="quiz_option" type="radio" checked={selectedOption === index} onChange={() => setSelectedOption(index)} />
                    <div className="flex-1">
                      <span className={`block text-base font-medium transition-colors ${selectedOption === index ? 'text-[#537D96] font-semibold' : 'text-zinc-800 group-hover:text-[#537D96]'}`}>{option}</span>
                    </div>
                  </label>
                ))}
              </div>
              <div className="mt-10 flex items-center justify-between pt-6 border-t border-zinc-100">
                <button className="flex items-center gap-2 text-zinc-400 hover:text-zinc-600 font-medium text-sm transition-colors px-4 py-2 rounded-lg hover:bg-zinc-50">
                  <span className="material-symbols-outlined" style={{ fontSize: '20px' }}>arrow_back</span>Previous
                </button>
                <button className="flex items-center gap-2 bg-[#537D96] hover:bg-[#3e6074] text-white font-medium text-sm px-8 py-3 rounded-lg shadow-lg shadow-[#537D96]/20 hover:shadow-[#537D96]/30 transition-all duration-300 transform hover:-translate-y-0.5">
                  Next Question<span className="material-symbols-outlined" style={{ fontSize: '20px' }}>arrow_forward</span>
                </button>
              </div>
            </div>
          </div>
          <div className="mt-8 text-center md:text-left">
            <button className="text-zinc-400 hover:text-zinc-600 text-xs font-medium flex items-center gap-1 mx-auto md:mx-0 transition-colors">
              <span className="material-symbols-outlined" style={{ fontSize: '16px' }}>flag</span>Report an issue with this question
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}
