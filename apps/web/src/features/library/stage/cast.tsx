import type { ReactNode } from 'react'
import { hashString } from '@tp/shared'
import { cn } from '@/lib/utils'
import { CaptainsHat, CREATURE_PITCH, creatureIn, CreatureFigure, type Creature } from './creatures'
import { bareName, dressed, isShe } from './names'
import type { Speaker } from './voice'

/**
 * Faces for the people in a lesson. A dialogue is written as names and lines; here a name
 * becomes somebody — the same somebody every time it turns up, on every screen — with a
 * face, clothes that suit the part, and a voice to match.
 *
 * Drawn from parts rather than kept as pictures, so a teacher who types "Mr Novak" into a
 * dialogue has a Mr Novak, and nobody had to draw one.
 */

export const MOODS = ['calm', 'happy', 'cross', 'worried', 'surprised'] as const
export type Mood = (typeof MOODS)[number]

type Hair =
  | 'short'
  | 'parted'
  | 'curly'
  | 'bald'
  | 'crop'
  | 'bob'
  | 'long'
  | 'bun'
  | 'tail'
  | 'puff'
  | 'afro'
  | 'waves'
  | 'curls'
type Outfit =
  'crew' | 'suit' | 'uniform' | 'collar' | 'apron' | 'hood' | 'scarf' | 'coat' | 'trench'
type Extra =
  | 'glasses'
  | 'moustache'
  | 'beard'
  | 'earrings'
  | 'headset'
  | 'chef'
  | 'cap'
  | 'captain'
  | 'shades'
  | 'fedora'
  | 'sunhat'
  | 'crown'

export type Character = {
  /** When it is not a person at all. */
  creature?: Creature
  child?: boolean
  female: boolean
  skin: number
  hair: Hair
  shade: string
  outfit: Outfit
  top: string
  backdrop: string
  extras: Extra[]
  pitch: number
}

/** Each with the tone that shapes it: under the chin, the side of the nose. */
const SKIN = [
  ['#ffd9b8', '#f3b88f'],
  ['#f6c39a', '#e2a274'],
  ['#dc9f6e', '#c08350'],
  ['#a86a42', '#8c5432'],
  ['#7a4a2e', '#603721'],
] as const

const SHADES = ['#0f2b2c', '#4a2a1a', '#8a4a22', '#c9772c', '#e9b84f', '#d8dcd8']
const TOPS = ['#d8402f', '#17686b', '#e9a23b', '#2f5fb3', '#1c7a5a', '#a03a68', '#5b4b8a']
const BACKDROPS = ['#ffd37a', '#bfe3d6', '#f9c9a0', '#cfe0f7', '#ffc7c0', '#dbe8b8']

