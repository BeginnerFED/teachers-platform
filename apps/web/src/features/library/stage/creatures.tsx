import type { Mood } from './cast'

/**
 * Not everybody who talks in a lesson is a person. "Captain the parrot", "The cat",
 * "Robot" — a name that ends in one of these gets the animal rather than a man called Cat.
 */
export const CREATURES = ['parrot', 'cat', 'dog', 'robot'] as const
export type Creature = (typeof CREATURES)[number]

const CLUES: [RegExp, Creature][] = [
  [/(?<!\p{L})(?:parrot|папуга|папуг)\s*\d*$/iu, 'parrot'],
  [/(?<!\p{L})(?:cat|kitten|кіт|кішка|котик)\s*\d*$/iu, 'cat'],
  [/(?<!\p{L})(?:dog|puppy|пес|собака)\s*\d*$/iu, 'dog'],
  [/(?<!\p{L})(?:robot|робот)\s*\d*$/iu, 'robot'],
]

/** A dog is a dog; a dog owner is somebody else. */
export const creatureIn = (name: string): Creature | undefined =>
  CLUES.find(([clue]) => clue.test(name.trim()))?.[1]

/** How each of them sounds, next to a person's 1. */
export const CREATURE_PITCH: Record<Creature, number> = {
  parrot: 1.7,
  cat: 1.5,
  dog: 0.7,
  robot: 0.4,
}

const INK = '#0f2b2c'

