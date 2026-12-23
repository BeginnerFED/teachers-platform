import type { CSSProperties, ReactNode } from 'react'
import { cn } from '@/lib/utils'
import { Portrait, type Character, type Mood } from './cast'

/**
 * Somebody on the other side of a counter: the reception of a hotel or of a salon, a café's
 * till, a ticket window — a place to be talked to, whatever the lesson is about.
 *
 * Until the scene begins the lights are off and only a shape is waiting there. Then the lamp
 * comes on and it is a person, who takes what is said to them with their whole face.
 */
export function AtTheCounter({
  who,
  name,
  mood,
  beat = 0,
  lit = true,
  speaking = false,
  className,
}: {
  who: Character
  /** What is on the plate in front of them. */
  name?: ReactNode
  mood: Mood
  /** Goes up whenever something has been said, so that they react to it again. */
  beat?: number
  lit?: boolean
  speaking?: boolean
  className?: string
}) {
  return (
    <div
      className={cn('stage-counter-set', className)}
      data-lit={lit || undefined}
      style={{ '--wall': who.backdrop } as CSSProperties}
    >
      <svg viewBox="0 0 320 320" preserveAspectRatio="xMidYMin slice" aria-hidden>
        <path className="stage-lamplight" d="M42 58h56l92 262H-34z" fill="#fff" />
        <g fill="none" stroke="currentColor" strokeWidth="3">
          <path d="M0 214h320M40 214v110M88 214v110M136 214v110M184 214v110M232 214v110M280 214v110" />
          <rect x="244" y="126" width="54" height="44" rx="6" className="stage-picture" />
        </g>
        <path
          d="M249 164l14-18 9 11 8-7 13 14zM281 140a4 4 0 0 1 8 0 4 4 0 0 1-8 0z"
          fill="currentColor"
          className="stage-picture"
        />
        <path d="M70 0v36" stroke="currentColor" strokeWidth="3" />
        <path className="stage-lampshade" d="M42 60q3-26 28-26t28 26z" />
      </svg>

      <div key={beat} className="stage-guest" data-mood={lit ? mood : undefined}>
        <Portrait who={who} mood={mood} speaking={speaking} bare className="size-full" />
        {lit ? <Emote mood={mood} /> : null}
      </div>

      <svg
        viewBox="0 0 320 60"
        preserveAspectRatio="xMidYMin slice"
        className="stage-counter-top"
        aria-hidden
      >
        <g fill="var(--w-glow)">
          <circle cx="266" cy="-13" r="3" />
          <path d="M249 4a17 15 0 0 1 34 0z" />
        </g>
        <path d="M254 0a13 11 0 0 1 8-9" stroke="#fff" strokeWidth="2.4" fill="none" />
        <rect x="244" y="3" width="44" height="6" rx="2" fill="#d79f1c" />
        <rect y="8" width="320" height="9" fill="color-mix(in oklch, var(--w-glow) 74%, #6b3d00)" />
        <rect y="17" width="320" height="50" fill="var(--w-ink)" />
      </svg>

      {name ? <div className="stage-nameplate">{name}</div> : null}
    </div>
  )
}

/** What is written in the air beside somebody's head, as in any comic. */
function Emote({ mood }: { mood: Mood }) {
  if (mood === 'calm') return null

  return (
    <svg viewBox="0 0 60 60" className="stage-emote" aria-hidden>
      {mood === 'happy' ? (
        <>
          <path
            d="M26 46Q8 33 8 21q0-11 10-11 6 0 8 6 2-6 8-6 10 0 10 11 0 12-18 25z"
            fill="#e0482e"
          />
          <path d="M50 6v12M44 12h12M52 34v8M48 38h8" stroke="#fff" strokeWidth="4" />
        </>
      ) : null}
      {mood === 'cross' ? (
        <path
          d="M12 40C2 28 14 10 30 12s20 20 8 26-22-4-16-12 18-4 18 6-12 18-24 12"
          fill="none"
          stroke="#0f2b2c"
          strokeWidth="4.6"
          strokeLinecap="round"
        />
      ) : null}
      {mood === 'worried' ? (
        <g fill="#3f97d6">
          <path d="M24 8q13 17 13 25a13 13 0 0 1-26 0q0-8 13-25z" />
          <path d="M48 26q6 8 6 12a6 6 0 0 1-12 0q0-4 6-12z" />
        </g>
      ) : null}
      {mood === 'surprised' ? (
        <g fill="#e0482e" transform="rotate(14 30 30)">
          <path d="M24 4h13l-4 30h-5z" />
          <circle cx="30.5" cy="45" r="5.6" />
        </g>
      ) : null}
    </svg>
  )
}
