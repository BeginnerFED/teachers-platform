import type { ReactNode } from 'react'

/** Rooms with more than one person in them: evenings at home, seen from the street. */
type Room = (paint: { ink: string; pop: string; pale: string }) => ReactNode

const Lamp = ({ x, ink, pop }: { x: number; ink: string; pop: string }) => (
  <>
    <path d={`M${x} 0v14`} stroke={ink} strokeWidth="2.6" />
    <path d={`M${x - 18} 30q0-16 18-16t18 16z`} fill={pop} />
  </>
)

/** Four people and one potato left. 204 wide, 96 tall. */
const supper: Room = ({ ink, pop, pale }) => (
  <>
    <Lamp x={102} ink={ink} pop={pop} />
    <circle cx="32" cy="40" r="10" fill={ink} />
    <circle cx="25" cy="30" r="6" fill={ink} />
    <path d="M16 96V66q0-14 16-14t16 14v30z" fill={pop} />
    <circle cx="74" cy="46" r="8.5" fill={ink} />
    <path d="M66 40l-4-9 9 4zM82 40l4-9-9 4z" fill={ink} />
    <path d="M62 96V70q0-13 12-13t12 13v26z" fill={ink} />
    <circle cx="130" cy="38" r="10" fill={ink} />
    <path d="M120 34q2-12 11-11 9 0 9 9-10-4-20 2z" fill={ink} />
    <path d="M112 96V66q0-15 18-15t18 15v30z" fill={ink} />
    <path d="M125 51l5 5 5-5v14l-5 5-5-5z" fill={pop} />
    <circle cx="176" cy="42" r="9.5" fill={ink} />
    <path d="M166 40q-2-14 10-14t11 12q4 12-1 18-4-4-4-14-8 2-16-2z" fill={ink} />
    <path d="M160 96V68q0-14 16-14t16 14v28z" fill={pop} />
    <path d="M8 74h188v7H8z" fill={pale} />
    <path d="M14 81h176v15H14z" fill={ink} opacity="0.85" />
    <path d="M90 74q2-12 12-12t12 12z" fill={pale} />
    <circle cx="102" cy="62" r="5" fill={pop} />
    <path
      d="M44 62l16 6M84 66l8-6M114 62l-8-2M160 64l-16 4"
      stroke={ink}
      strokeWidth="5"
      strokeLinecap="round"
    />
    <path d="M52 74v-9h8v9zM148 74v-9h8v9z" fill={pop} />
  </>
)

/** He has seen it before. He will say so. */
const film: Room = ({ ink, pop, pale }) => (
  <>
    <rect className="stage-flicker" width="204" height="96" fill="#a8d8f5" />
    <rect x="8" y="26" width="46" height="34" rx="3" fill={ink} />
    <path className="stage-flicker" d="M12 30h38v26H12z" fill={pale} />
    <path d="M4 66h56v5H4zM10 71v25M54 71v25" stroke={ink} strokeWidth="4" fill={ink} />
    <rect x="84" y="62" width="112" height="34" rx="10" fill={pop} />
    <path d="M78 70q0-9 9-9t9 9v26H78zM184 70q0-9 9-9t9 9v26h-18z" fill={ink} />
    <circle cx="112" cy="42" r="10" fill={ink} />
    <path d="M102 40q0-14 11-13t10 10q-8-4-12 0t-9 3z" fill={ink} />
    <path d="M97 72q0-18 15-18t15 18z" fill={ink} />
    <circle cx="142" cy="48" r="8" fill={ink} />
    <path d="M135 42l-3-9 8 4zM149 42l3-9-8 4z" fill={ink} />
    <path d="M130 74q0-16 12-16t12 16z" fill={pale} />
    <circle cx="170" cy="42" r="10" fill={ink} />
    <path d="M159 44q-3-17 11-17t12 16q3 12-2 18-5-2-4-16-8 2-17-1z" fill={ink} />
    <path d="M155 72q0-18 15-18t15 18z" fill={ink} />
    <path d="M132 66h20l-3 16h-14z" fill={pale} />
    <path d="M136 66v16M142 66v16M148 66v16" stroke={pop} strokeWidth="2.4" />
    <path
      className="stage-note"
      d="M136 58l4-3M146 56l3-4M141 52l1-5"
      stroke={pale}
      strokeWidth="4"
      strokeLinecap="round"
    />
  </>
)

