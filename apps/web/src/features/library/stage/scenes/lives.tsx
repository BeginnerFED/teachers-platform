import type { ReactNode } from 'react'

/**
 * The people behind the windows. Each is one small life in silhouette, drawn in a box 84
 * wide and 104 tall with its floor at the bottom edge, so any lit window anywhere — a
 * hotel, a train, an office — can hold any of them.
 *
 * They are worth looking at on purpose. "What is the woman in the third window doing?" is
 * a speaking exercise nobody had to write.
 */
export type Life = (paint: { ink: string; pop: string; pale: string }) => ReactNode

const reader: Life = ({ ink, pop, pale }) => (
  <>
    <path d="M66 104V44" stroke={ink} strokeWidth="2.5" />
    <path d="M58 104h16" stroke={ink} strokeWidth="4" strokeLinecap="round" />
    <path d="M52 46h28l-7-19H59z" fill={pop} />
    <path d="M6 104V68q0-10 9-10h5q9 0 9 10v14h22q7 0 7 7v15z" fill={ink} />
    <circle cx="31" cy="47" r="8.5" fill={ink} />
    <path d="M24 57q9-4 15 4l5 17h12v26h-7V87H31q-10-1-11-13z" fill={ink} />
    <path d="M44 64l9-4v13l-9 4-9-4V60z" fill={pale} />
  </>
)

const cat: Life = ({ ink, pop }) => (
  <>
    <path d="M0 0h26q0 34-14 46T0 104z" fill={pop} />
    <path d="M84 0H70q1 40 7 58t7 46z" fill={pop} />
    <path
      className="stage-wag"
      d="M57 101q20 1 17-19-1-8-7-8"
      fill="none"
      stroke={ink}
      strokeWidth="6"
      strokeLinecap="round"
    />
    <path d="M28 104q-3-23 9-31-5-8-3-21l8 7q5-2 10 0l8-7q2 13-3 21 12 8 9 31z" fill={ink} />
  </>
)

const dancers: Life = ({ ink, pop }) => (
  <g className="stage-sway">
    <path
      d="M31 46l-14-14M54 47L69 33M39 50q6 4 11 0"
      stroke={ink}
      strokeWidth="5"
      strokeLinecap="round"
      fill="none"
    />
    <circle cx="33" cy="32" r="7.5" fill={ink} />
    <path d="M25 44q8-5 15 0l1 24 5 36h-9l-6-29-5 29h-9l7-36z" fill={ink} />
    <circle cx="53" cy="34" r="7" fill={ink} />
    <path d="M58 30q7 5 3 14-4-1-5-7z" fill={ink} />
    <path d="M47 45q7-4 12 0l1 14q8 14 13 27H40q5-14 7-26z" fill={pop} />
    <path d="M50 86l-3 18M61 86l4 18" stroke={ink} strokeWidth="4.5" strokeLinecap="round" />
  </g>
)

const caller: Life = ({ ink, pop }) => (
  <>
    <path d="M0 0h84v12H0z" fill={ink} opacity="0.14" />
    <g className="stage-pace">
      <circle cx="42" cy="28" r="8.5" fill={ink} />
      <path d="M33 41q10-5 18 0l3 30 4 33h-9l-7-30-6 30h-9l5-34z" fill={pop} />
      <path
        d="M35 44l-9 13 8 11M50 44l10-4-7-11"
        stroke={ink}
        strokeWidth="5.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
      <path d="M50 22l3 11" stroke={ink} strokeWidth="4" strokeLinecap="round" />
    </g>
  </>
)

const telly: Life = ({ ink, pop }) => (
  <>
    <rect className="stage-flicker" width="84" height="104" fill="#a8dcff" />
    <circle cx="28" cy="66" r="9" fill={ink} />
    <path d="M20 62q8-14 17 0l2 8H19z" fill={ink} />
    <circle cx="53" cy="70" r="7" fill={ink} />
    <path d="M47 68l-1-9 6 5h3l6-5-1 9z" fill={ink} />
    <rect x="6" y="76" width="72" height="28" rx="9" fill={pop} />
    <rect x="2" y="83" width="14" height="21" rx="6" fill={ink} />
    <rect x="68" y="83" width="14" height="21" rx="6" fill={ink} />
  </>
)

const luggage: Life = ({ ink, pop, pale }) => (
  <>
    <rect x="14" y="72" width="54" height="32" rx="4" fill={ink} />
    <path d="M26 72v32M56 72v32" stroke={pale} strokeWidth="3" />
    <rect x="21" y="45" width="42" height="26" rx="4" fill={pop} />
    <path d="M35 45v-6h14v6" stroke={ink} strokeWidth="3.5" fill="none" />
    <rect x="28" y="26" width="26" height="13" rx="3" fill={ink} />
    <path d="M22 26h38q-3-5-9-5l-2-11q-8-4-16 0l-2 11q-6 0-9 5z" fill={ink} />
    <path d="M31 20h20" stroke={pop} strokeWidth="3" />
  </>
)

