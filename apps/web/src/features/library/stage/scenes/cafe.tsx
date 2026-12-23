import { memo } from 'react'
import { seededRandom, shuffleWith } from '@/lib/random'
import { Layer, progressOf, Repeat, type SceneProps, type Shot } from './camera'
import { Fireworks } from './fireworks'
import { EmptyTable, TABLES } from './tables'
import { Skyline, Stars } from './town'

/**
 * A café on a summer evening, one table to a step. The lesson starts on the corner, by the
 * bicycle; every step moves along the terrace and lights the window behind the next table;
 * past the last one, where the street opens out, somebody is wheeling in a cake.
 */

/** From the middle of one table to the middle of the next. */
const TABLE = 360

const INK = '#0b1233'
const WALL = '#2f4cc0'
const WALL_DARK = '#2540a6'
const WALL_LIGHT = '#3d5cd2'
const CREAM = '#fff1d6'
const ORANGE = '#ff7a3c'
const GLOW = '#ffcf5c'
const LEAF = '#1c8a66'
const LEAF_DARK = '#15704f'

const LIGHT = [
  { wall: '#ffd37a', pop: '#e8492f', pale: '#fff6de' },
  { wall: '#ffc27d', pop: '#0f7a6c', pale: '#fff2dc' },
  { wall: '#ffe09a', pop: '#c8385f', pale: '#fffaf0' },
  { wall: '#ffcb8e', pop: '#6a3fb0', pale: '#fff4e4' },
] as const

const tablesFor = (total: number) => Math.max(total, 3)

const shotFor = ({ phase, index, total }: SceneProps): Shot => {
  if (phase === 'cover') return { x: -430, y: -190, z: 0.5 }
  if (phase === 'finale') return { x: tablesFor(total) * TABLE + 150, y: -190, z: 0.5 }

  return { x: index * TABLE, y: -122, z: 0.56 }
}

export function CafeScene(props: SceneProps) {
  const { total, index, phase, seed } = props
  const shot = shotFor(props)
  const tables = tablesFor(total)
  const end = tables * TABLE
  const lit = phase === 'cover' ? -1 : phase === 'finale' ? tables : index
  const pack = shuffleWith([...TABLES.keys()], seededRandom(seed + 57))
  const span = end * 0.1 + 2400

  return (
    <>
      <Sky late={progressOf(props)} />

      <Layer shot={shot} depth={0.06} box={{ x: -1200, y: -520, w: span, h: 1000 }}>
        {/* Drawn at half size: it is half a town away. */}
        <g transform="translate(0 26) scale(0.5)">
          <Skyline
            seed={seed}
            tone="#26408f"
            light={GLOW}
            from={-2400}
            to={(span - 1200) * 2}
            tall={250}
          />
        </g>
      </Layer>
      <Layer shot={shot} depth={0.14} box={{ x: -1300, y: -560, w: end * 0.14 + 2800, h: 1000 }}>
        <g transform="translate(0 40) scale(0.62)">
          <Skyline
            seed={seed + 5}
            tone="#1b2c6c"
            light="#ffb765"
            from={-2100}
            to={(end * 0.14 + 1500) * 1.7}
            tall={170}
          />
        </g>
      </Layer>

      <Layer shot={shot} box={{ x: -1700, y: -760, w: end + 3500, h: 1200 }}>
        <Ground to={end + 1800} />
        <House to={end - 170} />
        <Corner awake={phase !== 'cover'} />
        {Array.from({ length: tables }, (_, at) => (
          <Spot
            key={at}
            at={at}
            who={pack[at % pack.length] ?? 0}
            lit={at <= lit}
            alive={phase !== 'step' || Math.abs(at - index) <= 1}
            last={at === tables - 1}
          />
        ))}
        <Square x={end - 170} lit={phase === 'finale'} />
      </Layer>
    </>
  )
}

