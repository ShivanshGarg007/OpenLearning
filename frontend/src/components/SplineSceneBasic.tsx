'use client'

import { SplineScene } from "@/components/ui/splite";
import { Card } from "@/components/ui/card"
import { InteractiveSpotlight } from "@/components/ui/interactive-spotlight"
 
export function SplineSceneBasic() {
  return (
    <Card className="w-full min-h-screen bg-black/[0.96] relative overflow-hidden">
      <InteractiveSpotlight size={350} />
      
      <div className="flex h-full min-h-screen">
        {/* Left content */}
        <div className="flex-1 p-8 pl-16 md:pl-24 relative z-10 flex flex-col justify-center">
          <h1 className="text-4xl md:text-5xl font-bold bg-clip-text text-transparent bg-gradient-to-b from-neutral-50 to-neutral-400">
            Open, AI-powered, structured learning.
          </h1>
          <p className="mt-4 text-neutral-300 max-w-lg">
            Curriculum-first education for everyone. No paywalls, no scattered tutorials. Just a clear, AI-generated path to mastery.
          </p>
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
