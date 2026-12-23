import type { ReactNode } from 'react'

/**
 * The rooms of a lighthouse, and the two who live in them: the keeper, and the seal who came
 * to breakfast once and stayed. Every room is drawn in a box 260 wide and 118 tall with its
 * floor at the bottom edge, and whatever the keeper does in it, the seal does too.
 */
export type RoomPaint = { ink: string; pop: string; pale: string }
export type Room = (paint: RoomPaint) => ReactNode

const COAT = '#ffc845'
const CAP = '#e2483d'
const BEARD = '#fff8ea'
const SEAL = '#6f8ba8'
const SEAL_DARK = '#55718f'
const SEAL_LIGHT = '#c4d4e2'

const Limb = ({ d, ink, w = 7.5 }: { d: string; ink: string; w?: number }) => (
  <path
    d={d}
    stroke={ink}
    strokeWidth={w}
    strokeLinecap="round"
    strokeLinejoin="round"
    fill="none"
  />
)

/** From the shoulders up, looking right. */
const KeeperHead = ({ ink, cap = CAP }: { ink: string; cap?: string }) => (
  <>
    <circle cy="-82" r="11.5" fill={ink} />
    <path d="M11 -83l5 4 -6 2z" fill={ink} />
    <path d="M-8 -77q10 3 19 -4l1 7q-2 14 -12 14 -8 -3 -8 -17z" fill={BEARD} />
    <path d="M-12.500 -86q1 -12 13 -12t12 12z" fill={cap} />
    <rect x="-13.500" y="-88.500" width="27" height="5" rx="2.500" fill={BEARD} />
  </>
)

/** On his feet, feet at the origin. Arms come from outside. */
export const Keeper = ({
  x,
  y = 118,
  flip,
  ink,
  children,
}: {
  x: number
  y?: number
  flip?: boolean
  ink: string
  children?: ReactNode
}) => (
  <g transform={`translate(${x} ${y})${flip ? ' scale(-1 1)' : ''}`}>
    <Limb ink={ink} w={9} d="M-6 -34L-7 -5M7 -34L8 -5" />
    <path d="M-13 -5q0 -4 5 -4h5v9h-10zM2 -9h8q7 1 7 9H2z" fill={ink} />
    <path d="M-5 -73h10v12H-5z" fill={ink} />
    <path d="M-15 -62q15 -9 30 0l6 34h-42z" fill={COAT} />
    <KeeperHead ink={ink} />
    {children}
  </g>
)

/** Sitting up, looking right, the floor at the origin. */
export const Seal = ({
  x,
  y = 118,
  flip,
  ink,
  children,
}: {
  x: number
  y?: number
  flip?: boolean
  ink: string
  children?: ReactNode
}) => (
  <g transform={`translate(${x} ${y})${flip ? ' scale(-1 1)' : ''}`}>
    <path d="M-16 -3q-14 0 -26 -11 2 9 -5 14 14 5 32 0z" fill={SEAL_DARK} />
    <path d="M-24 0q-7 -22 4 -37 1 -21 18 -21 17 0 18 20 11 17 5 38z" fill={SEAL} />
    <path d="M-1 0q-3 -20 6 -30 11 10 11 30z" fill={SEAL_LIGHT} />
    <ellipse cx="11" cy="-42" rx="9" ry="7" fill={SEAL_LIGHT} />
    <circle cx="18" cy="-45" r="3.200" fill={ink} />
    <circle className="stage-blink" cx="3" cy="-49" r="2.500" fill={ink} />
    <path d="M13 -40l11 1M12 -38l9 5" stroke={ink} strokeWidth="1.300" strokeLinecap="round" />
    <path d="M-10 -28q12 0 17 14 -13 4 -20 -6z" fill={SEAL_DARK} />
    {children}
  </g>
)

/** What the window shows: black water and a moon. */
const Porthole = ({ x, y, ink, pale }: { x: number; y: number; ink: string; pale: string }) => (
  <g transform={`translate(${x} ${y})`}>
    <circle r="16" fill={pale} />
    <circle r="11.500" fill={ink} />
    <path d="M3 -7a7 7 0 1 0 4 10 6 6 0 1 1 -4 -10z" fill="#fff1c9" />
  </g>
)

