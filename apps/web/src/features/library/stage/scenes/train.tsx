import { memo } from 'react'
import { seededRandom, shuffleWith } from '@/lib/random'
import { between, Layer, progressOf, Repeat, type SceneProps, type Shot } from './camera'
import { Cow, Farms, Meadow, Mountains } from './country'
import { LIVES } from './lives'
import { Pane, type Glazing } from './pane'
import { Seaside } from './seaside'
import { TABLES } from './tables'

/**
 * A train, one carriage to a step. The lesson starts on a platform in the morning, at the
 * back of the train; every step walks through into the next carriage while the country goes
 * by outside; past the engine, at the end of the line, there is the sea.
 */

/** From the middle of one carriage to the middle of the next. */
const CAR = 660
const HALF = 320
const TOP = -200
const FOOT = -40

const INK = '#14322a'
const RED = '#dd4632'
const RED_DARK = '#b5301f'
const RED_LIGHT = '#ef6a4e'
const CREAM = '#fff1d9'
const ROOF = '#f4e2bd'
const ROOF_DARK = '#d9bf88'
const GOLD = '#ffcb52'

const GLAZING: Glazing = { glass: '#2c645c', glint: '#3f8076', frame: CREAM }

const ROOMS = [
  { wall: '#ffd37a', pop: '#d8402f', pale: '#fff6de' },
  { wall: '#ffe2a4', pop: '#1f7a55', pale: '#fffaf0' },
  { wall: '#ffc56f', pop: '#1c6a73', pale: '#fff0d2' },
  { wall: '#ffdd94', pop: '#c23b5a', pale: '#fff8e8' },
] as const

const carsFor = (total: number) => Math.max(total, 3)

const shotFor = ({ phase, index, total }: SceneProps): Shot => {
  if (phase === 'cover') return { x: -330, y: -186, z: 0.5 }
  if (phase === 'finale') return { x: carsFor(total) * CAR + 330, y: -170, z: 0.5 }

  return { x: index * CAR, y: -118, z: 0.5 }
}

export function TrainScene(props: SceneProps) {
  const { total, index, phase, seed } = props
  const shot = shotFor(props)
  const cars = carsFor(total)
  const end = cars * CAR
  const evening = between(progressOf(props), 0.55, 1)
  const lit = phase === 'cover' ? -1 : phase === 'finale' ? cars : index
  // It stands at the platform, it runs, and at the end of the line it stands again.
  const rolling = phase === 'step'
  const inland = phase !== 'finale'

  return (
    <>
      <Sky evening={evening} />

      <Layer
        shot={shot}
        depth={0.05}
        shown={inland}
        roll={{ by: 1800, seconds: 460, on: rolling }}
        box={{ x: -1800, y: -400, w: end * 0.05 + 5400, h: 900 }}
      >
        <Repeat every={1800} from={-1800} to={end * 0.05 + 3600}>
          <Mountains />
        </Repeat>
      </Layer>

      <Layer
        shot={shot}
        depth={0.14}
        shown={inland}
        roll={{ by: 1800, seconds: 200, on: rolling }}
        box={{ x: -1800, y: -400, w: end * 0.14 + 5400, h: 900 }}
      >
        <Repeat every={1800} from={-1800} to={end * 0.14 + 3600}>
          <Farms />
        </Repeat>
      </Layer>

      <Layer
        shot={shot}
        depth={0.32}
        shown={inland}
        roll={{ by: 1800, seconds: 84, on: rolling }}
        box={{ x: -1800, y: -400, w: end * 0.32 + 5400, h: 900 }}
      >
        <Repeat every={1800} from={-1800} to={end * 0.32 + 3600}>
          <Meadow />
          <Cow x={330} y={-30} />
          <Cow x={400} y={-20} flip />
          <Cow x={470} y={-34} />
        </Repeat>
      </Layer>

      {/* The end of the line, there from the start and only a long way off. */}
      <Layer shot={shot} shown={!inland} box={{ x: end - 1500, y: -900, w: 4000, h: 1400 }}>
        <Seaside x={end} />
      </Layer>

      <Layer
        shot={shot}
        shown={inland}
        roll={{ by: 840, seconds: 15, on: rolling }}
        box={{ x: -1680, y: -320, w: end + 4200, h: 340 }}
      >
        <Repeat every={420} from={-420} to={end + 2520}>
          <Pole />
        </Repeat>
      </Layer>

      <Layer shot={shot} box={{ x: -1700, y: -700, w: end + 4300, h: 1100 }}>
        <Track end={end} />
        <Station />
        {Array.from({ length: cars }, (_, car) => (
          <Carriage
            key={car}
            car={car}
            seed={seed}
            lit={car <= lit}
            alive={phase !== 'step' || Math.abs(car - index) <= 1}
          />
        ))}
        <Engine x={end} />
      </Layer>
    </>
  )
}

