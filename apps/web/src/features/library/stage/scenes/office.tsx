import { memo } from 'react'
import { seededRandom, shuffleWith } from '@/lib/random'
import { between, Layer, progressOf, type SceneProps, type Shot } from './camera'
import { DESKS } from './desks'
import { LIVES } from './lives'
import { Skyline } from './town'

/**
 * An office of glass, one floor to a step. The lesson starts on the pavement at nine in the
 * morning; every step is one floor up in the lift in the middle of the building; the last
 * one lets everybody out on the roof at five, with the sun going down.
 */

const FLOOR = 150
const HALF = 326

const INK = '#14233f'
const BODY = '#f8fbfe'
const SHADE = '#d3dfec'
const GLASS = '#8fbbe6'
const GLINT = '#a9cdf0'
const ORANGE = '#ff7d3b'
const GLOW = '#ffcf5c'

const ROOMS = [
  { wall: '#fff0c9', pop: '#ff7d3b', pale: '#ffffff' },
  { wall: '#ffe1a6', pop: '#1f6fc4', pale: '#fffaf0' },
  { wall: '#ffe9d6', pop: '#0f8a72', pale: '#ffffff' },
  { wall: '#ffd98f', pop: '#c8385f', pale: '#fff8e8' },
] as const

const floorsFor = (total: number) => Math.max(total, 4)

const shotFor = ({ phase, index, total }: SceneProps): Shot => {
  if (phase === 'cover') return { x: 0, y: -224, z: 0.6 }
  if (phase === 'finale') return { x: 0, y: -(floorsFor(total) * FLOOR + 84), z: 0.62 }

  // The name over the door belongs under the marks, not behind them.
  return { x: 0, y: -(index * FLOOR + FLOOR / 2 + (index === 0 ? 20 : 0)), z: 1 }
}