const Fish = ({ x, y, tone, ink }: { x: number; y: number; tone: string; ink: string }) => (
  <g transform={`translate(${x} ${y})`}>
    <path d="M-12 0q9 -9 20 0 -11 9 -20 0z" fill={tone} />
    <path d="M7 0l7 -5v10z" fill={tone} />
    <circle cx="-6" cy="-1" r="1.200" fill={ink} />
  </g>
)

/** Breakfast: one for him, one for Susan. */
const kitchen: Room = ({ ink, pop, pale }) => (
  <>
    <path d="M18 34h64" stroke={ink} strokeWidth="4" strokeLinecap="round" />
    <path d="M24 32v-10h11v10zM42 32v-10h11v10z" fill={pale} />
    <path d="M60 32q-2 -14 8 -14t8 14z" fill={pop} />

    <g transform="translate(196 118)">
      <path d="M14 -52v-66h9v66z" fill={ink} />
      <rect x="-12" y="-52" width="58" height="52" rx="4" fill={ink} />
      <rect x="-4" y="-36" width="42" height="26" rx="3" fill={pop} />
      <path className="stage-flicker" d="M6 -14q-1 -11 8 -17 10 7 9 17z" fill="#ffd97a" />
      <path d="M-16 -56h66v6h-66z" fill={pale} />
    </g>
    <g className="stage-toss">
      <Fish x={190} y={30} tone={pop} ink={ink} />
    </g>
    <Keeper x={140} ink={ink}>
      <Limb ink={ink} d="M8 -54l16 2 8 -10" />
      <path d="M30 -65h36q-1 9 -10 9H40q-9 0 -10 -9z" fill={ink} />
      <Limb ink={ink} d="M-10 -54l-8 14" />
    </Keeper>

    <Seal x={48} y={114} ink={ink}>
      <path d="M-8 -34h22l-9 17z" fill={pale} />
    </Seal>
    <path d="M36 114h30M42 114v4M60 114v4" stroke={ink} strokeWidth="4" strokeLinecap="round" />
    <path d="M70 86h66v7H70z" fill={pale} />
    <path d="M80 92l-5 26M126 92l5 26" stroke={ink} strokeWidth="5" strokeLinecap="round" />
    <path d="M76 85h24q-2 4 -7 4h-10q-6 0 -7 -4zM108 85h22q-2 4 -7 4h-8q-6 0 -7 -4z" fill={ink} />
    <Fish x={87} y={81} tone={pop} ink={ink} />
  </>
)

/** Saturday. */
const bath: Room = ({ ink, pop, pale }) => (
  <>
    <Porthole x={30} y={36} ink={ink} pale={pale} />
    <path d="M66 20h38q8 0 8 8v4" stroke={ink} strokeWidth="5" fill="none" strokeLinecap="round" />
    <path d="M100 32h24l5 7H95z" fill={ink} />
    <path
      className="stage-rain"
      d="M101 42v22M109 42v20M117 42v22M125 42v24"
      stroke={pale}
      strokeWidth="3"
      strokeLinecap="round"
    />
    <Seal x={106} y={98} ink={ink}>
      <path d="M-19 -47q-1 -17 17 -17t18 14q-18 -5 -35 3z" fill={pop} />
      <g fill={pale}>
        <circle cx="-8" cy="-56" r="1.800" />
        <circle cx="2" cy="-59" r="1.800" />
      </g>
    </Seal>
    <path d="M42 74h136q2 34 -26 36H72q-32 -4 -30 -36z" fill={pale} />
    <path d="M36 70h148v7H36z" fill={ink} />
    <path d="M66 110l-6 8M152 110l6 8" stroke={ink} strokeWidth="6" strokeLinecap="round" />
    <g fill="#fff">
      <circle cx="58" cy="68" r="8" />
      <circle cx="71" cy="64" r="10" />
      <circle cx="140" cy="66" r="9" />
      <circle cx="84" cy="70" r="6" />
      <circle cx="128" cy="70" r="6" />
    </g>
    <g transform="translate(166 66)">
      <path d="M-12 -2q1 -8 9 -7 -2 -11 7 -10 8 1 5 10 4 9 -6 9h-9q-6 0 -6 -2z" fill={COAT} />
      <path d="M11 -12l6 2 -6 2z" fill={pop} />
      <circle cx="6" cy="-12" r="1.300" fill={ink} />
    </g>
    <Keeper x={222} flip ink={ink}>
      <Limb ink={ink} d="M8 -54l12 4 6 -8" />
      <path d="M16 -60q10 -4 20 0v36q-10 4 -20 0z" fill={pop} />
      <path d="M16 -52q10 -4 20 0M16 -34q10 -4 20 0" stroke={pale} strokeWidth="3" fill="none" />
      <Limb ink={ink} d="M-10 -54l-6 16" />
    </Keeper>
  </>
)

