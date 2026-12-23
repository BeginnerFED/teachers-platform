'use client'

import { useEffect } from 'react'
import { cn } from '@/lib/utils'
import { play } from './sound'

/** The last few seconds, which are the only ones anybody hears. */
const HURRY = 3

/**
 * The seconds left, as a ring running down. It is quiet until the end; then it changes
 * colour and ticks, which is the whole of the fun and all of the pressure.
 */
export function Ring({
  left,
  of,
  resting = false,
  className,
}: {
  left: number
  of: number
  /** Not running yet: the full ring, and no hurry whatever the number. */
  resting?: boolean
  className?: string
}) {
  const hurry = !resting && left <= HURRY

  useEffect(() => {
    if (!resting && left > 0 && left <= HURRY) play('tick')
  }, [resting, left])

  return (
    <span className={cn('stage-ring', className)} data-hurry={hurry || undefined}>
      <svg viewBox="0 0 64 64" aria-hidden>
        <circle cx="32" cy="32" r="28" className="stage-ring-rail" />
        <circle
          cx="32"
          cy="32"
          r="28"
          pathLength={1}
          strokeDasharray="1 1"
          strokeDashoffset={1 - left / of}
          className="stage-ring-hand"
        />
      </svg>
      <span key={hurry ? left : 'calm'} className="stage-ring-count">
        {left}
      </span>
    </span>
  )
}
