import { memo } from 'react'
import { seededRandom, shuffleWith } from '@/lib/random'
import { between, Layer, progressOf, type SceneProps, type Shot } from './camera'
import { LIVES, type Life } from './lives'
import { Skyline, Stars } from './town'

/**
 * A hotel, one floor to a step. The lesson starts on the pavement at night; every step
 * takes the lift up one floor and switches its lights on; the last one comes out on the
 * roof as the sun rises.
 */

const FLOOR = 150
const HALF = 322
const WINDOWS = 5
const PITCH = 124

const INK = '#0b2c30'
const GLASS = '#164a4e'
const FRAME = '#ffe9cd'
const WALL = '#ea6248'
const WALL_DARK = '#cf4a36'
const WALL_LIGHT = '#f47d5f'

/** The light in a room: what the wall looks like, and the one bright thing in it. */
const ROOMS = [
  { wall: '#ffd37a', pop: '#d8402f', pale: '#fff4d6' },
  { wall: '#ffc06b', pop: '#17686b', pale: '#ffeccb' },
  { wall: '#ffdf9a', pop: '#e2683f', pale: '#fffaf0' },
  { wall: '#f9c9a0', pop: '#0f7a6c', pale: '#fff0df' },
  { wall: '#ffe2ae', pop: '#c23b5a', pale: '#fff8e8' },
] as const

/** A lesson of two steps still happens in a building. */
const floorsFor = (total: number) => Math.max(total, 4)

const shotFor = ({ phase, index, total }: SceneProps): Shot => {
  if (phase === 'cover') return { x: 0, y: -222, z: 0.6 }
  if (phase === 'finale') return { x: 0, y: -(floorsFor(total) * FLOOR + 30), z: 0.62 }

  // At the door the camera looks up a little: the name over it belongs under the marks, not
  // behind them.
  return { x: 0, y: -(index * FLOOR + FLOOR / 2 + (index === 0 ? 27 : 0)), z: 1 }
}

export function HotelScene(props: SceneProps) {
  const { total, index, phase, seed } = props
  const shot = shotFor(props)
  const floors = floorsFor(total)
  const height = floors * FLOOR
  // The night gives way over the last third of the climb.
  const climbed = progressOf(props)
  const dawn = between(climbed, 0.55, 1)
  const lit = phase === 'cover' ? -1 : phase === 'finale' ? total : index

  return (
    <>
      <Sky dawn={dawn} />

      {/* However tall the hotel, its roof looks out over the same town. */}
      <Layer shot={shot} depth={190 / height} box={{ x: -1100, y: -520, w: 2200, h: 1100 }}>
        <Skyline seed={seed} tone="#12474c" light="#ffd37a" from={-1100} to={1100} tall={165} />
      </Layer>

      <Layer
        shot={shot}
        depth={Math.min(0.5, 560 / height)}
        box={{ x: -1100, y: -700, w: 2200, h: 1200 }}
      >
        <Skyline seed={seed + 7} tone="#0d3a3f" light="#ffb765" from={-1100} to={-350} tall={265} />
        <Skyline seed={seed + 13} tone="#0d3a3f" light="#ffb765" from={350} to={1100} tall={215} />
      </Layer>

      <Layer shot={shot} box={{ x: -1100, y: -(height + 420), w: 2200, h: height + 420 + 560 }}>
        <Street />
        <Facade total={floors} />
        {Array.from({ length: floors }, (_, floor) =>
          floor === 0 ? null : (
            <Floor
              key={floor}
              floor={floor}
              seed={seed}
              lit={floor <= lit}
              asleep={phase === 'cover'}
              // Only the floor being looked at is worth moving; the rest hold still.
              alive={phase !== 'step' || Math.abs(floor - index) <= 1}
            />
          ),
        )}
        <Entrance lit={lit >= 0} open={phase !== 'cover'} />
        <Roof y={-height} lit={climbed} />
      </Layer>
    </>
  )
}