/** Drawn on the same 120 by 120 as the people, and with the same parts that move. */
export function CreatureFigure({
  kind,
  mood,
  hat,
}: {
  kind: Creature
  mood: Mood
  /** The captain's own. */
  hat?: boolean
}) {
  switch (kind) {
    case 'parrot':
      return (
        <>
          <path d="M8 124q0-39 36-42h32q36 3 36 42z" fill="#14805a" />
          <path d="M33 124q0-32 27-34 27 2 27 34z" fill="#ffd05e" />
          <path
            d="M44 105q5 5 10 0M66 105q5 5 10 0M55 114q5 5 10 0"
            stroke="#e39a2f"
            strokeWidth="2.8"
            strokeLinecap="round"
            fill="none"
          />
          <g className="stage-head">
            {hat ? null : (
              <path d="M57 28Q42 24 42 8q13 3 18 14Q62 8 76 4q4 15-8 25z" fill="#e0482e" />
            )}
            <path d="M29 55q0-33 31-33t31 33v9q0 27-31 27T29 64z" fill="#1fa876" />
            <circle cx="45" cy="53" r="13" fill="#fff" />
            <circle cx="75" cy="53" r="13" fill="#fff" />
            {/* Under a hat there is still a face. */}
            <Eyes mood={mood} at={[45, 75]} y={hat ? 55 : 53} browed={hat ? 45 : 38} />
            <circle cx="36" cy="73" r="5" fill="#ff8a78" />
            <circle cx="84" cy="73" r="5" fill="#ff8a78" />
            <g className="stage-mouth">
              <path d="M52 78q8 4 16 0 0 11-8 12-8-1-8-12z" fill="#c9772c" />
            </g>
            <path d="M45 66q2-12 15-12t15 12q0 9-8 13-4 2-7 9-3-7-7-9-8-4-8-13z" fill="#ffb02e" />
            <path
              d="M54.5 62.5v1.5M65.5 62.5v1.5"
              stroke={INK}
              strokeWidth="2.8"
              strokeLinecap="round"
            />
            {hat ? <CaptainsHat high /> : null}
          </g>
        </>
      )
    case 'cat':
      return (
        <>
          <path d="M14 124q0-34 30-37h32q30 3 30 37z" fill="#e08a30" />
          <path d="M41 124q0-29 19-32 19 3 19 32z" fill="#fff2dc" />
          <g className="stage-head">
            <path d="M31 48l-4-35 24 15zM89 48l4-35-24 15z" fill="#e08a30" />
            <path d="M35 38l-2-15 12 9zM85 38l2-15-12 9z" fill="#ffb9a8" />
            <path d="M27 57q0-33 33-33t33 33q0 32-33 32T27 57z" fill="#f2a349" />
            <path
              d="M60 25v11M50 27l2 8M70 27l-2 8"
              stroke="#c9742a"
              strokeWidth="4"
              strokeLinecap="round"
            />
            <Eyes mood={mood} at={[46, 74]} y={55} browed={43} />
            <path d="M42 72q0-10 18-10t18 10q0 14-18 14T42 72z" fill="#fff2dc" />
            <path d="M55 64h10l-5 5.5z" fill="#e0604a" />
            <path
              d="M34 68l-17-4M34 74l-17 3M86 68l17-4M86 74l17 3"
              stroke="#fff"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
            <g className="stage-mouth">
              <Muzzle mood={mood} y={74} />
            </g>
            {hat ? <CaptainsHat high /> : null}
          </g>
        </>
      )
    case 'dog':
      return (
        <>
          <path d="M12 124q0-34 32-37h32q32 3 32 37z" fill="#b87a42" />
          <path d="M42 124q0-29 18-32 18 3 18 32z" fill="#fff2dc" />
          <path d="M42 90q18 10 36 0v8q-18 10-36 0z" fill="#d8402f" />
          <circle cx="60" cy="103" r="5" fill="#ffcf5c" />
          <g className="stage-head">
            <path d="M29 54q0-31 31-31t31 31v9q0 27-31 27T29 63z" fill="#cf9158" />
            <path d="M60 23q31 0 31 31v6q-24 2-31-37z" fill="#fff2dc" />
            <path
              d="M35 28q-19-1-20 25 0 17 9 23 11-7 13-29zM85 28q19-1 20 25 0 17-9 23-11-7-13-29z"
              fill="#7a4a2e"
            />
            <Eyes mood={mood} at={[47, 73]} y={52} browed={40} />
            <path d="M41 72q0-14 19-14t19 14q0 16-19 16T41 72z" fill="#fff2dc" />
            <path d="M51 62q9-6 18 0-1 9-9 9t-9-9z" fill={INK} />
            <g className="stage-mouth">
              <Muzzle mood={mood} y={76} />
            </g>
            {hat ? <CaptainsHat high /> : null}
          </g>
        </>
      )
    case 'robot':
      return (
        <>
          <path d="M12 124v-16q0-13 13-13h70q13 0 13 13v16z" fill="#8fabbd" />
          <rect x="50" y="82" width="20" height="16" fill="#5f7c8e" />
          <rect x="40" y="105" width="40" height="22" rx="6" fill={INK} />
          <circle cx="50" cy="114" r="3.5" fill="#e0482e" />
          <circle cx="61" cy="114" r="3.5" fill="#ffcf5c" />
          <circle cx="72" cy="114" r="3.5" fill="#73dfbe" />
          <g className="stage-head">
            {hat ? null : (
              <>
                <path d="M60 28V15" stroke={INK} strokeWidth="4" />
                <circle cx="60" cy="12" r="5.5" fill="#e0482e" />
              </>
            )}
            <rect x="19" y="46" width="12" height="22" rx="5" fill="#5f7c8e" />
            <rect x="89" y="46" width="12" height="22" rx="5" fill="#5f7c8e" />
            <rect x="27" y="26" width="66" height="62" rx="18" fill="#cfdfe9" />
            <rect x="35" y="36" width="50" height="42" rx="12" fill={INK} />
            <Eyes mood={mood} at={[48, 72]} y={53} browed={43} ink="#73dfbe" />
            <g className="stage-mouth">
              <Mouthline mood={mood} y={68} ink="#73dfbe" />
            </g>
            {hat ? <CaptainsHat high /> : null}
          </g>
        </>
      )
  }
}

