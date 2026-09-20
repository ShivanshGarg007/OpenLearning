import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

export default function LearningSpeed() {
  const navigate = useNavigate();
  const [selected, setSelected] = useState('accelerator');

  return (
    <div className="bg-[var(--color-canvas)] min-h-screen flex flex-col font-['Inter',sans-serif] text-[var(--color-ink)] relative overflow-hidden">
      {/* Background Orbs */}
      <div className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] rounded-full bg-[var(--color-gradient-mint)]/20 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[500px] h-[500px] rounded-full bg-[var(--color-gradient-peach)]/20 blur-[120px] pointer-events-none" />
      
      {/* Top Progress Bar */}
      <div className="w-full h-1 bg-[var(--color-surface-strong)]">
        <div className="h-full bg-[var(--color-primary)] w-1/5" />
      </div>

      {/* Top Nav */}
      <header className="flex items-center justify-between px-8 py-6 w-full max-w-7xl mx-auto relative z-10">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-[var(--color-surface-card)] shadow-sm flex items-center justify-center text-[var(--color-ink)] border border-[var(--color-hairline)]">
            <span className="material-symbols-outlined text-[18px]">school</span>
          </div>
          <span className="text-sm font-medium tracking-wide">Open Learning OS</span>
        </div>
        <div className="text-sm font-medium text-[var(--color-muted)]">Step 1 of 5</div>
      </header>

      <main className="flex-1 flex flex-col items-center justify-center px-6 relative z-10 w-full max-w-[600px] mx-auto py-12">
        <div className="w-full text-center mb-10">
          <h1 className="text-[36px] font-light mb-3 font-['Waldenburg','Times_New_Roman',serif]">How fast do you learn?</h1>
          <p className="text-[var(--color-body)] text-[16px]">We'll pace your roadmap to match your style.</p>
        </div>

        <div className="w-full space-y-4 mb-10">
          {[
            { id: 'accelerator', icon: 'rocket_launch', title: 'Accelerator Mode', desc: 'Intensive, structured learning path for rapid skill acquisition.' },
            { id: 'explorer', icon: 'library_books', title: 'Explorer Mode', desc: 'Self-paced discovery through our vast library of resources.' },
            { id: 'community', icon: 'groups', title: 'Community Mode', desc: 'Focus on peer-to-peer learning and collaborative projects.' }
          ].map((mode) => (
            <div 
              key={mode.id}
              onClick={() => setSelected(mode.id)}
              className={`flex flex-row items-center gap-5 p-5 rounded-[16px] cursor-pointer transition-all ${
                selected === mode.id 
                  ? 'bg-[var(--color-primary)]/5 border-2 border-[var(--color-primary)]' 
                  : 'bg-[var(--color-surface-card)] border border-[var(--color-hairline)] hover:border-[var(--color-hairline-strong)]'
              }`}
            >
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 transition-colors ${
                selected === mode.id 
                  ? 'bg-[var(--color-primary)]/10 text-[var(--color-primary)]'
                  : 'bg-[var(--color-canvas)] text-[var(--color-muted)]'
              }`}>
                <span className="material-symbols-outlined text-[24px]">{mode.icon}</span>
              </div>
              <div className="flex-1 text-left">
                <h3 className="text-[16px] font-semibold text-[var(--color-ink)] mb-1">{mode.title}</h3>
                <p className="text-[14px] text-[var(--color-body)] leading-relaxed">{mode.desc}</p>
              </div>
            </div>
          ))}
        </div>

        <button 
          onClick={() => navigate('/choose-path')}
          className="w-full py-4 rounded-full bg-[var(--color-primary)] text-white font-medium text-[16px] hover:bg-[var(--color-primary-active)] transition-colors shadow-sm"
        >
          Continue
        </button>
      </main>
    </div>
  );
}
