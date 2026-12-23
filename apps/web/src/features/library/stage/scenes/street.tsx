import { memo, type ReactNode } from 'react'
import { seededRandom, shuffleWith } from '@/lib/random'
import { between, Layer, progressOf, Repeat, type SceneProps, type Shot } from './camera'
import { Tree } from './country'
import { LIVES } from './lives'
import { Pane, type Glazing } from './pane'
import { ROOMS_TALL, ROOMS_WIDE } from './rooms'
import { Stars } from './town'

/**
 * A street, one house to a step. The lesson gets off the bus at dusk; every step walks as
 * far as the next front door and the lights in it go on; by the end it is night, the whole
 * street is lit, and the neighbours have carried a table out under the tree.
 */

/** From one front door to the next. */
const HOUSE = 420

const INK = '#241236'
const CREAM = '#fff0dc'
const GLOW = '#ffcf5c'
const LEAF = '#4d8a6a'
const LEAF_DARK = '#3c7458'

const GLAZING: Glazing = { glass: '#4b3a78', glint: '#5f4c90', frame: CREAM }

const PAINTS = [
  { wall: '#e9788b', side: '#d05f75', roof: '#5b2c63', door: '#2f7f86' },
  { wall: '#f2bb45', side: '#dba22c', roof: '#8c3a52', door: '#5b2c63' },
  { wall: '#8a57a6', side: '#75458f', roof: '#3a2056', door: '#f2bb45' },
  { wall: '#86b98f', side: '#6fa379', roof: '#2f4a5a', door: '#d8553f' },
  { wall: '#dc6149', side: '#c04d38', roof: '#40244f', door: '#fff0dc' },
  { wall: '#6fa9d1', side: '#5a93bb', roof: '#2d376b', door: '#f2bb45' },
] as const
type Paint = (typeof PAINTS)[number]

const LIGHT = [
  { wall: '#ffd37a', pop: '#d8402f', pale: '#fff6de' },
  { wall: '#ffe2a4', pop: '#2f7f86', pale: '#fffaf0' },
  { wall: '#ffc56f', pop: '#7a3fa0', pale: '#fff0d2' },
  { wall: '#ffdc9c', pop: '#c8385f', pale: '#fff8e8' },
] as const

/** What is built on a plot. */
const KINDS = ['cottage', 'tall', 'bungalow', 'cottage', 'treehouse', 'tall', 'bungalow'] as const
/** How many windows with somebody in them there are before each of those plots. */
const DEALT = [0, 2, 4, 4, 6, 7, 9]

const housesFor = (total: number) => Math.max(total, 3)

const shotFor = ({ phase, index, total }: SceneProps): Shot => {
  if (phase === 'cover') return { x: -380, y: -178, z: 0.5 }
  if (phase === 'finale') return { x: housesFor(total) * HOUSE - 60, y: -196, z: 0.46 }

  return { x: index * HOUSE, y: -116, z: 0.55 }
}

export function StreetScene(props: SceneProps) {
  const { total, index, phase, seed } = props
  const shot = shotFor(props)
  const houses = housesFor(total)
  const end = houses * HOUSE
  const lit = phase === 'cover' ? -1 : phase === 'finale' ? houses : index
  const night = between(progressOf(props), 0.1, 0.85)
  const lives = shuffleWith([...LIVES.keys()], seededRandom(seed + 101))

  return (
    <>
      <Sky night={night} />

      <Layer shot={shot} depth={0.06} box={{ x: -1800, y: -400, w: end * 0.06 + 3700, h: 900 }}>
        <Repeat every={1500} from={-1500} to={end * 0.06 + 1700}>
          <Hills far />
        </Repeat>
      </Layer>
      <Layer shot={shot} depth={0.16} box={{ x: -1800, y: -400, w: end * 0.16 + 3700, h: 900 }}>
        <Repeat every={1500} from={-1500} to={end * 0.16 + 1700}>
          <Hills />
        </Repeat>
      </Layer>

      <Layer shot={shot} box={{ x: -1900, y: -900, w: end + 3700, h: 1400 }}>
        <Ground to={end + 1800} />
        <Bus gone={phase !== 'cover'} />
        {Array.from({ length: houses }, (_, at) => (
          <House
            key={at}
            at={at}
            lives={lives}
            lit={at <= lit}
            alive={phase !== 'step' || Math.abs(at - index) <= 1}
          />
        ))}
        <Supper x={end + 40} lit={phase === 'finale'} />
      </Layer>
    </>
  )
}

