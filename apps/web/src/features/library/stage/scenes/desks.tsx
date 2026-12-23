import type { Life } from './lives'

/**
 * A working day, in the same box as the lives behind the hotel's windows: 84 wide, 104
 * tall, the floor at the bottom edge.
 */

const typist: Life = ({ ink, pop, pale }) => (
  <>
    <path d="M36 66h48v5H36zM42 70v34M79 70v34" fill={ink} stroke={ink} strokeWidth="3.4" />
    <rect x="54" y="36" width="28" height="22" rx="2.5" fill={ink} />
    <rect className="stage-flicker" x="57" y="39" width="22" height="16" fill={pale} />
    <path d="M65 58h6v8h-6z" fill={ink} />
    <path d="M43 58h7v8h-7z" fill={pop} />
    <path
      d="M9 54v26h22M20 82v14M9 104l11-9 11 9"
      stroke={ink}
      strokeWidth="4.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
    />
    <path
      d="M24 78h17v22"
      stroke={ink}
      strokeWidth="8"
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
    />
    <path d="M14 50q9-6 18 0l2 30H13z" fill={pop} />
    <circle cx="25" cy="37" r="9" fill={ink} />
    <path d="M15 38q-2-14 11-13 9 0 9 8-9-3-12 2-2 8-7 8z" fill={ink} />
    <path
      d="M25 56l12 9 14-3"
      stroke={ink}
      strokeWidth="5.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
    />
  </>
)

const presenter: Life = ({ ink, pop, pale }) => (
  <>
    <path d="M44 58l-6 46M72 58l6 46" stroke={ink} strokeWidth="3.4" strokeLinecap="round" />
    <rect x="34" y="12" width="48" height="48" rx="2" fill={ink} />
    <rect x="38" y="16" width="40" height="40" fill={pale} />
    <path d="M42 52V42h7v10zM54 52V34h7v18zM66 52V25h7v27z" fill={pop} />
    <path d="M42 36l14-9 16-8" stroke={ink} strokeWidth="2.6" strokeLinecap="round" fill="none" />
    <circle cx="17" cy="33" r="8.5" fill={ink} />
    <path d="M8 45q9-5 18 0l2 28v31h-9V78h-3v26H7V73z" fill={ink} />
    <path d="M14 45l3 4 3-4v16l-3 4-3-4z" fill={pop} />
    <path
      d="M24 49l13-9M36 41l8-7"
      stroke={ink}
      strokeWidth="5"
      strokeLinecap="round"
      fill="none"
    />
  </>
)

const handshake: Life = ({ ink, pop, pale }) => (
  <>
    <path d="M10 45q9-5 18 0l2 28v31h-8V78h-4v26h-8V73z" fill={ink} />
    <circle cx="19" cy="32" r="8.5" fill={ink} />
    <path d="M16 45l3 4 3-4v14l-3 4-3-4z" fill={pop} />
    <path d="M56 45q9-5 18 0l5 33H51z" fill={pop} />
    <path d="M59 78l-2 26M71 78l2 26" stroke={ink} strokeWidth="6" />
    <circle cx="65" cy="32" r="8.5" fill={ink} />
    <path d="M73 24q8 10 2 24-8-2-8-12z" fill={ink} />
    <path
      className="stage-shake-hands"
      d="M26 51l8 10 16 0M58 51l-6 10-10 0"
      stroke={ink}
      strokeWidth="5.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
    />
    <path d="M0 74h13v18H0z" fill={pale} />
    <path d="M3 74v-5h7v5" stroke={ink} strokeWidth="2.6" fill="none" />
  </>
)

const printer: Life = ({ ink, pop, pale }) => (
  <>
    <rect x="42" y="78" width="38" height="26" rx="2" fill={pop} />
    <rect x="38" y="56" width="46" height="24" rx="4" fill={ink} />
    <path d="M46 62h24" stroke={pop} strokeWidth="3" strokeLinecap="round" />
    <path d="M46 74h30l4 12H42z" fill={pale} />
    <path
      className="stage-note"
      d="M50 48l14-5 4 12-14 5zM64 24l14 2-2 13-14-2zM40 16l11-7 7 11-11 7z"
      fill={pale}
      stroke={ink}
      strokeOpacity="0.4"
      strokeWidth="1.6"
    />
    <circle cx="19" cy="36" r="8.5" fill={ink} />
    <path d="M10 32l-3-9 7 3 2-9 5 7 6-6 0 9 7-1-6 7q-9-5-18-1z" fill={ink} />
    <path d="M10 48q9-5 18 0l2 28v28h-8V80h-4v24h-8V76z" fill={ink} />
    <path
      d="M25 52l8 8 10-6M13 52L4 64l8 8"
      stroke={ink}
      strokeWidth="5.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
    />
  </>
)

