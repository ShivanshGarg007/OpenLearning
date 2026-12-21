'use client'

import { useNavigate } from "react-router-dom";
import { SplineScene } from "@/components/ui/splite";
import { Card } from "@/components/ui/card"
import { InteractiveSpotlight } from "@/components/ui/interactive-spotlight"
import { Button } from "@/components/ui/button"

export function SplineSceneBasic() {
  const navigate = useNavigate();
  return (
    <Card className="w-full min-h-screen bg-transparent relative overflow-hidden rounded-none border-none">
      <InteractiveSpotlight size={350} />
      
      <div className="flex w-full h-full min-h-screen relative z-10">
        
        {/* Background Spline Scene */}
        <div className="absolute inset-0 z-0 overflow-hidden">
          {/* Smooth gradient blending left content to right 3D scene */}
          <div className="absolute inset-0 bg-linear-to-r from-[#F4F0E4]/40 via-[#F4F0E4]/10 to-transparent dark:from-black/40 dark:via-black/10 dark:to-transparent z-20 pointer-events-none w-full md:w-3/4" />
          
          <div className="absolute right-[-10%] md:right-[-5%] top-0 w-full md:w-[65%] h-full translate-x-[5%]">
            <SplineScene 
              scene="https://prod.spline.design/kZDDjO5HuC9GJUM2/scene.splinecode" 
              className="w-full h-full opacity-100 dark:opacity-100 mix-blend-multiply dark:mix-blend-normal"
            />
          </div>
        </div>

        {/* Foreground Content */}
        <div className="w-full md:w-[60%] p-8 pl-16 md:pl-24 relative z-30 flex flex-col justify-center pointer-events-auto">
            <div className="inline-flex items-center rounded-full border border-[#E5E5E5] dark:border-zinc-800 bg-white/50 dark:bg-zinc-900/80 px-4 py-1.5 text-sm text-[#525252] dark:text-zinc-400 backdrop-blur-xl mb-8 cursor-default hover:border-[#537D96]/50 transition-colors w-fit">
              <span className="flex h-2 w-2 rounded-full bg-[#EC8F8D] mr-2 animate-pulse shadow-[0_0_10px_#EC8F8D]"></span>
              <span className="mr-2 font-mono tracking-wide">SYSTEM ONLINE</span>
            </div>
            <h1 className="text-4xl md:text-7xl font-bold text-[#1a1a1a] dark:text-white mb-8 tracking-tight">
              The Open Learning <br/> 
              <span className="text-transparent bg-clip-text bg-linear-to-r from-[#537D96] to-[#44A194]">Ecosystem</span>
            </h1>
            <p className="text-[#525252] dark:text-zinc-400 max-w-2xl text-lg md:text-xl leading-relaxed">
              We are building a free learning ecosystem that structures the world's information into personalized learning paths. Stop paying for gatekept syllabi.
            </p>
            
            <div className="mt-10 flex gap-4">
               {/* Primary CTA - using distinct color */}
               <Button onClick={() => navigate('/signup')} className="h-12 px-8 rounded-full text-lg bg-[#0F172A] text-white hover:bg-black dark:bg-[#F8FAFC] dark:text-[#0F172A] dark:hover:bg-white transition-transform hover:scale-105 border border-transparent dark:border-white">
                 Start Learning
               </Button>
               <Button onClick={() => navigate('/signup')} variant="outline" className="h-12 px-8 rounded-full text-lg border-[#E5E5E5] dark:border-zinc-800 bg-white/50 dark:bg-zinc-950/50 hover:bg-zinc-50 dark:hover:bg-zinc-900 text-[#537D96] dark:text-white backdrop-blur-sm transition-transform hover:scale-105">
                 View Protocol
               </Button>
            </div>
        </div>

      </div>
    </Card>
  )
}