/* ----------------------------------------------------------------------- sky --- */

function Sky({ dawn }: { dawn: number }) {
  return (
    <svg className="stage-sky" viewBox="0 0 1000 400" preserveAspectRatio="xMidYMid slice">
      <rect width="1000" height="400" fill="#0c383d" />
      <path d="M0 0h1000v150Q760 96 500 128T0 108z" fill="#0a2f34" />
      <Stars />

      {/* The morning, laid over the night in flat bands rather than blended into it. */}
      <g className="stage-dawn" style={{ opacity: dawn }}>
        <rect width="1000" height="400" fill="#2b8a87" />
        <path d="M0 116Q260 84 520 112T1000 98V400H0z" fill="#8fc9b4" />
        <path d="M0 176Q240 150 500 172T1000 158V400H0z" fill="#ffd9a0" />
        <path d="M0 236Q280 214 540 232T1000 222V400H0z" fill="#ffb27a" />
      </g>

      <g
        className="stage-moon"
        style={{ transform: `translateY(${dawn * 130}px)`, opacity: 1 - dawn }}
      >
        <path d="M868 40a36 36 0 1 0 24 56 30 30 0 1 1-24-56z" fill="#fff1c9" />
      </g>
      <g className="stage-sun" style={{ transform: `translateY(${(1 - dawn) * 190}px)` }}>
        <circle cx="150" cy="190" r="46" fill="#fff0c2" opacity={dawn} />
      </g>
    </svg>
  )
}

/* -------------------------------------------------------------------- the hotel --- */

const Street = memo(function Street() {
  return (
    <g>
      <rect x="-1100" y="0" width="2200" height="26" fill="#1d5a5c" />
      <rect x="-1100" y="22" width="2200" height="6" fill="#2d7472" />
      <rect x="-1100" y="28" width="2200" height="560" fill="#082327" />
      <path
        d="M-1060 84h120M-860 84h120M-660 84h120M-460 84h120M-260 84h120M-60 84h120M140 84h120M340 84h120M540 84h120M740 84h120M940 84h120"
        stroke="#2d7472"
        strokeWidth="6"
      />

      {/* A lamp and a tree either side, so the building stands in a street. */}
      {[-1, 1].map((side) => (
        <g key={side} transform={`translate(${side * 430} 0)`}>
          <path d="M-3 0v-150h6V0z" fill="#07191c" />
          <path d="M-14 -150h28l-5 -30h-18z" fill="#ffd37a" />
          <path d="M-18 -180h36l-10 -10h-16z" fill="#07191c" />
          <path d="M-14 -150L-90 0H90L14 -150z" fill="#ffd37a" opacity="0.09" />
        </g>
      ))}
      <g transform="translate(-560 0)">
        <path d="M-5 0v-70h10V0z" fill="#07191c" />
        <path d="M0 -190q46 6 46 52t-46 74q-46 -28 -46 -74t46 -52z" fill="#0f4a4a" />
        <path d="M0 -190q46 6 46 52t-46 74z" fill="#155a58" />
      </g>
      <g transform="translate(590 0)">
        <path d="M-5 0v-60h10V0z" fill="#07191c" />
        <path d="M0 -150q38 6 38 42t-38 58q-38 -22 -38 -58t38 -42z" fill="#0f4a4a" />
        <path d="M0 -150q38 6 38 42t-38 58z" fill="#155a58" />
      </g>

      {/* The taxi that brought the first guest. */}
      <g transform="translate(-316 62)">
        <path d="M-6 -6q4 -20 28 -22l16 -22h52l22 22q26 2 30 22v10H-6z" fill="#ffc53d" />
        <path d="M44 -44h20v16H33zM70 -44h17l14 16H70z" fill="#0b2c30" />
        <rect x="58" y="-58" width="20" height="8" rx="2" fill="#fff4d6" />
        <path d="M-2 -14h140" stroke="#0b2c30" strokeWidth="4" strokeDasharray="8 8" />
        <circle cx="26" cy="4" r="13" fill="#07191c" />
        <circle cx="26" cy="4" r="5" fill="#8fb5b0" />
        <circle cx="112" cy="4" r="13" fill="#07191c" />
        <circle cx="112" cy="4" r="5" fill="#8fb5b0" />
        <path d="M140 -12l110 -14v34z" fill="#fff1c9" opacity="0.16" />
      </g>
    </g>
  )
})