const napper: Life = ({ ink, pop, pale }) => (
  <>
    <path d="M2 72h80v6H2zM8 76v28M76 76v28" fill={ink} stroke={ink} strokeWidth="3.4" />
    <path d="M54 62h24v10H54zM56 42h22v10H56zM55 22h21v10H55z" fill={pop} />
    <path d="M52 52h25v10H52zM54 32h24v10H54z" fill={pale} />
    <path d="M6 72q0-24 18-20l10 20z" fill={pop} />
    <circle cx="34" cy="62" r="9" fill={ink} />
    <path d="M25 60q-2-10 9-9 8 0 9 6-10-2-12 4z" fill={ink} />
    <path d="M10 68h30" stroke={ink} strokeWidth="6" strokeLinecap="round" />
    <path
      className="stage-note"
      d="M32 40h9l-9 9h9M22 20h12l-12 12h12"
      stroke={ink}
      strokeWidth="2.8"
      strokeLinejoin="round"
      fill="none"
    />
  </>
)

const helpdesk: Life = ({ ink, pop, pale }) => (
  <>
    <path d="M10 80q0-26 22-26t22 26z" fill={ink} />
    <path d="M27 48h10v12H27z" fill={ink} />
    <circle cx="32" cy="38" r="11" fill={ink} />
    <path d="M20 36q-4-18 12-18t12 18q-12-10-24 0z" fill={ink} />
    <path d="M20 40q-1-15 12-15t12 15" stroke={pop} strokeWidth="3.6" fill="none" />
    <path d="M17 36h6v10h-6zM41 36h6v10h-6z" fill={pop} />
    <path d="M20 46q2 6 9 5" stroke={pop} strokeWidth="2.6" fill="none" />
    <path d="M27 42q5 4 10 0" stroke={pale} strokeWidth="2.4" strokeLinecap="round" fill="none" />
    <path d="M52 8h26q5 0 5 5v13q0 5-5 5H66l-8 8v-8h-6q-5 0-5-5V13q0-5 5-5z" fill={pale} />
    <g className="stage-flicker" fill={ink}>
      <circle cx="56" cy="20" r="2.6" />
      <circle cx="65" cy="20" r="2.6" />
      <circle cx="74" cy="20" r="2.6" />
    </g>
    <path d="M0 78h84v26H0z" fill={pop} />
    <path d="M0 76h84v5H0z" fill={ink} />
    <path d="M58 76V62h18v14z" fill={ink} />
  </>
)

const cooler: Life = ({ ink, pop, pale }) => (
  <>
    <rect x="33" y="48" width="18" height="56" rx="2" fill={pale} />
    <path d="M35 48V26q0-6 7-6t7 6v22z" fill="#7cc4ea" />
    <circle className="stage-note" cx="42" cy="36" r="2.6" fill={pale} />
    <path d="M38 60h8v4h-8z" fill={ink} />
    <path d="M5 48q8-5 16 0l3 28H2z" fill={pop} />
    <path d="M8 76l-1 28M18 76l1 28" stroke={ink} strokeWidth="6" />
    <circle cx="13" cy="35" r="8.5" fill={ink} />
    <circle cx="8" cy="26" r="5" fill={ink} />
    <path d="M18 53l10 4" stroke={ink} strokeWidth="5" strokeLinecap="round" />
    <path d="M27 50h6v8h-6z" fill={ink} />
    <path d="M62 48q9-5 17 0l2 26v30h-8V78h-4v26h-8V74z" fill={ink} />
    <circle cx="70" cy="35" r="8.5" fill={ink} />
    <path d="M67 48l3 4 3-4v12l-3 4-3-4z" fill={pop} />
    <path d="M64 53l-9 2" stroke={ink} strokeWidth="5" strokeLinecap="round" />
    <path d="M52 48h6v8h-6z" fill={pop} />
  </>
)

const stack: Life = ({ ink, pop, pale }) => (
  <>
    <path
      d="M36 78l-10 22M48 78l10 22"
      stroke={ink}
      strokeWidth="8"
      strokeLinecap="round"
      fill="none"
    />
    <path d="M14 104v-5h12q5 0 6 5zM54 104v-5h12q5 0 6 5z" fill={ink} />
    <g className="stage-sway">
      <path d="M20 70h44v10H20z" fill={pop} />
      <path d="M23 60h43v10H23z" fill={pale} />
      <path d="M18 50h44v10H18z" fill={ink} />
      <path d="M22 40h42v10H22z" fill={pop} />
      <path d="M19 30h43v10H19z" fill={pale} />
      <path d="M24 20h40v10H24z" fill={pop} />
      <path d="M21 10h42v10H21z" fill={ink} />
      <path d="M28 14h12v3H28zM26 44h12v3H26zM27 64h12v3H27z" fill={pale} opacity="0.7" />
      <circle cx="19" cy="74" r="5" fill={ink} />
      <circle cx="66" cy="74" r="5" fill={ink} />
    </g>
  </>
)

