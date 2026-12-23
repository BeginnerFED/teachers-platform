import type { ReactNode } from 'react'

/**
 * A place is drawn once, larger than the window it is seen through, and the lesson moves a
 * camera over it. Everything is measured in the drawing's own units — `--u` is how many
 * pixels one of them is on this screen — so a phone and a projector look at the same thing.
 */

/** What is in the middle of the picture, and how close. */
export type Shot = { x: number; y: number; z: number }

export type SceneProps = {
  /** How many steps the lesson has; the place has a part for each. */
  total: number
  /** The step being worked on. */
  index: number
  /** The opening picture, a step, or the end. */
  phase: 'cover' | 'step' | 'finale'
  /** Varies what is where between two lessons in the same place. */
  seed: number
}

export type Box = { x: number; y: number; w: number; h: number }

const round = (value: number) => Math.round(value * 100) / 100
const units = (value: number) => `calc(var(--u) * ${round(value)})`

/** A sheet of the drawing. The further away it is, the less it moves. */
export function Layer({
  shot,
  depth = 1,
  box,
  roll,
  shown = true,
  children,
}: {
  shot: Shot
  depth?: number
  box: Box
  /**
   * A sheet that goes by on its own: how far it goes before it looks the same again, and
   * how long that takes. The sheet itself is moved, never what is on it, so the picture is
   * painted once and only slid.
   */
  roll?: { by: number; seconds: number; on: boolean }
  shown?: boolean
  children: ReactNode
}) {
  const zoom = 1 + (shot.z - 1) * depth

  return (
    <div
      className="stage-layer"
      data-hidden={!shown || undefined}
      style={{
        transform: `translate3d(var(--stage-pan, 0px), var(--stage-eye), 0) scale(${round(zoom)}) translate3d(${units(-shot.x * depth)}, ${units(-shot.y * depth)}, 0)`,
      }}
    >
      <svg
        className={roll ? 'stage-roll' : undefined}
        data-on={roll?.on || undefined}
        viewBox={`${box.x} ${box.y} ${box.w} ${box.h}`}
        style={{
          left: units(box.x),
          top: units(box.y),
          width: units(box.w),
          height: units(box.h),
          ...(roll
            ? { animationDuration: `${roll.seconds}s`, ['--roll' as string]: units(-roll.by) }
            : null),
        }}
      >
        {children}
      </svg>
    </div>
  )
}

/** The same stretch of country, laid end to end from one place to another. */
export function Repeat({
  every,
  from,
  to,
  children,
}: {
  every: number
  from: number
  to: number
  children: ReactNode
}) {
  const first = Math.floor(from / every)
  const count = Math.ceil(to / every) - first

  return Array.from({ length: count }, (_, at) => (
    <g key={at} transform={`translate(${(first + at) * every} 0)`}>
      {children}
    </g>
  ))
}

/** How much of the way from `from` to `to` something has come, never outside it. */
export const between = (value: number, from: number, to: number) =>
  Math.min(1, Math.max(0, (value - from) / (to - from)))

/** How far through the lesson this is: nothing on the cover, everything at the end. */
export const progressOf = ({ phase, index, total }: SceneProps) =>
  phase === 'cover' ? 0 : phase === 'finale' ? 1 : index / Math.max(1, total - 1)
