import { memo } from 'react'
import { seededRandom, shuffleWith } from '@/lib/random'
import { between, Layer, progressOf, type SceneProps, type Shot } from './camera'
import { boathouse, LANDINGS, Seal, type Room } from './landings'
import { Skyline, Stars } from './town'

/**
 * A lighthouse with its side taken off, one landing to a step. The lesson starts at the
 * water as the sun goes down; every step pulls the basket up to the next room and lights its
 * lamp; when the last of them is done it is dark, and the great light comes on.
 */

const FLOOR = 150
/** Half the width of the tower, at its foot and under the gallery. */
const FOOT = 236
const NECK = 178
/** Where the rope hangs, clear of the wall all the way up. */
const ROPE = 288

const INK = '#10233f'
const CREAM = '#fff4e3'
const SHADE = '#e9d7bd'
const RED = '#e2483d'
const RED_DARK = '#c23329'
const DARK = '#1c3d63'

const ROOMS = [
  { wall: '#ffd37a', pop: '#0f8a8c', pale: '#fff6de' },
  { wall: '#ffc596', pop: '#2c57c9', pale: '#fff3e2' },
  { wall: '#ffe2a6', pop: '#d8432f', pale: '#fffaf0' },
  { wall: '#bfe6df', pop: '#c8385f', pale: '#f3fffb' },
  { wall: '#ffd0b8', pop: '#17686b', pale: '#fff5ec' },
] as const

const landingsFor = (total: number) => Math.max(total, 4)
/** From the water it looks like any lighthouse. How high it is, one finds out inside. */
const POSTER = 3

const shotFor = ({ phase, index, total }: SceneProps): Shot => {
  if (phase === 'cover') return { x: 40, y: -345, z: 0.355 }
  if (phase === 'finale') return { x: 0, y: -(landingsFor(total) * FLOOR + 64), z: 0.62 }

  return { x: 0, y: -(index * FLOOR + FLOOR / 2), z: 1 }
}

export function LighthouseScene(props: SceneProps) {
  const { total, index, phase, seed } = props
  const shot = shotFor(props)
  const landings = landingsFor(total)
  const height = landings * FLOOR
  const top = phase === 'cover' ? POSTER * FLOOR : height
  const climbed = progressOf(props)
  const night = between(climbed, 0.12, 0.62)
  const lit = phase === 'cover' ? -1 : phase === 'finale' ? landings : index
  const deck = shuffleWith([...LANDINGS.keys()], seededRandom(seed + 31))
  const half = (level: number) => FOOT + ((NECK - FOOT) * level) / landings

  return (
    <>
      <Sky night={night} />

      {/* The horizon comes down very slowly: it is a long way off. */}
      <Layer
        shot={{ ...shot, y: shot.y + FLOOR / 2 }}
        depth={58 / height}
        box={{ x: -1100, y: -300, w: 2200, h: 900 }}
      >
        <Bay
          seed={seed}
          night={night}
          sunk={between(climbed, 0, 0.5)}
          answered={phase === 'finale'}
        />
      </Layer>

      <Layer shot={shot} depth={0.62} box={{ x: -1000, y: -height, w: 2000, h: height + 500 }}>
        <Air top={height * 0.62} seed={seed} />
      </Layer>

      <Layer shot={shot} box={{ x: -1500, y: -(height + 420), w: 3000, h: height + 420 + 520 }}>
        <Beam y={-(top + 118)} on={phase === 'finale'} />
        <Top y={-top} on={phase === 'finale'} />
        {Array.from({ length: landings }, (_, level) => (
          <Landing
            key={level}
            level={level}
            low={half(level)}
            high={half(level + 1)}
            room={
              level === 0
                ? boathouse
                : (LANDINGS[deck[(level - 1) % deck.length] ?? 0] ?? boathouse)
            }
            lit={level <= lit}
            hidden={phase === 'cover' && level >= POSTER}
            alive={phase !== 'step' || Math.abs(level - index) <= 1}
          />
        ))}
        <Basket
          y={phase === 'cover' ? 0 : phase === 'finale' ? height + 4 : index * FLOOR + 34}
          top={top}
        />
        <Rocks />
      </Layer>
    </>
  )
}

/* ----------------------------------------------------------------------- sky --- */