/* ----------------------------------------------------------------------- outside --- */

function Sky({ night }: { night: number }) {
  return (
    <svg className="stage-sky" viewBox="0 0 1000 400" preserveAspectRatio="xMidYMid slice">
      <rect width="1000" height="400" fill="#2a1a52" />
      <path d="M0 130Q240 100 500 122T1000 106V400H0z" fill="#352263" />
      <path d="M0 206Q260 178 520 200T1000 186V400H0z" fill="#432c76" />
      <Stars />
      <g className="stage-dawn" style={{ opacity: 1 - night }}>
        <rect width="1000" height="400" fill="#6d3f8a" />
        <path d="M0 70Q240 40 500 62T1000 48V400H0z" fill="#a04f86" />
        <path d="M0 130Q260 102 520 124T1000 110V400H0z" fill="#e0706f" />
        <path d="M0 186Q260 160 520 180T1000 168V400H0z" fill="#ffae74" />
      </g>
      <g className="stage-moon" style={{ transform: `translateY(${(1 - night) * 190}px)` }}>
        <circle cx="820" cy="96" r="38" fill="#fff1c9" />
        <circle cx="808" cy="86" r="7" fill="#f3dfa6" />
        <circle cx="832" cy="106" r="9" fill="#f3dfa6" />
      </g>
    </svg>
  )
}

/** Hills with somebody at home on them. 1500 wide, and the same height at both ends. */
const Hills = memo(function Hills({ far }: { far?: boolean }) {
  const home = (x: number, y: number, size = 1) => (
    <g key={x} transform={`translate(${x} ${y}) scale(${size})`}>
      <path d="M-13 6v-20L0 -26l13 12v20z" fill={far ? '#6a4590' : '#4d3174'} />
      <path d="M-4 -10h8v8h-8z" fill={GLOW} />
    </g>
  )

  return far ? (
    <g>
      <path
        d="M0 -40C140 -80 260 -100 400 -84S640 -30 800 -46 1080 -112 1220 -92 1420 -34 1501 -40V420H0z"
        fill="#7a529f"
      />
      {[
        [210, -88],
        [330, -90],
        [365, -88],
        [900, -56],
        [1100, -98],
        [1180, -96],
      ].map(([x = 0, y = 0]) => home(x, y, 0.8))}
    </g>
  ) : (
    <g>
      <path
        d="M0 -8C160 -40 300 -62 460 -44S760 14 920 -4 1200 -60 1340 -42 1460 -10 1501 -8V420H0z"
        fill="#5d3b86"
      />
      {[
        [280, -52],
        [420, -46],
        [700, -8],
        [1040, -30],
        [1170, -48],
        [1290, -46],
      ].map(([x = 0, y = 0]) => home(x, y))}
      {[150, 340, 560, 610, 980, 1240, 1380].map((x, i) => (
        <Tree
          key={x}
          x={x}
          y={[-32, -54, -26, -16, -16, -50, -34][i] ?? 0}
          size={0.9}
          thin={i % 2 === 0}
          tone="#4a2e72"
          shade="#412765"
          trunk="#412765"
        />
      ))}
    </g>
  )
})