/** A part that comes with its clothes. */
const PARTS: [RegExp, Partial<Character>][] = [
  [
    /\b(reception(?:ist)?|clerk|concierge|front desk)\b|рецепці/i,
    {
      outfit: 'uniform',
      top: '#d8402f',
      hair: 'bun',
      shade: '#4a2a1a',
      female: true,
      extras: [],
      backdrop: '#bfe3d6',
    },
  ],
  [/\bwait(?:er|ress)\b|офіціант/i, { outfit: 'uniform', top: '#0f2b2c', backdrop: '#ffd37a' }],
  [/\b(chef|cook)\b|кухар/i, { outfit: 'coat', extras: ['chef'], backdrop: '#ffc7c0' }],
  [
    /\b(captain|pilot)\b|капітан|пілот/i,
    { outfit: 'suit', extras: ['captain'], backdrop: '#cfe0f7' },
  ],
  [/\b(barista|hairdresser|stylist|barber|colou?rist)\b|перукар|стиліст/i, { outfit: 'apron' }],
  [/\b(dr|doctor|nurse|dentist|scientist)\b|лікар/i, { outfit: 'coat', extras: ['glasses'] }],
  [
    /\b(inspector|detective|spy)\b|детектив|інспектор/i,
    { outfit: 'trench', extras: ['fedora'], top: '#a83a2c', backdrop: '#cfe0f7' },
  ],
  [
    /\b(police(?:man|woman)?|officer|guard|conductor|postman)\b|поліц|охорон|провідни|листонош/i,
    { outfit: 'uniform', top: '#2b4a8c', extras: ['cap'], backdrop: '#cfe0f7' },
  ],
  [/\bdriver\b|воді[йя]|таксист/i, { extras: ['cap'] }],
  [
    /\b(king|queen|prince|princess)\b|корол|принц/i,
    { outfit: 'scarf', top: '#a03a68', extras: ['crown'], backdrop: '#ffd37a' },
  ],
  [
    /\b(old|granny|grand(?:ma|pa|dad|mother|father))\b|бабус|дідус/i,
    { shade: '#d8dcd8', extras: ['glasses'] },
  ],
  [/\b(little|boy|girl|kid|child)\b|хлопчик|дівчинк|дитин/i, { child: true, extras: [] }],
  [/\b(teacher|professor)\b|вчител/i, { outfit: 'collar', extras: ['glasses'] }],
  [
    /\b(boss|manager|interviewer|candidate|director|businessman)\b|менеджер|директор|кандидат/i,
    { outfit: 'suit' },
  ],
  [/\b(caller|operator|agent|reporter|presenter|host)\b|репортер|ведуч/i, { extras: ['headset'] }],
  [/\b(singer|star|rock)\b|співа/i, { extras: ['shades'], outfit: 'collar', hair: 'waves' }],
]

const GREY = '#d8dcd8'

/** The student, and the regulars of our own stories, who look the way the story says. */
const REGULARS: Record<string, Partial<Character>> = {
  you: { hair: 'puff' },
  novak: { outfit: 'suit' },
  grey: { outfit: 'suit', hair: 'parted' },
  'moon junior': { outfit: 'suit' },
  'max storm': { extras: ['shades'], outfit: 'collar', hair: 'waves' },
  whitmore: { shade: GREY, extras: ['glasses'] },
  nightingale: { shade: GREY, extras: ['glasses'] },
  'ruby flint': { shade: GREY, extras: ['glasses', 'earrings'] },
  crumb: { hair: 'parted', shade: GREY, outfit: 'scarf', top: '#6f7d80', extras: ['glasses'] },
  otto: { outfit: 'uniform', top: '#2f5fb3', extras: ['cap'] },
  sophie: { skin: 0, hair: 'long', shade: '#e9b84f' },
  tom: { skin: 0, hair: 'short', shade: '#8a4a22', extras: [] },
  tim: { skin: 0, hair: 'parted', shade: '#8a4a22', extras: ['moustache'] },
  timmy: { child: true, extras: [] },
  zoe: { shade: '#4a2a1a' },
}

/** What somebody has on today, in the words that follow their name. */
const TODAY: [RegExp, Extra][] = [
  [/\bmoustache\b|вус/i, 'moustache'],
  [/\bbeard\b|бород/i, 'beard'],
  [/\b(?:sun|dark )glasses\b|темн\S* окуляр/i, 'shades'],
  [/(?<!sun|dark )\bglasses\b/i, 'glasses'],
  [/\bhat\b|капелюх/i, 'fedora'],
  [/\bcrown\b|корон/i, 'crown'],
  [/\bcap\b|кепк/i, 'cap'],
  [/\b(?:headphones|headset)\b|навушник/i, 'headset'],
]
const WORN: [RegExp, Outfit][] = [
  [/\buniform\b|форм[іа]/i, 'uniform'],
  [/\b(?:suit|tie)\b|костюм|краватк/i, 'suit'],
  [/\bcoat\b|пальт|плащ/i, 'trench'],
  [/\bscarf\b|шарф/i, 'scarf'],
  [/\bhood(?:ie|y)?\b|худі/i, 'hood'],
  [/\bapron\b|фартус/i, 'apron'],
]
const DYED: [RegExp, string][] = [
  [/\bgreen hair\b|зелен\S* волосс/i, '#3fae5a'],
  [/\bblue hair\b|син\S* волосс/i, '#3f7fe0'],
  [/\bpink hair\b|рожев\S* волосс/i, '#ff7fb0'],
  [/\bpurple hair\b|фіолетов\S* волосс/i, '#8a5bd6'],
  [/\b(?:red|orange) hair\b|руд\S* волосс/i, '#e2672c'],
  [/\bblonde? hair\b|світл\S* волосс/i, '#f2cf6b'],
  [/\b(?:grey|gray|white) hair\b|сив\S* волосс/i, '#d8dcd8'],
]