function Sky({ night }: { night: number }) {
  return (
    <svg className="stage-sky" viewBox="0 0 1000 400" preserveAspectRatio="xMidYMid slice">
      <rect width="1000" height="400" fill="#f2805f" />
      <path d="M0 96Q240 70 500 92T1000 78V400H0z" fill="#f89a66" />
      <path d="M0 168Q260 142 520 164T1000 150V400H0z" fill="#ffb673" />
      <path d="M0 232Q280 212 540 230T1000 220V400H0z" fill="#ffd08c" />
      <g className="stage-dawn" style={{ opacity: night }}>
        <rect width="1000" height="400" fill="#0f1f4b" />
        <path d="M0 150Q240 120 500 142T1000 126V400H0z" fill="#152a5e" />
        <path d="M0 236Q260 212 520 232T1000 220V400H0z" fill="#1d3874" />
        <Stars />
      </g>
      <g
        className="stage-moon"
        style={{ transform: `translateY(${(1 - night) * 210}px)`, opacity: night }}
      >
        <circle cx="838" cy="92" r="34" fill="#fff1c9" />
        <circle cx="828" cy="84" r="6" fill="#f3dfa6" />
        <circle cx="848" cy="102" r="8.500" fill="#f3dfa6" />
        <circle cx="848" cy="76" r="3.500" fill="#f3dfa6" />
      </g>
    </svg>
  )
}

/** The water, the sun going into it, and a town on the other side. */
function Bay({
  seed,
  night,
  sunk,
  answered,
}: {
  seed: number
  night: number
  sunk: number
  answered: boolean
}) {
  return (
    <g>
      <g className="stage-sun" style={{ transform: `translateY(${sunk * 170}px)` }}>
        <circle cx="-330" cy="-14" r="92" fill="#fff0c2" opacity="0.4" />
        <circle cx="-330" cy="-14" r="64" fill="#fff0c2" />
      </g>

      <g transform="translate(0 12) scale(0.3)">
        <Skyline
          seed={seed + 3}
          tone="#31508a"
          light="#ffd37a"
          from={1180}
          to={3700}
          tall={210}
          awake={0.3}
        />
      </g>
      {/* The hospital. There is always somebody awake in a hospital. */}
      <g transform="translate(372 12)">
        <path d="M-26 0v-78h52V0z" fill="#3f63a3" />
        <path d="M-6 -90h12v12H-6z" fill="#3f63a3" />
        <path d="M-2 -88h4v3h3v4h-3v3h-4v-3h-3v-4h3z" fill={CREAM} />
        <g fill="#ffd37a" opacity="0.65">
          <path d="M-18 -66h7v9h-7zM11 -66h7v9h-7zM-3 -48h7v9h-7zM-18 -30h7v9h-7zM11 -30h7v9h-7zM11 -48h7v9h-7z" />
        </g>
        <g className="stage-far-lamp" data-on={answered || undefined}>
          <circle cx="0.500" cy="-61" r="22" fill="#fff3b8" opacity="0.35" />
          <path d="M-5 -68h11v14H-5z" fill="#fffbe0" />
        </g>
      </g>

      <path d="M-1100 10h2200v600h-2200z" fill="#1c8a99" />
      <path d="M-1100 38h2200v600h-2200z" fill="#167a8c" />
      <path d="M-1100 84h2200v600h-2200z" fill="#11687c" />
      <g fill="#ffd9a0" style={{ opacity: 1 - sunk }} className="stage-dawn">
        <rect x="-386" y="16" width="112" height="5" rx="2.500" />
        <rect x="-366" y="27" width="84" height="5" rx="2.500" />
        <rect x="-376" y="42" width="70" height="5" rx="2.500" />
        <rect x="-352" y="56" width="58" height="5" rx="2.500" />
      </g>
      <g className="stage-dawn" style={{ opacity: night }}>
        <path d="M-1100 10h2200v600h-2200z" fill="#17386c" />
        <path d="M-1100 38h2200v600h-2200z" fill="#132f5e" />
        <path d="M-1100 84h2200v600h-2200z" fill="#0f2650" />
        <g fill="#fff1c9" opacity="0.7">
          <rect x="300" y="17" width="70" height="3.500" rx="1.700" />
          <rect x="318" y="28" width="46" height="3.500" rx="1.700" />
        </g>
      </g>
      <path
        d="M-520 30h46M-240 52h60M-120 26h40M150 48h52M260 30h38M420 58h60M-420 74h54M90 76h40"
        stroke="#8fd0d6"
        strokeWidth="3"
        strokeLinecap="round"
        opacity="0.5"
      />

      <g transform="translate(-392 26)">
        <g className="stage-afloat">
          <path d="M-30 0h60q-6 15 -17 15h-28q-10 0 -15 -15z" fill={RED} />
          <path d="M-2 -5v-62l36 60z" fill={CREAM} />
          <path d="M-7 -9v-48l-22 44z" fill="#ffc845" />
        </g>
      </g>
    </g>
  )
}