/* ----------------------------------------------------------------------- outside --- */

function Sky({ evening }: { evening: number }) {
  return (
    <svg className="stage-sky" viewBox="0 0 1000 400" preserveAspectRatio="xMidYMid slice">
      <rect width="1000" height="400" fill="#8fd0d6" />
      <path d="M0 74Q240 44 500 66T1000 52V400H0z" fill="#aadfdc" />
      <path d="M0 140Q260 112 520 134T1000 120V400H0z" fill="#cdeee1" />

      <g className="stage-dawn" style={{ opacity: evening }}>
        <rect width="1000" height="400" fill="#e9785a" />
        <path d="M0 66Q240 36 500 58T1000 44V400H0z" fill="#f6996a" />
        <path d="M0 124Q260 96 520 118T1000 104V400H0z" fill="#ffbd7c" />
        <path d="M0 180Q260 156 520 174T1000 164V400H0z" fill="#ffd99a" />
      </g>

      <g className="stage-sun" style={{ transform: `translateY(${evening * 60}px)` }}>
        <circle cx="742" cy="92" r="34" fill="#fff6d2" style={{ opacity: 1 - evening }} />
      </g>

      <g fill="#fff" className="stage-dawn" style={{ opacity: 0.92 - evening * 0.45 }}>
        <path d="M150 98q3-18 22-16 9-20 31-12 14-12 28 0 22-3 24 14 16 0 16 14H136q0-2 14 0z" />
        <path d="M478 66q2-12 15-11 7-13 21-8 10-7 19 1 15-1 16 9 11 1 11 9h-92q1-1 10 0z" />
        <path d="M842 126q2-13 17-12 7-14 23-8 11-8 20 1 17-2 18 10 12 1 12 9H830q3-1 12 0z" />
      </g>
    </svg>
  )
}

const Pole = memo(function Pole() {
  return (
    <g stroke="#23493c" fill="none">
      <path d="M0 14V-272" strokeWidth="7" />
      <path d="M-26 -252H26M-20 -236H20" strokeWidth="5" strokeLinecap="round" />
      <path
        d="M-24 -256Q186 -222 396 -256M24 -256Q234 -222 444 -256M0 -240Q210 -206 420 -240"
        strokeWidth="1.8"
      />
    </g>
  )
})

const Track = memo(function Track({ end }: { end: number }) {
  const from = -356
  const to = end + 316

  return (
    <g>
      <path d={`M-1700 10H${end + 300}q70 2 128 46t96 120 100 224H-1700z`} fill="#69ab5b" />
      <path d={`M${from} 6H${to}l24 22H${from - 24}z`} fill="#b7a77f" />
      {/* Something growing beside it. */}
      <Repeat every={230} from={-230} to={end}>
        <path
          d="M40 34q4 -16 10 0q3 -20 9 0q5 -14 9 0zM150 40q4 -14 9 0q4 -17 9 0z"
          fill="#3f8a4e"
        />
        <g fill={GOLD}>
          <circle cx="98" cy="36" r="4" />
          <circle cx="112" cy="42" r="4" />
        </g>
        <circle cx="198" cy="37" r="4" fill="#fff6e2" />
      </Repeat>
      <path d={`M${from} 3H${to}`} stroke="#3d5349" strokeWidth="7" />
      <path d={`M${from + 10} 12H${to}`} stroke="#7a5f42" strokeWidth="8" strokeDasharray="22 22" />
    </g>
  )
})

/* --------------------------------------------------------------------- the train --- */