function Sky({ late }: { late: number }) {
  return (
    <svg className="stage-sky" viewBox="0 0 1000 400" preserveAspectRatio="xMidYMid slice">
      <rect width="1000" height="400" fill="#182768" />
      <path d="M0 126Q240 96 500 118T1000 102V400H0z" fill="#20337f" />
      <path d="M0 196Q260 168 520 190T1000 176V400H0z" fill="#2c4397" />
      <Stars />
      <g
        className="stage-moon"
        style={{ transform: `translate(${late * 560}px, ${-late * 24}px)` }}
      >
        <circle cx="136" cy="112" r="40" fill="#fff1c9" />
        <circle cx="124" cy="102" r="7" fill="#f3dfa6" />
        <circle cx="148" cy="122" r="10" fill="#f3dfa6" />
        <circle cx="146" cy="94" r="4" fill="#f3dfa6" />
      </g>
    </svg>
  )
}

const Ground = memo(function Ground({ to }: { to: number }) {
  return (
    <g>
      <rect x="-1700" y="-18" width={to + 1700} height="76" fill="#7b91e2" />
      <Repeat every={120} from={-1700} to={to}>
        <path d="M0 -18l-16 38h120l16 -38zM44 20l-16 38h120l16 -38z" fill="#6d84d8" opacity="0.6" />
      </Repeat>
      <rect x="-1700" y="54" width={to + 1700} height="12" fill="#a9b9f2" />
      <rect x="-1700" y="66" width={to + 1700} height="400" fill="#1a2861" />
      <Repeat every={200} from={-1700} to={to}>
        <rect x="20" y="116" width="100" height="7" rx="3.5" fill="#4a60b8" />
      </Repeat>
    </g>
  )
})

/** The front of the house: shutters above, and a frieze with nothing on it but light. */
const House = memo(function House({ to }: { to: number }) {
  const from = -590
  const width = to - from

  return (
    <g>
      <rect x={from} y="-590" width={width} height="574" fill={WALL} />
      <rect x={from} y="-590" width="22" height="574" fill={WALL_LIGHT} />
      <rect x={to - 26} y="-590" width="26" height="574" fill={WALL_DARK} />
      <rect x={from - 16} y="-612" width={width + 32} height="24" fill={CREAM} />
      <rect x={from - 6} y="-588" width={width + 12} height="8" fill={WALL_DARK} />
      <rect x={from - 8} y="-354" width={width + 16} height="14" fill={CREAM} />
      <rect x={from - 2} y="-340" width={width + 4} height="7" fill={WALL_DARK} />
      <rect x={from} y="-52" width={width} height="36" fill={WALL_DARK} />

      <Repeat every={180} from={-540} to={to - 100}>
        <g transform="translate(90 -540)">
          <rect x="-31" y="-6" width="62" height="132" fill={CREAM} />
          <rect x="-24" y="0" width="48" height="120" fill="#1c2f82" />
          <path d="M-24 74L24 14v22L-24 96z" fill="#263c98" />
          <path d="M-60 -2h26v128h-26zM34 -2h26v128h-26z" fill="#1b9aa0" />
          <path
            d="M-55 10h16M-55 24h16M-55 38h16M-55 52h16M-55 66h16M-55 80h16M-55 94h16M-55 108h16M39 10h16M39 24h16M39 38h16M39 52h16M39 66h16M39 80h16M39 94h16M39 108h16"
            stroke="#147a80"
            strokeWidth="4"
          />
          <path
            d="M-36 126q4 -16 16 -10 4 -12 16 -5 8 -12 18 -1 12 -8 18 4 10 -2 8 12z"
            fill={LEAF}
          />
          <rect x="-38" y="124" width="76" height="12" rx="3" fill={ORANGE} />
          <g fill={GLOW}>
            <circle cx="-20" cy="116" r="4" />
            <circle cx="4" cy="110" r="4" />
            <circle cx="24" cy="117" r="4" />
          </g>
        </g>
      </Repeat>
    </g>
  )
})