/** What there is to pass on the way up. */
const Air = memo(function Air({ top, seed }: { top: number; seed: number }) {
  const rand = seededRandom(seed + 77)
  const clouds = Array.from({ length: Math.ceil(top / 105) }, (_, at) => ({
    side: at % 2 ? 1 : -1,
    x: 330 + rand() * 130,
    y: -150 - at * 105,
    size: 0.7 + rand() * 0.6,
  }))

  return (
    <g>
      <g fill="#fff1dc" opacity="0.26">
        {clouds.map((cloud) => (
          <path
            key={cloud.y}
            transform={`translate(${cloud.side * cloud.x} ${cloud.y}) scale(${cloud.size})`}
            d="M-84 0q-26 0 -26 -20t28 -20q6 -30 42 -26 14 -26 46 -18 28 6 30 34 34 -4 40 20 4 30 -34 30z"
          />
        ))}
      </g>

      {/* Somebody is taking the easy way. */}
      <g transform={`translate(-330 ${-top * 0.52})`}>
        <g className="stage-afloat" style={{ animationDuration: '4600ms' }}>
          <path d="M-44 -96q0 -50 44 -50t44 50q0 34 -32 58h-24q-32 -24 -32 -58z" fill={RED} />
          <path d="M-16 -144q16 -4 32 0 12 50 -4 106h-24q-16 -56 -4 -106z" fill={CREAM} />
          <path d="M-12 -38l3 18M12 -38l-3 18" stroke={INK} strokeWidth="2" />
          <path d="M-12 -20h24l-3 19H-9z" fill="#b9793f" />
          <circle cy="-26" r="6" fill={INK} />
          <path d="M5 -22l12 -8" stroke={INK} strokeWidth="4" strokeLinecap="round" />
        </g>
      </g>

      <g stroke={CREAM} strokeWidth="4" strokeLinecap="round" fill="none">
        {[0.2, 0.42, 0.68, 0.9].map((at, i) => (
          <path
            key={at}
            d={`M${i % 2 ? 330 : -372} ${-top * at}q9 -10 18 0 9 -10 18 0M${i % 2 ? 384 : -318} ${-top * at - 22}q7 -8 14 0 7 -8 14 0`}
          />
        ))}
      </g>
    </g>
  )
})

/* ------------------------------------------------------------------- the tower --- */

const Landing = memo(function Landing({
  level,
  low,
  high,
  room,
  lit,
  hidden,
  alive,
}: {
  level: number
  low: number
  high: number
  room: Room
  lit: boolean
  hidden: boolean
  alive: boolean
}) {
  const paint = ROOMS[(level * 2) % ROOMS.length] ?? ROOMS[0]
  const red = level % 2 === 0
  const side = level % 2 ? -1 : 1
  // The room is cut a hand's breadth inside the wall, and leans in as the wall does.
  const at = (y: number) => low + ((high - low) * y) / FLOOR
  const [floor, ceiling] = [at(14) - 26, at(136) - 26]
  const cut = `M${-floor} -14L${-ceiling} -136H${ceiling}L${floor} -14z`

  return (
    <g
      className="stage-floor"
      data-lit={lit || undefined}
      data-still={!alive || undefined}
      transform={`translate(0 ${-level * FLOOR})`}
      style={{ opacity: hidden ? 0 : undefined }}
    >
      <path
        d={`M${-low} 0.500L${-high} ${-FLOOR}H${high}L${low} 0.500z`}
        fill={red ? RED : CREAM}
      />
      <path
        d={`M${low - 20} 0.500L${high - 20} ${-FLOOR}H${high}L${low} 0.500z`}
        fill={red ? RED_DARK : SHADE}
      />
      <path d={cut} fill={DARK} stroke={INK} strokeWidth="7" strokeLinejoin="round" />
      <path d={`M${-floor + 30} -14L${-40} -136h46L${-floor + 90} -14z`} fill="#25507c" />

      <g className="stage-room" style={{ transitionDelay: '340ms' }}>
        <path d={cut} fill={paint.wall} />
        <path d={`M${-floor} -14l1 -5H${floor - 1}l1 5z`} fill={INK} opacity="0.16" />
        <path
          d={`M${side * (ceiling - 9)} -136V-14M${side * (ceiling - 25)} -136V-14`}
          stroke={INK}
          strokeWidth="4"
          opacity="0.75"
        />
        <path
          d={[-28, -44, -60, -76, -92, -108, -124]
            .map((y) => `M${side * (ceiling - 9)} ${y}H${side * (ceiling - 25)}`)
            .join('')}
          stroke={INK}
          strokeWidth="3.500"
          opacity="0.75"
        />
        <g transform={`translate(${-130 - side * 12} -132)`}>
          {room({ ink: INK, pop: paint.pop, pale: paint.pale })}
        </g>
      </g>
      <path d={cut} fill="none" stroke={INK} strokeWidth="7" strokeLinejoin="round" />
    </g>
  )
})