/** What a carriage is for. The seats turn up most often, as they do. */
const KINDS = ['seats', 'diner', 'seats', 'luggage', 'sleeper'] as const

const Carriage = memo(function Carriage({
  car,
  seed,
  lit,
  alive,
}: {
  car: number
  seed: number
  lit: boolean
  alive: boolean
}) {
  const kind = KINDS[car % KINDS.length] ?? 'seats'
  // Two packs shuffled once and dealt out along the train, so nobody rides in two places.
  const lives = shuffleWith([...LIVES.keys()], seededRandom(seed + 101))
  const tables = shuffleWith([...TABLES.keys()], seededRandom(seed + 57))
  const ahead = KINDS.slice(0, car % KINDS.length).filter((k) => k === 'seats').length * 5
  const dealt = Math.floor(car / KINDS.length) * 12 + ahead

  const passenger = (nth: number, x: number, at: number) => {
    const life = LIVES[lives[(dealt + nth) % lives.length] ?? 0]
    const room = ROOMS[(car + at) % ROOMS.length] ?? ROOMS[0]

    return life ? (
      <Pane key={x} x={x} y={-184} at={at} glazing={GLAZING} wall={room.wall}>
        {life({ ink: INK, pop: room.pop, pale: room.pale })}
      </Pane>
    ) : null
  }

  return (
    <g
      className="stage-floor"
      data-lit={lit || undefined}
      data-still={!alive || undefined}
      transform={`translate(${car * CAR} 0)`}
    >
      {/* The bellows to the next one, and what it all rolls on. */}
      <path d="M318 -182h26v126h-26z" fill={INK} />
      <path d="M325 -182v126M333 -182v126M341 -182v126" stroke="#2c5147" strokeWidth="2.4" />
      <path d={`M${-HALF + 14} -44h${HALF * 2 - 28}v18h${-(HALF * 2 - 28)}z`} fill={INK} />
      <path d="M-70 -30h140v14H-70z" fill={INK} />
      {[-232, -176, 176, 232].map((x) => (
        <Wheel key={x} x={x} />
      ))}

      <path d={`M${-HALF + 6} ${TOP}q4 -20 34 -20h${HALF * 2 - 80}q30 0 34 20z`} fill={ROOF} />
      <path d={`M${-HALF + 6} ${TOP}h${HALF * 2 - 12}v6h${-(HALF * 2 - 12)}z`} fill={ROOF_DARK} />
      {[-180, 0, 180].map((x) => (
        <rect key={x} x={x - 30} y={TOP - 28} width="60" height="10" rx="4" fill={ROOF_DARK} />
      ))}

      <rect x={-HALF} y={TOP + 4} width={HALF * 2} height={FOOT - TOP - 4} rx="12" fill={RED} />
      <path
        d={`M${-HALF} ${FOOT - 26}h${HALF * 2}v14q0 12 -12 12h${-(HALF * 2 - 24)}q-12 0 -12 -12z`}
        fill={RED_DARK}
      />
      <rect x={-HALF} y={FOOT - 32} width={HALF * 2} height="7" fill={CREAM} />
      <rect x={-HALF + 8} y={TOP + 4} width={HALF * 2 - 16} height="6" rx="3" fill={RED_LIGHT} />

      {kind === 'diner' ? (
        <>
          {[0, 1, 2].map((at) => {
            const draw = TABLES[tables[(Math.floor(car / 5) * 3 + at) % tables.length] ?? 0]
            const room = ROOMS[(car + at) % ROOMS.length] ?? ROOMS[0]

            return draw ? (
              <Pane
                key={at}
                x={(at - 1) * 200 - 88}
                y={-184}
                w={176}
                at={at * 1.6}
                view="0 -14 260 153.6"
                glazing={GLAZING}
                wall={room.wall}
              >
                {draw({ ink: INK, pop: room.pop, pale: room.pale })}
              </Pane>
            ) : null
          })}
          <text x="0" y="-46" textAnchor="middle" className="stage-sign" fontSize="17" fill={CREAM}>
            RESTAURANT
          </text>
        </>
      ) : (
        <>
          <Door x={-300} />
          <Door x={260} />
        </>
      )}

      {kind === 'seats'
        ? [0, 1, 2, 3, 4].map((at) => passenger(at, (at - 2) * 102 - 42, at))
        : null}

      {kind === 'luggage' ? (
        <>
          {passenger(5, -232, 0)}
          {passenger(6, 148, 3)}
          <Pane
            x={-128}
            y={-184}
            w={256}
            h={112}
            r={8}
            at={1}
            view="0 0 256 112"
            glazing={GLAZING}
            wall="#ffd992"
          >
            <Baggage />
          </Pane>
        </>
      ) : null}

      {kind === 'sleeper'
        ? [0, 1, 2, 3].map((at) => (
            <Pane
              key={at}
              x={(at - 2) * 126 + 10}
              y={-184}
              w={106}
              at={at * 1.2}
              view="0 0 106 104"
              glazing={GLAZING}
              wall={at % 2 ? '#f7c987' : '#ffdf9e'}
            >
              <Bunks at={at} />
            </Pane>
          ))
        : null}
    </g>
  )
})

