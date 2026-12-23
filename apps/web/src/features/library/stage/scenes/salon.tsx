import { memo } from 'react'
import { seededRandom, shuffleWith } from '@/lib/random'
import { Layer, Repeat, type SceneProps, type Shot } from './camera'
import { CHAIRS, Seat } from './chairs'

/**
 * A hair salon, one mirror to a step. The lesson starts at the desk by the door; every step
 * moves along to the next chair and switches on the bulbs round its mirror; by the end the
 * whole wall is shining and there are three heads of hair worth a photograph.
 */

/** From the middle of one mirror to the middle of the next. */
const CHAIR = 330
const ARCH = 112

const INK = '#35102a'
const WALL = '#a62c62'
const WALL_DARK = '#8c2352'
const WALL_LIGHT = '#b93b71'
const GLASS = '#731e4a'
const GLINT = '#842a58'
const FRAME = '#ffe7cf'
const PALE = '#fff4ee'
const GLOW = '#ffb52e'
const PINK = '#ff7f8f'

const LIGHT = [
  { wall: '#ffd9a8', pop: '#d63a6e' },
  { wall: '#ffc8bb', pop: '#7a3fa0' },
  { wall: '#ffe2ac', pop: '#d8402f' },
  { wall: '#ffd2c4', pop: '#17757a' },
] as const

const chairsFor = (total: number) => Math.max(total, 3)

const shotFor = ({ phase, index, total }: SceneProps): Shot => {
  if (phase === 'cover') return { x: -430, y: -188, z: 0.5 }
  if (phase === 'finale') return { x: chairsFor(total) * CHAIR + 150, y: -176, z: 0.54 }

  return { x: index * CHAIR, y: -124, z: 0.56 }
}

export function SalonScene(props: SceneProps) {
  const { total, index, phase, seed } = props
  const shot = shotFor(props)
  const chairs = chairsFor(total)
  const end = chairs * CHAIR
  const lit = phase === 'cover' ? -1 : phase === 'finale' ? chairs : index
  const pack = shuffleWith([...CHAIRS.keys()], seededRandom(seed + 31))

  return (
    <Layer shot={shot} box={{ x: -1700, y: -760, w: end + 3300, h: 1200 }}>
      <Room to={end + 1600} />
      <Desk open={phase !== 'cover'} />
      {Array.from({ length: chairs }, (_, at) => (
        <Station
          key={at}
          at={at}
          who={pack[at % pack.length] ?? 0}
          lit={at <= lit}
          alive={phase !== 'step' || Math.abs(at - index) <= 1}
        />
      ))}
      <Friends x={end + 110} lit={phase === 'finale'} />
    </Layer>
  )
}

const Room = memo(function Room({ to }: { to: number }) {
  return (
    <g>
      <rect x="-1700" y="-760" width={to + 1700} height="740" fill={WALL} />
      {/* Paper above the rail, panels under it. */}
      <Repeat every={66} from={-1700} to={to}>
        <rect x="0" y="-760" width="33" height="470" fill={WALL_LIGHT} opacity="0.5" />
      </Repeat>
      <rect x="-1700" y="-296" width={to + 1700} height="10" fill={FRAME} />
      <rect x="-1700" y="-286" width={to + 1700} height="6" fill={WALL_DARK} />
      <rect x="-1700" y="-34" width={to + 1700} height="12" fill={WALL_DARK} />
      <rect x="-1700" y="-24" width={to + 1700} height="400" fill="#f4b6c2" />
      <Repeat every={132} from={-1700} to={to}>
        <path d="M0 -24h66l-14 34h-66zM52 10h66l-26 60H26zM-34 70h66l-60 190h-66z" fill="#ffe6e4" />
      </Repeat>
    </g>
  )
})