/** Seven in the morning, for people who work at night. */
const bed: Room = ({ ink, pop, pale }) => (
  <>
    <Porthole x={34} y={34} ink={ink} pale={pale} />
    <g transform="translate(222 30)">
      <circle r="15" fill={ink} />
      <circle r="11.500" fill={pale} />
      <path d="M0 -7v7l5 3" stroke={ink} strokeWidth="2.500" strokeLinecap="round" fill="none" />
    </g>
    <path d="M40 118V64q0 -8 8 -8t8 8v18h138V74q0 -7 7 -7t7 7v44h-11v-14H51v14z" fill={ink} />
    <path d="M56 78q2 -9 22 -8t20 10v6H56z" fill={pale} />
    <g transform="translate(80 69) rotate(-74) translate(0 82)">
      <circle cy="-82" r="11.500" fill={ink} />
      <path d="M-8 -77q10 3 19 -4l1 7q-2 14 -12 14 -8 -3 -8 -17z" fill={BEARD} />
      <path d="M-12.500 -86q4 -10 14 -10t11 10z" fill={pop} />
      <path d="M-11 -90q-8 -14 -22 -10 4 10 24 14z" fill={pop} />
      <circle cx="-34" cy="-99" r="4.500" fill={BEARD} />
    </g>
    <path d="M88 82q14 -16 46 -13t62 17v18H84z" fill={pop} />
    <path d="M88 82q14 -16 46 -13l-10 35H84z" fill={pale} opacity="0.25" />
    <g className="stage-breathe" style={{ transformOrigin: '160px 78px' }}>
      <path d="M126 80q2 -20 28 -21 24 0 40 14 8 -5 14 -2 -3 5 -3 10 -4 4 -12 0z" fill={SEAL} />
      <circle cx="137" cy="69" r="12.500" fill={SEAL} />
      <ellipse cx="128" cy="73" rx="7.500" ry="6" fill={SEAL_LIGHT} />
      <circle cx="121.500" cy="71" r="2.800" fill={ink} />
      <path d="M133 66q3 3 6 0" stroke={ink} strokeWidth="2" fill="none" strokeLinecap="round" />
      <path d="M150 78q8 -12 18 -2 -6 6 -18 2z" fill={SEAL_DARK} />
    </g>
    {[0, 1, 2].map((i) => (
      <text
        key={i}
        className="stage-note stage-sign"
        style={{ animationDelay: `${i * 900}ms` }}
        x={104 + i * 13}
        y={46 - i * 10}
        fontSize={13 + i * 4}
        fill={ink}
      >
        z
      </text>
    ))}
  </>
)