/** Nobody pulls one of these over a bun. */
const HATS: Extra[] = ['chef', 'cap', 'captain', 'fedora', 'sunhat']
const UNDER_NO_HAT: Hair[] = ['bun', 'afro']

const HERS: Hair[] = ['bob', 'long', 'bun', 'tail', 'afro', 'waves', 'curls']
const HIS: Hair[] = ['short', 'parted', 'curly', 'bald', 'crop']
const BOYS: Hair[] = ['short', 'parted', 'curly']
const PLAY: Outfit[] = ['crew', 'hood', 'scarf']
const OUTFITS: Outfit[] = ['crew', 'collar', 'hood', 'scarf', 'suit']

/** A married couple shares a name, not a face. */
const MRS = /^(?:mrs|ms|miss|пані)(?!\p{L})/iu

const partIn = (name: string) => PARTS.find(([clue]) => clue.test(name))?.[1]

export function castFor(name: string): Character {
  // "Carla in a moustache" is Carla: the same face, and a moustache.
  const { self, today: now } = dressed(name)
  const bare = bareName(name)
  const seed = hashString(MRS.test(self) ? self.toLowerCase() : bare)
  const pick = <T,>(items: readonly T[], shift: number): T =>
    items[(seed >>> shift) % items.length] as T

  const part = { ...partIn(self), ...REGULARS[bare] }
  const child = part.child
  const female = part.female ?? isShe(self) ?? seed % 2 === 0
  const skin = part.skin ?? (seed >>> 5) % SKIN.length
  const extras: Extra[] = [...(part.extras ?? [])]

  if (!part.extras) {
    if ((seed >>> 9) % 4 === 0) extras.push('glasses')
    if (female && (seed >>> 11) % 3 === 0) extras.push('earrings')
    if (!female && (seed >>> 13) % 3 === 0) extras.push((seed >>> 15) % 2 ? 'moustache' : 'beard')
  }

  for (const [clue, extra] of TODAY) {
    if (!clue.test(now) || extras.includes(extra)) continue
    extras.push(extra === 'fedora' && female ? 'sunhat' : extra)
  }

  let hair = part.hair ?? pick(female ? HERS : child ? BOYS : HIS, 3)
  if (hair === 'afro' && skin < 3) hair = 'waves'
  if (hair === 'afro' && !extras.includes('earrings')) extras.push('earrings')
  if (UNDER_NO_HAT.includes(hair) && HATS.some((hat) => extras.includes(hat))) hair = 'bob'

  const creature = creatureIn(self)

  return {
    creature,
    child,
    female,
    skin,
    hair,
    shade: DYED.find(([clue]) => clue.test(now))?.[1] ?? part.shade ?? pick(SHADES, 7),
    outfit:
      WORN.find(([clue]) => clue.test(now))?.[1] ?? part.outfit ?? pick(child ? PLAY : OUTFITS, 17),
    top: part.top ?? pick(TOPS, 19),
    backdrop: part.backdrop ?? pick(BACKDROPS, 23),
    extras,
    pitch: creature
      ? CREATURE_PITCH[creature]
      : 0.86 + ((seed >>> 21) % 7) * 0.05 + (child ? 0.4 : female ? 0.08 : -0.06),
  }
}

/** The student is the same somebody in every lesson, dressed for the part they play in it. */
export function studentAs(role = ''): Character {
  const you = castFor('You')
  const {
    outfit = you.outfit,
    top = you.top,
    backdrop = you.backdrop,
    extras = [],
  } = partIn(role) ?? {}

  return { ...you, outfit, top, backdrop, extras: [...new Set([...you.extras, ...extras])] }
}

