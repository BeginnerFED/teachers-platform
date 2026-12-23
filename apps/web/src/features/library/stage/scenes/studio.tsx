import { memo } from 'react'
import { seededRandom, shuffleWith } from '@/lib/random'
import { Layer, Repeat, type SceneProps, type Shot } from './camera'
import { DarkSet, Person, SETS } from './sets'

/**
 * A television studio, one set to a step. The lesson starts in the corridor, where the
 * extras are waiting; every step rolls the camera to the next set and switches its lights
 * on; behind the last one is the big stage, and everybody they met on the way.
 */

/** From the middle of one set to the middle of the next. */
const SET = 384

const INK = '#17121f'
const HALL = '#2a2336'
const HALL_SOFT = '#352c44'
const HALL_LINE = '#443957'
const FLOOR = '#1f1929'
const GOLD = '#ffc845'
const GOLD_DARK = '#eda92a'
const RED = '#e2483d'
const RED_DARK = '#c23329'
const CREAM = '#fff4e3'
const TEAL = '#17a398'

const LIGHT = [
  { wall: '#ffc845', pop: '#17686b', pale: '#fff6de' },
  { wall: '#6cc3f2', pop: '#2b3a86', pale: '#f4fbff' },
  { wall: '#ff9f7a', pop: '#1b8c84', pale: '#fff3e6' },
  { wall: '#8fdcc8', pop: '#d8385f', pale: '#f6fffb' },
  { wall: '#c9b2ff', pop: '#4a2f9e', pale: '#fbf6ff' },
] as const

const setsFor = (total: number) => Math.max(total, 3)

const shotFor = ({ phase, index, total }: SceneProps): Shot => {
  if (phase === 'cover') return { x: -700, y: -196, z: 0.52 }
  if (phase === 'finale') return { x: setsFor(total) * SET + 210, y: -196, z: 0.5 }

  return { x: index * SET, y: -126, z: 0.56 }
}

export function StudioScene(props: SceneProps) {
  const { total, index, phase, seed } = props
  const shot = shotFor(props)
  const sets = setsFor(total)
  const end = sets * SET
  const lit = phase === 'cover' ? -1 : phase === 'finale' ? sets : index
  const pack = shuffleWith([...SETS.keys()], seededRandom(seed + 19))

  return (
    <>
      <svg className="stage-sky" viewBox="0 0 1000 400" preserveAspectRatio="xMidYMid slice">
        <rect width="1000" height="400" fill={HALL} />
      </svg>

      <Layer shot={shot} depth={0.4} box={{ x: -1500, y: -900, w: end * 0.4 + 3400, h: 1400 }}>
        <Back to={end * 0.4 + 1700} />
      </Layer>

      <Layer shot={shot} box={{ x: -2100, y: -900, w: end + 4100, h: 1400 }}>
        <Ground to={end + 1900} />
        <Rig from={-190} to={end + 1900} />
        {Array.from({ length: sets }, (_, at) => (
          <Spot
            key={at}
            at={at}
            who={pack[at % pack.length] ?? 0}
            lit={at <= lit}
            alive={phase !== 'step' || Math.abs(at - index) <= 1}
          />
        ))}
        <BigStage x={end + 210} lit={phase === 'finale'} />
        <Corridor awake={phase !== 'cover'} />
        <Camera x={phase === 'cover' ? -44 : (phase === 'finale' ? sets - 1 : index) * SET + 212} />
      </Layer>
    </>
  )
}

/* ---------------------------------------------------------------------- the hall --- */