/** Stripes over a window, with a scalloped edge. */
function Awning({ w }: { w: number }) {
  const stripes = 9
  const step = w / stripes

  return (
    <g>
      {Array.from({ length: stripes }, (_, i) => (
        <path
          key={i}
          d={`M${-w / 2 + i * step + (stripes / 2 - i) * 2.4} -306h${step - 2.4}L${-w / 2 + (i + 1) * step} -244a${step / 2} ${step / 2} 0 0 1 ${-step} 0z`}
          fill={i % 2 ? CREAM : ORANGE}
        />
      ))}
      <rect x={-w / 2 + 6} y="-312" width={w - 12} height="8" rx="3" fill={INK} />
    </g>
  )
}

const Spot = memo(function Spot({
  at,
  who,
  lit,
  alive,
  last,
}: {
  at: number
  who: number
  lit: boolean
  alive: boolean
  last: boolean
}) {
  const draw = TABLES[who]
  const light = LIGHT[at % LIGHT.length] ?? LIGHT[0]

  return (
    <g
      className="stage-floor"
      data-lit={lit || undefined}
      data-still={!alive || undefined}
      transform={`translate(${at * TABLE} 0)`}
    >
      <rect x="-152" y="-250" width="304" height="204" rx="6" fill={CREAM} />
      <rect x="-143" y="-242" width="286" height="190" fill="#1a2c7d" />
      <path d="M-143 -120L-20 -242h44L-143 -76zM-143 -58v-4L40 -242h16z" fill="#253b98" />
      <g className="stage-room">
        <rect x="-143" y="-242" width="286" height="190" fill={light.wall} />
        <path d="M-143 -242h286v14h-286z" fill={INK} opacity="0.1" />
        {/* A lamp over every table. */}
        <path d="M0 -242v26" stroke={INK} strokeWidth="3" />
        <path d="M-24 -196q0 -22 24 -22t24 22z" fill={light.pop} />
        <path d="M-9 -196a9 9 0 0 0 18 0z" fill={light.pale} />
      </g>
      <path d="M-162 -52h324v10h-324z" fill={CREAM} />
      <Awning w={332} />

      <g transform="translate(-130 -170)">
        <EmptyTable tone="#203490" />
        <g className="stage-room" style={{ transitionDelay: '380ms' }}>
          {draw?.({ ink: INK, pop: light.pop, pale: light.pale })}
        </g>
      </g>

      {last ? null : <Between at={at} />}
    </g>
  )
})

/** What stands between two tables. */
function Between({ at }: { at: number }) {
  return (
    <g transform={`translate(${TABLE / 2} 0)`}>
      <rect x="-22" y="-332" width="44" height="286" fill={WALL_LIGHT} />
      <path d="M-28 -338h56v10h-56z" fill={CREAM} />
      {/* A lamp on the wall. */}
      <path d="M0 -206v14" stroke={INK} strokeWidth="4" />
      <path d="M-13 -192h26l-6 30h-14z" className="stage-bulb" />
      <path d="M-15 -194h30l-7 -9h-16z" fill={INK} />

      {at % 2 ? (
        <>
          <path d="M-30 -6v-50h60v50z" fill={ORANGE} />
          <path d="M-33 -58h66v9h-66z" fill="#d95c22" />
          <circle cy="-82" r="31" fill={LEAF} />
          <path d="M0 -113a31 31 0 0 1 0 62z" fill={LEAF_DARK} />
          <g fill={CREAM}>
            <circle cx="-12" cy="-92" r="4.5" />
            <circle cx="10" cy="-78" r="4.5" />
            <circle cx="-4" cy="-66" r="4.5" />
            <circle cx="14" cy="-98" r="4.5" />
          </g>
        </>
      ) : (
        <>
          <path d="M-40 -6v-36h80v36z" fill={ORANGE} />
          <path d="M-43 -44h86v9h-86z" fill="#d95c22" />
          <path
            d="M-38 -44q-8 -40 2 -58 8 22 10 58zM-20 -44q-6 -52 4 -74 10 26 10 74zM0 -44q-6 -40 4 -62 10 22 10 62zM18 -44q-4 -50 6 -70 10 28 8 70z"
            fill={LEAF}
          />
          <g fill="#b79bff">
            <path d="M-34 -92q-4 -16 2 -26 6 12 4 26zM-16 -108q-5 -18 2 -30 7 14 5 30zM4 -96q-5 -18 2 -30 7 14 5 30zM22 -104q-5 -18 2 -30 7 14 5 30z" />
          </g>
        </>
      )}
    </g>
  )
}