/** Small boys talk like their mothers, only higher. */
export const voiceOf = (who: Character): Speaker => ({
  female: who.female || who.child === true,
  pitch: who.pitch,
})

const INK = '#0f2b2c'

/** A child is mostly head: the same shoulders, less of them. */
const SMALL = 'translate(60 124) scale(0.76 0.86) translate(-60 -124)'

/** One person, head and shoulders. `speaking` moves the mouth; everything else is mood. */
export function Portrait({
  who,
  mood = 'calm',
  speaking = false,
  bare = false,
  className,
}: {
  who: Character
  mood?: Mood
  speaking?: boolean
  /** Without the colour behind them: they are standing somewhere. */
  bare?: boolean
  className?: string
}) {
  const [skin, shadow] = SKIN[who.skin] ?? SKIN[0]
  const has = (extra: Extra) => who.extras.includes(extra)
  const frame = {
    viewBox: '0 0 120 120',
    'aria-hidden': true,
    'data-speaking': speaking || undefined,
    className: cn('stage-face shrink-0 overflow-hidden', className),
    style: bare ? undefined : { background: who.backdrop },
  }

  if (who.creature) {
    return (
      <svg {...frame}>
        <CreatureFigure kind={who.creature} mood={mood} hat={has('captain')} />
      </svg>
    )
  }

  return (
    <svg {...frame}>
      <HairBack style={who.hair} shade={who.shade} hat={HATS.some(has)} />
      <g transform={who.child ? SMALL : undefined}>
        <Clothes who={who} shadow={shadow} skin={skin} />
      </g>

      <g className="stage-head">
        <circle cx="35" cy="57" r="6" fill={skin} />
        <circle cx="85" cy="57" r="6" fill={skin} />
        {has('earrings') ? (
          <g fill="#ffc53d">
            <circle cx="34" cy="67" r="3" />
            <circle cx="86" cy="67" r="3" />
          </g>
        ) : null}
        <path d="M36 48q0-24 24-24t24 24v12q0 25-24 25T36 60z" fill={skin} />
        <Face mood={mood} shadow={shadow} shades={has('shades')} child={who.child} />
        {has('beard') ? (
          <path
            d="M36 58q3 5 8 5 6-3 16-3t16 3q5 0 8-5v5q0 25-24 25T36 63zM52 71q8 6 16 0-1-3-8-3t-8 3z"
            fillRule="evenodd"
            fill={who.shade}
          />
        ) : null}
        {has('moustache') ? (
          <path
            d="M60 66q-5-4-10-1-4 3-7 2 4 6 11 4 4-1 6-3 2 2 6 3 7 2 11-4-3 1-7-2-5-3-10 1z"
            fill={who.shade}
          />
        ) : null}
        <HairFront style={who.hair} shade={who.shade} />
        {has('glasses') ? (
          <g fill="none" stroke={INK} strokeWidth="2.6">
            <circle cx="49.5" cy="54" r="8.5" />
            <circle cx="70.5" cy="54" r="8.5" />
            <path d="M58 53q2-2 4 0M41 52l-6-2M79 52l6-2" />
          </g>
        ) : null}
        {has('shades') ? (
          <path d="M37 48h46v5q0 9-9 9t-11-9h-6q-2 9-11 9t-9-9z" fill={INK} />
        ) : null}
        {has('headset') ? (
          <g fill="none" stroke={INK} strokeWidth="4">
            <path d="M34 54q0-32 26-32t26 32" />
            <path d="M86 60q0 16-18 17" strokeWidth="2.6" />
            <rect x="29" y="50" width="8" height="15" rx="4" fill={INK} stroke="none" />
            <rect x="83" y="50" width="8" height="15" rx="4" fill={INK} stroke="none" />
          </g>
        ) : null}
        {has('chef') ? (
          <path
            d="M37 38q-13-2-12-13 2-9 13-8 5-10 22-10t22 10q11-1 13 8 1 11-12 13v4H37z"
            fill="#fff"
          />
        ) : null}
        {has('captain') ? <CaptainsHat /> : null}
        {has('fedora') ? (
          <>
            <path d="M34 38q1-25 15-26 11 6 22 0 14 1 15 26-26 8-52 0z" fill="#c2935a" />
            <path d="M34 30q26 9 52 0l1 9q-27 9-54 0z" fill={INK} />
            <path d="M19 41q41-10 82 0 3 5-4 7-37-9-74 0-7-2-4-7z" fill="#c2935a" />
          </>
        ) : null}
        {has('sunhat') ? (
          <>
            <path d="M35 40q-3-32 25-32t25 32q-25 8-50 0z" fill="#ffe9bd" />
            <path d="M34.6 26q25.400 8 50.800 0l0.200 11q-25.600 8-51.200 0z" fill={who.top} />
            <path d="M7 48q16-15 53-15t53 15q3 6-5 8-20-13-48-13T12 56q-8-2-5-8z" fill="#fff3d6" />
            <Flower x={41} y={29} />
            <Flower x={53} y={32} />
          </>
        ) : null}
        {has('crown') ? (
          <>
            <path d="M37 37l-4-23 14 10 13-15 13 15 14-10-4 23q-23-6-46 0z" fill="#ffc53d" />
            <path d="M37 37q23-6 46 0l-1-5q-22-6-44 0z" fill="#e39a2f" />
            <circle cx="60" cy="25" r="3.4" fill="#d8402f" />
          </>
        ) : null}
        {has('cap') ? <path d="M34 42q0-22 26-22t26 22l14 3q-20 5-66 1z" fill={who.top} /> : null}
      </g>
    </svg>
  )
}

