'use client'

import { useEffect, useState, type CSSProperties } from 'react'
import type { World } from '@tp/shared'
import { cn } from '@/lib/utils'
import { stageFont } from './font'
import { Poster } from './poster'
import { Scene } from './scene'

/** The picture was taken of a building with ten rooms, by this number. */
const ROOMS = 10
const SEED = 4242

const FIRST_MS = 420
const PACE_MS = 2300
/** What the camera needs to be back at the door. */
const BACK_MS = 1150

/**
 * A poster one can walk into. It is a finished picture until somebody shows an interest;
 * then the place itself is laid over it and the camera goes from room to room. When they
 * look away it comes back to the door first, and there the picture takes over again.
 */
export function Tour({
  world,
  going,
  className,
  style,
}: {
  world: World
  going: boolean
  className?: string
  style?: CSSProperties
}) {
  const [room, setRoom] = useState(-1)
  const [away, setAway] = useState(false)

  useEffect(() => {
    if (!going) {
      const home = window.setTimeout(() => setAway(false), BACK_MS)
      return () => window.clearTimeout(home)
    }
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    let step = window.setTimeout(function walk() {
      setAway(true)
      setRoom((current) => (current + 1) % ROOMS)
      step = window.setTimeout(walk, PACE_MS)
    }, FIRST_MS)

    return () => window.clearTimeout(step)
  }, [going])

  const inside = going && room >= 0

  return (
    <div
      data-world={world}
      aria-hidden
      className={cn(stageFont.variable, 'stage-poster', className)}
      style={style}
    >
      <Poster world={world} className="absolute inset-0 h-full" />
      {going || away ? (
        <Scene
          world={world}
          seed={SEED}
          total={ROOMS}
          index={Math.max(room, 0)}
          phase={inside ? 'step' : 'cover'}
        />
      ) : null}
    </div>
  )
}
