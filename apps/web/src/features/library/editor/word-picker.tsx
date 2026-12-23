'use client'

import { cn } from '@/lib/utils'
import { PenCircle } from '../blocks/games2'

/**
 * A sentence or passage whose words are buttons. The author points at the ones that
 * matter — the mistake, the adjectives — and the block remembers their positions. The
 * same picture the student will get, with the answer lit up for the person writing it.
 */
export function WordPicker({
  words,
  selected,
  onToggle,
  mark,
  className,
}: {
  words: string[]
  selected: number[]
  onToggle: (index: number) => void
  /** Circled for "this one is the mistake", marked for "these are the ones to find". */
  mark: 'circle' | 'marker'
  className?: string
}) {
  const chosen = new Set(selected)

  return (
    <p className={cn('text-lg leading-[2.1]', className)}>
      {words.map((word, index) => (
        <button
          key={index}
          type="button"
          aria-pressed={chosen.has(index)}
          onClick={() => onToggle(index)}
          className={cn('stage-tapword mr-[3px]', mark === 'marker' && 'stage-marker')}
        >
          {word}
          {mark === 'circle' && chosen.has(index) ? <PenCircle /> : null}
        </button>
      ))}
    </p>
  )
}
