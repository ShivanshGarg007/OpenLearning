import { cn } from "@/lib/utils"
import { Avatar, AvatarImage } from "@/components/ui/avatar"

export interface TestimonialAuthor {
  name: string
  handle: string
  avatar: string
}

export interface TestimonialCardProps {
  author: TestimonialAuthor
  text: string
  href?: string
  className?: string
}

export function TestimonialCard({ 
  author,
  text,
  href,
  className
}: TestimonialCardProps) {
  const Card = href ? 'a' : 'div'
  
  return (
    <Card
      {...(href ? { href } : {})}
      className={cn(
        "flex flex-col rounded-lg border-t border-[#E5E5E5] dark:border-zinc-800",
        "bg-linear-to-b from-white to-white/50 dark:from-zinc-900/50 dark:to-zinc-900/10",
        "p-4 text-start sm:p-6",
        "hover:from-white/80 hover:to-white/60 dark:hover:from-zinc-900/60 dark:hover:to-zinc-900/20",
        "max-w-[320px] sm:max-w-[320px]",
        "transition-colors duration-300 shadow-[0_2px_10px_-3px_rgba(0,0,0,0.05)] dark:shadow-none",
        className
      )}
    >
      <div className="flex items-center gap-3">
        <Avatar className="h-12 w-12 border border-[#E5E5E5] dark:border-zinc-800">
          <AvatarImage src={author.avatar} alt={author.name} />
        </Avatar>
        <div className="flex flex-col items-start">
          <h3 className="text-md font-semibold leading-none text-[#1a1a1a] dark:text-zinc-100">
            {author.name}
          </h3>
          <p className="text-sm text-[#525252] dark:text-zinc-500">
            {author.handle}
          </p>
        </div>
      </div>
      <p className="sm:text-md mt-4 text-sm text-[#525252] dark:text-zinc-400 leading-relaxed">
        {text}
      </p>
    </Card>
  )
}
