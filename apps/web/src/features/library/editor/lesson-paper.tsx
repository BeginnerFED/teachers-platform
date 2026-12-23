'use client'

import type { ReactNode } from 'react'
import type { World } from '@tp/shared'
import { cn } from '@/lib/utils'
import { stageFont } from '../stage/font'
import { Scene, seedFor } from '../stage/scene'

/**
 * The page a step is written on: the ground, the letters and the picture a student gets.
 * It stays where it is while the steps change on it, which is what lets the picture move
 * along from one to the next as it does in the lesson.
 */
export function LessonPaper({
  world,
  lessonId,
  index,
  total,
  children,
}: {
  world: World
  lessonId: string
  /** Which step is being written. */
  index: number
  total: number
  children: ReactNode
}) {
  return (
    <div data-world={world} className={cn(stageFont.variable, 'lesson-paper min-w-0')}>
      <Scene world={world} seed={seedFor(lessonId)} total={total} index={index} phase="step" />
      <div className="stage-sheet">{children}</div>
    </div>
  )
}