export function OfficeScene(props: SceneProps) {
  const { total, index, phase, seed } = props
  const shot = shotFor(props)
  const floors = floorsFor(total)
  const height = floors * FLOOR
  const evening = between(progressOf(props), 0.5, 1)
  const lit = phase === 'cover' ? -1 : phase === 'finale' ? floors : index
  const at = phase === 'cover' ? 0 : phase === 'finale' ? floors : index
  // Those who work here, and a few who only seem to.
  const deck = shuffleWith([...DESKS, ...LIVES.slice(0, 4)], seededRandom(seed + 11))

  return (
    <>
      <Sky evening={evening} />

      <Layer shot={shot} depth={190 / height} box={{ x: -1100, y: -520, w: 2200, h: 1100 }}>
        <Skyline
          seed={seed + 3}
          tone="#8db4da"
          light="#d9e9f7"
          from={-1100}
          to={1100}
          tall={190}
          awake={0.34}
        />
      </Layer>
      <Layer
        shot={shot}
        depth={Math.min(0.5, 560 / height)}
        box={{ x: -1100, y: -700, w: 2200, h: 1200 }}
      >
        <Skyline
          seed={seed + 9}
          tone="#6a94c6"
          light="#bdd6ef"
          from={-1100}
          to={-360}
          tall={300}
          awake={0.4}
        />
        <Skyline
          seed={seed + 21}
          tone="#6a94c6"
          light="#bdd6ef"
          from={360}
          to={1100}
          tall={270}
          awake={0.4}
        />
      </Layer>

      <Layer shot={shot} box={{ x: -1100, y: -(height + 520), w: 2200, h: height + 520 + 560 }}>
        <Street />
        <rect x={-HALF} y={-height} width={HALF * 2} height={height} fill={BODY} />
        <rect x={HALF - 20} y={-height} width="20" height={height} fill={SHADE} />
        {Array.from({ length: floors }, (_, floor) => (
          <g
            key={floor}
            className="stage-floor"
            data-lit={floor <= lit || undefined}
            data-still={(phase === 'step' && Math.abs(floor - index) > 1) || undefined}
            transform={`translate(0 ${-(floor + 1) * FLOOR})`}
          >
            {floor === 0 ? (
              <Lobby />
            ) : (
              [-1, 1].map((side) => {
                const nth = (floor - 1) * 4 + (side < 0 ? 0 : 2)
                const room = ROOMS[(floor * 2 + (side < 0 ? 0 : 1)) % ROOMS.length] ?? ROOMS[0]

                return (
                  <g key={side} transform={`translate(${side < 0 ? -HALF + 14 : 62} 18)`}>
                    <Glass />
                    <g
                      className="stage-room"
                      style={{ transitionDelay: side < 0 ? '260ms' : '400ms' }}
                    >
                      <rect width="250" height="120" fill={room.wall} />
                      <path d="M0 114h250v6H0z" fill={INK} opacity="0.14" />
                      <path
                        d="M24 0h70v6H24zM156 0h70v6h-70z"
                        fill={room.pale}
                        stroke={INK}
                        strokeOpacity="0.16"
                        strokeWidth="2"
                      />
                      {[0, 1].map((seat) => (
                        <svg
                          key={seat}
                          x={20 + seat * 126}
                          y="16"
                          width="84"
                          height="104"
                          viewBox="0 0 84 104"
                        >
                          {deck[(nth + seat) % deck.length]?.({
                            ink: INK,
                            pop: room.pop,
                            pale: room.pale,
                          })}
                        </svg>
                      ))}
                    </g>
                    <path d="M125 0v120" stroke={INK} strokeWidth="4" />
                    <path d="M-2 -2h254v124H-2z" fill="none" stroke={INK} strokeWidth="4" />
                  </g>
                )
              })
            )}
            <rect x={-HALF - 8} y="0" width={HALF * 2 + 16} height="9" fill={BODY} />
            <rect x={-HALF - 8} y="9" width={HALF * 2 + 16} height="5" fill={SHADE} />
          </g>
        ))}

        <Roof y={-height} evening={evening} out={phase === 'finale'} />

        {/* The way up. */}
        <g>
          <rect x="-56" y={-height} width="112" height={height} fill="#c4d8ec" />
          <path
            d={`M-34 ${-height}V0M34 ${-height}V0`}
            stroke="#a9c3dd"
            strokeWidth="4"
            strokeDasharray="2 12"
          />
          <path d={`M0 ${-height}V0`} stroke="#8fabca" strokeWidth="5" />
          {Array.from({ length: floors }, (_, floor) => (
            <path
              key={floor}
              d={`M-56 ${-floor * FLOOR - 6}h112v6h-112z`}
              fill={floor === 0 ? INK : '#9db9d6'}
            />
          ))}
          <path d={`M-56 ${-height}V0M56 ${-height}V0`} stroke={INK} strokeWidth="5" />
        </g>
        <Lift floor={at} label={phase === 'step' ? index + 1 : null} aboard={phase !== 'cover'} />
        <Early here={phase === 'cover'} />
      </Layer>
    </>
  )
}

function Glass() {
  return (
    <>
      <rect width="250" height="120" fill={GLASS} />
      <path d="M0 76L76 0h34L0 110zM92 120L212 0h18L110 120z" fill={GLINT} />
    </>
  )
}

function Sky({ evening }: { evening: number }) {
  return (
    <svg className="stage-sky" viewBox="0 0 1000 400" preserveAspectRatio="xMidYMid slice">
      <rect width="1000" height="400" fill="#a3cff0" />
      <path d="M0 96Q240 64 500 88T1000 74V400H0z" fill="#bcdcf4" />
      <path d="M0 176Q260 148 520 170T1000 156V400H0z" fill="#d8ebf9" />
      <g className="stage-dawn" style={{ opacity: evening }}>
        <rect width="1000" height="400" fill="#5f5a9e" />
        <path d="M0 74Q240 42 500 66T1000 52V400H0z" fill="#c0668c" />
        <path d="M0 140Q260 112 520 134T1000 120V400H0z" fill="#f58b6b" />
        <path d="M0 206Q260 180 520 200T1000 188V400H0z" fill="#ffc07a" />
      </g>
      <g className="stage-sun" style={{ transform: `translateY(${evening * 118}px)` }}>
        <circle cx="172" cy="96" r="38" fill="#fff4cc" />
      </g>
      <g fill="#fff" className="stage-dawn" style={{ opacity: 0.95 - evening * 0.6 }}>
        <path d="M270 92q3-18 22-16 9-20 31-12 14-12 28 0 22-3 24 14 16 0 16 14H256q0-2 14 0z" />
        <path d="M690 62q2-12 15-11 7-13 21-8 10-7 19 1 15-1 16 9 11 1 11 9h-92q1-1 10 0z" />
        <path d="M880 134q2-13 17-12 7-14 23-8 11-8 20 1 17-2 18 10 12 1 12 9H868q3-1 12 0z" />
      </g>
    </svg>
  )
}