/** Things that were in other programmes. */
const Back = memo(function Back({ to }: { to: number }) {
  return (
    <g fill={HALL_SOFT}>
      <path d={`M-1500 -330H${to}v10H-1500zM-1500 -300H${to}v6H-1500z`} />
      <Repeat every={860} from={-1500} to={to}>
        <path d="M60 -320v-600h10v600zM300 -320v-600h10v600zM560 -320v-600h10v600z" />
        {/* A moon, a palm, a neck. */}
        <path d="M150 0a74 74 0 1 1 10 -146 60 60 0 1 0 38 110 74 74 0 0 1 -48 36z" />
        <path d="M352 0q4 -90 26 -150h12q-14 70 -10 150z" />
        <path d="M384 -148q-34 -40 -78 -16 38 -4 72 22zM384 -148q-6 -48 -50 -62 32 28 40 64zM384 -148q14 -48 58 -50 -34 20 -48 54zM384 -148q40 -30 76 4 -38 -10 -72 6z" />
        <path d="M560 0q-6 -46 26 -60 34 -12 38 -50 2 -46 34 -52 22 -2 28 12 -6 10 -28 8 -10 10 -10 44 0 40 14 60 10 20 8 38z" />
        <path d="M720 0v-120h12l6 -26h40l6 26h12V0z" />
      </Repeat>
    </g>
  )
})

const Ground = memo(function Ground({ to }: { to: number }) {
  return (
    <g>
      <rect x="-2100" y="-18" width={to + 2100} height="520" fill={FLOOR} />
      <rect x="-2100" y="-18" width={to + 2100} height="6" fill={HALL_LINE} />
      <Repeat every={420} from={-200} to={to}>
        {/* Tape where to stand, and the cable everybody trips over. */}
        <path d="M150 38l16 14M166 38l-16 14" stroke={GOLD} strokeWidth="5" strokeLinecap="round" />
        <path
          d="M0 70q80 -34 150 -6t130 -10 140 16"
          stroke={INK}
          strokeWidth="7"
          fill="none"
          strokeLinecap="round"
        />
      </Repeat>
    </g>
  )
})

const Rig = memo(function Rig({ from, to }: { from: number; to: number }) {
  return (
    <g>
      <path
        d={`M${from} -372H${to}M${from} -346H${to}`}
        stroke={INK}
        strokeWidth="6"
        strokeLinecap="round"
      />
      <Repeat every={52} from={from} to={to}>
        <path d="M0 -346l26 -26 26 26" stroke={INK} strokeWidth="4" fill="none" />
      </Repeat>
    </g>
  )
})

function Lamp({ x, turn }: { x: number; turn: number }) {
  return (
    <g transform={`translate(${x} -346) rotate(${turn})`}>
      <path d="M-3 0h6v16h-6z" fill={INK} />
      <path d="M-15 14h30l7 34h-44z" fill={INK} />
      <path d="M-20 50h40l-3 8h-34z" className="stage-bulb" />
    </g>
  )
}

