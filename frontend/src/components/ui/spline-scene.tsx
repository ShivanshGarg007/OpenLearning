// Simple React import can be removed if using React 17+ JSX transform, 
// and if no hooks are used.
// If valid JSX requires React to be in scope (older React), restore: import React from 'react';
// But here the error says imports are unused, implying modern JSX transform is active
// and Suspense/lazy are NOT used in the code actually.

export const SplineScene = () => {
  return (
    <div className="relative w-full h-full flex items-center justify-center perspective-[1000px]">
      {/* Central Reactor */}
      <div className="relative w-[300px] h-[300px] md:w-[500px] md:h-[500px] transform-style-3d">
        
        {/* Core Glow */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[120px] h-[120px] bg-indigo-500 rounded-full blur-[80px] animate-pulse" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[60px] h-[60px] bg-white rounded-full blur-[40px] z-10" />

        {/* Inner Solid Core */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-24 h-24 bg-gradient-to-tr from-indigo-600 to-purple-600 rounded-full shadow-[inset_0_0_20px_rgba(0,0,0,0.5)] z-20 animate-[spin_20s_linear_infinite]" />

        {/* Orbital Ring 1 (Horizontal) */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[280px] h-[280px] border border-indigo-500/30 rounded-full animate-[spin_8s_linear_infinite] border-t-transparent border-b-transparent shadow-[0_0_15px_rgba(99,102,241,0.2)]" />
        
        {/* Orbital Ring 2 (Tilted) */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[340px] h-[340px] border border-purple-500/30 rounded-full animate-[spin_12s_linear_infinite_reverse] border-r-transparent border-l-transparent" style={{ transform: 'translate(-50%, -50%) rotateX(60deg)' }} />

        {/* Orbital Ring 3 (Vertical) */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] border-[1px] border-dashed border-zinc-700/50 rounded-full animate-[spin_20s_linear_infinite]" />

        {/* Floating Particles */}
        <div className="absolute top-0 left-1/2 w-2 h-2 bg-cyan-400 rounded-full blur-[1px] animate-[bounce_3s_infinite]" />
        <div className="absolute bottom-10 right-10 w-3 h-3 bg-purple-400 rounded-full blur-[2px] animate-[pulse_4s_infinite]" />
        
        {/* Holographic Cards */}
        <div className="absolute top-1/4 -right-10 p-3 bg-zinc-900/60 backdrop-blur-md border border-indigo-500/30 rounded-xl flex items-center gap-3 animate-[pulse_5s_infinite]">
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
            <div className="h-1 w-12 bg-zinc-700 rounded-full overflow-hidden">
                <div className="h-full w-2/3 bg-green-500" />
            </div>
            <span className="text-[10px] text-zinc-300 font-mono">OPTIMIZING</span>
        </div>

        <div className="absolute bottom-1/4 -left-10 p-3 bg-zinc-900/60 backdrop-blur-md border border-indigo-500/30 rounded-xl flex items-center gap-3 animate-[pulse_6s_infinite]">
            <div className="w-2 h-2 bg-indigo-500 rounded-full" />
             <div className="space-y-1">
                <div className="h-1 w-16 bg-zinc-700 rounded-full" />
                <div className="h-1 w-10 bg-zinc-700 rounded-full" />
             </div>
        </div>

      </div>
    </div>
  );
};