const plant: Life = ({ ink, pop }) => (
  <>
    <path d="M42 0v22" stroke={ink} strokeWidth="2" />
    <path d="M30 32q0-11 12-11t12 11z" fill={pop} />
    <path
      d="M42 86V56M42 74q-3-12-14-15M42 68q2-13 15-17"
      stroke={ink}
      strokeWidth="3"
      fill="none"
    />
    <path d="M42 60q-15-4-13-23 16 4 13 23z" fill={ink} />
    <path d="M42 60q13-6 9-24-14 7-9 24z" fill={ink} />
    <path d="M30 62q-15 5-22-9 15-8 22 9z" fill={ink} />
    <path d="M54 55q14 6 23-6-13-11-23 6z" fill={ink} />
    <path d="M28 82h28l-4 22H32z" fill={pop} />
  </>
)

const jumper: Life = ({ ink, pop, pale }) => (
  <>
    <g className="stage-jump">
      <circle cx="42" cy="32" r="8.5" fill={ink} />
      <path d="M35 24q7-9 14 0" stroke={ink} strokeWidth="4" fill="none" />
      <path d="M34 43q8-4 16 0l2 20H32z" fill={pop} />
      <path
        d="M35 45L22 32M49 45l13-13M36 62l-6 13 8 4M48 62l6 13-8 4"
        stroke={ink}
        strokeWidth="5"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
    </g>
    <path d="M6 104V84h72v20z" fill={ink} />
    <path d="M6 88q0-6 6-6h60q6 0 6 6v5H6z" fill={pale} />
    <path d="M4 104V70" stroke={ink} strokeWidth="5" strokeLinecap="round" />
  </>
)

const guitarist: Life = ({ ink, pop, pale }) => (
  <>
    <g className="stage-note" fill={ink}>
      <path d="M63 28v-13l8-2v12" stroke={ink} strokeWidth="2.2" fill="none" />
      <circle cx="60.5" cy="28.5" r="3" />
      <circle cx="68.5" cy="26" r="3" />
    </g>
    <rect x="4" y="80" width="76" height="24" rx="6" fill={ink} />
    <path d="M4 84q0-6 6-6h64q6 0 6 6v3H4z" fill={pale} />
    <circle cx="37" cy="34" r="8.5" fill={ink} />
    <path d="M28 33q0-12 12-11 8 1 6 7-9-3-11 1 0 12-7 11z" fill={ink} />
    <path d="M27 47q10-5 18 1l4 26H27z" fill={ink} />
    <path d="M30 74h22l9 26" stroke={ink} strokeWidth="8" strokeLinecap="round" fill="none" />
    <path d="M40 61L70 45" stroke={ink} strokeWidth="4" strokeLinecap="round" />
    <path d="M30 60q8-7 13-1 7-1 8 6-1 9-11 9-12 0-14-6 0-5 4-8z" fill={pop} />
    <circle cx="41" cy="66" r="3" fill={ink} />
  </>
)

const waiter: Life = ({ ink, pop, pale }) => (
  <>
    <circle cx="24" cy="30" r="8.5" fill={ink} />
    <path d="M14 43q10-5 19 0l2 28v33h-8V76h-5v28h-8V71z" fill={ink} />
    <path d="M20 43l4 3 4-3v7l-4-2-4 2z" fill={pop} />
    <path d="M31 47l12 12 5-2" stroke={ink} strokeWidth="5" strokeLinecap="round" fill="none" />
    <path d="M42 64h36M44 90h32M46 64v34M75 64v34" stroke={ink} strokeWidth="3.5" />
    <circle cx="47" cy="100" r="4" fill={ink} />
    <circle cx="74" cy="100" r="4" fill={ink} />
    <path d="M47 62q0-15 13-15t13 15z" fill={pale} />
    <circle cx="60" cy="45" r="2.6" fill={pale} />
    <path d="M52 90q0-7 8-7t8 7z" fill={pop} />
  </>
)

const curtains: Life = ({ ink, pop }) => (
  <>
    <path d="M0 6h41q-1 48-8 98H0z" fill={pop} />
    <path d="M84 6H45q1 48 7 98h32z" fill={pop} />
    <path
      d="M11 8q2 50-1 96M24 8q0 50-5 96M62 8q0 50 4 96M74 8q-1 50 1 96"
      stroke={ink}
      strokeOpacity="0.22"
      strokeWidth="3"
      fill="none"
    />
    <path d="M0 0h84v8H0z" fill={ink} />
  </>
)