function Wheel({ x }: { x: number }) {
  return (
    <g transform={`translate(${x} -19)`}>
      <circle r="21" fill={INK} />
      <circle r="13" fill="#5f7a6d" />
      <path d="M-13 0H13M0 -13V13" stroke={INK} strokeWidth="3" />
      <circle r="4.5" fill={GOLD} />
    </g>
  )
}

function Door({ x }: { x: number }) {
  return (
    <g transform={`translate(${x} ${TOP + 14})`}>
      <rect width="40" height={FOOT - TOP - 18} rx="8" fill={RED_DARK} />
      <rect x="4" y="4" width="32" height={FOOT - TOP - 26} rx="6" fill={RED_LIGHT} />
      <rect x="10" y="12" width="20" height="52" rx="8" fill={GLAZING.glass} />
      <path d="M10 44L30 20v12L10 56z" fill={GLAZING.glint} />
      <path d="M31 84v16" stroke={CREAM} strokeWidth="3.5" strokeLinecap="round" />
    </g>
  )
}

/** Everything that would not fit on the rack, and somebody who would not stay on the lead. */
function Baggage() {
  return (
    <>
      <path d="M0 104h256v8H0z" fill={INK} opacity="0.2" />
      {/* A bicycle. */}
      <g fill="none" stroke={INK} strokeWidth="4.5" strokeLinejoin="round" strokeLinecap="round">
        <circle cx="34" cy="82" r="20" />
        <circle cx="94" cy="82" r="20" />
        <path d="M34 82l16-32h32l12 32M50 50l14 32H34M64 82l18-32M44 42h14M82 50l-3-13h11" />
      </g>
      <path d="M74 32h22v12H74z" fill="#d8402f" />
      {/* Cases. */}
      <rect x="126" y="66" width="60" height="38" rx="5" fill="#1c6a73" />
      <path d="M140 66v38M172 66v38" stroke="#fff6de" strokeWidth="3" />
      <rect x="134" y="38" width="46" height="26" rx="5" fill="#d8402f" />
      <path d="M150 38v-6h14v6" stroke={INK} strokeWidth="3.5" fill="none" />
      <rect x="142" y="14" width="30" height="17" rx="4" fill={INK} />
      <path d="M142 22h30" stroke="#ffcb52" strokeWidth="3" />
      {/* A dog looking for whoever owns the bicycle. */}
      <path
        d="M202 92q-12-4-10-18"
        stroke={INK}
        strokeWidth="6"
        strokeLinecap="round"
        fill="none"
      />
      <path
        d="M200 104q-4-30 14-36l6-14q-2-16 12-16 9 0 11 8l11 4q1 8-9 8l-8 1q-2 10-1 18v27h-9V88l-10 4v12z"
        fill={INK}
      />
      <path d="M224 42q-9 3-7 19 9 0 11-12z" fill="#d8402f" />
      <circle cx="236" cy="46" r="1.8" fill="#fff6de" />
    </>
  )
}