/** One lamp per this many degrees of the arch, and three more down each side. */
const BULBS = [
  ...[-22, -58, -94].map((y) => ({ x: -ARCH - 12, y })),
  ...Array.from({ length: 9 }, (_, i) => {
    const turn = Math.PI * (1 - (i + 0.5) / 9)
    return {
      x: Math.round(Math.cos(turn) * (ARCH + 12) * 10) / 10,
      y: Math.round((-ARCH - Math.sin(turn) * (ARCH + 12)) * 10) / 10,
    }
  }),
  ...[-94, -58, -22].map((y) => ({ x: ARCH + 12, y })),
]

const archOf = (r: number, foot: number) =>
  `M${-r} ${foot}V${-ARCH}a${r} ${r} 0 0 1 ${2 * r} 0V${foot}z`

const Station = memo(function Station({
  at,
  who,
  lit,
  alive,
}: {
  at: number
  who: number
  lit: boolean
  alive: boolean
}) {
  const draw = CHAIRS[who]
  const light = LIGHT[at % LIGHT.length] ?? LIGHT[0]

  return (
    <g
      className="stage-floor"
      data-lit={lit || undefined}
      data-still={!alive || undefined}
      transform={`translate(${at * CHAIR} 0)`}
    >
      <Shelf at={at} />

      <path d={archOf(ARCH + 24, -6)} fill={WALL_DARK} />
      <path d={archOf(ARCH, -14)} fill={GLASS} />
      <path d="M-112 -70L10 -222q30 4 52 20L-112 -28z" fill={GLINT} />
      <g transform="translate(-120 -220)">
        <Seat ink="#5a1539" />
      </g>

      <path className="stage-room" d={archOf(ARCH, -14)} fill={light.wall} />
      <path d={archOf(ARCH, -14)} fill="none" stroke={FRAME} strokeWidth="6" />
      {BULBS.map((bulb, i) => (
        <circle
          key={i}
          className="stage-bulb"
          style={{ transitionDelay: `${260 + i * 55}ms` }}
          cx={bulb.x}
          cy={bulb.y}
          r="8"
        />
      ))}

      <g className="stage-room" style={{ transitionDelay: '420ms' }}>
        <g transform="translate(-120 -220)">
          {draw?.({ ink: INK, pop: light.pop, pale: PALE, glow: GLOW })}
        </g>
      </g>
    </g>
  )
})

/** What hangs between two mirrors. */
const Shelf = memo(function Shelf({ at }: { at: number }) {
  return (
    <g transform={`translate(${CHAIR / 2} 0)`}>
      {at % 3 === 0 ? (
        <>
          <path d="M-24 -116h48v6h-48zM-24 -176h48v6h-48z" fill={FRAME} />
          <path d="M-20 -116v-26h10v26zM-6 -116v-34h9v34z" fill={GLOW} />
          <path d="M8 -116v-20h13v20z" fill={PINK} />
          <path d="M-17 -142h4v-8h-4zM-4 -150h5v-6h-5z" fill={INK} />
          <path d="M-20 -176v-18h16v18z" fill={PALE} />
          <path d="M2 -176v-30h8v30zM13 -176v-22h8v22z" fill={PINK} />
        </>
      ) : at % 3 === 1 ? (
        <>
          <path d="M0 -290v88" stroke={FRAME} strokeWidth="3" />
          <path d="M-18 -202h36l-6 26h-24z" fill={GLOW} />
          <path
            d="M-10 -202q-18 -26 -26 2 0 40 6 64 10 -20 8 -44zM10 -202q18 -26 26 2 0 30 -8 48 -8 -14 -6 -34zM0 -202q-14 -34 0 -46 14 12 0 46z"
            fill="#1f7f62"
          />
        </>
      ) : (
        <>
          <rect x="-26" y="-214" width="52" height="66" rx="3" fill={FRAME} />
          <rect x="-20" y="-208" width="40" height="54" fill="#ffd2c4" />
          <path
            d="M-10 -154q0 -10 8 -12 -10 -6 -8 -20 2 -16 14 -14 12 2 8 18 -4 10 -8 14 10 2 12 14z"
            fill={INK}
          />
          <path
            d="M-14 -178q-4 -26 16 -26 18 2 14 24 -6 -12 -16 -10 -10 0 -14 12z"
            fill="#d63a6e"
          />
          <path d="M-24 -96h48" stroke={FRAME} strokeWidth="5" strokeLinecap="round" />
          <path d="M-16 -98h32v44h-32z" fill={PALE} />
          <path d="M-16 -66h32v5h-32z" fill={PINK} />
        </>
      )}
    </g>
  )
})