/** Five petals, pinned to a hat. */
function Flower({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path
        d="M0 -7.500a3.400 3.400 0 0 1 3.200 4.300 3.400 3.400 0 1 1 1 6 3.400 3.400 0 1 1 -4.200 3 3.400 3.400 0 1 1 -4.200 -3 3.400 3.400 0 1 1 1 -6A3.400 3.400 0 0 1 0 -7.500z"
        fill="#fff"
      />
      <circle r="2.500" fill="#d8402f" />
    </g>
  )
}

function Face({
  mood,
  shadow,
  shades,
  child = false,
}: {
  mood: Mood
  shadow: string
  shades: boolean
  child?: boolean
}) {
  const brows: Record<Mood, string> = {
    calm: 'M44 44q5-3 10-1M66 43q5-2 10 1',
    happy: 'M43 43q6-5 11-1M66 42q5-4 11 1',
    cross: 'M43 41l12 5M77 41l-12 5',
    worried: 'M43 45q6-1 10-6M77 45q-6-1-10-6',
    surprised: 'M43 39q6-5 11-1M66 38q5-4 11 1',
  }
  const round = (mood === 'surprised' ? 4.4 : 3.6) + (child ? 0.8 : 0)

  return (
    <>
      {shades ? null : (
        <>
          <path d={brows[mood]} stroke={INK} strokeWidth="3" strokeLinecap="round" fill="none" />
          {mood === 'happy' ? (
            <path
              d="M45 55q4.5-6 9 0M66 55q4.5-6 9 0"
              stroke={INK}
              strokeWidth="3.2"
              strokeLinecap="round"
              fill="none"
            />
          ) : (
            <g className="stage-blink" fill={INK}>
              <ellipse cx="49.5" cy="54" rx={child ? 3.8 : 2.9} ry={round} />
              <ellipse cx="70.5" cy="54" rx={child ? 3.8 : 2.9} ry={round} />
            </g>
          )}
        </>
      )}
      <path
        d="M60 55q4 6 0 8"
        stroke={shadow}
        strokeWidth="2.8"
        strokeLinecap="round"
        fill="none"
      />
      {mood === 'happy' || child ? (
        <g fill={shadow} opacity="0.55">
          <circle cx="43" cy="64" r="4.5" />
          <circle cx="77" cy="64" r="4.5" />
        </g>
      ) : null}
      <g className="stage-mouth">
        <Mouth mood={mood} />
      </g>
    </>
  )
}

