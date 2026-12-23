import { memo } from 'react'
import { seededRandom } from '@/lib/random'

/** What more than one place has behind it: a night full of stars, a town full of roofs. */

const STARS: [number, number, number][] = [
  [48, 42, 1.8],
  [112, 118, 1.2],
  [176, 30, 1.5],
  [214, 86, 2.1],
  [262, 148, 1.2],
  [306, 40, 1.4],
  [352, 104, 1.8],
  [398, 24, 1.2],
  [446, 72, 1.5],
  [498, 132, 1.3],
  [540, 36, 2],
  [588, 96, 1.3],
  [634, 22, 1.4],
  [676, 64, 1.8],
  [716, 128, 1.2],
  [742, 34, 1.5],
  [784, 150, 1.4],
  [906, 40, 1.6],
  [936, 128, 1.9],
  [968, 74, 1.3],
  [24, 176, 1.3],
  [332, 190, 1.2],
  [604, 176, 1.5],
  [890, 190, 1.2],
]

/** Drawn on a sky 1000 wide and 400 tall. One in three of them twinkles. */
export const Stars = memo(function Stars({ fill = '#fff1c9' }: { fill?: string }) {
  return (
    <g fill={fill}>
      {STARS.map(([x, y, r], i) => (
        <circle
          key={i}
          className={i % 3 === 0 ? 'stage-twinkle' : undefined}
          style={i % 3 === 0 ? { animationDelay: `${(i % 7) * 0.6}s` } : undefined}
          cx={x}
          cy={y}
          r={r}
        />
      ))}
    </g>
  )
})

/** A row of roofs, a few of the windows under them still awake. */
export const Skyline = memo(function Skyline({
  seed,
  tone,
  light,
  from,
  to,
  tall,
  awake = 0.16,
}: {
  seed: number
  tone: string
  light: string
  from: number
  to: number
  tall: number
  /** How many of the windows have somebody up. */
  awake?: number
}) {
  const rand = seededRandom(seed)
  const blocks: { x: number; w: number; h: number; cap: number; lights: [number, number][] }[] = []

  for (let x = from; x < to;) {
    const w = 74 + Math.round(rand() * 92)
    const h = Math.round(tall * (0.42 + rand() * 0.58))
    const lights: [number, number][] = []
    for (let wx = 16; wx < w - 18; wx += 24) {
      for (let wy = 26; wy < h - 10; wy += 34) if (rand() < awake) lights.push([wx, wy])
    }
    blocks.push({ x, w, h, cap: Math.floor(rand() * 4), lights })
    x += w + (rand() < 0.3 ? 14 : 0)
  }

  return (
    <g>
      {blocks.map((block) => (
        <g key={block.x} transform={`translate(${block.x} ${-block.h})`}>
          <rect width={block.w + 1} height={block.h + 700} fill={tone} />
          {block.cap === 1 ? (
            <path d={`M0 0L${block.w / 2} -34L${block.w} 0z`} fill={tone} />
          ) : null}
          {block.cap === 2 ? <path d={`M${block.w / 2 - 2} 0v-46h4v46z`} fill={tone} /> : null}
          {block.cap === 3 ? (
            <rect x="14" y="-18" width={block.w - 40} height="18" fill={tone} />
          ) : null}
          {block.lights.map(([x, y]) => (
            <rect key={`${x}-${y}`} x={x} y={y} width="9" height="13" fill={light} opacity="0.75" />
          ))}
        </g>
      ))}
    </g>
  )
})