/** Four ways to spend a night on a train. */
function Bunks({ at }: { at: number }) {
  const pop = at % 2 ? '#1c6a73' : '#d8402f'

  return (
    <>
      <path d="M0 0h106v8H0z" fill={INK} opacity="0.16" />
      <path
        d="M4 48h98v6H4zM4 98h98v6H4zM4 8v96M102 8v96"
        stroke={INK}
        strokeWidth="3"
        fill={INK}
      />
      <path d="M94 54v44M84 54v44M84 64h10M84 76h10M84 88h10" stroke={INK} strokeWidth="2.6" />

      {at === 0 ? (
        <>
          <circle cx="22" cy="35" r="8" fill={INK} />
          <path d="M8 42h24v6H8z" fill="#fff6de" />
          <path d="M28 48q2-14 20-14 26-4 40 14z" fill={pop} />
          <path
            className="stage-note"
            d="M36 24h9l-9 9h9M50 12h7l-7 7h7"
            stroke={INK}
            strokeWidth="2.4"
            fill="none"
          />
          <circle cx="22" cy="82" r="8" fill={INK} />
          <path d="M8 90h70v8H8z" fill="#fff6de" />
          <path d="M26 96q2-12 18-14l12-10 10 24z" fill={INK} />
          <path d="M34 66h16v13H34z" fill={pop} />
        </>
      ) : at === 1 ? (
        <>
          <path d="M8 40h20v8H8z" fill="#fff6de" />
          <path d="M18 48q2-16 26-16 22-2 30 16z" fill={pop} />
          {/* Too tall for it. */}
          <path
            d="M74 44h20M74 36h20M95 30v10M95 40v9"
            stroke={INK}
            strokeWidth="6"
            strokeLinecap="round"
          />
          <circle cx="16" cy="36" r="7.5" fill={INK} />
          <path d="M22 98q-3-20 8-26-4-7-2-16l7 6q4-2 8 0l7-6q2 9-2 16 11 6 8 26z" fill={INK} />
          <path
            className="stage-wag"
            d="M54 94q12 0 12-14"
            stroke={INK}
            strokeWidth="5"
            strokeLinecap="round"
            fill="none"
          />
        </>
      ) : at === 2 ? (
        <>
          {/* A ghost story, told with a torch. */}
          <path d="M14 48q0-26 20-26t20 26z" fill={pop} />
          <circle cx="34" cy="30" r="8" fill={INK} />
          <path className="stage-flicker" d="M36 44l-12-20h24z" fill="#fff6de" />
          <path d="M62 48q0-22 9-26 9 4 9 26z" fill={INK} />
          <circle cx="71" cy="26" r="7" fill={INK} />
          <path d="M8 90h70v8H8z" fill="#fff6de" />
          <circle cx="20" cy="84" r="8" fill={INK} />
          <path d="M26 98q2-15 20-15 22-3 32 15z" fill={pop} />
          <path
            className="stage-note"
            d="M34 72h8l-8 8h8M48 62h6l-6 6h6"
            stroke={INK}
            strokeWidth="2.4"
            fill="none"
          />
        </>
      ) : (
        <>
          <path d="M8 40h70v8H8z" fill="#fff6de" />
          <circle cx="24" cy="30" r="8" fill={INK} />
          <path d="M16 27q0-10 11-9 8 1 7 7z" fill={pop} />
          <path
            d="M24 42l16-12 8 10"
            stroke={INK}
            strokeWidth="6"
            strokeLinecap="round"
            fill="none"
          />
          <path d="M40 24l14-4v14l-14 4z" fill={pop} />
          <path d="M10 98q-2-22 10-34 2-10 14-10 13 0 14 12 14 8 14 32z" fill={INK} />
          <path d="M22 60q12-8 24 0" stroke={pop} strokeWidth="5" fill="none" />
          <path
            d="M44 82l14-4 8 8"
            stroke={INK}
            strokeWidth="6"
            strokeLinecap="round"
            fill="none"
          />
          <path d="M60 78h12l-2 14h-8z" fill="#fff6de" />
        </>
      )}
    </>
  )
}

