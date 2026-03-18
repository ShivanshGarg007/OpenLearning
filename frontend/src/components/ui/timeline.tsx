"use client";

import {
  useScroll,
  useTransform,
  motion,
  useSpring,
} from "framer-motion";
import { useRef } from "react";
import {
  Keyboard,
  Binary,
  Network,
  BrainCircuit,
  LayoutDashboard,
  CheckCircle,
  Check,
} from "lucide-react";

// The pipeline steps data
const pipelineSteps = [
  {
    id: "input",
    title: "Input",
    description: "Raw query ingestion and intent declaration.",
    icon: Keyboard,
  },
  {
    id: "parsing",
    title: "Parsing",
    description: "Natural language processing and semantic mapping.",
    icon: Binary,
  },
  {
    id: "decomposition",
    title: "Decomposition",
    description: "Breaking down complex goals into a structured DAG.",
    icon: Network,
  },
  {
    id: "reasoning",
    title: "Reasoning",
    description: "Multi-step logic execution and optimal path calculation.",
    icon: BrainCircuit,
  },
  {
    id: "visualization",
    title: "Visualization",
    description: "Rendering structured modules and interactive learning nodes.",
    icon: LayoutDashboard,
  },
  {
    id: "output",
    title: "Mastery Output",
    description: "Finalized personalized roadmap ready for execution.",
    icon: CheckCircle,
  },
];

const PipelineStep = ({
  step,
  index,
  progress,
  total,
}: {
  step: (typeof pipelineSteps)[0];
  index: number;
  progress: any;
  total: number;
}) => {
  // We use scroll milestones for each card.
  // total steps = 6.
  // step 0 active from 0.00 to 0.16
  // step 5 active from 0.83 to 1.00
  const start = index / total;
  const end = (index + 0.8) / total;

  // Fade in + slide up when scroll reaches this node
  const yOffset = useTransform(progress, [Math.max(0, start - 0.1), start], [20, 0]);
  const opacity = useTransform(progress, [Math.max(0, start - 0.1), start], [0.3, 1]);

  // Scale bounces up when active, down when completed
  const scale = useTransform(
    progress,
    [Math.max(0, start - 0.05), start, end, Math.min(1, end + 0.05)],
    [0.98, 1.02, 1.02, 0.98]
  );
  
  // Outer glow opacity
  const glowOpacity = useTransform(
    progress,
    [Math.max(0, start - 0.05), start, end, Math.min(1, end + 0.05)],
    [0, 1, 1, 0]
  );

  // Completed opacity (check mark / dimmed text)
  const completedOpacity = useTransform(
    progress,
    [end, Math.min(1, end + 0.05)],
    [0, 1]
  );

  // Inactive opacity (before start)
  const inactiveOpacity = useTransform(
    progress,
    [Math.max(0, start - 0.05), start],
    [1, 0]
  );

  // Text color transitions - we can just use tailwind classes and opacity layers for themes, 
  // since changing hard-coded hexes in Framer Motion ignores light/dark theme CSS variables easily.
  // Instead, we just mix opacity overlays.

  return (
    <motion.div style={{ y: yOffset, opacity }} className="relative flex items-stretch md:gap-8 gap-6 mb-8 md:mb-12 group z-10 w-full pl-14 md:pl-20">
      
      {/* Node Indicator */}
      <div className="absolute left-0 top-1/2 -translate-y-1/2 z-20 w-10 h-10 md:w-14 md:h-14 flex items-center justify-center">
        {/* Active Glow Ring */}
        <motion.div
          style={{ opacity: glowOpacity }}
          className="absolute inset-0 rounded-full bg-cyan-500/30 dark:bg-cyan-500/20 blur-md"
        />
        
        {/* Base Circle Wrapper */}
        <motion.div
          style={{ scale }}
          className="relative w-full h-full rounded-full border-[1.5px] flex items-center justify-center z-10 transition-colors duration-300 backdrop-blur-md overflow-hidden bg-[#F4F0E4] dark:bg-[#0A0A0A] border-[#E5E5E5] dark:border-zinc-800"
        >
           {/* Active border overlay */}
           <motion.div style={{ opacity: glowOpacity }} className="absolute inset-0 border-[1.5px] border-cyan-500 rounded-full" />
           {/* Completed border overlay */}
           <motion.div style={{ opacity: completedOpacity }} className="absolute inset-0 border-[1.5px] border-emerald-500/50 rounded-full bg-emerald-500/10" />
           
           {/* Default Icon */}
           <motion.div style={{ opacity: inactiveOpacity }} className="absolute inset-0 flex items-center justify-center text-[#525252] dark:text-zinc-500">
             <step.icon className="w-4 h-4 md:w-5 md:h-5" />
           </motion.div>

           {/* Active Icon */}
           <motion.div style={{ opacity: glowOpacity }} className="absolute inset-0 flex items-center justify-center text-cyan-600 dark:text-cyan-400 drop-shadow-[0_0_8px_rgba(6,182,212,0.8)]">
             <step.icon className="w-4 h-4 md:w-5 md:h-5" />
           </motion.div>

           {/* Completed Icon */}
           <motion.div style={{ opacity: completedOpacity }} className="absolute inset-0 flex items-center justify-center text-emerald-600 dark:text-emerald-500">
             <Check className="w-4 h-4 md:w-5 md:h-5" />
           </motion.div>
        </motion.div>
      </div>

      {/* Content Card */}
      <motion.div
        style={{ scale }}
        className="relative flex-1 w-full"
      >
        {/* Active state highlight glow on card */}
        <motion.div
          style={{ opacity: glowOpacity }}
          className="absolute -inset-[1px] md:-inset-0.5 rounded-2xl bg-gradient-to-r from-cyan-500/30 to-emerald-500/30 blur-sm pointer-events-none"
        />
        
        <div className="relative flex flex-col justify-center p-5 md:p-6 rounded-xl md:rounded-2xl border backdrop-blur-md transition-all duration-300 bg-white/60 dark:bg-neutral-900/40 border-[#E5E5E5] dark:border-zinc-800/80 shadow-sm h-full max-w-full overflow-hidden">
          
          {/* Active Overlay inside card */}
          <motion.div 
             style={{ opacity: glowOpacity }} 
             className="absolute inset-0 bg-gradient-to-br from-cyan-500/5 to-transparent dark:from-cyan-500/5 dark:to-transparent pointer-events-none"
          />

          <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between mb-2 md:mb-3 gap-2">
            <h3 className="text-lg md:text-xl font-bold text-[#1a1a1a] dark:text-zinc-100 flex items-center gap-2">
               {step.title}
            </h3>
            
            {/* Status Badges */}
            <div className="flex z-10 relative h-6 items-center">
                <motion.div 
                  initial={false}
                  style={{ opacity: glowOpacity, pointerEvents: 'none' }}
                  className="absolute right-0 flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border border-cyan-500/30 bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 text-[10px] font-mono whitespace-nowrap"
                >
                  <div className="w-1.5 h-1.5 rounded-full bg-cyan-500 animate-pulse" />
                  PROCESSING
                </motion.div>
                
                <motion.div 
                  initial={false}
                  style={{ opacity: completedOpacity, pointerEvents: 'none' }}
                  className="absolute right-0 flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-500 text-[10px] font-mono whitespace-nowrap"
                >
                  <CheckCircle className="w-3 h-3" />
                  COMPLETED
                </motion.div>
            </div>
          </div>
          
          <motion.p 
             style={{ 
                opacity: useTransform(progress, [start, start + 0.1], [0.6, 1]) 
             }}
             className="relative z-10 text-sm md:text-base text-[#525252] dark:text-zinc-400 leading-relaxed"
          >
            {step.description}
          </motion.p>
        </div>
      </motion.div>
    </motion.div>
  );
};