const Street = memo(function Street() {
  return (
    <g>
      <rect x="-1100" y="0" width="2200" height="26" fill="#c3d0e0" />
      <rect x="-1100" y="22" width="2200" height="6" fill="#e6edf5" />
      <rect x="-1100" y="28" width="2200" height="560" fill="#3a4d74" />
      <path
        d="M-1060 84h120M-860 84h120M-660 84h120M-460 84h120M-260 84h120M-60 84h120M140 84h120M340 84h120M540 84h120M740 84h120M940 84h120"
        stroke="#8fa3c8"
        strokeWidth="6"
      />

      {[-610, -470, 640].map((x, i) => (
        <g key={x} transform={`translate(${x} 0) scale(${i === 1 ? 0.8 : 1})`}>
          <path d="M-5 0v-62h10V0z" fill="#5a4636" />
          <circle cy="-104" r="48" fill="#2f9a72" />
          <path d="M0 -152a48 48 0 0 1 0 96z" fill="#24805d" />
        </g>
      ))}

      {/* Coffee first. */}
      <g transform="translate(486 24)">
        <path d="M-84 -20v-82q0 -12 12 -12H70q12 0 12 12v82z" fill={ORANGE} />
        <path d="M-84 -36h166v16h-166z" fill="#de5f22" />
        <path d="M-66 -96h86v40h-86z" fill="#fff0c9" />
        <path d="M-72 -56h98v7h-98z" fill={INK} />
        <circle cx="-32" cy="-74" r="10" fill={INK} />
        <path d="M-46 -56q0 -11 14 -11t14 11z" fill={INK} />
        <path d="M-44 -80q12 -14 24 0z" fill="#fff" />
        <path d="M2 -70h9l-2 14H4z" fill="#fff" />
        <path d="M34 -96h36v30H34z" fill="#8fbbe6" />
        <path d="M-78 -118h112l8 -22h-128z" fill="#fff" />
        <path
          d="M-86 -140h16l-4 22h-12zM-54 -140h16l-1 22h-16zM-22 -140h16l1 22h-15zM10 -140h16l4 22h-16z"
          fill={ORANGE}
        />
        <circle cx="-48" cy="-16" r="17" fill={INK} />
        <circle cx="-48" cy="-16" r="7" fill="#c3d0e0" />
        <circle cx="48" cy="-16" r="17" fill={INK} />
        <circle cx="48" cy="-16" r="7" fill="#c3d0e0" />
      </g>
      <g transform="translate(372 4)">
        <path d="M-6 -50l-4 48M6 -50l6 48" stroke={INK} strokeWidth="9" strokeLinecap="round" />
        <path d="M-14 -92q14 -8 28 0l4 48h-36z" fill="#0f8a72" />
        <circle cy="-108" r="13" fill={INK} />
        <path d="M-12 -112q-8 12 -2 28 8 -2 8 -14z" fill={INK} />
        <path
          d="M10 -82l14 8 12 -8"
          stroke={INK}
          strokeWidth="7"
          strokeLinecap="round"
          fill="none"
        />
      </g>

      {/* Nearly on time. */}
      <g transform="translate(-392 18) scale(0.9)">
        <g fill="none" stroke={INK} strokeWidth="5" strokeLinejoin="round" strokeLinecap="round">
          <circle cx="-34" cy="-24" r="24" />
          <circle cx="36" cy="-24" r="24" />
          <path
            d="M-34 -24l20 -36h34l16 36M-14 -60l16 36h-36M4 -24l20 -40M-20 -68h14"
            stroke={ORANGE}
          />
        </g>
        <path
          d="M-8 -70l16 24 -6 22"
          stroke={INK}
          strokeWidth="10"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
        <path d="M-10 -68L10 -108" stroke="#1f6fc4" strokeWidth="24" strokeLinecap="round" />
        <path
          d="M10 -104l18 18 -4 14"
          stroke={INK}
          strokeWidth="7"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
        <circle cx="18" cy="-130" r="13" fill={INK} />
        <path d="M4 -132q0 -14 15 -14t15 13z" fill={ORANGE} />
        <path
          d="M-8 -112q-22 2 -34 -8"
          stroke={GLOW}
          strokeWidth="7"
          strokeLinecap="round"
          fill="none"
        />
      </g>
    </g>
  )
})