const Ground = memo(function Ground({ to }: { to: number }) {
  const w = to + 1900

  return (
    <g>
      <rect x="-1900" y="-10" width={w} height="60" fill={LEAF} />
      <rect x="-1900" y="22" width={w} height="34" fill="#d3bfe0" />
      <Repeat every={90} from={-1900} to={to}>
        <path d="M0 22l-10 34" stroke="#bda5cd" strokeWidth="3" />
      </Repeat>
      <rect x="-1900" y="54" width={w} height="8" fill="#eadff0" />
      <rect x="-1900" y="62" width={w} height="420" fill="#4a3163" />
      <Repeat every={200} from={-1900} to={to}>
        <rect x="20" y="112" width="100" height="7" rx="3.5" fill="#7d6199" />
      </Repeat>
    </g>
  )
})

/* -------------------------------------------------------------------- the houses --- */

const House = memo(function House({
  at,
  lives,
  lit,
  alive,
}: {
  at: number
  lives: number[]
  lit: boolean
  alive: boolean
}) {
  const kind = KINDS[at % KINDS.length] ?? 'cottage'
  const paint = PAINTS[(at * 5) % PAINTS.length] ?? PAINTS[0]
  const round = Math.floor(at / KINDS.length)
  // Where in the pack this house starts, so nobody lives at two addresses.
  const dealt = round * 9 + (DEALT[at % KINDS.length] ?? 0)

  const room = (nth: number, x: number, y: number, late = 0): ReactNode => {
    const life = LIVES[lives[(dealt + nth) % lives.length] ?? 0]
    const light = LIGHT[(at + nth) % LIGHT.length] ?? LIGHT[0]

    return life ? (
      <Pane
        x={x}
        y={y}
        r={kind === 'treehouse' ? 40 : 6}
        at={late}
        glazing={GLAZING}
        wall={light.wall}
      >
        {life({ ink: INK, pop: light.pop, pale: light.pale })}
      </Pane>
    ) : null
  }

  return (
    <g
      className="stage-floor"
      data-lit={lit || undefined}
      data-still={!alive || undefined}
      transform={`translate(${at * HOUSE} 0)`}
    >
      {kind === 'cottage' ? (
        <Cottage paint={paint} attic={at % 2 === 0}>
          {room(0, -148, -132)}
          {room(1, 64, -132, 2)}
        </Cottage>
      ) : kind === 'tall' ? (
        <Tall
          paint={paint}
          kitchen={ROOMS_TALL[round % ROOMS_TALL.length]}
          light={LIGHT[at % LIGHT.length] ?? LIGHT[0]}
        >
          {room(0, -106, -276, 2)}
          {room(1, 22, -276, 3)}
        </Tall>
      ) : kind === 'bungalow' ? (
        <Bungalow
          paint={paint}
          parlour={ROOMS_WIDE[Math.floor(at / 4) % ROOMS_WIDE.length]}
          light={LIGHT[at % LIGHT.length] ?? LIGHT[0]}
        />
      ) : (
        <Treehouse>{room(0, -42, -252)}</Treehouse>
      )}

      <Fence at={at} />
    </g>
  )
})

/** A front door with a lamp over it, which goes on first. */
function Door({ x, tone }: { x: number; tone: string }) {
  return (
    <g transform={`translate(${x} 0)`}>
      <path d="M-34 0v-108h68V0z" fill={CREAM} />
      <path d="M-27 0v-101h54V0z" fill={tone} />
      <rect x="-17" y="-91" width="34" height="30" rx="3" fill={GLAZING.glass} />
      <rect className="stage-room" x="-17" y="-91" width="34" height="30" rx="3" fill="#ffd37a" />
      <circle cx="17" cy="-46" r="3.4" fill={INK} />
      <path d="M-44 0h88v8h-88z" fill="#eadff0" />
      <path d="M-10 -122h20v8h-20z" fill={INK} />
      <path className="stage-bulb" d="M-8 -114h16l4 10h-24z" />
    </g>
  )
}