/** By the door: a sofa for those who came early, and somebody who knows who is next. */
const Desk = memo(function Desk({ open }: { open: boolean }) {
  return (
    <g>
      <text
        x="-420"
        y="-322"
        textAnchor="middle"
        className="stage-sign"
        fontSize="92"
        fill="#ffe9b0"
        stroke={PINK}
        strokeWidth="16"
        strokeLinejoin="round"
        paintOrder="stroke"
      >
        SALON
      </text>

      {/* The door. */}
      <g transform="translate(-1010 -22)">
        <rect x="-86" y="-266" width="172" height="266" fill={FRAME} />
        <rect x="-74" y="-254" width="148" height="254" fill="#ffd9a8" />
        <path d="M-74 -90L40 -254h34v20L-74 -40z" fill="#ffe8c8" />
        <path d="M-2 -254h6V0h-6z" fill={FRAME} />
        <path d="M-16 -130v36M20 -130v36" stroke={INK} strokeWidth="6" strokeLinecap="round" />
        <path d="M-40 -196l20 -16 20 16" stroke={INK} strokeWidth="3" fill="none" />
        <rect x="-58" y="-198" width="76" height="32" rx="5" fill="#d63a6e" />
        <text x="-20" y="-176" textAnchor="middle" className="stage-sign" fontSize="19" fill={PALE}>
          OPEN
        </text>
      </g>

      {/* Early. */}
      <g transform="translate(-762 0)">
        <path
          d="M-108 -34q-18 0 -18 -20v-24q0 -16 16 -16t16 16v10h188v-10q0 -16 16 -16t16 16v24q0 20 -18 20z"
          fill={GLOW}
        />
        <path d="M-94 -68v-44q0 -20 22 -20H72q22 0 22 20v44z" fill="#ffc861" />
        <path d="M-2 -130h4v62h-4z" fill={GLOW} />
        <path d="M-100 -34v20M100 -34v20" stroke={INK} strokeWidth="8" strokeLinecap="round" />
        <path d="M-60 -118q14 -8 28 0l6 54h-40z" fill="#7a3fa0" />
        <circle cx="-46" cy="-138" r="15" fill={INK} />
        <path
          d="M-62 -134q-4 -22 16 -22 18 0 16 14 -14 -4 -20 4 0 16 -6 22 -8 -6 -6 -18z"
          fill={INK}
        />
        <path
          d="M-40 -66h32l4 50"
          stroke={INK}
          strokeWidth="13"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
        <path
          d="M-38 -104l18 12 12 -8"
          stroke={INK}
          strokeWidth="9"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
        <path d="M-14 -120l24 -4 4 32 -24 4z" fill={PALE} />
        <path d="M-8 -112l14 -2M-7 -103l14 -2" stroke={INK} strokeWidth="2.6" opacity="0.5" />
        {/* Always early. */}
        <path d="M34 -68q-4 -26 20 -28 30 -2 30 28z" fill={INK} />
        <path d="M30 -82q-6 -8 -3 -18l8 6q4 -2 8 0l8 -6q2 11 -4 17 2 14 -9 14t-8 -13z" fill={INK} />
        <path d="M33 -86q2 2 4 0M41 -86q2 2 4 0" stroke={PALE} strokeWidth="1.8" fill="none" />
      </g>

      {/* The desk. */}
      <g transform="translate(-420 0)">
        <g>
          <path d="M-40 -146q18 -10 36 0l6 60h-48z" fill="#d63a6e" />
          <path d="M-28 -166h12v24h-12z" fill={INK} />
          <circle cx="-22" cy="-178" r="17" fill={INK} />
          <path d="M-40 -172q-6 -26 18 -26 22 0 20 18 -16 -6 -24 6 -2 12 -14 2z" fill={INK} />
          <circle cx="-36" cy="-196" r="9" fill={INK} />
          <path d="M-22 -196a18 18 0 0 1 17 18" stroke={GLOW} strokeWidth="4" fill="none" />
          <path d="M-6 -176q2 12 -10 14" stroke={GLOW} strokeWidth="3" fill="none" />
          <g className="stage-waving">
            <path d="M2 -132L30 -166" stroke={INK} strokeWidth="9" strokeLinecap="round" />
            <circle cx="31" cy="-168" r="7" fill={INK} />
          </g>
        </g>
        <path d="M-132 -104h264v104h-264z" fill="#ffd2c4" />
        <path d="M-144 -112h288v14h-288z" fill={INK} />
        <g fill="#f79aa6">
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <path key={i} d={`M${-132 + i * 44} -98h44v20a22 22 0 0 1 -44 0z`} />
          ))}
          {[0, 1, 2, 3, 4].map((i) => (
            <path key={i} d={`M${-110 + i * 44} -46h44v10a22 22 0 0 1 -44 0z`} opacity="0.6" />
          ))}
        </g>
        <path d="M58 -112v-44h54v44z" fill={INK} />
        <path d="M64 -150h42v30H64z" fill="#ffd9a8" />
        <path d="M-116 -112q0 -14 14 -14t14 14z" fill={GLOW} />
        <circle cx="-102" cy="-129" r="3.4" fill={GLOW} />
        <path d="M-72 -112v-22h16v22z" fill={PALE} />
        <path
          d="M-66 -134q-14 -20 -4 -28 10 8 6 28zM-62 -134q0 -28 12 -30 6 14 -10 30z"
          fill="#1f7f62"
        />
        <circle cx="-70" cy="-164" r="8" fill={PINK} />
        <circle cx="-50" cy="-168" r="8" fill={PALE} />
      </g>

      {/* Somebody has just come in. */}
      <g className="stage-arrives" data-in={open || undefined}>
        <g transform="translate(-590 0)">
          <path d="M-14 -66l-6 62M8 -66l8 62" stroke={INK} strokeWidth="12" strokeLinecap="round" />
          <path d="M-22 -120q18 -10 36 0l8 62h-52z" fill={GLOW} />
          <circle cx="-2" cy="-142" r="16" fill={INK} />
          <path
            d="M-32 -144l8 -14 -10 -6 16 -4 2 -14 12 10 14 -10 2 14 16 2 -10 10 8 14 -16 -4 -14 -6 -14 8z"
            fill={INK}
          />
          <path
            d="M12 -108l20 12 14 -12"
            stroke={INK}
            strokeWidth="8.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
        </g>
      </g>
    </g>
  )
})