const Spot = memo(function Spot({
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
  const draw = SETS[who]
  const light = LIGHT[(at * 2 + 1) % LIGHT.length] ?? LIGHT[0]

  return (
    <g
      className="stage-floor"
      data-lit={lit || undefined}
      data-still={!alive || undefined}
      transform={`translate(${at * SET} 0)`}
    >
      <path d="M-172 -10h344l12 20h-368z" fill={HALL_LINE} />
      <path d="M-184 10h368v10h-368z" fill={INK} />
      <g transform="translate(-160 -246)">
        <DarkSet tone={HALL_SOFT} line={HALL_LINE} />
        <g className="stage-room" style={{ transitionDelay: '420ms' }}>
          {draw?.({ ink: INK, ...light })}
        </g>
      </g>
      <g className="stage-room" style={{ transitionDelay: '260ms' }}>
        <path d="M-118 -290L-196 -8H20L-84 -290z" fill="#fff8d2" opacity="0.13" />
        <path d="M118 -290L196 -8H-20L84 -290z" fill="#fff8d2" opacity="0.13" />
      </g>
      <Lamp x={-104} turn={-3} />
      <Lamp x={104} turn={3} />
      <Between at={at} />
    </g>
  )
})

/** What gets left between two sets. */
function Between({ at }: { at: number }) {
  return (
    <g transform={`translate(${SET / 2 + 2} -4)`}>
      {at % 3 === 0 ? (
        <>
          <path
            d="M-22 0l12 -118M22 0L10 -118M-18 -30h36M-15 -60h30M-12 -90h24"
            stroke={GOLD}
            strokeWidth="6"
            strokeLinecap="round"
          />
          <path d="M-14 -122h28v8h-28z" fill={GOLD} />
        </>
      ) : at % 3 === 1 ? (
        <>
          <path d="M-20 0v-10h40V0zM-3 -10v-108h6v108z" fill={INK} />
          <path d="M-18 -152l36 8v30l-36 8z" fill={RED} />
          <path d="M-20 -154v50" stroke={INK} strokeWidth="6" />
          <circle cx="-12" cy="4" r="5" fill={HALL_LINE} />
          <circle cx="12" cy="4" r="5" fill={HALL_LINE} />
        </>
      ) : (
        <>
          <path d="M-24 0v-40h48V0z" fill="#b9793f" />
          <path d="M-24 -26h48M-24 -13h48" stroke="#8a5427" strokeWidth="3.500" />
          <path d="M-20 -40v-32h34v32z" fill={TEAL} />
          <path d="M-16 -62h26M-16 -52h18" stroke={CREAM} strokeWidth="4" strokeLinecap="round" />
        </>
      )}
    </g>
  )
}

/** It goes where the lesson goes. */
function Camera({ x }: { x: number }) {
  return (
    <g className="stage-lift-cabin" style={{ transform: `translateX(${x}px)` }}>
      <g transform="translate(0 62) scale(-1 1)">
        <path d="M-34 0l28 -34h16L38 0z" fill={INK} />
        <path d="M-5 -30h10v-86H-5z" fill="#4a3f5e" />
        <circle cx="-30" cy="2" r="9" fill={HALL_LINE} />
        <circle cx="34" cy="2" r="9" fill={HALL_LINE} />
        <path d="M-40 -168h64q6 0 6 6v42q0 6 -6 6h-64q-6 0 -6 -6v-42q0 -6 6 -6z" fill="#5a4d70" />
        <path d="M30 -158h24l10 -9v52l-10 -9H30z" fill={INK} />
        <path d="M-36 -176h40v9h-40z" fill={INK} />
        <circle
          className="stage-twinkle"
          style={{ animationDuration: '1600ms' }}
          cx="18"
          cy="-178"
          r="7"
          fill={RED}
        />
        <path d="M-30 -154h30v24h-30z" fill={INK} opacity="0.55" />

        <g transform="translate(-82 2)">
          <path d="M-9 -72l-6 68M9 -72l10 68" stroke={INK} strokeWidth="14" strokeLinecap="round" />
          <path d="M-24 0q0 -12 10 -12h8V0zM10 0v-12h9q12 1 12 12z" fill={INK} />
          <path d="M-22 -134q22 -13 44 0l5 66h-54z" fill={TEAL} />
          <path d="M-7 -148H7v18H-7z" fill={INK} />
          <circle cy="-158" r="16" fill={INK} />
          <path d="M-16 -160q0 -17 16 -17t16 15h12v6h-28z" fill={RED} />
          <path d="M-9 -167a13 13 0 0 1 10 -7" stroke={GOLD} strokeWidth="5" fill="none" />
          <rect x="-8" y="-166" width="11" height="17" rx="5" fill={GOLD} />
          <path
            d="M14 -122l22 8 16 -18"
            stroke={INK}
            strokeWidth="10.500"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
        </g>
      </g>
    </g>
  )
}

/* ---------------------------------------------------------------- where it starts --- */

const Corridor = memo(function Corridor({ awake }: { awake: boolean }) {
  return (
    <g className="stage-floor" data-lit={awake || undefined}>
      <rect x="-2100" y="-900" width="1868" height="890" fill={GOLD} />
      <path d="M-2100 -330h1868v12h-1868z" fill={GOLD_DARK} />
      <path d="M-2100 -86h1868v76h-1868z" fill={GOLD_DARK} />
      <path d="M-232 -900h26v898h-26z" fill={INK} />
      <path d="M-2100 -12h1868v520h-1868z" fill="#3a2c23" />
      <path d="M-2100 -12h1868v7h-1868z" fill="#5a4334" />
      <Repeat every={160} from={-2100} to={-300}>
        <path d="M20 40h70v6H20zM100 74h50v6h-50z" fill="#4a382c" />
      </Repeat>

      {/* The door, and the lamp over it that nobody may ignore. */}
      <g transform="translate(-372 -12)">
        <path d="M-108 0v-262h216V0z" fill={INK} />
        <path d="M-96 0v-250H96V0z" fill={HALL} />
        <path d="M-96 -18H96V0H-96z" fill={HALL_LINE} />
        <path d="M-26 -250L-88 -4H88L26 -250z" fill="#fff8d2" opacity="0.14" />
        <g className="stage-doors" data-open={awake || undefined}>
          <g className="stage-door-left">
            <rect x="-96" y="-250" width="96" height="250" fill={RED} />
            <circle cx="-48" cy="-178" r="25" fill={CREAM} />
            <circle cx="-48" cy="-178" r="18" fill={HALL} />
            <path d="M-14 -128v40" stroke={CREAM} strokeWidth="8" strokeLinecap="round" />
            <path d="M-96 -46H0v14h-96z" fill={RED_DARK} />
          </g>
          <g className="stage-door-right">
            <rect y="-250" width="96" height="250" fill={RED} />
            <circle cx="48" cy="-178" r="25" fill={CREAM} />
            <circle cx="48" cy="-178" r="18" fill={HALL} />
            <path d="M14 -128v40" stroke={CREAM} strokeWidth="8" strokeLinecap="round" />
            <path d="M0 -46h96v14H0z" fill={RED_DARK} />
          </g>
        </g>
        <rect x="-86" y="-330" width="172" height="52" rx="10" fill={INK} />
        <rect x="-78" y="-322" width="156" height="36" rx="6" className="stage-on-air" />
        <text y="-295" textAnchor="middle" className="stage-sign" fontSize="26" fill={CREAM}>
          ON AIR
        </text>
      </g>

      <text
        x="-1010"
        y="-272"
        textAnchor="middle"
        className="stage-sign stage-studio-name"
        fontSize="138"
        fill={INK}
      >
        STUDIO 1
      </text>

      {/* The extras, between two scenes. */}
      <g transform="translate(-1260 -12)">
        <path d="M-150 0v-52h360V0h-14v-38h-332V0z" fill="#8a5427" />
        <path d="M-160 -62h380v14h-380z" fill="#b9793f" />
      </g>
      <Knight />
      <Chicken />
      <Alien />
      <Person x={-930} y={-8} ink={INK} wear={TEAL}>
        <path
          d="M-15 -124q-6 -24 15 -24 20 0 14 20 -10 -8 -18 -4 0 14 -6 22 -6 -4 -5 -14z"
          fill={INK}
        />
        <path d="M-14 -126q0 -17 14 -17t14 14" stroke={RED} strokeWidth="4.500" fill="none" />
        <rect x="-5" y="-133" width="9" height="14" rx="4" fill={RED} />
        <path
          d="M14 -94l22 14 14 -12"
          stroke={INK}
          strokeWidth="9"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
        <path d="M40 -122h34v42H40z" fill={CREAM} />
        <path d="M46 -112h22M46 -102h22M46 -92h14" stroke={INK} strokeWidth="3.500" />
      </Person>
      <g transform="translate(-640 -12)">
        <path d="M-46 0v-84h92V0z" fill={CREAM} />
        <path d="M-56 -94h112v14H-56z" fill={INK} />
        <path d="M-32 -94v-44h40v44z" fill={RED} />
        <path d="M-28 -110h32v16h-32z" fill={INK} />
        <path d="M18 -94v-16h12v16zM34 -94v-16h12v16z" fill={CREAM} />
        <path
          className="stage-puff"
          d="M22 -118q-6 -8 0 -14t0 -12"
          stroke={CREAM}
          strokeWidth="4"
          fill="none"
          strokeLinecap="round"
        />
        <path d="M-30 -60h60v42h-60z" fill={GOLD} />
        <circle cx="-2" cy="-39" r="12" fill="#b9793f" />
        <circle cx="-2" cy="-39" r="4" fill={GOLD} />
      </g>
    </g>
  )
})

/** In armour since six this morning. */
function Knight({ standing }: { standing?: boolean }) {
  const steel = '#9db0c4'

  return (
    <g transform="translate(-1360 -12)">
      {standing ? (
        <>
          <path d="M-10 -68v60M12 -68v60" stroke={steel} strokeWidth="15" />
          <path d="M-20 0q0 -13 10 -13h10q8 2 8 13zM4 0q0 -13 10 -13h10q8 2 8 13z" fill="#7f93a8" />
        </>
      ) : (
        <>
          <path
            d="M-8 -66h34v58"
            stroke={steel}
            strokeWidth="15"
            strokeLinejoin="round"
            fill="none"
          />
          <path d="M16 0q0 -13 12 -13h14q8 2 8 13z" fill="#7f93a8" />
        </>
      )}
      <path d="M-26 -122q24 -14 48 0l4 58h-56z" fill={steel} />
      <path d="M-26 -92h50" stroke="#7f93a8" strokeWidth="6" />
      <path d="M-18 -164q0 -22 18 -22t18 22v36h-36z" fill={steel} />
      <path d="M-2 -156h22v7H-2zM2 -144h18v5H2z" fill={INK} />
      <path d="M-2 -186q-30 -26 -44 2 26 -8 42 8z" fill={RED} />
      <path
        d="M16 -112l20 24 18 -8"
        stroke="#7f93a8"
        strokeWidth="11"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
      <path d="M46 -118h20v20H46z" fill={CREAM} />
      <path d="M66 -114q9 1 8 7t-8 6" stroke={CREAM} strokeWidth="4" fill="none" />
    </g>
  )
}

/** Third egg from the left. */
function Chicken({ standing }: { standing?: boolean }) {
  return (
    <g transform="translate(-1228 -12)">
      {standing ? (
        <>
          <path d="M-6 -48v40M14 -48v40" stroke={GOLD_DARK} strokeWidth="8" />
          <path d="M-16 0h26l-8 -12h-12zM6 0h28l-8 -12H12z" fill={GOLD_DARK} />
        </>
      ) : (
        <>
          <path
            d="M-2 -66h30v50"
            stroke={GOLD_DARK}
            strokeWidth="9"
            strokeLinejoin="round"
            fill="none"
          />
          <path d="M16 0h34l-10 -14H24z" fill={GOLD_DARK} />
        </>
      )}
      <path
        d="M-40 -96q-26 -6 -24 -34 22 8 40 14 22 -14 46 0 16 30 0 54h-46q-22 -12 -16 -34z"
        fill={CREAM}
      />
      <path d="M-18 -166q0 -24 21 -24t21 24v52h-42z" fill={CREAM} />
      <circle cx="8" cy="-160" r="13" fill={INK} />
      <path d="M26 -170l22 9 -22 10z" fill={GOLD_DARK} />
      <path d="M-8 -188q-6 -16 6 -16 4 -10 12 0 12 -2 8 14z" fill={RED} />
      <circle cx="14" cy="-182" r="3.500" fill={INK} />
      <path d="M-20 -106q18 -6 28 10 -12 20 -28 8z" fill="#e9d7bd" />
      <path d="M12 -86l24 -20 24 6 -26 22z" fill="#b9d4ea" />
      <path d="M22 -92l22 5M28 -98l22 5" stroke={INK} strokeWidth="2.500" />
    </g>
  )
}

/** Has flown in for this. */
function Alien({ standing }: { standing?: boolean }) {
  const green = '#7ccf6b'

  return (
    <g transform="translate(-1100 -12)">
      {standing ? (
        <>
          <path d="M-10 -68v60M10 -68v60" stroke={INK} strokeWidth="13" />
          <path d="M-18 0q0 -12 9 -12h9q8 2 8 12zM3 0q0 -12 9 -12h9q8 2 8 12z" fill={INK} />
        </>
      ) : (
        <>
          <path
            d="M-4 -66h28v52"
            stroke={INK}
            strokeWidth="13"
            strokeLinejoin="round"
            fill="none"
          />
          <path d="M14 0q0 -12 10 -12h12q8 2 8 12z" fill={INK} />
        </>
      )}
      <path d="M-24 -118q22 -13 44 0l4 54h-52z" fill="#7c5cff" />
      <path d="M-6 -132H6v18H-6z" fill={green} />
      <path d="M-26 -160q0 -30 27 -30t27 30q-4 32 -27 34 -23 -2 -27 -34z" fill={green} />
      <path d="M-4 -166q14 -8 14 6 -4 12 -14 4zM12 -158q6 -14 13 -6 0 12 -11 12z" fill={INK} />
      <path
        d="M-10 -188l-10 -22M12 -188l10 -22"
        stroke={green}
        strokeWidth="5"
        strokeLinecap="round"
      />
      <circle cx="-21" cy="-212" r="6" fill={RED} />
      <circle cx="23" cy="-212" r="6" fill={RED} />
      <path
        d="M14 -106l20 18 16 -10"
        stroke={green}
        strokeWidth="9"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
      <path d="M44 -112l22 -5 3 9 -22 5z" fill="#f0bd74" />
    </g>
  )
}

/* ------------------------------------------------------------------ where it ends --- */

const BigStage = memo(function BigStage({ x, lit }: { x: number; lit: boolean }) {
  const letters = [...'BRAVO!']

  return (
    <g transform={`translate(${x} 0)`} className="stage-floor" data-lit={lit || undefined}>
      <path d="M-330 -18q0 -18 18 -18h1000q18 0 18 18v30h-1036z" fill={HALL_LINE} />
      <path d="M-330 12h1036v14h-1036z" fill={INK} />
      <path d="M-300 -36v-370h976v370z" fill={HALL_SOFT} />
      <g className="stage-room">
        <path d="M-300 -36v-370h976v370z" fill="#6cc3f2" />
        <path
          d="M188 -36L-300 -130v-140zM188 -36L-170 -406H10zM188 -36L124 -406h128zM188 -36L366 -406h180zM188 -36L676 -270v140z"
          fill="#9bd8f7"
        />
        <path
          d="M-96 -416L-20 -36h190L-56 -416zM472 -416L396 -36H206l226 -380z"
          fill="#fff8d2"
          opacity="0.4"
        />
      </g>

      {letters.map((letter, at) => (
        <g key={at} transform={`translate(${-32 + at * 88} -${302 + [0, 16, 24, 24, 16, 0][at]!})`}>
          <rect x="-39" y="-68" width="78" height="86" rx="10" fill={INK} />
          <text
            y="6"
            textAnchor="middle"
            className="stage-sign stage-bulb"
            style={{ transitionDelay: `${500 + at * 110}ms` }}
            fontSize="74"
          >
            {letter}
          </text>
        </g>
      ))}

      <path d="M-330 -442h140q10 240 -90 406h-50zM706 -442H566q-10 240 90 406h50z" fill={RED} />
      <path
        d="M-300 -442q0 240 -14 406M-262 -442q2 240 -32 406M-222 -442q6 230 -54 406M676 -442q0 240 14 406M638 -442q-2 240 32 406M598 -442q-6 230 54 406"
        stroke={RED_DARK}
        strokeWidth="9"
        fill="none"
      />
      <path d="M-340 -462h1056v44h-1056z" fill={RED_DARK} />
      <path
        d="M-340 -420q44 34 88 0 44 34 88 0 44 34 88 0 44 34 88 0 44 34 88 0 44 34 88 0 44 34 88 0 44 34 88 0 44 34 88 0 44 34 88 0 44 34 88 0 44 34 88 0z"
        fill={RED}
      />

      <g transform="translate(1292 -24)">
        <g className="stage-hop" style={{ animationDuration: '820ms' }}>
          <Knight standing />
        </g>
      </g>
      <g transform="translate(1290 -24)">
        <g className="stage-hop">
          <Chicken standing />
        </g>
      </g>
      <g transform="translate(1424 -24)">
        <g className="stage-hop" style={{ animationDelay: '260ms' }}>
          <Alien standing />
        </g>
      </g>
      <Person x={450} y={-36} flip ink={INK} wear={RED}>
        <path
          d="M-15 -124q-6 -24 15 -24 20 0 14 20 -10 -8 -18 -4 0 14 -6 22 -6 -4 -5 -14z"
          fill={INK}
        />
        <path
          d="M14 -94l20 2 10 -14M-14 -94l28 14 28 -22"
          stroke={INK}
          strokeWidth="9"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
      </Person>
      <g transform="translate(198 -36)">
        <path d="M-60 0v-34H60V0z" fill={GOLD} />
        <path d="M-60 -34H60v9H-60z" fill={GOLD_DARK} />
        <text y="-7" textAnchor="middle" className="stage-sign" fontSize="18" fill={INK}>
          1
        </text>
        <Person x={0} y={-34} ink={INK} wear={TEAL}>
          <path d="M-14 -128q-2 -19 14 -19 17 0 14 15 -12 -4 -18 2 -4 8 -10 2z" fill="#7a4a2a" />
          <path
            d="M-14 -96l-22 -20 -2 -26M14 -96l20 -22 2 -26"
            stroke={INK}
            strokeWidth="9.500"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
          <path d="M-24 -196h48q0 34 -18 38v10h12v8h-36v-8h12v-10q-18 -4 -18 -38z" fill={GOLD} />
          <path
            d="M-24 -190q-18 0 -14 14 4 10 18 10M24 -190q18 0 14 14 -4 10 -18 10"
            stroke={GOLD}
            strokeWidth="6"
            fill="none"
          />
          <path
            d="M-8 -190q-2 20 4 26"
            stroke={CREAM}
            strokeWidth="5"
            fill="none"
            strokeLinecap="round"
          />
        </Person>
      </g>

      {/* Row one. */}
      <path d="M-420 26H796l120 300H-540z" fill={HALL_LINE} className="stage-room" />
      {Array.from({ length: 15 }, (_, i) => (
        <g key={i} transform={`translate(${-300 + i * 70} ${74 + ((i * 7) % 3) * 7})`}>
          <g
            className={i % 2 ? 'stage-hop' : undefined}
            style={{ animationDuration: `${640 + (i % 4) * 90}ms` }}
          >
            <circle cy="-48" r="21" fill={INK} />
            <path d="M-34 40v-44q4 -22 34 -22t34 22v44z" fill={INK} />
            {i % 3 === 1 ? (
              <path
                d="M-26 -10L-40 -62M26 -10L40 -64"
                stroke={INK}
                strokeWidth="11"
                strokeLinecap="round"
              />
            ) : null}
            {i % 4 === 2 ? <path d="M-20 -58q-4 -18 20 -18t20 18z" fill={INK} /> : null}
          </g>
        </g>
      ))}
    </g>
  )
})