/** The engine, and who is driving it. */
const Engine = memo(function Engine({ x }: { x: number }) {
  return (
    <g transform={`translate(${x} 0)`} className="stage-floor" data-lit>
      <path d="M-300 -44h540v18h-540z" fill={INK} />
      {[-240, -184, 60, 116, 172].map((at) => (
        <Wheel key={at} x={at} />
      ))}

      {/* What it takes the current with. */}
      <path
        d="M-170 -222l46 -44 46 44M-150 -270h52"
        stroke={INK}
        strokeWidth="6"
        fill="none"
        strokeLinejoin="round"
      />

      <path d="M-314 -200q4 -20 34 -20H96q64 0 104 52z" fill={ROOF} />
      <path
        d="M-320 -184q0 -12 12 -12H96q54 0 96 58l54 60q12 14 8 28 -3 10 -16 10h-546q-12 0 -12 -12z"
        fill={RED}
      />
      <path d="M-320 -66h576l-2 16q-3 10 -16 10h-546q-12 0 -12 -12z" fill={RED_DARK} />
      <path d="M-320 -72h572q4 4 4 7h-576z" fill={CREAM} />
      <path d="M-312 -196H96q14 0 28 5v3H-312z" fill={RED_LIGHT} />

      {/* The windscreen, and beside it the driver. */}
      <path d="M118 -178q30 8 58 44l30 34h-88z" fill={GLAZING.glass} />
      <path d="M150 -106l24 -34M134 -106l28 -44" stroke={GLAZING.glint} strokeWidth="6" />
      <path
        d="M118 -178q30 8 58 44l30 34h-88z"
        fill="none"
        stroke={CREAM}
        strokeWidth="6"
        strokeLinejoin="round"
      />
      <Pane x={18} y={-184} h={84} view="0 0 84 84" glazing={GLAZING} wall="#ffd37a">
        <path d="M18 84q-2-24 14-32-6-9-4-25l10 8q5-2 10 0l10-8q2 16-4 25 16 8 14 32z" fill={INK} />
        <path d="M24 32q0-16 19-16t19 16z" fill="#1c6a73" />
        <path d="M22 32h46q0 6-6 6H22z" fill={INK} />
        <path d="M39 20h9v6h-9z" fill={GOLD} />
        <circle cx="37" cy="45" r="2.8" fill={GOLD} />
        <circle cx="50" cy="45" r="2.8" fill={GOLD} />
        <path d="M52 66l16-8" stroke={INK} strokeWidth="7" strokeLinecap="round" />
      </Pane>

      {/* The grilles, the name, the lamp. */}
      {[0, 1, 2, 3].map((at) => (
        <g key={at} transform={`translate(${-268 + at * 66} -176)`}>
          <rect width="50" height="58" rx="6" fill={RED_DARK} />
          <path
            d="M8 12h34M8 23h34M8 34h34M8 45h34"
            stroke={RED_LIGHT}
            strokeWidth="4"
            strokeLinecap="round"
          />
        </g>
      ))}
      <text x="-140" y="-88" textAnchor="middle" className="stage-sign" fontSize="24" fill={CREAM}>
        SEASIDE
      </text>
      <circle cx="232" cy="-84" r="13" fill={CREAM} />
      <circle cx="232" cy="-84" r="8" fill={GOLD} />
      <path d="M236 -40h24q8 0 8 8t-8 8h-24z" fill={INK} />
    </g>
  )
})

/* ----------------------------------------------------------------- where it starts --- */