function Smoke({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`} fill="#fff" opacity="0.55">
      <circle className="stage-puff" r="9" />
      <circle className="stage-puff" r="12" cx="8" style={{ animationDelay: '-1600ms' }} />
      <circle className="stage-puff" r="8" cx="2" style={{ animationDelay: '-3200ms' }} />
    </g>
  )
}

function Cottage({
  paint,
  attic,
  children,
}: {
  paint: Paint
  attic: boolean
  children: ReactNode
}) {
  return (
    <g>
      <path d="M96 -296h36v90H96z" fill={paint.side} />
      <path d="M90 -302h48v12H90z" fill={CREAM} />
      <g className="stage-room">
        <Smoke x={114} y={-318} />
      </g>
      <path d="M-166 0v-156L0 -290l166 134V0z" fill={paint.wall} />
      <path d="M134 0v-182l32 26V0z" fill={paint.side} />
      <path d="M0 -318L-204 -152l16 18L0 -286l188 152 16 -18z" fill={paint.roof} />
      <Pane
        x={-28}
        y={-226}
        w={56}
        h={56}
        r={28}
        at={4}
        view="0 0 56 56"
        glazing={GLAZING}
        wall="#ffd37a"
      >
        {attic ? (
          <>
            {/* Somebody is looking at the other end of the sky. */}
            <circle cx="17" cy="30" r="7" fill={INK} />
            <path d="M8 56q0-18 10-18t10 18z" fill="#c8385f" />
            <path d="M22 30L44 16" stroke={INK} strokeWidth="7" strokeLinecap="round" />
            <path d="M34 24l-4 32M34 24l8 32" stroke={INK} strokeWidth="2.6" />
          </>
        ) : (
          <>
            <path d="M14 56q-2-20 8-26-5-7-3-17l7 6q4-2 8 0l7-6q2 10-3 17 10 6 8 26z" fill={INK} />
            <circle cx="24" cy="28" r="1.8" fill={GLOW} />
            <circle cx="33" cy="28" r="1.8" fill={GLOW} />
          </>
        )}
      </Pane>
      {children}
      <path d="M-160 -18h108v12h-108zM52 -18h108v12H52z" fill={paint.roof} />
      <path
        d="M-156 -18q6 -14 16 -8 4 -12 16 -5 8 -12 18 -1 12 -8 18 4 10 -4 14 10zM56 -18q6 -14 16 -8 4 -12 16 -5 8 -12 18 -1 12 -8 18 4 10 -4 14 10z"
        fill={LEAF_DARK}
      />
      <Door x={0} tone={paint.door} />
    </g>
  )
}

function Tall({
  paint,
  kitchen,
  light,
  children,
}: {
  paint: Paint
  kitchen?: (paint: { ink: string; pop: string; pale: string }) => ReactNode
  light: (typeof LIGHT)[number]
  children: ReactNode
}) {
  return (
    <g>
      <path d="M-134 0v-316h30v-34h32v-32h36v-28h72v28h36v32h32v34h30V0z" fill={paint.wall} />
      <path d="M104 0v-316h30V0z" fill={paint.side} />
      <path
        d="M-140 -322h42v10h-42zM-110 -356h42v10h-42zM-78 -388h46v10h-46zM-42 -416h84v10h-84zM32 -388h46v10H32zM68 -356h42v10H68zM98 -322h42v10H98z"
        fill={CREAM}
      />
      <path d="M-134 -150h268v9h-268z" fill={CREAM} />
      {children}
      <Pane
        x={-22}
        y={-126}
        w={126}
        r={6}
        at={1}
        view="0 0 126 104"
        glazing={GLAZING}
        wall={light.wall}
      >
        {kitchen?.({ ink: INK, pop: light.pop, pale: light.pale })}
      </Pane>
      <Door x={-80} tone={paint.door} />
    </g>
  )
}

function Bungalow({
  paint,
  parlour,
  light,
}: {
  paint: Paint
  parlour?: (paint: { ink: string; pop: string; pale: string }) => ReactNode
  light: (typeof LIGHT)[number]
}) {
  return (
    <g>
      <path d="M-140 -270h34v80h-34z" fill={paint.side} />
      <path d="M-146 -276h46v12h-46z" fill={CREAM} />
      <g className="stage-room">
        <Smoke x={-122} y={-292} />
      </g>
      <path d="M-172 0v-144h344V0z" fill={paint.wall} />
      <path d="M146 0v-144h26V0z" fill={paint.side} />
      <path d="M-206 -138l58 -84h296l58 84z" fill={paint.roof} />
      <path d="M-206 -138h412v10h-412z" fill={INK} opacity="0.35" />
      <path
        d="M36 -222v-40M18 -250h36M24 -262h24"
        stroke={INK}
        strokeWidth="5"
        strokeLinecap="round"
      />
      <Pane
        x={-154}
        y={-120}
        w={204}
        h={96}
        r={6}
        at={1}
        view="0 0 204 96"
        glazing={GLAZING}
        wall={light.wall}
      >
        {parlour?.({ ink: INK, pop: light.pop, pale: light.pale })}
      </Pane>
      <Door x={110} tone={paint.door} />
    </g>
  )
}

function Treehouse({ children }: { children: ReactNode }) {
  return (
    <g>
      <circle cx="-112" cy="-300" r="86" fill={LEAF_DARK} />
      <circle cx="108" cy="-310" r="96" fill={LEAF_DARK} />
      <path
        d="M-34 0q10 -70 0 -140h68q-10 70 0 140zM-20 -130L-92 -240l14 -8L4 -146zM16 -130L88 -238l-14 -8L-6 -146z"
        fill="#6b4530"
      />
      <path d="M10 0q-6 -70 2 -140h22q-10 70 0 140z" fill="#573524" />
      <path d="M-104 -140h208v12h-208z" fill="#8a5a3c" />
      <path d="M-88 -140v-126H88v126z" fill="#c98a55" />
      <path d="M-88 -240H88M-88 -214H88M-88 -188H88M-88 -162H88" stroke="#b27745" strokeWidth="3" />
      <path d="M-112 -258L0 -342l112 84z" fill="#8c3a52" />
      {children}
      <circle cx="-20" cy="-384" r="70" fill={LEAF} />
      <circle cx="64" cy="-376" r="56" fill={LEAF} />
      <circle cx="-150" cy="-330" r="44" fill={LEAF} />
      <circle cx="160" cy="-338" r="50" fill={LEAF} />

      {/* The front door. */}
      <path
        d="M-66 0L-54 -140M-40 0L-28 -140"
        stroke="#8a5a3c"
        strokeWidth="6"
        strokeLinecap="round"
      />
      <path
        d="M-64 -20h26M-62 -44h26M-60 -68h26M-58 -92h26M-56 -116h26"
        stroke="#8a5a3c"
        strokeWidth="5"
        strokeLinecap="round"
      />
      <g className="stage-swinging">
        <path d="M92 -134v96" stroke={INK} strokeWidth="3" />
        <circle cx="92" cy="-22" r="19" fill="none" stroke={INK} strokeWidth="9" />
        <g className="stage-room">
          <path d="M84 -58q9 -5 18 0l2 32H82z" fill="#f2bb45" />
          <circle cx="92" cy="-72" r="12" fill={INK} />
          <path d="M80 -78q-8 -12 -3 -17 6 4 9 11z" fill={INK} />
          <path
            d="M88 -28l18 14 12 -6M98 -50l-6 -22"
            stroke={INK}
            strokeWidth="7"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
        </g>
      </g>
    </g>
  )
}

/** What there is between one house and the next. */
function Fence({ at }: { at: number }) {
  return (
    <g transform={`translate(${HOUSE / 2} 0)`}>
      {at % 4 === 1 ? (
        <>
          <Tree x={0} y={2} size={3} tone={LEAF} shade={LEAF_DARK} trunk="#6b4530" />
          <path d="M-30 6q4 -18 14 -10 6 -14 16 0 8 -12 18 0 10 -6 12 10z" fill={LEAF_DARK} />
        </>
      ) : (
        <path
          d="M-34 4v-44l7 -8 7 8V4zM-14 4v-44l7 -8 7 8V4zM6 4v-44l7 -8 7 8V4zM26 4v-44l7 -8 7 8V4zM-38 -32h82v7h-82zM-38 -14h82v7h-82z"
          fill={CREAM}
        />
      )}
      {at % 4 === 0 ? (
        // On patrol.
        <g>
          <path
            className="stage-tail"
            d="M24 -56q22 -2 20 -26"
            stroke={INK}
            strokeWidth="6"
            strokeLinecap="round"
            fill="none"
          />
          <path d="M-14 -50q-2 -14 12 -14h16q14 0 12 14z" fill={INK} />
          <path
            d="M-24 -56q-6 -10 -4 -22l9 7q5 -2 10 0l9 -7q3 12 -4 22 0 8 -10 8t-10 -8z"
            fill={INK}
          />
          <circle cx="-18" cy="-61" r="2" fill={GLOW} />
          <circle cx="-9" cy="-61" r="2" fill={GLOW} />
        </g>
      ) : null}
      {at % 4 === 2 ? (
        <>
          <path d="M-4 6v-190h8V6z" fill={INK} />
          <path d="M-20 -184h40l-7 -13h-26z" fill={INK} />
          <path className="stage-bulb" d="M-16 -184h32l-5 28h-22z" />
          <g className="stage-room">
            <path d="M-14 -156L-74 6H74L14 -156z" fill={GLOW} opacity="0.16" />
          </g>
        </>
      ) : null}
      {at % 4 === 3 ? (
        <>
          <path d="M-44 6v-40l24 -24 24 24v40z" fill="#d8553f" />
          <path d="M-52 -30l32 -32 32 32 -6 6 -26 -26 -26 26z" fill="#8c3a52" />
          <path d="M-32 6v-18a12 12 0 0 1 24 0V6z" fill={INK} />
          <circle cx="-24" cy="-10" r="1.8" fill={GLOW} />
          <circle cx="-16" cy="-10" r="1.8" fill={GLOW} />
        </>
      ) : null}
    </g>
  )
}

/* ----------------------------------------------------------- the beginning and the end --- */

/** The last bus. It leaves as soon as everybody is off it. */
const Bus = memo(function Bus({ gone }: { gone: boolean }) {
  return (
    <g>
      <g transform="translate(-900 0)">
        <Tree x={0} y={4} size={4.6} tone={LEAF} shade={LEAF_DARK} trunk="#6b4530" />
        <Tree x={-180} y={4} size={3.6} tone={LEAF_DARK} shade="#32634b" trunk="#573524" />
      </g>
      <g transform="translate(-300 14)">
        <path d="M-4 0v-168h8V0z" fill={INK} />
        <circle cy="-186" r="28" fill="#d8553f" />
        <circle cy="-186" r="21" fill={CREAM} />
        <path d="M-12 -196h24v16h-24zM-9 -180h5v5h-5zM4 -180h5v5H4z" fill={INK} />
      </g>

      <g className="stage-leaves" data-gone={gone || undefined}>
        <g transform="translate(-610 60)">
          <path d="M-236 -26v-160q0 -26 26 -26h388q44 0 54 60l8 66v60z" fill="#f2bb45" />
          <path d="M-236 -26v-34h476v34z" fill="#dba22c" />
          <path d="M-236 -84h474l2 10h-476z" fill={CREAM} />
          <rect x="-212" y="-188" width="76" height="72" rx="8" fill="#ffe3a4" />
          <rect x="-124" y="-188" width="76" height="72" rx="8" fill="#ffe3a4" />
          <rect x="-36" y="-188" width="76" height="72" rx="8" fill="#ffe3a4" />
          <path d="M62 -188h60v160H62z" fill="#8a57a6" />
          <path d="M68 -182h21v94H68zM95 -182h21v94H95z" fill="#ffe3a4" />
          <path d="M140 -188h38q24 0 32 42l5 30h-75z" fill="#ffe3a4" />
          {/* Those who live further on. */}
          <circle cx="-176" cy="-140" r="14" fill={INK} />
          <path d="M-200 -116q0 -14 24 -14t24 14z" fill="#c8385f" />
          <path d="M-190 -144q-2 -14 14 -14t14 12z" fill={INK} />
          <circle cx="-90" cy="-138" r="12" fill={INK} />
          <path d="M-110 -116q0 -12 20 -12t20 12z" fill="#2f7f86" />
          <path
            d="M-100 -146l-6 -12M-80 -146l6 -12"
            stroke={INK}
            strokeWidth="6"
            strokeLinecap="round"
          />
          <circle cx="172" cy="-142" r="13" fill={INK} />
          <path d="M157 -146h32l-6 -10h-20z" fill="#d8553f" />
          <path d="M152 -116q0 -12 20 -12t20 12z" fill={INK} />
          <rect x="-206" y="-248" width="300" height="42" rx="8" fill={INK} />
          <text
            x="-56"
            y="-217"
            textAnchor="middle"
            className="stage-sign"
            fontSize="29"
            fill={GLOW}
          >
            24 HOME
          </text>
          {[-150, 150].map((x) => (
            <g key={x} transform={`translate(${x} -22)`}>
              <circle r="32" fill={INK} />
              <circle r="14" fill="#d3bfe0" />
            </g>
          ))}
          <circle cx="230" cy="-62" r="9" fill="#fff6d8" />
        </g>
      </g>

      {/* First off. */}
      <g transform="translate(-208 18)">
        <path d="M-8 -54l-10 50M8 -54l12 48" stroke={INK} strokeWidth="11" strokeLinecap="round" />
        <path d="M-18 -104q18 -10 36 0l4 54h-44z" fill="#d8553f" />
        <path d="M-32 -98h18v38h-18q-6 0 -6 -8v-22q0 -8 6 -8z" fill="#2f7f86" />
        <circle cx="2" cy="-122" r="16" fill={INK} />
        <path d="M-16 -124q0 -18 18 -18t18 14h12v5h-30z" fill={GLOW} />
        <g className="stage-waving">
          <path d="M12 -92L40 -126" stroke={INK} strokeWidth="9" strokeLinecap="round" />
        </g>
      </g>
    </g>
  )
})

/** Everybody brought something. */
const Supper = memo(function Supper({ x, lit }: { x: number; lit: boolean }) {
  const guest = (gx: number, wear: string, hair: ReactNode, arm: string) => (
    <g key={gx} transform={`translate(${gx} 0)`}>
      <path d="M-22 -66q0 -46 22 -46t22 46z" fill={wear} />
      <path d="M-6 -122h12v14H-6z" fill={INK} />
      <circle cy="-134" r="17" fill={INK} />
      {hair}
      <path
        d="M-6 -129q6 5 12 0"
        stroke={CREAM}
        strokeWidth="2.8"
        strokeLinecap="round"
        fill="none"
      />
      <path
        d={arm}
        stroke={INK}
        strokeWidth="9"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
    </g>
  )

  return (
    <g transform={`translate(${x} 0)`} className="stage-floor" data-lit={lit || undefined}>
      <path d="M520 10q16 -120 -6 -230h70q-20 110 0 230z" fill="#6b4530" />
      <path d="M556 10q-10 -120 2 -230h26q-20 110 0 230z" fill="#573524" />
      <circle cx="440" cy="-330" r="120" fill={LEAF_DARK} />
      <circle cx="650" cy="-340" r="130" fill={LEAF_DARK} />
      <circle cx="540" cy="-420" r="140" fill={LEAF} />
      <circle cx="400" cy="-400" r="80" fill={LEAF} />
      <circle cx="690" cy="-420" r="86" fill={LEAF} />

      <path
        d="M-60 -250Q120 -150 300 -250Q400 -190 500 -270"
        stroke={INK}
        strokeWidth="4"
        fill="none"
      />
      <path d="M-64 6v-262h8V6z" fill={INK} />
      {[
        [-20, -232],
        [34, -212],
        [92, -202],
        [150, -202],
        [208, -212],
        [260, -230],
        [340, -234],
        [394, -226],
        [448, -240],
      ].map(([bx = 0, by = 0], i) => (
        <circle
          key={bx}
          className="stage-bulb"
          style={{ transitionDelay: `${300 + i * 80}ms` }}
          cx={bx}
          cy={by + 12}
          r="10"
        />
      ))}

      {guest(
        10,
        '#c8385f',
        <path
          d="M-18 -132q-4 -24 18 -24t18 24q4 16 -2 26 -6 -4 -6 -26 -14 2 -22 -4 0 18 -4 30 -8 -8 -2 -26z"
          fill={INK}
        />,
        'M18 -96l22 -10 4 -22',
      )}
      {guest(
        92,
        '#2f7f86',
        <path d="M-17 -136q0 -20 17 -20t17 18q-14 -8 -34 2z" fill="#eadff0" />,
        'M-18 -96l-18 14',
      )}
      {guest(
        250,
        '#f2bb45',
        <path
          d="M-18 -138q2 -18 18 -18t18 18q-16 -6 -36 0zM-20 -146q-10 -10 -4 -16 8 0 10 10zM20 -146q10 -10 4 -16 -8 0 -10 10z"
          fill={INK}
        />,
        'M18 -96l24 -14 -4 -20',
      )}
      {guest(
        334,
        '#8a57a6',
        <>
          <path d="M-18 -138h36q-2 -18 -18 -18t-18 18z" fill="#d8553f" />
          <path d="M-24 -138h48v5h-48z" fill="#d8553f" />
        </>,
        'M-18 -96l-22 12',
      )}

      {/* The table. */}
      <path d="M-46 -76h436v12h-436z" fill={CREAM} />
      <path
        d="M-40 -64h424v22q-14 14 -26 2 -14 14 -27 0 -13 14 -27 0 -13 14 -26 0 -14 14 -27 0 -13 14 -27 0 -13 14 -26 0 -14 14 -27 0 -13 14 -27 0 -13 14 -26 0 -14 14 -27 0 -13 14 -27 0 -13 14 -26 0 -14 14 -27 0 -13 12 -26 -2 -13 12 -25 -2z"
        fill="#d8553f"
      />
      <path d="M-26 -40V8M370 -40V8" stroke={INK} strokeWidth="9" strokeLinecap="round" />
      <path d="M134 -76q4 -30 36 -30t36 30z" fill="#c98a55" />
      <path
        className="stage-note"
        d="M156 -116q-8 -8 0 -16M172 -116q-8 -8 0 -16M188 -116q-8 -8 0 -16"
        stroke={CREAM}
        strokeWidth="4"
        strokeLinecap="round"
        fill="none"
      />
      <path d="M38 -128l12 0 -3 14h-6z" fill={CREAM} />
      <path d="M284 -130l14 0 -3 15h-8z" fill={CREAM} />
      <path d="M-10 -76v-26h16v26zM300 -76q0 -14 18 -14t18 14z" fill="#86b98f" />
      <path d="M220 -76v-30h7v30zM222 -120q6 8 1.5 13 -6 -5 -1.5 -13z" fill={GLOW} />

      {/* And somebody who brought nothing. */}
      <g transform="translate(450 8)">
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