/** Where the street turns, and whoever has just arrived by bicycle. */
const Corner = memo(function Corner({ awake }: { awake: boolean }) {
  return (
    <g className="stage-floor" data-lit>
      <rect x="-556" y="-326" width="330" height="70" rx="8" fill={INK} />
      <text x="-391" y="-272" textAnchor="middle" className="stage-sign" fontSize="50" fill={GLOW}>
        CAFÉ
      </text>

      {/* The door, and light behind it. */}
      <g transform="translate(-450 -18)">
        <path d="M-62 0v-222h124V0z" fill={CREAM} />
        <rect x="-52" y="-212" width="104" height="212" fill="#ffd37a" />
        <g className="stage-doors" data-open={awake || undefined}>
          <g className="stage-door-left">
            <rect x="-52" y="-212" width="52" height="212" fill="#1b9aa0" />
            <rect x="-42" y="-200" width="32" height="112" rx="4" fill="#ffe3a4" />
            <path d="M-10 -72v24" stroke={CREAM} strokeWidth="5" strokeLinecap="round" />
          </g>
          <g className="stage-door-right">
            <rect x="0" y="-212" width="52" height="212" fill="#1b9aa0" />
            <rect x="10" y="-200" width="32" height="112" rx="4" fill="#ffe3a4" />
            <path d="M10 -72v24" stroke={CREAM} strokeWidth="5" strokeLinecap="round" />
          </g>
        </g>
      </g>

      {/* What there is today. */}
      <g transform="translate(-300 -4)">
        <path d="M-40 0l8 -128h64l8 128z" fill="#8a4a24" />
        <path d="M-32 -12l6 -106h52l6 106z" fill={INK} />
        <text x="0" y="-94" textAnchor="middle" className="stage-sign" fontSize="12.5" fill={GLOW}>
          TODAY
        </text>
        <path
          d="M-18 -78h36M-20 -64h28M-20 -50h38M-22 -36h30"
          stroke={CREAM}
          strokeWidth="4"
          strokeLinecap="round"
          opacity="0.85"
        />
        <path d="M14 -24q6 -8 12 0t-6 9q-10 -1 -6 -9z" fill={ORANGE} />
      </g>

      {/* A lamp, a tree, the street going off. */}
      <g transform="translate(-820 -10)">
        <path d="M-5 0v-292h10V0z" fill={INK} />
        <path d="M-16 0l4 -30h24l4 30z" fill={INK} />
        <path d="M-52 -292q52 -30 104 0" stroke={INK} strokeWidth="7" fill="none" />
        <path d="M-66 -288h28l-6 34h-16zM38 -288h28l-6 34H44z" fill={GLOW} />
        <path d="M-68 -290h32l-8 -10h-16zM36 -290h32l-8 -10H44z" fill={INK} />
        <path
          d="M-60 -254L-150 0H36L-44 -254zM44 -254L-36 0H150L60 -254z"
          fill={GLOW}
          opacity="0.1"
        />
      </g>
      <g transform="translate(-1040 -10)">
        <path d="M-7 0l3 -96h8l3 96z" fill={INK} />
        <circle cy="-152" r="70" fill={LEAF_DARK} />
        <path d="M0 -222a70 70 0 0 1 0 140z" fill="#105a41" />
      </g>

      {/* The bicycle, with tomorrow's bread. */}
      <g transform="translate(-676 0)">
        <g fill="none" stroke={INK} strokeWidth="6" strokeLinejoin="round" strokeLinecap="round">
          <circle cx="-46" cy="-34" r="33" />
          <circle cx="50" cy="-34" r="33" />
          <path
            d="M-46 -34l28 -52h48l20 52M-18 -86l22 52h-50M4 -34l28 -56M-26 -98h22M32 -90l-6 -24h22"
            stroke="#e8492f"
          />
        </g>
        <path d="M-32 -102h30q0 8 -10 8h-14z" fill={INK} />
        <path d="M38 -122h44l-6 32H44z" fill="#c98a45" />
        <path d="M42 -112h36M44 -102h32" stroke="#a56c30" strokeWidth="3" />
        <path
          d="M48 -122l-8 -46q6 -10 13 -2l7 48zM62 -122l6 -52q10 -6 13 3l-7 49z"
          fill="#f0bd74"
        />
        <path
          d="M46 -156l9 -3M48 -144l9 -3M68 -162l9 2M67 -149l9 2"
          stroke="#c98a45"
          strokeWidth="3"
        />
      </g>

      {/* A regular, waiting for his table. */}
      <g transform="translate(-556 -18)">
        <path
          className="stage-tail"
          d="M22 -4q26 2 24 -26"
          stroke={INK}
          strokeWidth="7"
          strokeLinecap="round"
          fill="none"
        />
        <path
          d="M-24 0q-4 -32 12 -42 -6 -9 -4 -24l10 8q6 -2 12 0l10 -8q2 15 -4 24 16 10 12 42z"
          fill={INK}
        />
        <circle cx="-5" cy="-48" r="2.4" fill={GLOW} />
        <circle cx="6" cy="-48" r="2.4" fill={GLOW} />
      </g>
    </g>
  )
})

