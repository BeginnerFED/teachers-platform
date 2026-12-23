import type { ReactNode } from 'react'

/** The light in a room: what its wall looks like, and the bright things in it. */
export type Room = { wall: string; pop: string; pale: string }

/** What a window is made of before anybody switches a light on behind it. */
export type Glazing = { glass: string; glint: string; frame: string }

/** A frame with rounded corners, inside and out, `t` thick. */
const frameOf = (w: number, h: number, r: number, t: number) => {
  const o = r + t
  const across = w - 2 * r
  const down = h - 2 * r

  return (
    `M${-t} ${r}q0 ${-o} ${o} ${-o}h${across}q${o} 0 ${o} ${o}v${down}q0 ${o} ${-o} ${o}h${-across}q${-o} 0 ${-o} ${-o}z` +
    `M0 ${r}v${down}q0 ${r} ${r} ${r}h${across}q${r} 0 ${r} ${-r}v${-down}q0 ${-r} ${-r} ${-r}h${-across}q${-r} 0 ${-r} ${r}z`
  )
}

/**
 * A window somebody is behind. The room is there all along and only waiting for the light:
 * the part of the place it belongs to is marked `data-lit`, and the stylesheet does the rest.
 */
export function Pane({
  x,
  y,
  w = 84,
  h = 104,
  r = 14,
  t = 6,
  at = 0,
  view = '0 0 84 104',
  glazing,
  wall,
  awake,
  children,
}: {
  x: number
  y: number
  w?: number
  h?: number
  r?: number
  t?: number
  /** How long after its neighbours it lights up. */
  at?: number
  /** The part of the room's own drawing that shows. */
  view?: string
  glazing: Glazing
  wall: string
  /** Lit before anybody has got here. */
  awake?: boolean
  children?: ReactNode
}) {
  return (
    <g transform={`translate(${x} ${y})`} className="stage-window" data-awake={awake || undefined}>
      <rect width={w} height={h} rx={r * 0.8} fill={glazing.glass} />
      <path
        d={`M0 ${h * 0.62}L${Math.min(w, h * 0.62)} 0h${Math.min(20, w * 0.2)}L0 ${h * 0.82}z`}
        fill={glazing.glint}
      />
      <g className="stage-room" style={{ transitionDelay: `${220 + at * 95}ms` }}>
        <rect width={w} height={h} rx={r * 0.8} fill={wall} />
        <svg width={w} height={h} viewBox={view}>
          {children}
        </svg>
      </g>
      <path d={frameOf(w, h, r, t)} fillRule="evenodd" fill={glazing.frame} />
    </g>
  )
}