/** A long night needs a long book. */
const library: Room = ({ ink, pop, pale }) => (
  <>
    <path d="M12 118V14h88v104H12z" fill={ink} />
    {[20, 52, 84].map((y, row) => (
      <g key={y}>
        <path d={`M18 ${y}h76v26H18z`} fill={pop} opacity="0.35" />
        {Array.from({ length: 7 }, (_, i) => (
          <rect
            key={i}
            x={21 + i * 10 + (i > 4 ? 2 : 0)}
            y={y + 4 + ((i + row) % 3) * 3}
            width="7.500"
            height={22 - ((i + row) % 3) * 3}
            fill={[pale, COAT, CAP, SEAL, pop][(i + row * 2) % 5]}
          />
        ))}
      </g>
    ))}
    <path d="M122 118q-4 -52 20 -52 18 0 19 16l-4 30z" fill={pop} />
    <path d="M118 94q0 -8 8 -8t8 8v24h-14zM172 94q0 -8 8 -8t8 8v24h-14z" fill={pop} />
    <path d="M130 98h48v14h-48z" fill={pop} />
    <Limb ink={ink} w={9} d="M150 96h26v18" />
    <g transform="translate(149 131)">
      <path d="M-15 -62q15 -9 30 0l3 27h-34z" fill={COAT} />
      <KeeperHead ink={ink} />
      <Limb ink={ink} d="M6 -54l12 12 12 -6" />
      <path d="M24 -62l16 6 14 -8v18l-14 8 -16 -6z" fill={pale} />
      <path d="M40 -56v18" stroke={ink} strokeWidth="2" />
    </g>
    <Seal x={234} flip ink={ink}>
      <g className="stage-sway" style={{ transformOrigin: '0 -58px' }}>
        <path d="M-15 -65h30v7h-30z" fill={CAP} />
        <path d="M-12 -72h27v7h-27z" fill={pale} />
        <path d="M-14 -79h24v7h-24z" fill={SEAL_DARK} />
        <path d="M-9 -86h22v7H-9z" fill={COAT} />
      </g>
    </Seal>
  </>
)

/** Somebody is out there, and she sings. */
const radio: Room = ({ ink, pop, pale }) => (
  <>
    <path d="M16 18h78v50H16z" fill={pale} />
    <path d="M16 46q18 -16 34 -6t44 -8v36H16z" fill={SEAL} opacity="0.7" />
    <path
      d="M26 56l14 -12 18 6 24 -20"
      stroke={CAP}
      strokeWidth="3"
      strokeDasharray="5 5"
      fill="none"
    />
    <circle cx="82" cy="30" r="4.500" fill={CAP} />
    <circle cx="26" cy="56" r="3.500" fill={ink} />

    <path d="M112 80h84v6h-84z" fill={ink} />
    <path d="M120 86v32M188 86v32" stroke={ink} strokeWidth="5" />
    <rect x="128" y="42" width="62" height="38" rx="5" fill={pop} />
    <circle cx="146" cy="60" r="10" fill={pale} />
    <path d="M146 60l5 -6" stroke={ink} strokeWidth="2.500" strokeLinecap="round" />
    <path d="M164 52h18M164 60h18M164 68h12" stroke={pale} strokeWidth="3" strokeLinecap="round" />
    <path d="M182 42l14 -28" stroke={ink} strokeWidth="3" strokeLinecap="round" />
    <circle className="stage-twinkle" cx="196" cy="13" r="3.500" fill={CAP} />
    <Limb ink={ink} w={9} d="M88 92h20v22" />
    <path d="M72 96h28v5H72zM76 101l-4 17M96 101l4 17" stroke={ink} strokeWidth="4" fill={ink} />
    <g transform="translate(86 128)">
      <path d="M-15 -62q15 -9 30 0l3 28h-34z" fill={COAT} />
      <KeeperHead ink={ink} />
      <path d="M-12 -82q0 -16 13 -16t12 16" stroke={pop} strokeWidth="4" fill="none" />
      <rect x="-5" y="-88" width="8" height="13" rx="4" fill={pop} />
      <Limb ink={ink} d="M8 -54l12 8 14 -4" />
    </g>
    <Seal x={226} flip ink={ink}>
      <path d="M-18 -46q-1 -17 16 -17t16 13" stroke={pop} strokeWidth="4" fill="none" />
      <rect x="-7" y="-53" width="8" height="13" rx="4" fill={pop} />
    </Seal>
    <g fill={ink}>
      {[0, 1].map((i) => (
        <path
          key={i}
          className="stage-note"
          style={{ animationDelay: `${i * 1300}ms` }}
          d={`M${206 - i * 12} ${44 - i * 8}v-14l9 -3v13a4 3.500 0 1 1 -2 -3v-6l-5 2v11a4 3.500 0 1 1 -2 -3z`}
        />
      ))}
    </g>
  </>
)