const Facade = memo(function Facade({ total }: { total: number }) {
  const height = total * FLOOR

  return (
    <g>
      <rect x={-HALF} y={-height} width={HALF * 2} height={height} fill={WALL} />
      {/* The side the moon does not reach. */}
      <rect x={HALF - 26} y={-height} width="26" height={height} fill={WALL_DARK} />
      <rect x={-HALF} y={-height} width="12" height={height} fill={WALL_LIGHT} />
      {Array.from({ length: total }, (_, floor) => (
        <g key={floor} transform={`translate(0 ${-(floor + 1) * FLOOR})`}>
          <rect x={-HALF - 8} y="-5" width={HALF * 2 + 16} height="10" fill={FRAME} />
          <rect x={-HALF - 8} y="5" width={HALF * 2 + 16} height="5" fill={WALL_DARK} />
        </g>
      ))}
    </g>
  )
})

const Floor = memo(function Floor({
  floor,
  seed,
  lit,
  asleep,
  alive,
}: {
  floor: number
  seed: number
  lit: boolean
  /** Before the lesson starts: dark, but for a guest or two who cannot sleep. */
  asleep: boolean
  alive: boolean
}) {
  // One shuffled pack dealt out floor by floor, so nobody turns up twice in one picture.
  const deck = shuffleWith([...LIVES.keys()], seededRandom(seed + 101))

  return (
    <g
      className="stage-floor"
      data-lit={lit || undefined}
      data-still={!alive || undefined}
      transform={`translate(0 ${-(floor + 1) * FLOOR})`}
    >
      {Array.from({ length: WINDOWS }, (_, at) => {
        const nth = (floor - 1) * WINDOWS + at
        const life = LIVES[deck[nth % deck.length] ?? 0]
        const room = ROOMS[(nth * 3 + floor) % ROOMS.length] ?? ROOMS[0]

        return life ? (
          <Window
            key={at}
            x={(at - (WINDOWS - 1) / 2) * PITCH - 42}
            y={24}
            at={at}
            life={life}
            room={room}
            box={(floor + at) % 3 === 0}
            awake={asleep && nth % 6 === 1}
          />
        ) : null
      })}
    </g>
  )
})

function Window({
  x,
  y,
  at,
  life,
  room,
  box,
  awake,
}: {
  x: number
  y: number
  at: number
  life: Life
  room: (typeof ROOMS)[number]
  box: boolean
  awake: boolean
}) {
  return (
    <g transform={`translate(${x} ${y})`} className="stage-window" data-awake={awake || undefined}>
      <rect x="-7" y="-7" width="98" height="116" rx="2" fill={FRAME} />
      <rect width="84" height="104" fill={GLASS} />
      <path d="M0 60L60 0h18L0 78z" fill="#1f5e61" />
      {/* The room, there all along and only waiting for the light. */}
      <g className="stage-room" style={{ transitionDelay: `${220 + at * 95}ms` }}>
        <svg width="84" height="104" viewBox="0 0 84 104">
          <rect width="84" height="104" fill={room.wall} />
          <path d="M0 96h84v8H0z" fill={INK} opacity="0.18" />
          {life({ ink: INK, pop: room.pop, pale: room.pale })}
        </svg>
      </g>
      <path d="M0 0h84v4H0z" fill={INK} opacity="0.25" />
      <rect x="-12" y="106" width="108" height="8" rx="2" fill={FRAME} />
      {box ? (
        <g>
          <path
            d="M-4 106q4-12 12-8 3-10 12-5 6-9 14-1 8-8 15 1 8-7 13 3 9-5 12 3 9-2 10 7z"
            fill="#1c7a5a"
          />
          <g fill="#ffd37a">
            <circle cx="12" cy="97" r="3.4" />
            <circle cx="36" cy="93" r="3.4" />
            <circle cx="60" cy="96" r="3.4" />
            <circle cx="78" cy="98" r="3.4" />
          </g>
          <rect x="-6" y="105" width="96" height="10" rx="2" fill="#a83427" />
        </g>
      ) : null}
    </g>
  )
}