function Mouth({ mood }: { mood: Mood }): ReactNode {
  const line = { stroke: INK, strokeWidth: 3, strokeLinecap: 'round' as const, fill: 'none' }

  switch (mood) {
    case 'happy':
      return (
        <>
          <path d="M49 70q11 0 22 0-1 11-11 11T49 70z" fill={INK} />
          <path d="M53 78q7-4 14 0-3 3-7 3t-7-3z" fill="#ff8a78" />
        </>
      )
    case 'cross':
      return <path d="M51 77q9-7 18 0" {...line} />
    case 'worried':
      return <path d="M51 75q4-4 8 0t9-1" {...line} />
    case 'surprised':
      return <ellipse cx="60" cy="75" rx="5" ry="6" fill={INK} />
    default:
      return <path d="M52 73q8 5 16 0" {...line} />
  }
}

function Clothes({
  who: { outfit, top, female },
  skin,
  shadow,
}: {
  who: Character
  skin: string
  shadow: string
}) {
  const body = 'M8 124q0-31 30-34l13-3h18l13 3q30 3 30 34z'
  const neck = (
    <>
      <path d="M49 74h22v17q-11 9-22 0z" fill={skin} />
      <path d="M49 80q11 9 22 0v4q-11 9-22 0z" fill={shadow} />
    </>
  )

  switch (outfit) {
    case 'suit':
      return (
        <>
          <path d={body} fill={INK} />
          <path d="M46 88l14 26 14-26z" fill="#fff" />
          {neck}
          {female ? null : <path d="M56 96h8l3 24H53z" fill={top} />}
          <path d="M46 88l-9 5 14 27h4zM74 88l9 5-14 27h-4z" fill="#1d4446" />
        </>
      )
    case 'uniform':
      return (
        <>
          <path d={body} fill={top} />
          <path d="M47 88l13 22 13-22z" fill="#fff" />
          {neck}
          <path d="M60 97l-10-5v11zM60 97l10-5v11z" fill={INK} />
          <rect x="79" y="102" width="17" height="7" rx="2" fill="#ffc53d" />
        </>
      )
    case 'coat':
      return (
        <>
          <path d={body} fill="#fff" />
          {neck}
          <path d="M47 88l13 14 13-14" stroke="#c9d6d4" strokeWidth="3" fill="none" />
          <path d="M60 102v20" stroke="#c9d6d4" strokeWidth="3" />
          <circle cx="66" cy="110" r="2" fill="#c9d6d4" />
        </>
      )
    case 'trench':
      return (
        <>
          <path d={body} fill="#d8ae74" />
          <path d="M46 88l14 26 14-26z" fill="#fff" />
          {neck}
          <path d="M56 96h8l3 24H53z" fill={top} />
          <path
            d="M44 82l-15 11 18 13-3 6 14 12 2-8zM76 82l15 11-18 13 3 6-14 12-2-8z"
            fill="#c2935a"
          />
          <circle cx="45" cy="117" r="2.2" fill={INK} />
          <circle cx="75" cy="117" r="2.2" fill={INK} />
        </>
      )
    case 'apron':
      return (
        <>
          <path d={body} fill="#fff4e0" />
          {neck}
          <path
            d="M38 122V98h44v24zM42 98l6-10M78 98l-6-10"
            fill={top}
            stroke={top}
            strokeWidth="5"
          />
        </>
      )
    case 'collar':
      return (
        <>
          <path d={body} fill={top} />
          {neck}
          <path d="M47 87l13 13-11 8-8-17zM73 87l-13 13 11 8 8-17z" fill="#fff" />
        </>
      )
    case 'hood':
      return (
        <>
          <path d="M36 92q0-17 24-17t24 17q-4 14-24 14T36 92z" fill={INK} opacity="0.85" />
          <path d={body} fill={top} />
          {neck}
          <path d="M42 90q18 17 36 0l4 6q-22 21-44 0z" fill={INK} opacity="0.35" />
          <path d="M52 101v13M68 101v13" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" />
        </>
      )
    case 'scarf':
      return (
        <>
          <path d={body} fill={top} />
          {neck}
          <path d="M40 86q20 14 40 0l3 9q-23 15-46 0z" fill="#ffd37a" />
          <path d="M66 97l12-2 4 25H68z" fill="#ffc053" />
        </>
      )
    default:
      return (
        <>
          <path d={body} fill={top} />
          {neck}
          <path
            d="M46 88q14 16 28 0"
            stroke="#fff"
            strokeOpacity="0.55"
            strokeWidth="3.4"
            fill="none"
          />
        </>
      )
  }
}