/** A ship that will never see the sea. */
const workshop: Room = ({ ink, pop, pale }) => (
  <>
    <g fill={ink}>
      <path d="M104 12h36l7 13 -39 -3zM146 10h13v17h-13z" />
      <path d="M180 8q9 -2 9 6t-6 8v16h-7V22q-6 0 -6 -8t9 -6l-2 6 4 2zM204 8h7v18h-7zM201 26h13v14h-13z" />
    </g>
    <path d="M96 78h136v8H96z" fill={ink} />
    <path d="M108 86v32M220 86v32M108 100h112" stroke={ink} strokeWidth="6" />
    <g transform="translate(168 78)">
      <path
        d="M-46 0q-10 -1 -10 -18t10 -18h62q8 0 12 -8h22v16H34q-2 24 -14 28z"
        fill="#dff1f4"
        opacity="0.85"
      />
      <path d="M50 -46h8v20h-8z" fill="#b9793f" />
      <path d="M-34 -9h44q-3 7 -10 7h-24q-8 0 -10 -7z" fill={pop} />
      <path d="M-12 -10v-22M-24 -10v-15M2 -10v-15" stroke={ink} strokeWidth="2" />
      <path d="M-11 -31q12 6 0 18zM-23 -24q8 4 0 12zM3 -24q8 4 0 12z" fill={pale} />
    </g>
    <Keeper x={72} ink={ink}>
      <Limb ink={ink} d="M8 -54l18 14 14 -2" />
      <g className="stage-snip" style={{ transformOrigin: '0% 100%' }}>
        <Limb ink={ink} d="M-8 -54l-10 -14 4 -14" />
        <path d="M-24 -88h20v9h-20z" fill={pop} />
      </g>
    </Keeper>
    <Seal x={26} ink={ink}>
      <circle cx="4" cy="-49" r="7" fill={pale} opacity="0.8" />
      <circle cx="4" cy="-49" r="7" fill="none" stroke={pop} strokeWidth="3" />
      <path d="M-18 -50h15" stroke={pop} strokeWidth="3" />
      <circle cx="4" cy="-49" r="2.500" fill={ink} />
    </Seal>
  </>
)

/** Nobody lives near enough to complain. */
const concert: Room = ({ ink, pop, pale }) => (
  <>
    <path d="M10 10q120 26 240 0" stroke={ink} strokeWidth="2.500" fill="none" />
    {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
      <path
        key={i}
        transform={`translate(${24 + i * 28} ${[14, 18, 21, 22.5, 22.5, 21, 18, 14][i]})`}
        d="M0 0h20L10 17z"
        fill={i % 2 ? pop : pale}
      />
    ))}
    <path d="M60 118v-30M44 90h34" stroke={ink} strokeWidth="5" strokeLinecap="round" />
    <Limb ink={ink} w={9} d="M62 88h22v26" />
    <g transform="translate(60 124)">
      <path d="M-15 -62q15 -9 30 0l3 28h-34z" fill={COAT} />
      <KeeperHead ink={ink} />
      <Limb ink={ink} d="M6 -54l4 14 8 0" />
      <g className="stage-squeeze" style={{ transformOrigin: '14px -42px' }}>
        <path d="M14 -56h8v28h-8zM50 -56h8v28h-8z" fill={ink} />
        <path
          d="M22 -54l5 3 5 -3 5 3 5 -3 5 3 3 -3v24l-3 -3 -5 3 -5 -3 -5 3 -5 -3 -5 3z"
          fill={pop}
        />
      </g>
    </g>
    <g transform="translate(150 118)">
      <path d="M0 0v-54M22 0v-48M44 0v-42M-6 0h56" stroke={ink} strokeWidth="4" />
      {[0, 1, 2].map((i) => (
        <g key={i} transform={`translate(${i * 22} ${-54 + i * 6}) scale(${1 - i * 0.16})`}>
          <path d="M-15 -16q11 6 12 18h6q1 -12 12 -18z" fill={pop} />
          <path d="M-16 -19h32v5h-32z" fill={ink} />
          <circle cy="8" r="7" fill={CAP} />
        </g>
      ))}
    </g>
    <Seal x={226} flip ink={ink}>
      <path d="M-14 -56q14 -10 27 0l-3 5q-10 -6 -21 0z" fill={ink} />
      <path d="M-6 -62h13v7H-6z" fill={ink} />
      <path d="M-4 -30l8 5 8 -5v10l-8 -4 -8 4z" fill={pop} />
    </Seal>
    <g fill={ink}>
      {[0, 1, 2].map((i) => (
        <path
          key={i}
          className="stage-note"
          style={{ animationDelay: `${i * 800}ms` }}
          d={`M${120 + i * 28} ${52 - (i % 2) * 8}v-14l9 -3v13a4 3.500 0 1 1 -2 -3v-6l-5 2v11a4 3.500 0 1 1 -2 -3z`}
        />
      ))}
    </g>
  </>
)