const deal: Life = ({ ink, pop, pale }) => (
  <>
    <path d="M4 82h76v6H4zM10 86v18M74 86v18" fill={ink} stroke={ink} strokeWidth="3.4" />
    <path d="M58 82V68h18v14z" fill={ink} />
    <path d="M61 71h12v8H61z" fill={pale} />
    <g className="stage-hop">
      <path d="M34 60l-3 20M46 60l4 20" stroke={ink} strokeWidth="7" strokeLinecap="round" />
      <path d="M31 38q9-5 18 0l1 26H30z" fill={pop} />
      <circle cx="40" cy="25" r="8.5" fill={ink} />
      <path
        d="M34 42L20 24M46 42l15-17"
        stroke={ink}
        strokeWidth="5.4"
        strokeLinecap="round"
        fill="none"
      />
      <path d="M58 16l12 3-4 9-10-4z" fill={pale} />
    </g>
    <path d="M8 14l5 3-4 4zM22 6l5-1-1 6zM72 6l4 4-6 2zM8 44l6-1-2 6zM74 44l4 4-6 1z" fill={pop} />
  </>
)

const stickies: Life = ({ ink, pop, pale }) => (
  <>
    <g fill={pale}>
      <path d="M36 8h13v13H36zM68 8h13v13H68zM52 24h13v13H52zM36 40h13v13H36zM68 40h13v13H68zM52 56h13v13H52z" />
    </g>
    <g fill={pop}>
      <path d="M52 8h13v13H52zM36 24h13v13H36zM68 24h13v13H68zM52 40h13v13H52zM68 56h13v13H68z" />
    </g>
    <path
      d="M39 13h7M55 13h7M71 29h7M39 45h7M55 61h7M71 45h7"
      stroke={ink}
      strokeWidth="2"
      opacity="0.5"
    />
    <path d="M12 74l-2 26M22 74l3 26" stroke={ink} strokeWidth="7" strokeLinecap="round" />
    <path d="M8 46q9-5 18 0l3 32H6z" fill={ink} />
    <circle cx="17" cy="34" r="8.5" fill={ink} />
    <path d="M10 26q-9 14-2 28 6-2 6-14z" fill={ink} />
    <path
      d="M23 50l12-8 4-12"
      stroke={ink}
      strokeWidth="5.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
    />
    <path d="M6 104v-5h20q5 0 6 5z" fill={ink} />
  </>
)

const intern: Life = ({ ink, pop, pale }) => (
  <>
    <path d="M22 72h60v6H22zM28 76v28M76 76v28" fill={ink} stroke={ink} strokeWidth="3.4" />
    <path d="M46 70h20l10-26" stroke={ink} strokeWidth="4.4" strokeLinecap="round" fill="none" />
    <path className="stage-flicker" d="M64 66l8-22-28 20z" fill={pale} opacity="0.8" />
    <path
      className="stage-wag"
      d="M12 98q-10-2-9-16"
      stroke={ink}
      strokeWidth="5.4"
      strokeLinecap="round"
      fill="none"
    />
    <path
      d="M8 104q-3-32 12-40l5-16q-1-15 13-15 9 0 11 7l10 3q2 9-9 9h-8q-3 8-1 17l5 3v5l-10-1v28z"
      fill={ink}
    />
    <path d="M27 40q-10 2-8 20 10 0 13-12z" fill={pop} />
    <circle cx="42" cy="42" r="1.8" fill={pale} />
    <path d="M30 60h9l-2 5 4 16-6 7-6-7 4-16z" fill={pop} />
  </>
)

const thrower: Life = ({ ink, pop, pale }) => (
  <>
    <path d="M58 104l-3-24h22l-3 24z" fill={ink} />
    <path d="M58 86h16M59 93h14" stroke={pop} strokeWidth="2.4" />
    <path
      d="M32 34Q52 4 66 66"
      stroke={ink}
      strokeWidth="2"
      strokeDasharray="1 6"
      strokeLinecap="round"
      fill="none"
      opacity="0.6"
    />
    <circle
      className="stage-note"
      cx="58"
      cy="28"
      r="6"
      fill={pale}
      stroke={ink}
      strokeOpacity="0.4"
      strokeWidth="1.6"
    />
    <path
      d="M9 56v26h20M18 84v12M8 104l10-8 10 8"
      stroke={ink}
      strokeWidth="4.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
    />
    <path
      d="M22 80h16l12-14"
      stroke={ink}
      strokeWidth="7.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
    />
    <path d="M10 52q9-5 18 0l2 30H9z" fill={pop} />
    <circle cx="19" cy="39" r="8.5" fill={ink} />
    <path d="M11 34q3-9 12-7 6 2 5 7-8-3-12 0z" fill={ink} />
    <path
      d="M25 56l8-6-2-12"
      stroke={ink}
      strokeWidth="5.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
    />
  </>
)

export const DESKS: Life[] = [
  typist,
  presenter,
  handshake,
  printer,
  napper,
  helpdesk,
  cooler,
  stack,
  deal,
  stickies,
  intern,
  thrower,
]
