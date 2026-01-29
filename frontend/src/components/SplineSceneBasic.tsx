'use client'

import { SplineScene } from "@/components/ui/splite";
import { Card } from "@/components/ui/card"
import { InteractiveSpotlight } from "@/components/ui/interactive-spotlight"
import { Button } from "@/components/ui/button"
 
export function SplineSceneBasic() {
  return (
    <Card className="w-full min-h-screen bg-black/[0.96] relative overflow-hidden">
      <InteractiveSpotlight size={350} />
      
      <div className="flex h-full min-h-screen">
        {/* Left content */}
        <div className="flex-1 p-8 pl-16 md:pl-24 relative z-10 flex flex-col justify-center">
            <div className="inline-flex items-center rounded-full border border-zinc-800 bg-zinc-900/80 px-4 py-1.5 text-sm text-zinc-400 backdrop-blur-xl mb-8 cursor-default hover:border-indigo-500/50 transition-colors w-fit">
                <span className="flex h-2 w-2 rounded-full bg-indigo-500 mr-2 animate-pulse shadow-[0_0_10px_#6366f1]"></span>
                <span className="mr-2 font-mono tracking-wide">SYSTEM ONLINE</span>
            </div>
            <h1 className="text-4xl md:text-7xl font-bold text-white mb-8 tracking-tight">
              The Open Learning <br/> 
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-cyan-400">Ecosystem</span>
            </h1>
            <p className="text-zinc-400 max-w-2xl text-lg md:text-xl leading-relaxed">
              We are building a free learning ecosystem that structures the world's information into personalized learning paths. Stop paying for gatekept syllabi.
            </p>
            
            <div className="mt-10 flex gap-4">
               <Button className="h-12 px-8 rounded-full text-lg bg-white text-black hover:bg-zinc-200 transition-transform hover:scale-105">
                  Start Learning
               </Button>
               <Button variant="outline" className="h-12 px-8 rounded-full text-lg border-zinc-800 bg-zinc-950/50 hover:bg-zinc-900 text-white backdrop-blur-sm">
                  View Protocol
               </Button>
            </div>
        </div>

        {/* Right content */}
        <div className="flex-1 relative z-20">
          <SplineScene 
            scene="https://prod.spline.design/kZDDjO5HuC9GJUM2/scene.splinecode"
            className="w-full h-full"
          />
        </div>
      </div>
    </Card>
  )
}