/** The point of the whole thing. */
const Friends = memo(function Friends({ x, lit }: { x: number; lit: boolean }) {
  return (
    <g transform={`translate(${x} 0)`} className="stage-floor" data-lit={lit || undefined}>
      <path d="M0 -760v378" stroke={FRAME} strokeWidth="4" />
      <circle cy="-344" r="42" fill={PALE} />
      <path
        d="M-42 -344h84M-37 -364h74M-37 -324h74M-24 -379h48M-24 -309h48"
        stroke="#f79aa6"
        strokeWidth="3"
      />
      <path
        d="M0 -386v84M-20 -381q-14 37 0 74M20 -381q14 37 0 74"
        stroke="#f79aa6"
        strokeWidth="3"
        fill="none"
      />
      <g className="stage-room">
        <g className="stage-twinkle" fill="#ffe9b0">
          <path d="M-120 -330l5 14 14 5 -14 5 -5 14 -5 -14 -14 -5 14 -5zM110 -290l5 14 14 5 -14 5 -5 14 -5 -14 -14 -5 14 -5z" />
        </g>
        <path
          d="M-160 -420l5 12 12 5 -12 5 -5 12 -5 -12 -12 -5 12 -5zM168 -390l4 11 11 4 -11 4 -4 11 -4 -11 -11 -4 11 -4z"
          fill="#ffe9b0"
        />
      </g>

      {/* A backdrop, a lamp, three heads of hair. */}
      <path d="M-190 -8v-250q0 -14 14 -14h352q14 0 14 14v250z" fill="#ffd9a8" />
      <path
        d="M-190 -8v-250q0 -14 14 -14h352q14 0 14 14v250z"
        fill="none"
        stroke={FRAME}
        strokeWidth="7"
      />

      <g transform="translate(-104 0)">
        <path d="M-10 -78l-4 74M10 -78l6 74" stroke={INK} strokeWidth="14" strokeLinecap="round" />
        <path d="M-24 -140q24 -14 48 0l8 72h-64z" fill="#7a3fa0" />
        <path d="M-6 -160h12v24H-6z" fill={INK} />
        <circle cy="-168" r="18" fill={INK} />
        <path
          d="M-20 -164Q-38 -214 -14 -240q16 -16 30 0 22 28 4 74 -4 -16 -20 -14t-20 16z"
          fill={INK}
        />
        <path
          d="M-24 -200q24 -14 48 -2M-20 -220q20 -12 40 -2"
          stroke={GLOW}
          strokeWidth="4"
          fill="none"
          strokeLinecap="round"
        />
        <path
          d="M-7 -164q7 6 14 0"
          stroke={PALE}
          strokeWidth="3"
          fill="none"
          strokeLinecap="round"
        />
        <path
          d="M-22 -130l-24 30 18 18"
          stroke={INK}
          strokeWidth="9.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
        <path d="M22 -130l30 -14" stroke={INK} strokeWidth="9.5" strokeLinecap="round" />
      </g>

      <g className="stage-hop">
        <g transform="translate(0 0)">
          <path
            d="M-12 -78l-10 70M12 -78l10 70"
            stroke={INK}
            strokeWidth="14"
            strokeLinecap="round"
          />
          <path d="M-24 -140q24 -14 48 0l4 72h-56z" fill="#d63a6e" />
          <path d="M-6 -160h12v24H-6z" fill={INK} />
          <g fill={GLOW}>
            {[-160, -137, -114, -90, -66, -43, -20].map((turn, i) => (
              <path
                key={turn}
                transform={`translate(0 -168) rotate(${turn})`}
                d={`M10 -10L${[40, 52, 62, 66, 62, 52, 40][i]} 0L10 10z`}
              />
            ))}
          </g>
          <circle cy="-168" r="18" fill={INK} />
          <path d="M-13 -176h26v8q-6 6 -13 0 -7 6 -13 0z" fill={PALE} />
          <path
            d="M-22 -132L-52 -176M22 -132L52 -176"
            stroke={INK}
            strokeWidth="9.5"
            strokeLinecap="round"
          />
        </g>
      </g>

      <g transform="translate(106 0)">
        <path d="M-10 -78l-6 74M10 -78l4 74" stroke={INK} strokeWidth="14" strokeLinecap="round" />
        <path d="M-24 -140q24 -14 48 0l8 72h-64z" fill="#17757a" />
        <path d="M-6 -160h12v24H-6z" fill={INK} />
        <path
          d="M-22 -166q-8 -30 22 -30 32 0 24 32 14 20 4 48 12 18 -2 34 -10 -8 -8 -26 -10 -10 -6 -26 -6 -16 -14 -18 -14 0 -18 2 4 16 -4 28 4 14 -6 24 -14 -16 -4 -34 -8 -22 12 -34z"
          fill={PINK}
        />
        <circle cy="-168" r="17" fill={INK} />
        <path d="M-18 -170q-2 -20 18 -20t18 20q-18 -14 -36 0z" fill={PINK} />
        <path
          d="M-7 -164q7 6 14 0"
          stroke={PALE}
          strokeWidth="3"
          fill="none"
          strokeLinecap="round"
        />
        <path d="M-22 -130l-28 -10" stroke={INK} strokeWidth="9.5" strokeLinecap="round" />
        {/* One for the album. */}
        <path
          d="M22 -130l26 -34 14 -22"
          stroke={INK}
          strokeWidth="9.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
        <rect
          x="52"
          y="-216"
          width="20"
          height="34"
          rx="4"
          fill={PALE}
          transform="rotate(-14 62 -199)"
        />
      </g>

      {/* Whose idea it was. */}
      <g transform="translate(372 0)">
        <path
          d="M-62 -120l-22 118M-62 -120l18 118M-62 -120l-2 114"
          stroke={INK}
          strokeWidth="6"
          strokeLinecap="round"
        />
        <rect x="-96" y="-164" width="62" height="44" rx="7" fill={INK} />
        <circle cx="-92" cy="-142" r="17" fill={INK} />
        <circle cx="-94" cy="-142" r="10" fill={GLOW} />
        <path d="M-72 -176h24v14h-24z" fill={INK} />
        <g className="stage-room">
          <path
            className="stage-twinkle"
            d="M-60 -226l9 26 26 9 -26 9 -9 26 -9 -26 -26 -9 26 -9z"
            fill="#fff6d8"
          />
        </g>
        <path
          d="M-6 -72h64v8H-6zM4 -64L-6 0M48 -64L58 0M0 -30h52"
          stroke={PINK}
          strokeWidth="6"
          strokeLinecap="round"
          fill={PINK}
        />
        <path
          className="stage-tail"
          d="M50 -78q30 2 26 -32"
          stroke={INK}
          strokeWidth="9"
          strokeLinecap="round"
          fill="none"
        />
        <path
          d="M-6 -72q-6 -40 14 -54 -8 -12 -6 -32l15 11q7 -2 14 0l15 -11q2 20 -6 32 20 14 14 54z"
          fill={INK}
        />
        <path d="M4 -120l-32 -12" stroke={INK} strokeWidth="9" strokeLinecap="round" />
        <circle cx="16" cy="-134" r="3.4" fill={GLOW} />
        <circle cx="32" cy="-134" r="3.4" fill={GLOW} />
        <path d="M10 -154q14 -16 32 0z" fill="#d63a6e" />
      </g>

      {/* Everybody who sat here before. */}
      <g transform="translate(560 -196)">
        {[
          [0, -44, '#ffd9a8', '#d63a6e'],
          [62, -52, '#ffc8bb', '#7a3fa0'],
          [6, 32, '#ffe2ac', '#17757a'],
          [70, 26, '#ffd2c4', GLOW],
          [128, -18, '#ffd9a8', '#d8402f'],
        ].map(([fx, fy, back, hair], i) => (
          <g key={i} transform={`translate(${fx} ${fy})`}>
            <rect x="-26" y="-32" width="52" height="64" rx="3" fill={FRAME} />
            <rect x="-20" y="-26" width="40" height="52" fill={String(back)} />
            <path d="M-12 26q0 -12 12 -14 12 2 12 14z" fill={INK} />
            <circle cy="0" r="10" fill={INK} />
            <path
              d={
                i % 2
                  ? 'M-12 6q-4 -26 12 -26t12 26q-6 -12 -12 -12t-12 12z'
                  : 'M-11 -2q-3 -20 11 -22 14 2 11 22 -4 -8 -11 -8t-11 8z'
              }
              fill={String(hair)}
            />
          </g>
        ))}
      </g>
    </g>
  )
})