/** The ground floor: a door that turns, and somebody who knows everybody. */
const Lobby = memo(function Lobby() {
  return (
    <g>
      <g transform={`translate(${-HALF + 14} 18)`}>
        <Glass />
        <g className="stage-room" style={{ transitionDelay: '200ms' }}>
          <rect width="250" height="132" fill="#fff0c9" />
          <path d="M176 132V88h44v44z" fill={ORANGE} />
          <path
            d="M198 88q-34 -10 -30 -52 32 10 30 52zM198 88q36 -14 26 -62 -34 18 -26 62z"
            fill="#2f9a72"
          />
        </g>
        <path d="M-2 -2h254v134H-2z" fill="none" stroke={INK} strokeWidth="4" />
        {/* The door. */}
        <rect x="34" y="30" width="112" height="102" fill={INK} />
        <rect x="40" y="36" width="100" height="96" fill="#bcdcf4" />
        <path d="M40 104L108 36h22L40 126z" fill="#d8ebf9" />
        <path d="M90 36v96M62 36v96M118 36v96" stroke={INK} strokeWidth="4" />
        <path d="M-12 -10h270v40H-12z" fill={ORANGE} />
        <path d="M-12 26h270v6H-12z" fill="#de5f22" />
        <text x="123" y="20" textAnchor="middle" className="stage-sign" fontSize="28" fill="#fff">
          OFFICE
        </text>
      </g>
      <g transform="translate(62 18)">
        <Glass />
        <g className="stage-room" style={{ transitionDelay: '320ms' }}>
          <rect width="250" height="132" fill="#ffe1a6" />
          <path d="M96 44q12 -7 24 0l4 40H92z" fill="#1f6fc4" />
          <circle cx="108" cy="28" r="12" fill={INK} />
          <path d="M94 30q-2 -18 14 -18t14 16q-14 -8 -20 4 -4 4 -8 -2z" fill={INK} />
          <path
            d="M116 52l14 12 16 -4"
            stroke={INK}
            strokeWidth="6.5"
            strokeLinecap="round"
            fill="none"
          />
          <path d="M52 76h132v56H52z" fill="#fff" />
          <path d="M44 70h148v9H44z" fill={INK} />
          <path d="M148 70V48h26v22z" fill={INK} />
          <path d="M60 70q0 -9 9 -9t9 9z" fill={GLOW} />
          <path d="M66 92h104M66 104h104M66 116h104" stroke="#d3dfec" strokeWidth="4" />
        </g>
        <path d="M-2 -2h254v134H-2z" fill="none" stroke={INK} strokeWidth="4" />
      </g>
    </g>
  )
})