// Main Component
export const Timeline = () => {
  const containerRef = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    // Trigger animations when the container is in the middle of the viewport
    offset: ["start 70%", "end 60%"], 
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 100,
    damping: 30,
    restDelta: 0.001,
  });

  // Calculate line height strictly matching the nodes
  const lineHeight = useTransform(smoothProgress, [0, 1], ["0%", "100%"]);

  return (
    <div
      className="w-full bg-transparent font-sans relative"
      ref={containerRef}
    >
      <div className="max-w-3xl mx-auto py-16 md:py-24 px-4 md:px-8">
        
        {/* Header */}
        <div className="mb-16 md:mb-24 text-center">
           <span className="text-[#537D96] dark:text-[#537D96] font-mono text-xs md:text-sm tracking-[0.3em] uppercase mb-4 block font-semibold">System Execution</span>
           <h2 className="text-3xl md:text-5xl mb-4 text-[#1a1a1a] dark:text-white font-bold tracking-tight">
             Protocol Pipeline
           </h2>
           <p className="text-[#525252] dark:text-zinc-400 text-sm md:text-lg max-w-lg mx-auto leading-relaxed">
             Real-time observation of the OpenLearning protocol translating raw queries into interactive mastery structures.
           </p>
        </div>

        {/* Pipeline Diagram */}
        <div className="relative mt-8">
          {/* Background Stream Line (Inactive) */}
          <div className="absolute left-[1.2rem] md:left-[1.7rem] top-4 bottom-4 w-[2px] bg-[#E5E5E5] dark:bg-zinc-800/80 rounded-full" />
          
          {/* Active Processing Stream Line */}
          <motion.div 
            style={{ height: lineHeight }}
            className="absolute left-[1.2rem] md:left-[1.7rem] top-4 w-[2px] bg-gradient-to-b from-transparent via-cyan-500 to-emerald-500 rounded-full shadow-[0_0_12px_#06b6d4]" 
          />

          {/* Glowing Pulse moving down the line */}
          <motion.div
            style={{ top: lineHeight }}
            className="absolute left-[1.2rem] md:left-[1.7rem] w-[2px] h-24 -mt-24 bg-gradient-to-b from-transparent via-white to-white dark:via-white dark:to-white blur-[1px] mix-blend-overlay"
          />

          <div className="relative z-10 flex flex-col items-start w-full">
            {pipelineSteps.map((step, index) => (
              <PipelineStep
                key={step.id}
                step={step}
                index={index}
                total={pipelineSteps.length}
                progress={smoothProgress}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