/** You, on your way up. */
function Basket({ y, top }: { y: number; top: number }) {
  return (
    <g transform={`translate(${ROPE} 0)`}>
      <path d={`M0 ${-top - 60}V0`} stroke={INK} strokeWidth="2.500" opacity="0.55" />
      <g className="stage-lift-cabin" style={{ transform: `translateY(${-y}px)` }}>
        <path d="M0 -92L-20 -30M0 -92L20 -30" stroke={INK} strokeWidth="2.500" />
        <circle cy="-93" r="4.500" fill={INK} />
        <path d="M-10 -50q10 -7 20 0l3 26h-26z" fill="#0f8a8c" />
        <circle cy="-61" r="10" fill={INK} />
        <path d="M-10 -63q-1 -12 10 -12t10 10q-8 -4 -13 -2 -3 6 -7 4z" fill="#6b3a1e" />
        <g className="stage-waving" style={{ transformOrigin: '100% 100%' }}>
          <path d="M-9 -44l-15 -16" stroke={INK} strokeWidth="6.500" strokeLinecap="round" />
        </g>
        <path d="M-24 -32h48l-6 32h-36z" fill="#b9793f" />
        <path d="M-27 -36h54v7h-54z" fill="#8a5427" />
        <path
          d="M-20 -22h40M-19 -12h38M-10 -29l2 29M0 -29V0M10 -29l-2 29"
          stroke="#8a5427"
          strokeWidth="2.500"
        />
      </g>
    </g>
  )
}

/** Where it stands: rock, a landing stage, and the boat you came in. */
const Rocks = memo(function Rocks() {
  return (
    <g>
      <path
        d="M-640 30L-560 4L-470 14L-392 -14L-318 -2L-258 -20L-226 4H226L262 -14L330 2L402 -20L486 8L566 -2L640 30V420H-640z"
        fill="#2a3f63"
      />
      <path
        d="M-258 -20L-226 4H40L-20 60L-180 90L-300 50zM402 -20L486 8L566 -2L520 60L420 44z"
        fill="#38517a"
      />
      <path d="M232 -4h118v9H232z" fill="#b9793f" />
      <path d="M244 5v46M336 5v46" stroke="#8a5427" strokeWidth="7" />
      <g transform="translate(-404 34)">
        <g className="stage-afloat">
          <path d="M-52 -22H52q-6 26 -26 26h-52q-20 0 -26 -26z" fill={RED} />
          <path d="M-56 -27H56v8H-56z" fill={CREAM} />
          <path d="M-18 -30L-74 -50" stroke="#b9793f" strokeWidth="5" strokeLinecap="round" />
        </g>
      </g>
      <path
        d="M-1500 34q34 -13 68 0t68 0 68 0 68 0 68 0 68 0 68 0 68 0 68 0 68 0 68 0 68 0 68 0 68 0 68 0 68 0 68 0 68 0 68 0 68 0 68 0 68 0 68 0 68 0 68 0 68 0 68 0 68 0 68 0 68 0 68 0 68 0 68 0 68 0 68 0 68 0 68 0 68 0 68 0 68 0 68 0 68 0 68 0 68 0 68 0V520H-1500z"
        fill="#125a72"
      />
      <path
        d="M-1500 58q34 -11 68 0t68 0 68 0 68 0 68 0 68 0 68 0 68 0 68 0 68 0 68 0 68 0 68 0 68 0 68 0 68 0 68 0 68 0 68 0 68 0 68 0 68 0 68 0 68 0 68 0 68 0 68 0 68 0 68 0 68 0 68 0 68 0 68 0 68 0 68 0 68 0 68 0 68 0 68 0 68 0 68 0 68 0 68 0 68 0V520H-1500z"
        fill="#0e4a61"
      />
    </g>
  )
})

/* ------------------------------------------------------------ what it is for --- */

function Beam({ y, on }: { y: number; on: boolean }) {
  return (
    <g transform={`translate(0 ${y})`} className="stage-lamp" data-on={on || undefined}>
      <g className="stage-beam">
        <path d="M0 -10L1500 -230V210L0 10z" fill="#fff3b0" opacity="0.34" />
        <path d="M0 -5L1500 -96V84L0 5z" fill="#fff8d2" opacity="0.4" />
      </g>
      <g className="stage-beam" style={{ animationDelay: '-4500ms' }}>
        <path d="M0 -10L1500 -230V210L0 10z" fill="#fff3b0" opacity="0.34" />
        <path d="M0 -5L1500 -96V84L0 5z" fill="#fff8d2" opacity="0.4" />
      </g>
    </g>
  )
}