/** Whoever is going up. */
function Lift({
  floor,
  label,
  aboard,
}: {
  floor: number
  /** The number over the door. On the pavement and on the roof there is a star instead. */
  label: number | null
  aboard: boolean
}) {
  return (
    <g className="stage-lift-cabin" style={{ transform: `translateY(${-floor * FLOOR}px)` }}>
      <rect x="-46" y="-136" width="92" height="130" rx="6" fill={INK} />
      <rect x="-39" y="-112" width="78" height="100" rx="2" fill="#fff0c9" />
      <path d="M-39 -112h26v100h-26z" fill="#ffe1a6" />
      <rect x="-20" y="-132" width="40" height="17" rx="4" fill="#0a1428" />
      {label === null ? (
        <path
          d="M0 -130l1.9 4.3 4.7 0.5 -3.5 3.1 1 4.6 -4.1 -2.4 -4.1 2.4 1 -4.6 -3.5 -3.1 4.7 -0.5z"
          fill={GLOW}
        />
      ) : (
        <text x="0" y="-118.5" textAnchor="middle" className="stage-sign" fontSize="13" fill={GLOW}>
          {label}
        </text>
      )}
      <g className="stage-aboard" data-in={aboard || undefined}>
        <path
          className="stage-tail"
          d="M16 -16q18 0 16 -20"
          stroke={INK}
          strokeWidth="5.4"
          strokeLinecap="round"
          fill="none"
        />
        <path
          d="M-20 -12q-4 -32 11 -42 -6 -9 -4 -24l10 8q6 -2 12 0l10 -8q2 15 -4 24 15 10 11 42z"
          fill={INK}
        />
        <circle cx="-3" cy="-60" r="2.6" fill={GLOW} />
        <circle cx="9" cy="-60" r="2.6" fill={GLOW} />
        <path d="M-2 -50h10l-3 5 4 16 -6 7 -6 -7 4 -16z" fill={ORANGE} />
        <path d="M-36 -34h20v18h-20z" fill="#c8385f" />
        <path d="M-31 -34v-5h10v5" stroke={INK} strokeWidth="2.6" fill="none" />
      </g>
    </g>
  )
}

/** The same somebody, not in the lift yet. */
function Early({ here }: { here: boolean }) {
  return (
    <g className="stage-aboard" data-in={here || undefined} transform="translate(-118 10)">
      <path
        className="stage-tail"
        d="M-20 -6q-24 0 -20 -26"
        stroke={INK}
        strokeWidth="7"
        strokeLinecap="round"
        fill="none"
      />
      <path
        d="M-24 0q-4 -38 13 -49 -7 -11 -5 -28l12 9q7 -2 14 0l12 -9q2 17 -5 28 17 11 13 49z"
        fill={INK}
      />
      <circle cx="-1" cy="-56" r="3" fill={GLOW} />
      <circle cx="13" cy="-56" r="3" fill={GLOW} />
      <path d="M0 -44h12l-4 6 5 18 -7 8 -7 -8 5 -18z" fill={ORANGE} />
      <path d="M30 -30h26v22H30z" fill="#c8385f" />
      <path d="M37 -30v-6h12v6" stroke={INK} strokeWidth="3.4" fill="none" />
      <path d="M22 -34l14 2" stroke={INK} strokeWidth="8" strokeLinecap="round" />
    </g>
  )
}