const Station = memo(function Station() {
  return (
    <g>
      <g transform="translate(-720 0)">
        {/* The hall. */}
        <path d="M-250 -40v-226h500v226z" fill="#f8dfae" />
        <path d="M150 -266h100v226h-100z" fill="#eecb8c" />
        <path d="M-280 -262l54 -76h452l54 76z" fill="#c9462f" />
        <path d="M-226 -338h452l10 14h-472z" fill="#de5c40" />
        <path d="M-280 -262h560v10h-560z" fill="#a43421" />

        {/* The clock, five minutes before it goes. */}
        <path d="M-52 -430h104v96H-52z" fill="#f8dfae" />
        <path d="M18 -430h34v96H18z" fill="#eecb8c" />
        <path d="M-66 -430L0 -494L66 -430z" fill="#c9462f" />
        <path d="M-2 -494h4v-26h-4zM2 -520l22 7 -22 7z" fill={INK} />
        <circle cy="-388" r="30" fill={INK} />
        <circle cy="-388" r="24" fill={CREAM} />
        <path d="M0 -388v-16M0 -388l-11 9" stroke={INK} strokeWidth="4.5" strokeLinecap="round" />

        <rect x="-116" y="-248" width="232" height="42" rx="5" fill={INK} />
        <text x="0" y="-217" textAnchor="middle" className="stage-sign" fontSize="28" fill={GOLD}>
          STATION
        </text>

        {[-190, -96, 0, 96, 190].map((x) => (
          <g key={x} transform={`translate(${x} -40)`}>
            <path d="M-34 0v-108q0 -34 34 -34t34 34V0z" fill={CREAM} />
            <path
              d="M-26 0v-106q0 -27 26 -27t26 27V0z"
              fill={x === 0 ? '#1c6a73' : GLAZING.glass}
            />
            {x === 0 ? (
              <path
                d="M0 0v-132M-7 -50v14M7 -50v14"
                stroke={CREAM}
                strokeWidth="4"
                strokeLinecap="round"
              />
            ) : (
              <path d="M-26 -50L26 -104v18L-26 -32z" fill={GLAZING.glint} />
            )}
          </g>
        ))}
      </g>

      {/* The platform, and who is on it. */}
      <path d="M-1700 -40h1330q14 0 14 14V40h-1344z" fill="#cdb88a" />
      <path d="M-1700 -40h1330q10 0 13 10h-1343z" fill={CREAM} />
      <path d="M-1690 -23h1320" stroke={GOLD} strokeWidth="5" strokeDasharray="26 14" />

      <g transform="translate(-448 -40)">
        <path d="M-3 0v-172h6V0z" fill={INK} />
        <path d="M-40 -172q40 -26 80 0z" fill={INK} />
        <path d="M-34 -172a10 12 0 0 0 20 0zM14 -172a10 12 0 0 0 20 0z" fill={GOLD} />
      </g>

      {/* Somebody is late. */}
      <g transform="translate(-560 -40)">
        <path
          d="M14 -80q-22 6 -34 -4"
          stroke={GOLD}
          strokeWidth="7"
          strokeLinecap="round"
          fill="none"
        />
        <path d="M-10 -76q14 -8 26 2l-2 40h-26z" fill="#d8402f" />
        <circle cx="8" cy="-92" r="13" fill={INK} />
        <path d="M-7 -100q14 -14 28 -2l8 4h-34z" fill="#1c6a73" />
        <path
          d="M-6 -36l-14 18 -18 2M10 -36l16 14 4 22h12"
          stroke={INK}
          strokeWidth="11"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
        <path
          d="M10 -68l22 6 14 -14M-6 -68l-18 14"
          stroke={INK}
          strokeWidth="8"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
        <path d="M-52 -54h32v24h-32z" fill={INK} />
        <path d="M-42 -54v-6h12v6" stroke={INK} strokeWidth="3.5" fill="none" />
      </g>

      {/* Somebody came to wave. */}
      <g transform="translate(-398 -40)">
        <path d="M-16 0q-2 -46 6 -66 10 -7 21 0 8 22 6 66z" fill="#7a3f73" />
        <circle cx="0" cy="-80" r="12.5" fill={INK} />
        <circle cx="-9" cy="-92" r="7" fill={INK} />
        <path d="M-8 -58l-14 22" stroke={INK} strokeWidth="7.5" strokeLinecap="round" />
        <g className="stage-waving">
          <path d="M8 -58L26 -88" stroke={INK} strokeWidth="7.5" strokeLinecap="round" />
          <path d="M24 -90q14 -14 26 -4 -10 10 -22 10z" fill={CREAM} />
        </g>
      </g>

      {/* Whoever does not have to be anywhere. */}
      <g transform="translate(-1010 -40)">
        <path
          d="M-62 -26H62M-62 -50H62M-50 0v-26M50 0v-26"
          stroke="#7a5f42"
          strokeWidth="8"
          strokeLinecap="round"
        />
        <path
          d="M-32 -26q-3 -26 9 -33 -5 -7 -3 -18l7 6q5 -2 9 0l7 -6q2 11 -3 18 12 7 9 33z"
          fill={INK}
        />
      </g>
    </g>
  )
})
