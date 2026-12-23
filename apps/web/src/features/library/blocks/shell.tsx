import type { ReactNode } from 'react'
import { LightbulbIcon } from 'lucide-react'
import type { BlockResult, BlockType } from '@tp/shared'
import { cn } from '@/lib/utils'
import { BLOCK_ICON, GAMES } from './look'

/**
 * The frame every exercise sits in: what kind of task this is, the author's prompt, the
 * task itself, and — once marked — any explanation.
 *
 * The first line matters more than it looks. A page of mixed exercises with nothing saying
 * which is which reads as one long undifferentiated form, and a student stops knowing what
 * is being asked of them.
 *
 * Two surfaces. Work is white, and quiet enough to think on. A game is dark, the lights
 * down and the pieces lit, so that a page of exercises has a rhythm and the thing that is
 * meant to be fun looks like it from across the room.
 *
 * `prompt` and `hint` take nodes as well as strings: the editor draws this exact frame
 * around an exercise being written, with the prompt as a field you type into. That is what
 * makes the canvas look like the lesson — the same shell, the same classes.
 */
export function ExerciseShell({
  type,
  label,
  prompt,
  hint,
  result,
  children,
  className,
}: {
  type: BlockType
  label: string
  prompt?: ReactNode
  hint?: ReactNode
  result?: BlockResult
  children: ReactNode
  className?: string
}) {
  const Icon = BLOCK_ICON[type]

  return (
    <section className={cn('stage-card', GAMES.has(type) ? 'on-deep' : 'on-card', className)}>
      <header className="mb-4 flex items-center gap-3">
        <span className="stage-emblem" aria-hidden>
          <Icon className="size-[18px]" />
        </span>
        <div className="min-w-0 flex-1 text-sm leading-snug">
          <p className="font-semibold">{label}</p>
          {hint ? <div className="text-(--s-muted)">{hint}</div> : null}
        </div>
      </header>

      {prompt ? <div className="stage-prompt mb-5 max-w-[36em] font-semibold">{prompt}</div> : null}

      {children}

      {/* Held back until the answer is in, which is the only moment an explanation
          teaches rather than gives the game away. */}
      {result?.explanation ? (
        <p className="stage-pop on-glow mt-5 flex gap-3 rounded-2xl px-4 py-3 text-[15px] leading-relaxed">
          <LightbulbIcon className="mt-[3px] size-[18px] shrink-0" />
          <span className="min-w-0">{result.explanation}</span>
        </p>
      ) : null}
    </section>
  )
}