/** Tomatoes in December. */
const garden: Room = ({ ink, pop, pale }) => (
  <>
    <path d="M130 0v14" stroke={ink} strokeWidth="3" />
    <path d="M108 24q0 -12 22 -12t22 12z" fill={ink} />
    <path d="M110 24h40l34 94H76z" fill={pale} opacity="0.45" />
    <g transform="translate(130 118)">
      <path d="M-34 0q-10 -40 34 -42 44 2 34 42z" fill="#f08a33" />
      <path
        d="M0 -42q-16 20 0 42M0 -42q16 20 0 42M-20 -36q-14 18 -4 36M20 -36q14 18 4 36"
        stroke="#cf6a1f"
        strokeWidth="3"
        fill="none"
      />
      <path d="M-4 -42q0 -10 10 -12" stroke="#1c7a5a" strokeWidth="6" fill="none" />
      <path d="M4 -48q16 -12 26 2 -14 8 -26 -2z" fill="#1c7a5a" />
    </g>
    {[20, 214].map((x, side) => (
      <g key={x} transform={`translate(${x} 118)`}>
        <path d="M-12 -24h36l-5 24H-7z" fill={pop} />
        <path d="M-15 -30h42v8h-42z" fill={ink} />
        <path
          d={`M6 -30V${side ? -92 : -80}M6 -52q-20 -2 -22 -18 18 0 22 18zM6 -60q18 -4 22 -20 -18 0 -22 20zM6 -76q-14 -4 -14 -18 14 2 14 18z`}
          stroke="#1c7a5a"
          strokeWidth="3"
          fill="#1c7a5a"
        />
        <circle cx="-8" cy="-60" r="5" fill={CAP} />
        <circle cx="18" cy="-68" r="5" fill={CAP} />
        <circle cx="16" cy="-46" r="4.500" fill={COAT} />
      </g>
    ))}
    <Keeper x={72} ink={ink}>
      <Limb ink={ink} d="M8 -54l14 6 8 -6" />
      <path d="M22 -60h20v18H22zM42 -54l13 -8v5l-13 10z" fill={pop} />
      <path
        className="stage-rain"
        d="M56 -56l3 16M60 -57l5 14"
        stroke={SEAL}
        strokeWidth="3"
        strokeLinecap="round"
      />
      <Limb ink={ink} d="M-10 -54l-7 15" />
    </Keeper>
    <Seal x={194} flip ink={ink}>
      <path d="M-26 -54q24 -10 48 0 -24 6 -48 0z" fill={COAT} />
      <path d="M-14 -56q2 -14 13 -14t12 14z" fill={COAT} />
      <path d="M-14 -57q12 -4 25 0" stroke={CAP} strokeWidth="3" fill="none" />
      <circle cx="21" cy="-39" r="5.500" fill={CAP} />
    </Seal>
  </>
)

