import type { AriaAttributes, CSSProperties, ReactNode } from 'react'
import { Cat } from './cat'
import { hue } from './palette'

/** Where every string is tied: just over the cat's ears. */
const KNOT = { x: 200, y: 134 }
/** How far down the basket comes when the last balloon has gone. */
const DROP = 58

/** The skyline is wider than the picture, so that a wide screen has a town too. */
const TOWN =
  'M-320 300v-34h46v-22h38v18h40v-40h30l16-16 16 16v28h44v-18h36v26h52v-34h34v20h48v-30l20-14 20 14v36h54v-22h38v14h40v-34h36v26h44v-18h30l18-18 18 18v30h50v-24h40v18h48v-30h34v24h52V320H-320z'

/**
 * The guessing game without the gallows. The cat is out over the rooftops under a bunch of
 * balloons; every wrong letter costs it one, and it comes down a little. Guess the word and
 * it goes up and away.
 */
export function Balloons({
  total,
  popped,
  state,
  label,
}: {
  /** One balloon for every mistake that may be made. */
  total: number
  popped: number
  state: 'flying' | 'won' | 'lost'
  /** The score, for somebody who cannot see the balloons. */
  label: string
}) {
  const middle = (total - 1) / 2
  // The outer ones go first, so the bunch thins from its edges and never looks lopsided.
  const order = Array.from({ length: total }, (_, at) => at).sort(
    (a, b) => Math.abs(b - middle) - Math.abs(a - middle) || a - b,
  )
  const gone = new Set(order.slice(0, popped))
  const spread = Math.min(17, 118 / Math.max(1, total - 1))
  const sink = state === 'won' ? -7 : (Math.min(popped, total) / total) * DROP

  return (
    <div className="stage-air" role="img" aria-label={label}>
      <svg viewBox="0 0 400 300" aria-hidden>
        <g fill="var(--w-on-deep)">
          {[
            [-190, 60],
            [-96, 118],
            [-40, 34],
            [36, 74],
            [362, 128],
            [404, 40],
            [476, 96],
            [560, 52],
          ].map(([x, y], at) => (
            <circle
              key={at}
              cx={x}
              cy={y}
              r={at % 3 === 0 ? 2.4 : 1.6}
              className="stage-twinkle"
              style={{ animationDelay: `${at * -700}ms` }}
            />
          ))}
        </g>
        <path d="M352 34a27 27 0 1 0 20 44 32 32 0 0 1-20-44z" fill="var(--w-glow)" />
        <path d={TOWN} fill="var(--w-deep)" />
        <g fill="var(--w-glow)" opacity="0.85">
          <path d="M-262 256h8v10h-8zM-150 238h8v10h-8zM-24 262h8v10h-8zM58 250h8v10h-8zM146 262h8v10h-8zM268 258h8v10h-8zM338 262h8v10h-8zM428 246h8v10h-8zM520 262h8v10h-8z" />
        </g>

        <g className="stage-aloft" style={{ transform: `translateY(${sink}px)` }}>
          <g className="stage-bob">
            {Array.from({ length: total }, (_, at) => {
              const angle = ((at - middle) * spread * Math.PI) / 180
              const reach = at % 2 === 0 ? 100 : 74
              const x = KNOT.x + Math.sin(angle) * reach
              const y = KNOT.y - Math.cos(angle) * reach

              return (
                <g
                  key={at}
                  className="stage-balloon"
                  data-gone={gone.has(at) || undefined}
                  style={hue(at)}
                >
                  <g className="stage-balloon-skin">
                    <path
                      d={`M${x} ${y + 21}Q${(x + KNOT.x) / 2} ${(y + KNOT.y) / 2 + 14} ${KNOT.x} ${KNOT.y}`}
                      className="stage-string"
                    />
                    <path d={`M${x - 4} ${y + 25}l4-6 4 6z`} />
                    <ellipse cx={x} cy={y} rx="18" ry="21" />
                    <ellipse
                      cx={x - 6}
                      cy={y - 8}
                      rx="3.4"
                      ry="5.4"
                      className="stage-shine"
                      transform={`rotate(24 ${x - 6} ${y - 8})`}
                    />
                  </g>
                  <g className="stage-burst" style={{ transformOrigin: `${x}px ${y}px` }}>
                    {Array.from({ length: 8 }, (_, ray) => {
                      const turn = (ray * Math.PI) / 4
                      return (
                        <path
                          key={ray}
                          d={`M${x + Math.cos(turn) * 13} ${y + Math.sin(turn) * 13}L${x + Math.cos(turn) * 24} ${y + Math.sin(turn) * 24}`}
                        />
                      )
                    })}
                  </g>
                </g>
              )
            })}

            <path
              d={`M${KNOT.x} ${KNOT.y}L172 196M${KNOT.x} ${KNOT.y}L228 196`}
              className="stage-string"
            />
            <svg x="164" y="141" width="76" height="58">
              <Cat mood={state === 'won' ? 'pleased' : 'curious'} />
            </svg>
            <path d="M168 190h64l-8 38h-48z" fill="#b8763a" />
            <path
              d="M171 203h58M173 215h54M186 192l3 34M200 192v34M214 192l-3 34"
              stroke="#8f5626"
              strokeWidth="2.4"
            />
            <path d="M164 186h72v9h-72z" fill="#d99a54" />
          </g>
        </g>
      </svg>
    </div>
  )
}

/** The places for the letters of the word, sized so that the word stays in one piece. */
export function WordBoxes({
  length,
  children,
  ...rest
}: { length: number; children: ReactNode } & AriaAttributes) {
  return (
    <div
      className="stage-spelt my-5"
      data-long={length > 10 || undefined}
      style={{ '--letters': length, '--half': Math.ceil(length / 2) } as CSSProperties}
      {...rest}
    >
      {children}
    </div>
  )
}