function HairBack({ style, shade, hat }: { style: Hair; shade: string; hat: boolean }) {
  switch (style) {
    case 'long':
      return (
        <path
          d="M30 48q0-32 30-32t30 32q0 22 6 46-9 8-20 6H44q-11 2-20-6 6-24 6-46z"
          fill={shade}
        />
      )
    case 'bob':
      return <path d="M29 48q0-31 31-31t31 31v27q-9 7-18 3H47q-9 4-18-3z" fill={shade} />
    case 'waves':
      return (
        <path
          d="M28 48q0-33 32-33t32 33q5 8 1 16 6 9 0 17 2 11-9 14H36q-11-3-9-14-6-8 0-17-4-8 1-16z"
          fill={shade}
        />
      )
    case 'curls':
      return (
        <path
          d="M31 38q-11 3-8 13-9 6-4 14-6 8 1 15 0 11 12 11 7 5 14 0h28q7 5 14 0 12 0 12-11 7-7 1-15 5-8-4-14 3-10-8-13z"
          fill={shade}
        />
      )
    case 'bun':
      return <circle cx="60" cy="16" r="12" fill={shade} />
    case 'tail':
      return <path d="M80 34q22-4 21 22 0 18-10 30-2-14-8-20z" fill={shade} />
    case 'puff':
      return <circle cx="60" cy={hat ? 53 : 42} r={hat ? 32 : 34} fill={shade} />
    case 'afro':
      return <circle cx="60" cy="45" r="42" fill={shade} />
    default:
      return null
  }
}

function HairFront({ style, shade }: { style: Hair; shade: string }) {
  switch (style) {
    case 'bald':
      return null
    case 'crop':
      return <path d="M35 47q-1-25 25-25t25 25q-3-9-9-11-16-4-32 0-6 2-9 11z" fill={shade} />
    case 'short':
      return (
        <path
          d="M34 52q-5-34 26-34 32 0 26 34-2-8-6-13-15 1-26-7-5 7-14 8-4 4-6 12z"
          fill={shade}
        />
      )
    case 'parted':
      return (
        <path
          d="M34 53q-6-36 28-36 29 1 24 36-2-8-5-12-22 0-31-12-2 10-11 13-4 4-5 11z"
          fill={shade}
        />
      )
    case 'curly':
    case 'curls':
      return (
        <path
          d="M34 54q-8-6-3-14-4-9 5-13 2-10 12-9 7-8 15-2 9-4 14 4 10 1 9 11 7 7 1 14 2 6-3 9 0-9-4-13-5 3-9-1-5 4-10 0-5 4-10 0-4 3-8 1-7 4-9 13z"
          fill={shade}
        />
      )
    case 'bun':
      return <path d="M34 53q-4-34 26-34t26 34q-2-12-10-17-16 3-32 0-8 5-10 17z" fill={shade} />
    case 'tail':
      return (
        <path d="M34 53q-5-35 26-35t26 35q-2-9-6-14-22 1-30-9-3 9-10 11-4 4-6 12z" fill={shade} />
      )
    case 'puff':
    case 'afro':
      return <path d="M34 52q-3-31 26-31t26 31q-4-9-10-11-16-3-32 0-6 2-10 11z" fill={shade} />
    default:
      return (
        <path
          d="M34 54q-4-35 26-35t26 35q-1-10-5-15-14 0-23-10-4 9-14 11-7 4-10 14z"
          fill={shade}
        />
      )
  }
}