const singer: Life = ({ ink, pop, pale }) => (
  <>
    <path d="M8 8h22q8 0 8 8" stroke={ink} strokeWidth="4" fill="none" />
    <path d="M30 16h16l4 8H26z" fill={ink} />
    <path
      className="stage-rain"
      d="M29 30l-3 12M37 30v13M45 30l3 12"
      stroke={pale}
      strokeWidth="2.6"
      strokeLinecap="round"
    />
    <circle cx="38" cy="50" r="8.5" fill={ink} />
    <path d="M27 104q-2-32 3-41 8-4 17 0 5 10 3 41z" fill={ink} />
    <path
      d="M46 66l12 6-1-14"
      stroke={ink}
      strokeWidth="5.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
    />
    <path d="M55 46h5l2 12h-8z" fill={pop} />
    <path d="M0 80q21-7 42 0t42 0v24H0z" fill={pale} opacity="0.55" />
    <circle cx="14" cy="76" r="5" fill={pale} />
    <circle cx="68" cy="72" r="7" fill={pale} />
    <circle cx="25" cy="71" r="3" fill={pale} />
  </>
)

const parrot: Life = ({ ink, pop }) => (
  <g className="stage-swing">
    <path d="M42 0v16" stroke={ink} strokeWidth="2.5" />
    <path d="M42 14L18 78h48z" stroke={ink} strokeWidth="2.5" fill="none" />
    <path d="M14 78h56" stroke={ink} strokeWidth="5" strokeLinecap="round" />
    <path d="M44 36q14-2 15 14 0 9-6 16l4 28-11-20q-14-2-13-21 1-15 11-17z" fill={pop} />
    <path d="M50 50q10 8 1 22-11-6-1-22z" fill={ink} />
    <path d="M35 44q-9 1-8 9 5 0 9-3z" fill={ink} />
    <circle cx="42" cy="44" r="2.6" fill={ink} />
    <path d="M46 36q-2-9 5-13 1 6 3 6 3-3 6-2-2 8-7 11z" fill={ink} />
  </g>
)

const lifter: Life = ({ ink, pop }) => (
  <>
    <g className="stage-lift">
      <path d="M12 28h60" stroke={ink} strokeWidth="3.5" />
      <rect x="6" y="15" width="8" height="26" rx="3" fill={pop} />
      <rect x="70" y="15" width="8" height="26" rx="3" fill={pop} />
      <path d="M31 54L23 29M53 54l8-25" stroke={ink} strokeWidth="6" strokeLinecap="round" />
    </g>
    <circle cx="42" cy="42" r="8.5" fill={ink} />
    <path d="M35 37h14" stroke={pop} strokeWidth="3.4" />
    <path d="M30 54q12-5 24 0l-3 22 6 28h-9l-6-22-6 22h-9l6-28z" fill={ink} />
  </>
)

const yogi: Life = ({ ink, pop }) => (
  <>
    <rect x="14" y="99" width="56" height="5" rx="2.5" fill={pop} />
    <g className="stage-breathe">
      <circle cx="42" cy="31" r="8" fill={ink} />
      <circle cx="42" cy="20" r="4.5" fill={ink} />
      <path
        d="M37 46L28 24 42 9 56 24 47 46"
        stroke={ink}
        strokeWidth="5"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
      <path d="M35 43q7-4 14 0l-1 22H36z" fill={pop} />
      <path d="M36 64h12l-2 36h-6z" fill={ink} />
      <path
        d="M46 66l15 9-17 8"
        stroke={ink}
        strokeWidth="6"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
    </g>
  </>
)

const party: Life = ({ ink, pop, pale }) => (
  <>
    <path d="M0 8q21 14 42 2t42 0" stroke={ink} strokeWidth="1.8" fill="none" />
    <path d="M10 13l10 2-6 11zM30 14l10-2-4 11zM52 9l10 1-6 10zM70 11h10l-5 11z" fill={pop} />
    <circle cx="25" cy="50" r="8" fill={ink} />
    <path d="M19 43l6-14 6 14z" fill={pop} />
    <path d="M16 62q9-5 17 0l3 42H14z" fill={ink} />
    <circle cx="58" cy="54" r="8" fill={ink} />
    <path d="M52 47l6-13 6 13z" fill={pale} />
    <path d="M50 66q9-5 17 0l3 38H48z" fill={ink} />
    <path d="M33 65l8-9M50 68l-7-10" stroke={ink} strokeWidth="5" strokeLinecap="round" />
    <path d="M37 42h7l-1 13h-5z" fill={pop} />
    <path d="M42 43h6l1 12h-5z" fill={pale} />
  </>
)

export const LIVES: Life[] = [
  reader,
  cat,
  dancers,
  caller,
  telly,
  luggage,
  plant,
  jumper,
  guitarist,
  waiter,
  curtains,
  singer,
  parrot,
  lifter,
  yogi,
  party,
]
