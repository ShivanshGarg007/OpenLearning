import { cn } from "@/lib/utils"
import { TestimonialCard, TestimonialAuthor } from "@/components/ui/testimonial-card"

interface TestimonialsSectionProps {
  title: string
  description: string
  testimonials: Array<{
    author: TestimonialAuthor
    text: string
    href?: string
  }>
  className?: string
}

export function TestimonialsSection({ 
  title,
  description,
  testimonials,
  className 
}: TestimonialsSectionProps) {
  return (
    <section className={cn(
      "bg-transparent text-[#1a1a1a] dark:text-zinc-50 border-y border-[#E5E5E5] dark:border-zinc-900",
      "py-12 sm:py-16 md:py-20 px-0",
      className
    )}>
      <div className="mx-auto flex max-w-container flex-col items-center gap-4 text-center sm:gap-16">
        <div className="flex flex-col items-center gap-4 px-4 sm:gap-8">
          <h2 className="max-w-[720px] text-3xl font-semibold leading-tight sm:text-5xl sm:leading-tight">
            {title}
          </h2>
          <p className="text-md max-w-[600px] font-medium text-[#525252] dark:text-zinc-400 sm:text-xl">
            {description}
          </p>
        </div>

        <div className="relative flex w-full flex-col items-center justify-center overflow-hidden">
          <div className="group flex overflow-hidden p-2 [--gap:1rem] gap-(--gap) flex-row [--duration:40s]">
            {[...Array(2)].map((_, setIndex) => (
              <div key={setIndex} className="flex shrink-0 justify-around gap-(--gap) animate-marquee flex-row group-hover:[animation-play-state:paused]">
                {/* Duplicate the core testimonials a couple of times inside each marquee to ensure it spans the screen */}
                {[...Array(2)].map((_, innerIndex) => (
                  testimonials.map((testimonial, i) => (
                    <TestimonialCard 
                      key={`${setIndex}-${innerIndex}-${i}`}
                      author={testimonial.author}
                      text={testimonial.text}
                      href={testimonial.href}
                    />
                  ))
                ))}
              </div>
            ))}
          </div>

          <div className="pointer-events-none absolute inset-y-0 left-0 hidden w-1/3 bg-linear-to-r from-white dark:from-black sm:block" />
          <div className="pointer-events-none absolute inset-y-0 right-0 hidden w-1/3 bg-linear-to-l from-white dark:from-black sm:block" />
        </div>
      </div>
    </section>
  )
}