/** The hat goes on last, over whoever's hair or feathers there are. */
export function CaptainsHat({ high = false }: { high?: boolean }) {
  return (
    <g transform={high ? 'translate(0 -6)' : undefined}>
      <path d="M31 36q-11-13 3-18 26-11 52 0 14 5 3 18-29-8-58 0z" fill="#fff" />
      <path d="M31 35q29-8 58 0v9q-29-8-58 0z" fill={INK} />
      <path d="M31 43q29-9 58 0 5 6-4 6-25-6-50 0-9 0-4-6z" fill="#2f5fb3" />
      <circle cx="60" cy="31" r="6" fill="#ffcf5c" />
      <path d="M60 27.5v7M57 31.5q3 3.5 6 0" stroke={INK} strokeWidth="1.8" fill="none" />
    </g>
  )
}

function Eyes({
  mood,
  at: [left, right],
  y,
  browed,
  ink = INK,
}: {
  mood: Mood
  at: [number, number]
  y: number
  /** How high the brows are. */
  browed: number
  ink?: string
}) {
  const line = { stroke: ink, strokeWidth: 3.2, strokeLinecap: 'round' as const, fill: 'none' }

  if (mood === 'happy') {
    return <path d={`M${left - 5} ${y + 2}q5-7 10 0M${right - 5} ${y + 2}q5-7 10 0`} {...line} />
  }

  const brows: Record<Exclude<Mood, 'happy'>, string | null> = {
    calm: null,
    cross: `M${left - 6} ${browed - 1}l12 5M${right + 6} ${browed - 1}l-12 5`,
    worried: `M${left - 6} ${browed + 3}q6-1 10-6M${right + 6} ${browed + 3}q-6-1-10-6`,
    surprised: `M${left - 5} ${browed - 2}q5-4 10 0M${right - 5} ${browed - 2}q5-4 10 0`,
  }
  const tall = mood === 'surprised' ? 5.6 : 4.6

  return (
    <>
      <g className="stage-blink" fill={ink}>
        <ellipse cx={left} cy={y} rx="4" ry={tall} />
        <ellipse cx={right} cy={y} rx="4" ry={tall} />
      </g>
      {brows[mood] ? <path d={brows[mood]} {...line} /> : null}
    </>
  )
}

function Mouthline({ mood, y, ink }: { mood: Mood; y: number; ink: string }) {
  const line = { stroke: ink, strokeWidth: 3, strokeLinecap: 'round' as const, fill: 'none' }

  switch (mood) {
    case 'happy':
      return <path d={`M50 ${y - 2}h20q-1 9-10 9t-10-9z`} fill={ink} />
    case 'cross':
      return <path d={`M52 ${y + 3}q8-6 16 0`} {...line} />
    case 'worried':
      return <path d={`M51 ${y + 1}q4-4 8 0t9-1`} {...line} />
    case 'surprised':
      return <ellipse cx="60" cy={y + 1} rx="4.5" ry="4.5" fill={ink} />
    default:
      return <path d={`M53 ${y}h14`} {...line} />
  }
}

/** The mouth of something with a nose above it. */
function Muzzle({ mood, y }: { mood: Mood; y: number }) {
  const line = { stroke: INK, strokeWidth: 2.6, strokeLinecap: 'round' as const, fill: 'none' }

  if (mood === 'happy' || mood === 'surprised') {
    return (
      <>
        <path d={`M52 ${y}q8 3 16 0 0 9-8 9t-8-9z`} fill={INK} />
        <path d={`M55 ${y + 6}q5-3 10 0-2 3-5 3t-5-3z`} fill="#ff8a78" />
      </>
    )
  }

  return mood === 'calm' ? (
    <path d={`M60 ${y - 3}v3q-3 5-8 2M60 ${y}q3 5 8 2`} {...line} />
  ) : (
    <path d={`M53 ${y + 5}q7-7 14 0`} {...line} />
  )
}
