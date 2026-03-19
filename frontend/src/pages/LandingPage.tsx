import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Sun, Moon, CheckCircle, BookOpen, Shield, Sparkles, Cpu, GitBranch, Terminal, Share2, Network, Zap, Layers, Brain } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardDescription } from '@/components/ui/openlearning-card';
import { Meteors } from '@/components/ui/meteors';
import { Timeline } from '@/components/ui/timeline';
import { TestimonialsSection } from '@/components/ui/testimonials-with-marquee';
import { GlowingEffect } from '@/components/ui/glowing-effect';

// --- Internal Animation Components ---

const TerminalTypingEffect = () => {
  const [textLines, setTextLines] = useState<string[]>([""]);
  const lines = [
    "> const goal = 'Master AI Engineering';",
    "> await generate_syllabus(goal);",
    "> optimizing_learning_path...",
    "> status: READY"
  ];

  useEffect(() => {
    let currentLine = 0;
    let currentChar = 0;
    let timeoutId: ReturnType<typeof setTimeout>;
    let isCancelled = false;

    const type = () => {
      if (isCancelled) return;

      if (currentLine >= lines.length) {
         // Finished, wait and reset
         timeoutId = setTimeout(() => {
             if (isCancelled) return;
             currentLine = 0;
             currentChar = 0;
             setTextLines([""]);
             type();
         }, 3000);
         return;
      }

      const lineContent = lines[currentLine];
      
      if (currentChar < lineContent.length) {
         setTextLines(prev => {
             const newLines = [...prev];
             if (newLines[currentLine] === undefined) newLines[currentLine] = "";
             newLines[currentLine] = lineContent.slice(0, currentChar + 1);
             return newLines;
         });
         currentChar++;
         timeoutId = setTimeout(type, 50);
      } else {
         // Line finished
         currentLine++;
         currentChar = 0;
         if (currentLine < lines.length) {
             setTextLines(prev => [...prev, ""]);
             timeoutId = setTimeout(type, 500);
         } else {
             type();
         }
      }
    };

    // Start the typing loop
    type();

    return () => {
      isCancelled = true;
      clearTimeout(timeoutId);
    };
  }, []);

  return (
    <div className="font-mono text-xs md:text-sm text-[#525252] dark:text-zinc-300 space-y-2 p-2">
      {textLines.map((line, idx) => (
        <p key={idx} className="min-h-[1.25rem]">{line}</p>
      ))}
      <span className="animate-pulse bg-indigo-500 w-2 h-4 inline-block align-middle ml-1"></span>
    </div>
  );
};