/* ---------------------------------------------------------- where it starts --- */

const Entrance = memo(function Entrance({ lit, open }: { lit: boolean; open: boolean }) {
  return (
    <g className="stage-floor" data-lit={lit || undefined}>
      <rect x={-HALF} y={-FLOOR + 10} width={HALF * 2} height={FLOOR - 10} fill={WALL_DARK} />
      <rect x={-HALF} y={-FLOOR + 10} width={HALF * 2} height="8" fill="#b43d2b" />

      {/* Two shop windows onto the lobby. */}
      {[-1, 1].map((side) => (
        <g key={side} transform={`translate(${side * 210 - 80} -116)`}>
          <rect x="-6" y="-6" width="172" height="100" fill={FRAME} />
          <rect width="160" height="88" fill={GLASS} />
          <g className="stage-room" style={{ transitionDelay: '180ms' }}>
            <svg width="160" height="88" viewBox="0 0 160 88">
              <rect width="160" height="88" fill="#ffd37a" />
              {side < 0 ? <Lounge /> : <Desk />}
            </svg>
          </g>
          <rect x="-12" y="92" width="184" height="9" fill={FRAME} />
        </g>
      ))}

      <path d="M-62 0v-104h124V0z" fill={FRAME} />
      <rect x="-52" y="-94" width="104" height="94" fill="#ffd37a" />
      <g className="stage-doors" data-open={open || undefined}>
        <rect className="stage-door-left" x="-52" y="-94" width="52" height="94" fill="#17686b" />
        <rect className="stage-door-right" x="0" y="-94" width="52" height="94" fill="#17686b" />
      </g>
      <path d="M-8 -50v18M8 -50v18" stroke={FRAME} strokeWidth="4" strokeLinecap="round" />

      <path d="M-96 -108h192l18 34H-114z" fill="#fff4e0" />
      <path d="M-96 -108h32l-7 34h-43zM-32 -108h32v34h-36zM32 -108h32l7 34H36z" fill="#d8402f" />
      <path
        d="M-114 -74q12 14 23 0 12 14 23 0 11 14 23 0 11 14 22 0 12 14 23 0 11 14 23 0 11 14 23 0 11 14 23 0 11 14 23 0 11 14 22 0v-3h-228z"
        fill="#fff4e0"
      />

      <rect x="-118" y="-146" width="236" height="32" rx="4" fill={INK} />
      <text x="0" y="-122" textAnchor="middle" className="stage-sign" fontSize="22" fill="#ffd37a">
        HOTEL
      </text>

      {[-1, 1].map((side) => (
        <g key={side} transform={`translate(${side * 84} 0)`}>
          <path d="M-15 0l4 -28h22l4 28z" fill={INK} />
          <circle cy="-46" r="22" fill="#1c7a5a" />
          <path d="M0 -68a22 22 0 0 1 0 44z" fill="#239068" />
        </g>
      ))}
    </g>
  )
})

