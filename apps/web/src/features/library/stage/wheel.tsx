'use client'

import { useEffect, useRef, useState, type CSSProperties, type RefObject } from 'react'
import { hashString } from '@tp/shared'
import { cn } from '@/lib/utils'
import { CatFace } from './cat'
import { hue } from './palette'
import { play } from './sound'

/** Whole turns before it settles: enough to stop following it and start hoping. */
const TURNS = 5
const SPIN_MS = 4600

const R = 146

/**
 * How far round it stands after so many spins, in degrees. Worked out from what it has
 * stopped at rather than remembered, so every browser in a room, and one that has just
 * come in, has the same wheel standing the same way.
 */
function standing(order: string[], asked: string[], spins: number): number {
  const slice = 360 / order.length
  const id = asked[spins - 1]
  const at = id === undefined ? -1 : order.indexOf(id)
  if (id === undefined || at === -1) return -slice / 2

  // Not always in the middle of its slice: a real one only just makes it, sometimes.
  const off = ((hashString(id) % 1000) / 1000 - 0.5) * 0.66

  return spins * TURNS * 360 - (at + 0.5 + off) * slice
}

/**
 * Turns the wheel whenever something has been added to what it stopped at — here or in
 * somebody else's browser — and says how many of the stops have been seen through to the
 * end. Until then nobody ought to be told what it is going to be.
 */
export function useSpin(order: string[], asked: string[]) {
  const disc = useRef<SVGSVGElement>(null)
  const pin = useRef<SVGSVGElement>(null)
  const [seen, setSeen] = useState(asked.length)

  // Started over, or caught up with a room that has moved on: nothing to watch turning.
  if (asked.length < seen || asked.length > seen + 1) setSeen(asked.length)

  const count = asked.length
  const from = standing(order, asked, seen)
  const to = standing(order, asked, count)
  const slice = 360 / order.length

  useEffect(() => {
    const element = disc.current
    if (!element || count !== seen + 1) return

    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const spin = element.animate(
      [{ transform: `rotate(${from}deg)` }, { transform: `rotate(${to}deg)` }],
      {
        duration: still ? 1 : SPIN_MS,
        easing: 'cubic-bezier(0.1, 0.66, 0.12, 1)',
        fill: 'forwards',
      },
    )

    let frame = 0
    let peg = Math.floor(from / slice)
    const follow = () => {
      const done = spin.effect?.getComputedTiming().progress ?? 1
      const now = Math.floor((from + (to - from) * done) / slice)
      if (now !== peg) {
        peg = now
        play('tick')
        pin.current?.animate([{ transform: 'rotate(-20deg)' }, { transform: 'none' }], {
          duration: 140,
          easing: 'cubic-bezier(0.23, 1, 0.32, 1)',
        })
      }
      frame = requestAnimationFrame(follow)
    }
    if (!still) frame = requestAnimationFrame(follow)

    spin.onfinish = () => {
      cancelAnimationFrame(frame)
      play('start')
      setSeen(count)
    }

    return () => {
      cancelAnimationFrame(frame)
      spin.cancel()
    }
  }, [count, seen, from, to, slice])

  return { disc, pin, angle: from, turning: count > seen, seen }
}

const point = (angle: number, radius: number) => {
  const turn = (angle * Math.PI) / 180
  return `${(Math.sin(turn) * radius).toFixed(2)} ${(-Math.cos(turn) * radius).toFixed(2)}`
}

/** A fortune wheel with a number on each slice, a peg between them, and the cat in the middle. */
export function Wheel({
  order,
  spent = [],
  lit,
  angle = 0,
  disc,
  pin,
  className,
}: {
  order: string[]
  /** Slices that have been talked about already. */
  spent?: string[]
  /** The one it stands at. */
  lit?: string
  angle?: number
  disc?: RefObject<SVGSVGElement | null>
  pin?: RefObject<SVGSVGElement | null>
  className?: string
}) {
  const slice = 360 / order.length

  return (
    <div className={cn('stage-wheel', className)} aria-hidden>
      <svg
        ref={disc}
        viewBox="-160 -160 320 320"
        className="stage-wheel-disc"
        style={{ transform: `rotate(${angle}deg)` }}
      >
        <circle r="157" className="stage-wheel-rim" />
        {order.map((id, at) => {
          // Nine slices and eight colours: the last must not match the first beside it.
          const colour = at === order.length - 1 && at % 8 === 0 ? 3 : at

          return (
            <g
              key={id}
              className="stage-slice"
              data-spent={(spent.includes(id) && id !== lit) || undefined}
              style={hue(colour) as CSSProperties}
            >
              <path
                d={`M0 0L${point(at * slice, R)}A${R} ${R} 0 0 1 ${point((at + 1) * slice, R)}Z`}
              />
              <text transform={`rotate(${(at + 0.5) * slice}) translate(0 -104)`}>{at + 1}</text>
            </g>
          )
        })}
        {order.map((id, at) => (
          <circle
            key={id}
            r="4"
            className="stage-peg"
            transform={`rotate(${at * slice}) translate(0 -151.5)`}
          />
        ))}
      </svg>

      <span className="stage-wheel-hub">
        <CatFace className="w-[62%]" />
      </span>

      <svg ref={pin} viewBox="0 0 40 52" className="stage-wheel-pin">
        <path d="M20 50Q4 28 4 18a16 16 0 0 1 32 0q0 10-16 32z" />
        <circle cx="20" cy="18" r="6" />
      </svg>
    </div>
  )
}