/** The hard bit comes after the second page. */
const piano: Room = ({ ink, pop, pale }) => (
  <>
    <rect x="70" y="30" width="58" height="66" rx="3" fill={ink} />
    <path d="M52 62h26v8H52z" fill={pale} />
    <path d="M56 62v5M61 62v5M66 62v5M71 62v5" stroke={ink} strokeWidth="2.4" />
    <path d="M52 70h18v26H52z" fill={ink} />
    <path d="M78 36h30v18H78z" fill={pale} />
    <path d="M82 42h22M82 48h22" stroke={ink} strokeWidth="2" opacity="0.5" />
    <circle cx="26" cy="36" r="9.5" fill={ink} />
    <path d="M16 34q0-13 11-13t9 11q-9-3-12 3t-8-1z" fill={ink} />
    <path d="M14 52q11-7 22 0l3 28H12z" fill={pop} />
    <path d="M12 82h30v6H12zM18 88v14M36 88v14" stroke={ink} strokeWidth="4" fill={ink} />
    <path
      d="M30 80h16v18"
      stroke={ink}
      strokeWidth="7"
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
    />
    <path
      d="M30 56l12 6 12-2"
      stroke={ink}
      strokeWidth="5.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
    />
    <g className="stage-note" fill={pop}>
      <path d="M58 22V8l10-3v14" stroke={pop} strokeWidth="2.8" fill="none" />
      <circle cx="55" cy="22" r="4" />
      <circle cx="65" cy="19" r="4" />
    </g>
    <path d="M98 30q-12-2-11-20 8 0 11 6 3-9 11-10 2 20-11 24z" fill={pop} />
  </>
)

/** The recipe said a pinch. 126 wide, 104 tall. */
const kitchen: Room = ({ ink, pop, pale }) => (
  <>
    <path d="M4 6h36v24H4zM86 6h36v24H86z" fill={pop} />
    <path d="M30 14v8M92 14v8" stroke={pale} strokeWidth="2.6" strokeLinecap="round" />
    <path d="M52 0h24v10l10 14H42l10-14z" fill={ink} />
    <path d="M2 70h122v6H2z" fill={ink} />
    <path d="M6 76h114v28H6z" fill={pale} />
    <path d="M46 80h34v24H46z" fill={ink} />
    <path d="M52 86h22v12H52z" fill={pop} />
    <path d="M50 56h28v14H50z" fill={ink} />
    <path d="M78 60h10" stroke={ink} strokeWidth="4" strokeLinecap="round" />
    <path
      className="stage-flicker"
      d="M52 54q-3-14 6-20 0 6 4 8 2-10 8-14-1 10 4 14 2 6 0 12z"
      fill={pop}
    />
    <circle cx="26" cy="40" r="9.5" fill={ink} />
    <path d="M17 34q-6-3-4-10 3-6 9-4 5-5 10 0 7 0 6 7-1 6-6 7z" fill={pale} />
    <path d="M14 56q12-7 23 0l2 14H12z" fill={pop} />
    <path
      d="M32 58l10-14 4-12"
      stroke={ink}
      strokeWidth="5.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
    />
    <circle cx="106" cy="48" r="8" fill={ink} />
    <path d="M100 42l-6-8 9 2zM111 42l7-8-10 2z" fill={ink} />
    <path d="M96 70q0-12 10-12t10 12z" fill={pop} />
    <path d="M98 62L90 46M114 62l6-16" stroke={ink} strokeWidth="5" strokeLinecap="round" />
  </>
)

export const ROOMS_WIDE: Room[] = [supper, film]
export const ROOMS_TALL: Room[] = [kitchen, piano]