function Lounge() {
  return (
    <>
      <path d="M36 0v18" stroke={INK} strokeWidth="2" />
      <path d="M20 30q0-13 16-13t16 13z" fill="#d8402f" />
      <rect x="14" y="52" width="70" height="26" rx="9" fill="#17686b" />
      <rect x="8" y="60" width="16" height="28" rx="7" fill="#17686b" />
      <rect x="74" y="60" width="16" height="28" rx="7" fill="#17686b" />
      <circle cx="48" cy="38" r="8" fill={INK} />
      <path d="M37 50q11-6 22 0l3 24H34z" fill={INK} />
      <path d="M52 58l20 -2v14l-20 2z" fill="#fff4d6" />
      <path d="M108 88V60h34v28" fill="#a83427" />
      <path d="M125 60q-18-4-16-26 18 5 16 26zM125 60q18-6 13-30-17 9-13 30z" fill="#1c7a5a" />
    </>
  )
}

function Desk() {
  return (
    <>
      <g fill="#a83427">
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <rect
            key={i}
            x={20 + (i % 3) * 20}
            y={12 + Math.floor(i / 3) * 16}
            width="13"
            height="10"
          />
        ))}
      </g>
      <circle cx="108" cy="30" r="8.5" fill={INK} />
      <path d="M99 28q0-11 10-10 9 0 8 9-8-4-18 1z" fill={INK} />
      <path d="M96 42q12-6 24 0l3 22H93z" fill="#d8402f" />
      <path d="M104 41l4 3 4-3v6l-4-2-4 2z" fill="#fff4d6" />
      <rect x="10" y="58" width="140" height="30" fill="#17686b" />
      <rect x="4" y="53" width="152" height="7" fill={INK} />
      <path d="M38 53q0-8 9-8t9 8z" fill="#fff4d6" />
      <circle cx="47" cy="43.5" r="2" fill="#fff4d6" />
    </>
  )
}

/* ------------------------------------------------------------- where it ends --- */

function Roof({ y, lit }: { y: number; lit: number }) {
  const letters = [...'HOTEL']

  return (
    <g transform={`translate(0 ${y})`}>
      <rect x={-HALF - 16} y="-18" width={HALF * 2 + 32} height="18" fill={FRAME} />
      <rect x={-HALF - 6} y="-34" width={HALF * 2 + 12} height="16" fill={WALL} />
      <rect x={-HALF - 16} y="0" width={HALF * 2 + 32} height="6" fill={WALL_DARK} />

      <path
        d="M-170 -34v-40M-86 -34v-40M0 -34v-40M86 -34v-40M170 -34v-40"
        stroke={INK}
        strokeWidth="6"
      />
      <rect x="-206" y="-152" width="412" height="92" rx="6" fill={INK} />
      <rect
        x="-198"
        y="-144"
        width="396"
        height="76"
        rx="3"
        fill="none"
        stroke={WALL}
        strokeWidth="3"
      />
      {letters.map((letter, at) => (
        <g
          key={at}
          className="stage-letter"
          data-lit={lit >= (at + 1) / letters.length || undefined}
        >
          <text x={(at - 2) * 72} y="-83" textAnchor="middle" className="stage-sign" fontSize="64">
            {letter}
          </text>
        </g>
      ))}

      {/* A water tank, because every roof with a sign on it has one. */}
      <g transform="translate(258 -34)">
        <path d="M-22 0l6 -44M22 0l-6 -44M-20 -20h40" stroke={INK} strokeWidth="4" />
        <rect x="-26" y="-92" width="52" height="50" rx="3" fill="#a83427" />
        <path d="M-32 -92L0 -120L32 -92z" fill={INK} />
      </g>
      <g transform="translate(-268 -34)">
        <path d="M0 0v-62M-18 -46h36M-12 -56h24" stroke={INK} strokeWidth="4" />
      </g>
      <g className="stage-perch" transform="translate(-218 -34)">
        <path d="M0 0q-12 -2 -13 -13 8 -8 16 -4l9 -5 -3 8q2 9 -9 14z" fill="#fff4d6" />
      </g>
    </g>
  )
}