function Top({ y, on }: { y: number; on: boolean }) {
  return (
    <g transform={`translate(0 ${y})`}>
      {/* The arm the basket hangs from. */}
      <path d="M150 -30L288 -62" stroke={INK} strokeWidth="7" strokeLinecap="round" />
      <circle cx="288" cy="-62" r="8" fill="#ffc845" stroke={INK} strokeWidth="4" />

      {/* The room with the light in it. */}
      <path d="M-84 -26h168v-26H-84z" fill={RED} />
      <path d="M64 -26h20v-26H64z" fill={RED_DARK} />
      <rect x="-78" y="-184" width="156" height="134" fill={DARK} />
      <g className="stage-lamp" data-on={on || undefined}>
        <rect x="-78" y="-184" width="156" height="134" fill="#ffe08a" />
        <circle cy="-118" r="60" fill="#fff8d2" />
      </g>
      <path d="M-22 -50h44v18h-44z" fill={INK} />
      <path d="M-34 -84q-12 -34 0 -68h68q12 34 0 68z" fill={on ? '#ffc845' : '#5d86ab'} />
      <path
        d="M-39 -102h78M-41 -118h82M-39 -134h78"
        stroke={on ? '#fff8d2' : '#8fb0cd'}
        strokeWidth="6"
      />
      <path d="M-16 -84h32v34h-32z" fill={INK} />
      <path d="M-78 -184V-50M-39 -184V-50M39 -184V-50M78 -184V-50" stroke={INK} strokeWidth="6" />
      <path d="M-94 -184q14 -66 94 -72 80 6 94 72z" fill={RED} />
      <path d="M30 -250q54 14 64 66H62q-4 -40 -32 -66z" fill={RED_DARK} />
      <rect x="-104" y="-190" width="208" height="12" rx="4" fill={CREAM} />
      <circle cy="-260" r="11" fill={CREAM} />
      <path d="M0 -268v-54" stroke={INK} strokeWidth="5" />
      <g
        className="stage-sway"
        style={{ transformOrigin: '0 -308px', animationDuration: '2600ms' }}
      >
        <path d="M-34 -308q22 -20 46 0l20 -13v26l-20 -13q-24 20 -46 0z" fill="#ffc845" />
        <circle cx="-20" cy="-311" r="2.500" fill={INK} />
      </g>

      {/* The gallery, and those who live under it. */}
      <Seal x={-128} y={-28} ink={INK}>
        <path d="M-6 -28q-12 -10 -10 -26" stroke="#55718f" strokeWidth="10" strokeLinecap="round" />
      </Seal>
      <g transform="translate(122 -28)">
        <path d="M-6 -34L-7 0M7 -34L8 0" stroke={INK} strokeWidth="9" strokeLinecap="round" />
        <path d="M-15 -62q15 -9 30 0l6 34h-42z" fill="#ffc845" />
        <path d="M-5 -73h10v12H-5z" fill={INK} />
        <circle cy="-82" r="11.500" fill={INK} />
        <path d="M8 -77q-10 3 -19 -4l-1 7q2 14 12 14 8 -3 8 -17z" fill="#fff8ea" />
        <path d="M-12 -86q0 -12 12 -12t13 12z" fill={RED} />
        <rect x="-13.500" y="-88.500" width="27" height="5" rx="2.500" fill="#fff8ea" />
        <g className="stage-waving" style={{ transformOrigin: '0% 100%' }}>
          <path d="M10 -56l16 -22" stroke={INK} strokeWidth="7.500" strokeLinecap="round" />
        </g>
        <path d="M-10 -54l-10 14" stroke={INK} strokeWidth="7.500" strokeLinecap="round" />
      </g>
      <path
        d="M-206 -62V-28M-172 -62V-28M-138 -62V-28M-104 -62V-28M104 -62V-28M138 -62V-28M172 -62V-28M206 -62V-28"
        stroke={INK}
        strokeWidth="4.500"
      />
      <path d="M-210 -62H-84M84 -62H210M-210 -46H-84M84 -46H210" stroke={INK} strokeWidth="5" />
      <rect x="-222" y="-28" width="444" height="16" rx="4" fill={CREAM} />
      <path d="M-196 -12h392l-18 13h-356z" fill={RED_DARK} />
    </g>
  )
}