/** Where the street opens out. */
const Square = memo(function Square({ x, lit }: { x: number; lit: boolean }) {
  return (
    <g transform={`translate(${x} 0)`} className="stage-floor" data-lit={lit || undefined}>
      <g className="stage-room">
        <Fireworks x={330} y={-440} tone={GLOW} />
        <Fireworks x={620} y={-500} tone="#ff8fa3" size={1.2} after={700} />
        <Fireworks x={850} y={-410} tone="#8fe3d4" size={0.85} after={1500} />
      </g>

      {/* Lights strung from the house to a lamp post. */}
      <path
        d="M0 -330Q170 -236 340 -318Q520 -226 700 -318"
        stroke={INK}
        strokeWidth="4"
        fill="none"
      />
      {[
        [48, -306],
        [104, -284],
        [168, -276],
        [232, -284],
        [288, -300],
        [392, -290],
        [452, -274],
        [520, -272],
        [588, -276],
        [648, -294],
      ].map(([bx, by], i) => (
        <g key={bx} transform={`translate(${bx} ${by})`}>
          <path d="M-4 0h8v8h-8z" fill={INK} />
          <circle
            cy="17"
            r="10"
            className="stage-bulb"
            style={{ transitionDelay: `${300 + i * 70}ms` }}
          />
        </g>
      ))}
      {[340, 700].map((px) => (
        <g key={px} transform={`translate(${px} -10)`}>
          <path d="M-5 0v-316h10V0z" fill={INK} />
          <path d="M-15 0l4 -26h22l4 26z" fill={INK} />
          <circle cy="-322" r="9" fill={INK} />
        </g>
      ))}

      {/* The cake. */}
      <g transform="translate(300 0)">
        <path
          d="M-92 -62h176v10h-176zM-78 -52v34M70 -52v34M-78 -30h148"
          stroke={INK}
          strokeWidth="6"
          fill={INK}
        />
        <circle cx="-78" cy="-10" r="11" fill={INK} />
        <circle cx="70" cy="-10" r="11" fill={INK} />
        <path d="M-74 -62v-50q0 -8 8 -8H58q8 0 8 8v50z" fill={CREAM} />
        <path
          d="M-74 -100v-12q0 -8 8 -8H58q8 0 8 8v12q-9 14 -18 2 -8 16 -17 2 -9 16 -18 0 -8 14 -17 -2 -9 18 -18 2 -8 12 -17 -2 -9 16 -18 0 -8 12 -17 -2z"
          fill="#ff8fa3"
        />
        <path d="M-52 -120v-42q0 -8 8 -8h80q8 0 8 8v42z" fill="#ffd9a8" />
        <path
          d="M-52 -150v-12q0 -8 8 -8h80q8 0 8 8v12q-8 14 -16 2 -8 14 -16 0 -8 16 -16 0 -8 14 -16 0 -8 14 -16 0 -8 10 -16 -2z"
          fill={CREAM}
        />
        <path d="M-30 -170v-34q0 -8 8 -8h36q8 0 8 8v34z" fill="#ff8fa3" />
        <path
          d="M-30 -196v-8q0 -8 8 -8h36q8 0 8 8v8q-6 12 -13 0 -6 12 -13 0 -6 12 -13 0 -6 10 -13 0z"
          fill={CREAM}
        />
        <g fill="#e8492f">
          <circle cx="-54" cy="-82" r="6" />
          <circle cx="-26" cy="-78" r="6" />
          <circle cx="2" cy="-82" r="6" />
          <circle cx="30" cy="-78" r="6" />
          <circle cx="-30" cy="-134" r="5" />
          <circle cx="-4" cy="-130" r="5" />
          <circle cx="22" cy="-134" r="5" />
        </g>
        {[-18, -4, 10].map((cx, i) => (
          <g key={cx}>
            <path d={`M${cx - 2.5} -212v-22h5v22z`} fill={i % 2 ? GLOW : '#1b9aa0'} />
            <path
              className="stage-flicker"
              style={{ animationDelay: `${i * 300}ms` }}
              d={`M${cx} -252q8 10 0 16 -8 -6 0 -16z`}
              fill={GLOW}
            />
          </g>
        ))}
      </g>

      {/* The chef, and those who can already smell it. */}
      <g transform="translate(456 0)">
        <path d="M-12 -76l-6 72M12 -76l8 72" stroke={INK} strokeWidth="14" strokeLinecap="round" />
        <path d="M-26 -140q26 -14 52 0l6 76h-64z" fill={CREAM} />
        <path d="M-20 -104h38l4 44h-46z" fill={ORANGE} />
        <path d="M-6 -160h12v24H-6z" fill={INK} />
        <circle cy="-170" r="18" fill={INK} />
        <path
          d="M-18 -180q-16 -6 -8 -22 8 -10 18 -4 10 -12 20 0 14 -2 14 10 -2 12 -12 14z"
          fill={CREAM}
        />
        <path
          d="M-17 -166q8 8 14 0 6 8 13 0"
          stroke={CREAM}
          strokeWidth="4"
          fill="none"
          strokeLinecap="round"
        />
        <path
          d="M-22 -128l-32 24 -24 6"
          stroke={INK}
          strokeWidth="10"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
        <path d="M22 -130L46 -172" stroke={INK} strokeWidth="10" strokeLinecap="round" />
      </g>
      <g className="stage-hop" transform="translate(0 0)">
        <g transform="translate(96 0)">
          <path d="M-8 -52l-8 46M8 -52l10 46" stroke={INK} strokeWidth="11" strokeLinecap="round" />
          <path d="M-18 -98q18 -10 36 0l4 52h-44z" fill="#c8385f" />
          <circle cy="-116" r="17" fill={INK} />
          <path
            d="M-16 -124q-8 -14 -2 -20 8 4 12 14zM16 -124q8 -14 2 -20 -8 4 -12 14z"
            fill={INK}
          />
          <path
            d="M-16 -92l-22 -34M16 -92l24 -32"
            stroke={INK}
            strokeWidth="8.5"
            strokeLinecap="round"
          />
        </g>
      </g>
      <g transform="translate(600 0)">
        <path
          className="stage-tail"
          d="M24 -6q28 0 24 -30"
          stroke={INK}
          strokeWidth="8"
          strokeLinecap="round"
          fill="none"
        />
        <path
          d="M-28 0q-4 -38 14 -50 -7 -11 -5 -29l13 10q6 -2 12 0l13 -10q2 18 -5 29 18 12 14 50z"
          fill={INK}
        />
        <circle cx="-7" cy="-58" r="3" fill={GLOW} />
        <circle cx="7" cy="-58" r="3" fill={GLOW} />
      </g>
    </g>
  )
})