const AnimatedGraph = () => {
  return (
    <div className="relative w-full h-full p-5 flex flex-col font-sans select-none">
       {/* Header */}
       <div className="flex items-center justify-between mb-4 border-b border-[#E5E5E5] dark:border-zinc-800/50 pb-2">
           <div className="flex gap-1.5">
               <div className="w-2 h-2 rounded-full bg-[#E5E5E5] dark:bg-zinc-800" />
               <div className="w-2 h-2 rounded-full bg-[#E5E5E5] dark:bg-zinc-800" />
           </div>
           <div className="text-[10px] font-mono text-[#525252] dark:text-zinc-500 uppercase tracking-wider">Course Manifest</div>
       </div>

       {/* List of Modules */}
       <div className="flex-1 space-y-3">
          {[1, 2, 3].map((i) => (
             <motion.div 
               key={i}
               initial={{ opacity: 0, x: -10 }}
               whileInView={{ opacity: 1, x: 0 }}
               viewport={{ once: true }}
               transition={{ delay: i * 0.4 }}
               className="flex items-start gap-3 p-2.5 rounded-lg bg-white dark:bg-zinc-900/50 border border-[#E5E5E5] dark:border-zinc-800/50"
             >
                {/* Module Number */}
                <div className="w-5 h-5 rounded-md bg-[#E5E5E5] dark:bg-zinc-800 flex items-center justify-center text-[10px] text-[#525252] dark:text-zinc-400 shrink-0 mt-0.5 font-mono">
                   0{i}
                </div>
                
                <div className="flex-1 min-w-0">
                    {/* Fake Title */}
                    <motion.div 
                       initial={{ width: "30%" }}
                       whileInView={{ width: ["30%", "70%", "60%"] }}
                       viewport={{ once: true }}
                       transition={{ duration: 1.5, delay: i * 0.4, ease: "easeInOut" }}
                       className="h-2 bg-[#E5E5E5] dark:bg-zinc-700/50 rounded-full mb-2.5" 
                    />
                    
                    {/* Resources */}
                    <div className="flex gap-2">
                       {/* Video Badge */}
                       <motion.div
                          initial={{ scale: 0, opacity: 0 }}
                          whileInView={{ scale: 1, opacity: 1 }}
                          viewport={{ once: true }}
                          transition={{ delay: i * 0.4 + 0.6, type: "spring", stiffness: 200 }}
                          className="flex items-center gap-1.5 px-2 py-1 rounded-md bg-indigo-500/10 border border-indigo-500/20 shadow-[0_0_10px_rgba(99,102,241,0.1)]"
                       >
                           {/* Tiny Play Icon */}
                           <svg width="6" height="6" viewBox="0 0 24 24" fill="currentColor" className="text-indigo-400">
                              <path d="M8 5v14l11-7z" />
                           </svg>
                           <span className="text-[8px] font-bold text-indigo-300 tracking-wide">VIDEO</span>
                       </motion.div>

                       {/* Quiz Badge */}
                        <motion.div
                          initial={{ scale: 0, opacity: 0 }}
                          whileInView={{ scale: 1, opacity: 1 }}
                          viewport={{ once: true }}
                          transition={{ delay: i * 0.4 + 0.9, type: "spring", stiffness: 200 }}
                          className="flex items-center gap-1.5 px-2 py-1 rounded-md bg-emerald-500/10 border border-emerald-500/20 shadow-[0_0_10px_rgba(16,185,129,0.1)]"
                       >
                           {/* Tiny Quiz Icon */}
                            <svg width="6" height="6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" className="text-emerald-400">
                                <path d="M12 22h0" />
                                <path d="M12 2a5 5 0 0 0-5 5c0 2 2.5 3 4 5" />
                            </svg>
                           <span className="text-[8px] font-bold text-emerald-300 tracking-wide">QUIZ</span>
                       </motion.div>
                    </div>
                </div>
             </motion.div>
          ))}
       </div>

       {/* Success Overlay */}
       <motion.div 
         initial={{ opacity: 0, y: 10 }}
         whileInView={{ opacity: 1, y: 0 }}
         viewport={{ once: true }}
         transition={{ delay: 2.8, duration: 0.5 }}
         className="absolute bottom-6 left-0 right-0 flex justify-center pointer-events-none"
       >
          <div className="bg-transparent border border-emerald-500/30 px-3 py-1.5 rounded-full shadow-[0_0_20px_rgba(16,185,129,0.3)] flex items-center gap-2 backdrop-blur-md">
             <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse shadow-[0_0_5px_#10b981]" />
             <span className="text-[10px] font-bold text-emerald-400 tracking-wider">GENERATED</span>
          </div>
       </motion.div>
    </div>
  )
};

const LandingPage = () => {
  const navigate = useNavigate();



  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('theme');
      if (saved === 'light' || saved === 'dark') return saved;
      return document.documentElement.classList.contains('dark') ? 'dark' : 'light';
    }
    return 'light';
  });

  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    localStorage.setItem('theme', theme);
  }, [theme]);
  
  const toggleTheme = () => setTheme(prev => prev === 'light' ? 'dark' : 'light');

  const testimonials = [
    {
      author: {
        name: "Sarah Chen",
        handle: "@sarah_codes",
        avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&h=150&fit=crop&crop=face"
      },
      text: "The structured roadmap saved me months of aimless tutorial watching. It's like having a senior engineer guide you.",
      href: "#"
    },
    {
      author: {
        name: "Marcus Johnson",
        handle: "@mj_dev",
        avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=face"
      },
      text: "I used this to learn Rust. The automated quiz generation feature ensured I actually understood ownership and borrowing.",
      href: "#"
    },
    {
      author: {
        name: "Elena Rodriguez",
        handle: "@elena_builds",
        avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&h=150&fit=crop&crop=face"
      },
      text: "Finally, a free alternative to bootcamps that actually provides a clear path. The content curation is top-notch."
    },
    {
      author: {
        name: "David Kim",
        handle: "@dkim_ai",
        avatar: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=150&h=150&fit=crop&crop=face"
      },
      text: "OpenLearning helped me transition from frontend to AI engineering. The adaptive velocity kept me challenged but not overwhelmed."
    }
  ];

  return (
    <div className="min-h-screen bg-transparent text-[#1a1a1a] dark:text-white selection:bg-indigo-500/30 overflow-x-hidden font-sans relative">
      
            {/* Top Right Controls */}
      <div className="fixed top-4 right-4 z-[9999] opacity-100 flex items-center gap-2 md:gap-4 pointer-events-auto">
         <Button variant="ghost" className="hidden sm:inline-flex text-sm font-medium border border-transparent hover:bg-black/5 dark:hover:bg-white/10 text-zinc-800 dark:text-zinc-200 rounded-full" onClick={() => navigate('/signin')}>
            Sign In
         </Button>
         <Button className="text-sm font-medium bg-[#0F172A] text-white hover:bg-black dark:bg-white dark:text-black dark:hover:bg-zinc-200 rounded-full px-5 md:px-6" onClick={() => navigate('/signup')}>
            Create Account
         </Button>

        <button 
          onClick={toggleTheme}
          className="p-2.5 md:p-3 rounded-full bg-white dark:bg-black border border-[#E5E5E5] dark:border-zinc-800 shadow-md text-black dark:text-white transition-transform hover:scale-110 flex items-center justify-center cursor-pointer"
        >
          {theme === 'light' ? <Moon className="w-4 h-4 md:w-5 md:h-5" /> : <Sun className="w-4 h-4 md:w-5 md:h-5" />}
        </button>
      </div>

            {/* Global Background Meteors */}
      <div className="fixed inset-0 z-0 pointer-events-none">
         <Meteors number={40} className="opacity-50" />
         <div className="absolute inset-0 bg-gradient-to-b from-transparent dark:from-black/20 via-transparent to-transparent dark:to-black pointer-events-none" />
      </div>

      {/* 1. Hero Section */}
      <section className="py-32 bg-transparent relative border-b border-[#E5E5E5] dark:border-zinc-900/50 overflow-hidden z-10">
        <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-[#537D96]/10 dark:from-[#537D96]/10 dark:from-indigo-900/20 via-transparent to-transparent" />
        
        <div className="container mx-auto px-4 md:px-6 relative z-10">
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
             {[
               { icon: Zap, title: "Capital Inefficiency", desc: "Bootcamps charge $15,000 for curriculum that exists for free. You pay for the path, not the content." },
               { icon: Layers, title: "Information Entropy", desc: "YouTube is an ocean of high-quality noise. Filtering signal from noise costs you 100+ hours." },
               { icon: Brain, title: "Cognitive Load", desc: "Building your own syllabus while learning the material creates decision paralysis and burnout." }
             ].map((item, idx) => (
               <motion.div
                 key={idx}
                 initial={{ opacity: 0, y: 30 }}
                 whileInView={{ opacity: 1, y: 0 }}
                 viewport={{ once: true }}
                 transition={{ delay: idx * 0.1, duration: 0.5 }}
               >
                 <Card className="h-full bg-white dark:bg-zinc-900/40 border-[#E5E5E5] dark:border-zinc-800/50 backdrop-blur-md hover:bg-white dark:bg-zinc-900/60 transition-all duration-500 group relative overflow-hidden">
                   <CardHeader className="relative z-10">
                     <div className="w-14 h-14 rounded-2xl bg-[#E5E5E5] dark:bg-zinc-800/50 flex items-center justify-center mb-6 text-[#1a1a1a] dark:text-white group-hover:scale-110 transition-transform duration-300 border border-zinc-700/50 group-hover:border-indigo-500/30 group-hover:text-indigo-400 group-hover:shadow-[0_0_20px_rgba(99,102,241,0.2)]">
                        <item.icon className="w-6 h-6" />
                     </div>
                     <CardTitle className="text-xl text-[#1a1a1a] dark:text-zinc-200 group-hover:text-[#1a1a1a] dark:text-white transition-colors">{item.title}</CardTitle>
                     <CardDescription className="text-base mt-3 text-[#525252] dark:text-zinc-500 group-hover:text-[#525252] dark:text-zinc-400 leading-relaxed">{item.desc}</CardDescription>
                   </CardHeader>
                 </Card>
               </motion.div>
             ))}
          </div>
        </div>
      </section>

      {/* 2. Solution Overview - FUTURISTIC PIPELINE */}
      <section className="py-40 relative overflow-hidden z-10">
        
        <div className="absolute inset-0 bg-gradient-to-b from-[#F4F0E4] dark:from-black via-transparent to-[#F4F0E4] dark:to-black pointer-events-none" />
        
        <div className="container mx-auto px-4 md:px-6 relative z-10">
           <div className="text-center mb-20">
               <span className="text-indigo-500 font-mono text-xs tracking-[0.3em] uppercase mb-4 block">System Architecture</span>
               <h2 className="text-4xl md:text-5xl font-bold">The Protocol Pipeline</h2>
           </div>

           <div className="flex flex-col lg:flex-row items-center justify-center gap-6 lg:gap-12 max-w-6xl mx-auto">
              
              {/* Node 1: Input: Query */}
              <motion.div 
                initial={{ opacity: 0, x: -50 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                className="relative w-full max-w-sm"
              >
                 <div className="absolute -inset-1 bg-gradient-to-r from-indigo-600 to-purple-600 rounded-2xl blur opacity-20" />
                 <div className="relative bg-[#F4F0E4]/90 dark:bg-transparent/90 border border-[#E5E5E5] dark:border-zinc-800 rounded-2xl p-6 backdrop-blur-xl h-[220px] flex flex-col shadow-2xl">
                    <div className="flex items-center gap-2 mb-4 border-b border-[#E5E5E5] dark:border-zinc-800 pb-2">
                        <div className="flex gap-1.5">
                            <div className="w-2.5 h-2.5 rounded-full bg-red-500/50" />
                            <div className="w-2.5 h-2.5 rounded-full bg-yellow-500/50" />
                            <div className="w-2.5 h-2.5 rounded-full bg-green-500/50" />
                        </div>
                        <span className="text-[10px] text-[#525252] dark:text-zinc-500 font-mono ml-auto">USER_INPUT_SHELL</span>
                    </div>
                    {/* Dynamic Typing Animation */}
                    <div className="flex-1 overflow-hidden">
                        <TerminalTypingEffect />
                    </div>
                 </div>
                 <div className="absolute top-full left-1/2 -translate-x-1/2 mt-4 text-center w-full">
                     <p className="text-[#1a1a1a] dark:text-white font-mono text-sm uppercase tracking-widest font-bold bg-white dark:bg-zinc-900/50 px-3 py-1 rounded-full border border-[#E5E5E5] dark:border-zinc-800">Input: Query</p>
                 </div>
              </motion.div>

              {/* Animated Connector 1 */}
              <div className="hidden lg:flex flex-1 h-[2px] bg-white dark:bg-zinc-900 relative overflow-hidden rounded-full max-w-[150px]">
                <motion.div 
                    initial={{ x: "-100%" }}
                    whileInView={{ x: "100%" }}
                    transition={{ repeat: Infinity, duration: 1.5, ease: "linear" }}
                    className="absolute inset-0 bg-gradient-to-r from-transparent via-indigo-500 to-transparent w-1/2"
                />
              </div>
              <div className="lg:hidden h-12 w-[2px] bg-white dark:bg-zinc-900 relative overflow-hidden">
                 <motion.div 
                    initial={{ y: "-100%" }}
                    whileInView={{ y: "100%" }}
                    transition={{ repeat: Infinity, duration: 1.5, ease: "linear" }}
                    className="absolute inset-0 bg-gradient-to-b from-transparent via-indigo-500 to-transparent h-1/2"
                />
              </div>

              {/* Node 2: AI Processing Engine */}
              <motion.div 
                initial={{ opacity: 0, scale: 0.8 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                className="relative z-10 flex flex-col items-center"
              >
                 <div className="w-48 h-48 md:w-56 md:h-56 relative flex items-center justify-center">
                    {/* Outer Rings */}
                    <div className="absolute inset-0 border border-indigo-500/20 rounded-full animate-[spin_10s_linear_infinite]" />
                    <div className="absolute inset-4 border border-purple-500/20 rounded-full animate-[spin_15s_linear_infinite_reverse]" />
                    <div className="absolute inset-0 border-t border-indigo-500/50 rounded-full animate-[spin_4s_linear_infinite]" />
                    
                    {/* Core */}
                    <div className="absolute inset-16 bg-gradient-to-br from-[#E5E5E5] to-white dark:from-indigo-900 dark:to-black rounded-full border border-[#E5E5E5] dark:border-indigo-500/50 shadow-[0_0_30px_rgba(99,102,241,0.3)] flex items-center justify-center backdrop-blur-xl">
                        <Cpu className="w-10 h-10 text-[#1a1a1a] dark:text-white animate-pulse" />
                    </div>
                    
                    {/* Orbiting Particles */}
                    <div className="absolute inset-0 animate-[spin_8s_linear_infinite]">
                        <div className="absolute top-0 left-1/2 w-2 h-2 bg-[#537D96] dark:bg-cyan-400 rounded-full blur-[1px] shadow-[0_0_10px_#537D96] dark:shadow-[0_0_10px_cyan]" />
                    </div>
                 </div>
                 <div className="text-center mt-8 w-full">
                     <p className="text-indigo-400 font-mono text-sm uppercase tracking-widest font-bold bg-white dark:bg-zinc-900/50 px-3 py-1 rounded-full border border-[#E5E5E5] dark:border-zinc-800 inline-block">AI Processing</p>
                 </div>
              </motion.div>

              {/* Animated Connector 2 */}
              <div className="hidden lg:flex flex-1 h-[2px] bg-white dark:bg-zinc-900 relative overflow-hidden rounded-full max-w-[150px]">
                <motion.div 
                    initial={{ x: "-100%" }}
                    whileInView={{ x: "100%" }}
                    transition={{ repeat: Infinity, duration: 1.5, delay: 0.75, ease: "linear" }}
                    className="absolute inset-0 bg-gradient-to-r from-transparent via-emerald-500 to-transparent w-1/2"
                />
              </div>
              <div className="lg:hidden h-12 w-[2px] bg-white dark:bg-zinc-900 relative overflow-hidden">
                 <motion.div 
                    initial={{ y: "-100%" }}
                    whileInView={{ y: "100%" }}
                    transition={{ repeat: Infinity, duration: 1.5, ease: "linear" }}
                    className="absolute inset-0 bg-gradient-to-b from-transparent via-emerald-500 to-transparent h-1/2"
                />
              </div>

              {/* Node 3: Output: Roadmap */}
              <motion.div 
                initial={{ opacity: 0, x: 50 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                className="relative w-full max-w-sm"
              >
                 <div className="absolute -inset-1 bg-gradient-to-r from-emerald-600 to-cyan-600 rounded-2xl blur opacity-20" />
                 <div className="relative bg-[#F4F0E4]/90 dark:bg-transparent/90 border border-[#E5E5E5] dark:border-zinc-800 rounded-2xl p-6 backdrop-blur-xl h-[220px] flex flex-col justify-center items-center overflow-hidden shadow-2xl">
                    <div className="absolute inset-0 bg-[linear-gradient(rgba(16,185,129,0.05)_1px,transparent_1px),linear-gradient(90deg,rgba(16,185,129,0.05)_1px,transparent_1px)] bg-[size:16px_16px]" />
                    
                    {/* Animated Graph Visual */}
                    <div className="relative z-10 w-full h-full">
                        <AnimatedGraph />
                    </div>
                    
                    <div className="absolute bottom-4 left-6 right-6 z-20">
                        <div className="flex justify-between mt-2 items-center bg-white dark:bg-zinc-900/80 px-3 py-1 rounded-lg border border-[#E5E5E5] dark:border-zinc-800">
                            <span className="text-[10px] text-[#525252] dark:text-zinc-400 font-mono">STATUS</span>
                            <span className="text-[10px] text-emerald-400 font-mono font-bold animate-pulse">GENERATED</span>
                        </div>
                    </div>
                 </div>
                 <div className="absolute top-full left-1/2 -translate-x-1/2 mt-4 text-center w-full">
                     <p className="text-emerald-500/90 font-mono text-sm uppercase tracking-widest font-bold bg-white dark:bg-zinc-900/50 px-3 py-1 rounded-full border border-[#E5E5E5] dark:border-zinc-800">Output: Structure</p>
                 </div>
              </motion.div>
           </div>
        </div>
      </section>

      {/* 3. Key Features Grid */}
      <section className="py-24 bg-transparent border-t border-[#E5E5E5] dark:border-zinc-900/50 z-10 relative">
        <div className="container mx-auto px-4 md:px-6">
          <motion.h2 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-3xl md:text-5xl font-bold text-center mb-20"
          >
            Core Modules
          </motion.h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
             <FeatureCard 
               icon={GitBranch}
               title="Syllabus Extraction"
               desc="Paste any paid course URL. Our agent recursively crawls the structure and recreates it using open-source resources."
               delay={0}
             />
             <FeatureCard 
               icon={Sparkles}
               title="Content Curation"
               desc="Vector-based semantic search verifies video quality, transcript accuracy, and information density."
               delay={0.1}
             />
             <FeatureCard 
               icon={Cpu}
               title="Adaptive Velocity"
               desc="Knowledge graph tracks your comprehension. The roadmap dynamically expands or contracts based on velocity."
               delay={0.2}
             />
             <FeatureCard 
               icon={CheckCircle}
               title="Verification Layer"
               desc="Automated quiz generation at every node. Ensure mastery before progressing to the next dependency."
               delay={0.3}
             />
             <FeatureCard 
               icon={BookOpen}
               title="Neural Tutor"
               desc="Context-aware LLM tutor available 24/7. It understands your exact position in the dependency graph."
               delay={0.4}
             />
             <FeatureCard 
               icon={Shield}
               title="Sovereign Data"
               desc="Your learning graph belongs to you. Export your progress as JSON-LD anytime. No lock-in."
               delay={0.5}
             />
          </div>
        </div>
      </section>

      {/* 4. Timeline Section (Replaces old Execution Pipeline) */}
      <section className="bg-transparent relative z-10 w-full overflow-hidden">
         <Timeline />
      </section>

      {/* 5. USP */}
      <section className="py-24 bg-transparent border-t border-[#E5E5E5] dark:border-zinc-900/50 z-10 relative">
         <div className="container mx-auto px-4 md:px-6">
            <h2 className="text-3xl font-bold text-center mb-12">Protocol Advantages</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
               <Card className="bg-white dark:bg-zinc-900/20 border-[#E5E5E5] dark:border-zinc-800 hover:bg-white dark:bg-zinc-900/40 transition-colors backdrop-blur-sm">
                  <CardHeader>
                     <CardTitle className="text-[#1a1a1a] dark:text-white flex items-center gap-2"><Network className="w-5 h-5 text-indigo-400"/> Structure First</CardTitle>
                     <CardDescription className="mt-4 text-base">We believe the value of education is the syllabus (the metadata), not the video file (the data).</CardDescription>
                  </CardHeader>
               </Card>
               <Card className="bg-white dark:bg-zinc-900/20 border-[#E5E5E5] dark:border-zinc-800 hover:bg-white dark:bg-zinc-900/40 transition-colors backdrop-blur-sm">
                  <CardHeader>
                     <CardTitle className="text-[#1a1a1a] dark:text-white flex items-center gap-2"><Share2 className="w-5 h-5 text-indigo-400"/> Open Protocol</CardTitle>
                     <CardDescription className="mt-4 text-base">We don't host content. We index the decentralized web. This ensures zero vendor lock-in.</CardDescription>
                  </CardHeader>
               </Card>
               <Card className="bg-white dark:bg-zinc-900/20 border-[#E5E5E5] dark:border-zinc-800 hover:bg-white dark:bg-zinc-900/40 transition-colors backdrop-blur-sm">
                  <CardHeader>
                     <CardTitle className="text-[#1a1a1a] dark:text-white flex items-center gap-2"><Terminal className="w-5 h-5 text-indigo-400"/> Democratized Access</CardTitle>
                     <CardDescription className="mt-4 text-base">Achieve parity with $15,000 bootcamps using only open-source infrastructure.</CardDescription>
                  </CardHeader>
               </Card>
            </div>
         </div>
      </section>

      {/* 6. Testimonials */}
      <TestimonialsSection
        title="Trusted by self-learners worldwide"
        description="Join thousands of developers who are structuring their learning with the OpenLearning protocol"
        testimonials={testimonials}
      />

      {/* 7. CTA */}
      <section className="py-32 relative overflow-hidden flex items-center justify-center bg-transparent z-10">
         <div className="absolute inset-0 bg-gradient-to-t from-indigo-500/10 dark:from-indigo-900/20 to-transparent z-0 pointer-events-none" />
         
         <div className="container mx-auto px-4 relative z-10 text-center">
            <h2 className="text-4xl md:text-7xl font-bold text-[#1a1a1a] dark:text-white mb-8 tracking-tighter">
               Knowledge should be free.<br/>
               <span className="text-[#525252] dark:text-zinc-600">The path should be clear.</span>
            </h2>
            <Button
              size="lg"
              className="h-16 px-12 text-lg rounded-full bg-white text-black hover:bg-zinc-200 transition-all hover:scale-105 font-semibold"
              onClick={() => navigate('/signup')}
            >
               Start Learning Free
            </Button>
         </div>
      </section>

      <footer className="py-8 bg-transparent border-t border-[#E5E5E5] dark:border-zinc-900 text-center text-[#525252] dark:text-zinc-600 text-sm font-mono z-10 relative">
         <div className="flex items-center justify-center gap-2 mb-2">
            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
            <span>ALL SYSTEMS OPERATIONAL</span>
         </div>
         <p>© 2026 OpenLearning Protocol. v2.0.4</p>
      </footer>
    </div>
  );
};

const FeatureCard = ({ icon: Icon, title, desc, delay }: { icon: any, title: string, desc: string, delay: number }) => (
  <motion.div
    initial={{ opacity: 0, scale: 0.95 }}
    whileInView={{ opacity: 1, scale: 1 }}
    viewport={{ once: true }}
    transition={{ delay: delay, duration: 0.5 }}
    className="h-full min-h-[14rem]"
  >
    <div className="relative h-full rounded-[1.25rem] border-[0.75px] border-[#E5E5E5] dark:border-zinc-800 p-2 md:rounded-[1.5rem] md:p-3">
      <GlowingEffect
        spread={40}
        glow={true}
        disabled={false}
        proximity={64}
        inactiveZone={0.01}
        borderWidth={3}
      />
      <div className="relative flex h-full flex-col justify-between gap-6 overflow-hidden rounded-xl border-[0.75px] border-[#E5E5E5] dark:border-zinc-800 bg-transparent/80 p-6 shadow-sm backdrop-blur-sm">
        <div className="relative flex flex-1 flex-col justify-between gap-3">
          <div className="w-fit rounded-lg border-[0.75px] border-[#E5E5E5] dark:border-zinc-800 bg-white dark:bg-zinc-900 p-2">
            <Icon className="h-4 w-4 text-[#525252] dark:text-zinc-400" />
          </div>
          <div className="space-y-3">
            <h3 className="pt-0.5 text-xl leading-[1.375rem] font-semibold font-sans tracking-[-0.04em] md:text-2xl md:leading-[1.875rem] text-balance text-[#1a1a1a] dark:text-zinc-200">
              {title}
            </h3>
            <p className="font-sans text-sm leading-[1.125rem] md:text-base md:leading-[1.375rem] text-[#525252] dark:text-zinc-400">
              {desc}
            </p>
          </div>
        </div>
      </div>
    </div>
  </motion.div>
);

export default LandingPage;