/** Two hundred stairs a day, and still. */
const gym: Room = ({ ink, pop, pale }) => (
  <>
    <Porthole x={32} y={34} ink={ink} pale={pale} />
    <path d="M176 12h64v44h-64z" fill={pale} />
    <path d="M184 46l12 -12 12 7 20 -20" stroke={CAP} strokeWidth="4" fill="none" />
    <path d="M221 20h9v9" stroke={CAP} strokeWidth="4" fill="none" />

    <g transform="translate(76 118)">
      <circle cx="26" cy="-18" r="17" fill="none" stroke={ink} strokeWidth="5" />
      <circle cx="26" cy="-18" r="4" fill={pop} />
      <path d="M-26 0h64M-10 0l-4 -44M26 -18L34 -62h10" stroke={ink} strokeWidth="5" fill="none" />
      <path d="M-26 -46h24v6h-24z" fill={pop} />
      <g transform="translate(-12 14)">
        <Limb ink={ink} w={9} d="M2 -58l24 6 -4 22" />
        <path d="M-15 -86q15 -9 30 0l3 30h-34z" fill={COAT} />
        <g transform="translate(2 -24)">
          <KeeperHead ink={ink} cap={pop} />
        </g>
        <Limb ink={ink} d="M8 -78l18 6 16 -4" />
      </g>
    </g>

    <Seal x={192} flip ink={ink}>
      <path d="M-18 -51q17 -10 34 0v6q-17 -8 -34 0z" fill={CAP} />
    </Seal>
    <g className="stage-lift" style={{ animationDuration: '1900ms' }}>
      <path d="M156 38h72" stroke={ink} strokeWidth="4" strokeLinecap="round" />
      <rect x="150" y="24" width="9" height="28" rx="3" fill={pop} />
      <rect x="161" y="28" width="6" height="20" rx="3" fill={ink} />
      <rect x="225" y="24" width="9" height="28" rx="3" fill={pop} />
      <rect x="217" y="28" width="6" height="20" rx="3" fill={ink} />
    </g>
  </>
)

export const LANDINGS: Room[] = [kitchen, bath, library, radio, workshop, concert, garden, gym, bed]

/** The way in: a boat, everything that belongs in one, and a light held up to see who it is. */
export const boathouse: Room = ({ ink, pop, pale }) => (
  <>
    <g transform="translate(140 32)">
      <circle r="17" fill="none" stroke={pale} strokeWidth="10" />
      <circle r="17" fill="none" stroke={CAP} strokeWidth="10" strokeDasharray="13.350 13.350" />
    </g>
    <path d="M6 118V84h26v34zM2 84V56h22v28z" fill="#b9793f" />
    <path d="M6 92h26M6 110h26M2 64h22M2 77h22" stroke="#8a5427" strokeWidth="3" />

    <g transform="translate(176 118)">
      <path d="M-34 0l10 -16h-22zM40 0l10 -16H28z" fill={ink} />
      <path d="M-46 -17h96v5h-96z" fill={ink} />
      <path d="M-84 -62q20 18 52 18H62l-8 28h-86q-34 -6 -52 -46z" fill={pop} />
      <path d="M-86 -66q22 18 54 18h97v8h-97q-34 0 -56 -20z" fill={pale} />
      <path d="M-56 -30H56" stroke={pale} strokeWidth="4" strokeLinecap="round" opacity="0.8" />
    </g>
    <Seal x={190} y={71} flip ink={ink}>
      <path d="M-20 -52q18 -10 36 0l4 5q-22 -7 -44 0z" fill={ink} />
      <path d="M-15 -53q1 -12 14 -12t14 12z" fill={pale} />
    </Seal>
    <Keeper x={78} flip ink={ink}>
      <Limb ink={ink} d="M8 -54l14 -8 4 -14" />
      <path d="M26 -78v6" stroke={ink} strokeWidth="2.500" />
      <circle cx="26" cy="-60" r="17" fill="#fff3b8" opacity="0.5" />
      <path d="M19 -72h14v5H19zM19 -50h14v5H19z" fill={ink} />
      <path d="M20 -67h12v17H20z" fill="#fff3b8" />
      <Limb ink={ink} d="M-10 -54l-7 15" />
    </Keeper>
  </>
)
