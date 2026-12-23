import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

/**
 * An exercise as the film draws it: a small label, the prompt, the task, on a plain card.
 *
 * The film's own, rather than the lesson player's. What plays on the sign-in page is a
 * recording of these scenes, timed and framed around this card; the player's exercises can
 * change their clothes without the next recording coming out a different size.
 */
export function ExerciseCard({
  label,
  prompt,
  children,
  className,
}: {
  label: string
  prompt?: ReactNode
  children: ReactNode
  className?: string
}) {
  return (
    <section className={cn('rounded-lg border p-4 sm:p-5', className)}>
      <header className="mb-3 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
        <span className="text-muted-foreground text-[11px] font-medium uppercase tracking-wide">
          {label}
        </span>
      </header>

      {prompt ? <div className="mb-3 text-sm font-medium">{prompt}</div> : null}

      {children}
    </section>
  )
}