function Roof({ y, evening, out }: { y: number; evening: number; out: boolean }) {
  return (
    <g transform={`translate(0 ${y})`} className="stage-floor" data-lit={out || undefined}>
      <rect x={-HALF - 14} y="-16" width={HALF * 2 + 28} height="18" fill={BODY} />
      <rect x={-HALF - 14} y="0" width={HALF * 2 + 28} height="6" fill={SHADE} />
      <path
        d={`M${-HALF} -16v-40H-70M70 -56H${HALF}v40M${-HALF} -36H-70M70 -36H${HALF}M-260 -56v40M-200 -56v40M-140 -56v40M140 -56v40M200 -56v40M260 -56v40`}
        stroke={INK}
        strokeWidth="4"
        fill="none"
      />

      {/* The top of the lift, and five o'clock. */}
      <path d="M-68 -16v-146H68v146z" fill={BODY} />
      <path d="M44 -162h24v146H44z" fill={SHADE} />
      <path d="M-56 -8v-142H56V-8z" fill="#c4d8ec" />
      <path d="M-78 -170H78v12H-78z" fill={INK} />
      <circle cy="-216" r="48" fill={INK} />
      <circle cy="-216" r="40" fill="#fff" />
      <path
        d="M0 -250v6M0 -188v6M34 -216h-6M-34 -216h6"
        stroke={INK}
        strokeWidth="4"
        strokeLinecap="round"
      />
      <path
        className="stage-hand"
        style={{ transform: `rotate(${270 + evening * 240}deg)` }}
        d="M0 -216v-20"
        stroke={INK}
        strokeWidth="7"
        strokeLinecap="round"
      />
      <path d="M0 -216v-30" stroke={ORANGE} strokeWidth="5" strokeLinecap="round" />
      <circle cy="-216" r="5" fill={INK} />

      {/* Somebody brought a lamp chain. */}
      <path
        d="M-68 -150Q-196 -92 -316 -150M68 -150Q196 -92 316 -150"
        stroke={INK}
        strokeWidth="3"
        fill="none"
      />
      <path d="M-318 -16v-140M318 -16v-140" stroke={INK} strokeWidth="6" strokeLinecap="round" />
      {[-292, -258, -222, -186, -150, -114, 114, 150, 186, 222, 258, 292].map((x, i) => (
        <circle
          key={x}
          className="stage-bulb"
          style={{ transitionDelay: `${300 + (i % 6) * 90}ms` }}
          cx={x}
          cy={-121 - ((Math.abs(x) - 192) / 124) ** 2 * 27 + 8}
          r="7"
        />
      ))}

      {/* Those who got here first. */}
      <g transform="translate(-232 -16)">
        <path d="M-9 -46l-3 46M9 -46l4 46" stroke={INK} strokeWidth="9" />
        <path d="M-16 -88q16 -9 32 0l4 44h-40z" fill="#c8385f" />
        <circle cy="-103" r="13" fill={INK} />
        <circle cx="-9" cy="-114" r="7" fill={INK} />
        <path
          d="M14 -78l16 4 6 -16"
          stroke={INK}
          strokeWidth="7"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
        <path d="M31 -108h12l-3 16h-6z" fill={GLOW} />
      </g>
      <g transform="translate(-166 -16)">
        <path d="M-15 -88q15 -9 30 0l2 44v44H5v-40H-5v40h-12v-44z" fill={INK} />
        <path d="M-4 -90l4 5 4 -5v22l-4 6 -4 -6z" fill={ORANGE} />
        <circle cy="-103" r="13" fill={INK} />
        <path
          d="M-13 -78l-16 2 -4 -14"
          stroke={INK}
          strokeWidth="7"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
        <path d="M-39 -106h12l-3 16h-6z" fill="#fff" />
      </g>
      <g transform="translate(196 -16)">
        <path d="M-34 0l10 -46h48L34 0" stroke={INK} strokeWidth="6" fill="none" />
        <path d="M-32 -46h64q-4 24 -32 24t-32 -24z" fill={INK} />
        <path d="M-32 -50h64" stroke={ORANGE} strokeWidth="6" strokeLinecap="round" />
        <path d="M-20 -56h14M4 -56h14" stroke="#c8385f" strokeWidth="7" strokeLinecap="round" />
        <path
          className="stage-note"
          d="M-10 -70q-8 -8 0 -16M6 -70q-8 -8 0 -16M20 -70q-8 -8 0 -16"
          stroke="#fff"
          strokeWidth="4"
          strokeLinecap="round"
          fill="none"
        />
      </g>
      <g transform="translate(262 -16)">
        <path d="M-9 -46l-4 46M9 -46l4 46" stroke={INK} strokeWidth="9" />
        <path d="M-16 -88q16 -9 32 0l3 46h-38z" fill="#0f8a72" />
        <path d="M-10 -70h20l3 28h-26z" fill="#fff" />
        <circle cy="-103" r="13" fill={INK} />
        <path d="M-12 -108q-10 -6 -4 -15 6 -6 12 -3 8 -7 14 0 9 0 7 8 -2 8 -8 10z" fill="#fff" />
        <path
          d="M-14 -78l-20 14 -10 -8"
          stroke={INK}
          strokeWidth="7"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
      </g>
    </g>
  )
}
