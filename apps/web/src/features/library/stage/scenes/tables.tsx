import type { ReactNode } from 'react'

/**
 * Tables at a café, each with something going on at it. Drawn in a box 260 wide and 170
 * tall, the floor at the bottom edge and the table top at 96, so the same table can stand on
 * a terrace or pass by in the restaurant car of a train.
 */
type Paint = { ink: string; pop: string; pale: string }
export type Table = (paint: Paint) => ReactNode

/** One leg, a cloth in scallops, a top. Everything stands on y = 93. */
const Cloth = ({ ink, pop, pale }: Paint) => (
  <>
    <path d="M127 120h6v44h-6z" fill={ink} />
    <path d="M108 170q0-9 22-9t22 9z" fill={ink} />
    <path d="M86 97h88l7 27q-8 9-17 0-8 9-17 0-8 9-17 0-8 9-17 0-9 9-17 0-9 9-17 0z" fill={pop} />
    <rect x="80" y="93" width="100" height="7" rx="3.5" fill={pale} />
  </>
)

const CHAIR = 'M34 68q-3 26 3 50M36 119h44M41 119l-7 51M76 119l5 51'

/** A table nobody has got to yet, in one colour. */
export const EmptyTable = ({ tone }: { tone: string }) => (
  <g>
    <path d={CHAIR} stroke={tone} strokeWidth="4.5" strokeLinecap="round" fill="none" />
    <g transform="translate(260 0) scale(-1 1)">
      <path d={CHAIR} stroke={tone} strokeWidth="4.5" strokeLinecap="round" fill="none" />
    </g>
    <Cloth ink={tone} pop={tone} pale={tone} />
  </g>
)

/** Somebody on the left of the table, looking across it. Hair and arms come from outside. */
const Sitter = ({
  ink,
  wear,
  flip,
  children,
}: {
  ink: string
  wear?: string
  flip?: boolean
  children?: ReactNode
}) => (
  <g transform={flip ? 'translate(260 0) scale(-1 1)' : undefined}>
    <path d={CHAIR} stroke={ink} strokeWidth="4.5" strokeLinecap="round" fill="none" />
    <path
      d="M58 111h36v50"
      stroke={ink}
      strokeWidth="13"
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
    />
    <path d="M88 170v-9h13q8 1 9 9z" fill={ink} />
    <path d="M47 66q13-9 26 1 6 26 3 50H46q-4-30 1-51z" fill={wear ?? ink} />
    <path d="M57 50h10v17H57z" fill={ink} />
    <circle cx="63" cy="42" r="14" fill={ink} />
    <path d="M76 40l5 5-6 2z" fill={ink} />
    {children}
  </g>
)

const Arm = ({ d, ink }: { d: string; ink: string }) => (
  <path
    d={d}
    stroke={ink}
    strokeWidth="8.5"
    strokeLinecap="round"
    strokeLinejoin="round"
    fill="none"
  />
)

const Glass = ({ x, y, tilt = 0, pop, pale }: Paint & { x: number; y: number; tilt?: number }) => (
  <g transform={`translate(${x} ${y}) rotate(${tilt})`}>
    <path d="M-1 0h2v16h-2zM-6 15h12v2.5H-6z" fill={pale} />
    <path d="M-7-14h14q1 15-7 15t-7-15z" fill={pale} />
    <path d="M-6.6-7h13.2q-1 7-6.6 7t-6.6-7z" fill={pop} />
  </g>
)

const Candle = ({ pop, pale }: Paint) => (
  <>
    <path d="M127 76h6v18h-6z" fill={pale} />
    <path className="stage-flicker" d="M130 58q8 9 0 16-8-7 0-16z" fill={pop} />
  </>
)

/** Two glasses, one candle. */
const date: Table = (p) => (
  <>
    <path
      className="stage-note"
      d="M130 34q-10-9-15-2-4 8 15 19 19-11 15-19-5-7-15 2z"
      fill={p.pop}
    />
    <Sitter ink={p.ink} wear={p.pop}>
      <path d="M50 38q1-13 14-12 9 1 11 9-13-1-15 8-1 18-4 25-10 1-13-3 6-11 7-27z" fill={p.ink} />
      <Arm d="M68 76L88 88l18-18" ink={p.ink} />
    </Sitter>
    <Sitter ink={p.ink} flip>
      <path d="M49 38q0-12 14-13 13 0 13 9-10-3-14 0-5 3-7 9-6 1-6-5z" fill={p.ink} />
      <Arm d="M68 76L88 88l18-18" ink={p.ink} />
    </Sitter>
    <Glass {...p} x={113} y={66} tilt={10} />
    <Glass {...p} x={147} y={66} tilt={-10} />
    <Cloth {...p} />
    <Candle {...p} />
  </>
)

/** A novel, or an email. Six coffees in. */
const writer: Table = (p) => (
  <>
    <Sitter ink={p.ink}>
      <path d="M49 44q-2-20 14-20t14 16" stroke={p.pop} strokeWidth="5" fill="none" />
      <rect x="56" y="36" width="10" height="16" rx="5" fill={p.pop} />
      <Arm d="M66 76l12 17 26-4" ink={p.ink} />
    </Sitter>
    <path d="M100 90h42l12-34" stroke={p.ink} strokeWidth="5" strokeLinecap="round" fill="none" />
    <path className="stage-flicker" d="M139 86l10-29-34 27z" fill={p.pale} opacity="0.7" />
    <Cloth {...p} />
    <g>
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <g key={i} transform={`translate(${168 + (i % 2 ? 2.5 : -1.5)} ${93 - i * 11})`}>
          <path d="M-9-12H9l-3 12H-6z" fill={i % 2 ? p.pop : p.pale} />
          <path
            d="M8-10q8 0 5 6l-6 1"
            stroke={i % 2 ? p.pop : p.pale}
            strokeWidth="2.4"
            fill="none"
          />
        </g>
      ))}
    </g>
    <path
      className="stage-note"
      d="M166 18q-7-6 0-12M174 18q-6-6 1-12"
      stroke={p.pale}
      strokeWidth="2.6"
      strokeLinecap="round"
      fill="none"
    />
    {/* The other chair is taken. */}
    <g transform="translate(260 0) scale(-1 1)">
      <path d={CHAIR} stroke={p.ink} strokeWidth="4.5" strokeLinecap="round" fill="none" />
      <path d="M42 119q-6-24 18-25 26-1 26 25z" fill={p.ink} />
      <path d="M72 104q-6-8-4-17l7 5q4-1 8 0l7-5q2 10-3 16 2 12-7 13-8-1-8-12z" fill={p.ink} />
      <path
        d="M46 116q-12 0-10-10"
        stroke={p.ink}
        strokeWidth="6"
        strokeLinecap="round"
        fill="none"
      />
      <path d="M74 101q2 2 4 0M81 101q2 2 4 0" stroke={p.pale} strokeWidth="1.8" fill="none" />
    </g>
  </>
)

/** An ice cream bigger than the lady it was brought to, and a dog who has noticed. */
const sundae: Table = (p) => (
  <>
    <Sitter ink={p.ink} wear={p.pop}>
      <circle cx="54" cy="25" r="8" fill={p.ink} />
      <path d="M49 38q2-13 15-12 10 1 12 9z" fill={p.ink} />
      <circle cx="70" cy="41" r="5" stroke={p.pale} strokeWidth="2.4" fill="none" />
      <Arm d="M66 76l18 14 14-26" ink={p.ink} />
      <path d="M97 66l10-26" stroke={p.pale} strokeWidth="3" strokeLinecap="round" />
      <ellipse cx="109" cy="36" rx="4.5" ry="6" fill={p.pale} transform="rotate(20 109 36)" />
    </Sitter>
    <path d="M112 52h42l-15 34v4h9v4h-30v-4h9v-4z" fill={p.pale} />
    <circle cx="121" cy="44" r="14" fill={p.pop} />
    <circle cx="145" cy="44" r="14" fill={p.ink} />
    <circle cx="133" cy="27" r="15" fill={p.pale} />
    <path d="M119 30q4 9 9 2 5 9 10 1 4 7 10-3-2-19-15-19t-14 19z" fill={p.pop} />
    <circle cx="134" cy="8" r="5" fill={p.ink} />
    <path d="M149 32l16-28" stroke={p.ink} strokeWidth="4" strokeLinecap="round" />
    <Cloth {...p} />
    <g transform="translate(260 0) scale(-1 1)">
      <path d={CHAIR} stroke={p.ink} strokeWidth="4.5" strokeLinecap="round" fill="none" />
      <path d="M46 120q-4-34 14-44l12 2q8 6 6 18l8 6-4 4-12-4v18z" fill={p.ink} />
      <path d="M52 78q-4-22 12-24 11 0 14 9l13 4q2 9-9 10l-10 1-8 6z" fill={p.ink} />
      <path d="M52 60q-9 3-7 21 9 1 12-14z" fill={p.ink} />
      <path
        className="stage-wag"
        d="M46 116q-14 0-16-14"
        stroke={p.ink}
        strokeWidth="6"
        strokeLinecap="round"
        fill="none"
      />
      <path d="M80 77q0 9 5 9t4-10z" fill={p.pop} />
      <circle cx="72" cy="62" r="2" fill={p.pale} />
    </g>
  </>
)

/** Everything table six ordered, in one trip. */
const waiter: Table = (p) => (
  <>
    <Sitter ink={p.ink} wear={p.pop} flip>
      <path d="M49 36q3-12 16-10 12 1 11 9-12-4-20 3-3 6-7-2z" fill={p.ink} />
      <Arm d="M66 76l16 14 8-14" ink={p.ink} />
      <path
        d="M90 78V54M86 54v8M90 54v8M94 54v8"
        stroke={p.pale}
        strokeWidth="2.4"
        strokeLinecap="round"
      />
    </Sitter>
    <Cloth {...p} />
    <g>
      <path
        d="M44 106l-12 32-8 26M54 106l14 30 0 28"
        stroke={p.ink}
        strokeWidth="13"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
      <path d="M18 170q0-9 8-9l10 9zM62 170v-9h13q7 1 8 9z" fill={p.ink} />
      <path d="M36 52q14-8 27 1 5 28 1 58H34q-4-32 2-59z" fill={p.ink} />
      <path d="M46 52l5 14 6-14z" fill={p.pale} />
      <path d="M46 54l5 3 5-3v7l-5-3-5 3z" fill={p.pop} />
      <circle cx="53" cy="32" r="13.5" fill={p.ink} />
      <path d="M65 31l5 4-6 2z" fill={p.ink} />
      <path d="M40 30q0-14 14-13 12 1 11 9-12-3-16 2-3 7-9 2z" fill={p.ink} />
      <Arm d="M58 62l18 12 16-14" ink={p.ink} />
      <Arm d="M38 62L24 82l14 14" ink={p.ink} />
    </g>
    <g className="stage-tower">
      <rect x="68" y="52" width="52" height="5" rx="2.5" fill={p.pale} />
      <path d="M76 52q0-13 18-13t18 13z" fill={p.pop} />
      <circle cx="94" cy="37" r="2.6" fill={p.pop} />
      <rect x="76" y="29" width="36" height="4.5" rx="2" fill={p.pale} />
      <path d="M81 29l2-12h22l2 12z" fill={p.ink} />
      <rect x="80" y="13" width="28" height="4.5" rx="2" fill={p.pale} />
      <path d="M88 13V1h12v12z" fill={p.pop} />
    </g>
  </>
)

/** Somebody passed an exam. */
const toast: Table = (p) => (
  <>
    <g fill={p.pop}>
      <path d="M60 14l7 3-4 6zM150 10l8-1-3 8zM132 6l5 5-7 3zM196 16l6 5-7 3z" />
    </g>
    <g>
      <path d="M116 62q14-9 28 0l6 60h-40z" fill={p.pop} />
      <path d="M125 44h10v18h-10z" fill={p.ink} />
      <circle cx="130" cy="38" r="14" fill={p.ink} />
      <path
        d="M115 40q-4-20 15-20t15 20q3 12-1 20-5-2-5-18-9 2-18-3 0 16-5 21-4-8-1-20z"
        fill={p.ink}
      />
      <path
        d="M124 41q6 6 12 0"
        stroke={p.pale}
        strokeWidth="2.6"
        strokeLinecap="round"
        fill="none"
      />
      <Arm d="M118 70L102 52l4-22" ink={p.ink} />
      <Glass {...p} x={106} y={18} tilt={6} />
    </g>
    <Sitter ink={p.ink}>
      <path d="M49 38q0-13 14-13 13 0 13 10-11-4-14 1-4 6-13 2z" fill={p.ink} />
      <path d="M62 52q10 4 12-5-1 12-8 13z" fill={p.ink} />
      <Arm d="M68 76l16 8 4-22" ink={p.ink} />
      <Glass {...p} x={89} y={54} tilt={10} />
    </Sitter>
    <Sitter ink={p.ink} wear={p.pop} flip>
      <path d="M48 44q-3-20 15-20 12 0 13 10-13-2-14 9 0 18-6 26-10-6-8-25z" fill={p.ink} />
      <Arm d="M68 74l20-4 2-26" ink={p.ink} />
      <Glass {...p} x={90} y={36} tilt={10} />
    </Sitter>
    <Cloth {...p} />
    <path d="M118 93V70q0-4 4-6v-8h5v8q4 2 4 6v23z" fill={p.ink} />
    <path d="M118 78h13v9h-13z" fill={p.pale} />
  </>
)

/** One very long noodle, and a father who will find out when he turns the page. */
const noodle: Table = (p) => (
  <>
    <Sitter ink={p.ink} flip>
      <path d="M50 36q2-12 14-11 12 0 12 9-11-3-17 1-5 7-9 1z" fill={p.ink} />
      <Arm d="M66 76l12 16 12-16" ink={p.ink} />
    </Sitter>
    <g transform="translate(260 0) scale(-1 1)">
      <path d="M66 32l40-5 5 60-42 5z" fill={p.pale} />
      <path d="M86 29.5l5 60" stroke={p.ink} strokeWidth="1.8" opacity="0.4" />
      <path
        d="M72 42l10-1M72 50l10-1M73 58l10-1M74 66l10-1M74 74l10-1M93 39l9-1M94 47l9-1M95 55l9-1M96 63l9-1M96 71l9-1"
        stroke={p.ink}
        strokeWidth="2.6"
        opacity="0.6"
      />
    </g>
    <g>
      <path
        d="M34 60q-3 30 3 58M36 119h44M41 119l-7 51M76 119l5 51"
        stroke={p.ink}
        strokeWidth="4.5"
        strokeLinecap="round"
        fill="none"
      />
      <rect x="40" y="104" width="38" height="14" rx="6" fill={p.pop} />
      <path
        d="M58 100h28v20"
        stroke={p.ink}
        strokeWidth="11"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
      <path d="M50 74q11-7 21 1l3 30H47z" fill={p.pop} />
      <circle cx="63" cy="54" r="14.5" fill={p.ink} />
      <path d="M50 46q-5-9-1-14 5 1 8 8zM70 40q1-9 7-11 3 6-2 13z" fill={p.ink} />
      <Arm d="M66 82l22 8 10-22" ink={p.ink} />
      <path
        d="M97 72l7-26M100 46l-1 9M105 47l-2 9"
        stroke={p.pale}
        strokeWidth="2.6"
        strokeLinecap="round"
      />
    </g>
    <path
      d="M78 58q22-22 32 8 4 16 12 22"
      stroke={p.pop}
      strokeWidth="4"
      strokeLinecap="round"
      fill="none"
    />
    <path d="M108 92q2-13 20-13t20 13z" fill={p.pop} />
    <path d="M114 86q8-8 14 0t14 0" stroke={p.pale} strokeWidth="2.4" fill="none" />
    <Cloth {...p} />
  </>
)

/** He knows one song. It is a good one. */
const accordion: Table = (p) => (
  <>
    <Sitter ink={p.ink} wear={p.pop} flip>
      <path
        d="M49 40q-1-16 14-15 12 0 13 9-12-1-14 8-2 14 3 24-12 3-18-2 5-10 2-24z"
        fill={p.ink}
      />
      <Arm d="M66 78l24 14-14-36" ink={p.ink} />
    </Sitter>
    <Cloth {...p} />
    <Candle {...p} />
    <g className="stage-lean">
      <path
        d="M46 108l-4 56M62 108l6 56"
        stroke={p.ink}
        strokeWidth="13"
        strokeLinecap="round"
        fill="none"
      />
      <path d="M36 170v-9h12q7 1 8 9zM62 170v-9h12q7 1 8 9z" fill={p.ink} />
      <path d="M38 54q15-9 30 0 6 28 2 58H36q-4-30 2-58z" fill={p.ink} />
      <circle cx="54" cy="34" r="13.5" fill={p.ink} />
      <path d="M36 27q4-14 22-13 15 2 13 11z" fill={p.pop} />
      <path d="M60 41q9 5 12-2" stroke={p.ink} strokeWidth="5" strokeLinecap="round" fill="none" />
      <g className="stage-squeeze">
        <path d="M34 66h14v36H34z" fill={p.pop} />
        <path d="M48 66l5 3 5-3 5 3 5-3 5 3v30l-5 3-5-3-5 3-5-3-5 3z" fill={p.pale} />
        <path d="M53 69v30M58 66v36M63 69v30M68 66v36" stroke={p.ink} strokeWidth="1.8" />
        <path d="M73 66h14v36H73z" fill={p.pop} />
        <path d="M79 72h4M79 79h4M79 86h4M79 93h4" stroke={p.pale} strokeWidth="3" />
      </g>
      <Arm d="M36 62L22 80l14 8M70 62l20 14-6 10" ink={p.ink} />
    </g>
    <g className="stage-note" fill={p.pop}>
      <path d="M100 42V24l12-3v17" stroke={p.pop} strokeWidth="3" fill="none" />
      <circle cx="96.5" cy="42" r="4.5" />
      <circle cx="108.5" cy="39" r="4.5" />
    </g>
  </>
)

/** The same game since four o'clock. */
const chess: Table = (p) => (
  <>
    <Sitter ink={p.ink}>
      <path d="M44 34h36l-5-5q0-13-13-13T49 29z" fill={p.pop} />
      <path d="M66 50q12 0 11-8 6 16-6 26-9-4-9-15z" fill={p.pale} />
      <Arm d="M68 78l22 10 14-14" ink={p.ink} />
    </Sitter>
    <Sitter ink={p.ink} wear={p.pop} flip>
      <path d="M52 32q-9 8-3 20 6 4 11 0-7-8-4-17z" fill={p.pale} />
      <circle cx="70" cy="42" r="5" stroke={p.pale} strokeWidth="2.4" fill="none" />
      <Arm d="M66 78l26 12-18-36" ink={p.ink} />
    </Sitter>
    <Cloth {...p} />
    <path d="M100 87h60l5 6H95z" fill={p.ink} />
    <path d="M108 87l-2 6h11l1-6zM128 87l-1 6h11l-1-6zM148 87l1 6h11l-3-6z" fill={p.pale} />
    <g>
      <path d="M104 86q3-6 2-13h-3v-5h9v5h-3q-1 7 2 13z" fill={p.pale} />
      <path d="M120 86q3-9 2-18l-3-6 5 2 2-4 2 4 5-2-3 6q-1 9 2 18z" fill={p.ink} />
      <path d="M137 86q2-5 2-9 -4-5 1-9 6 4 2 9 0 4 2 9z" fill={p.pale} />
      <path d="M150 86q3-6 2-13h-3v-5h9v5h-3q-1 7 2 13z" fill={p.ink} />
    </g>
  </>
)

/** The kitchen has come out to show off. */
const pizza: Table = (p) => (
  <>
    <g className="stage-toss">
      <ellipse cx="58" cy="10" rx="34" ry="8" fill={p.pop} />
      <ellipse cx="58" cy="8" rx="28" ry="5.4" fill={p.pale} />
      <g fill={p.pop}>
        <ellipse cx="46" cy="7" rx="4" ry="1.8" />
        <ellipse cx="59" cy="10" rx="4" ry="1.8" />
        <ellipse cx="70" cy="6.6" rx="4" ry="1.8" />
      </g>
    </g>
    <Sitter ink={p.ink} wear={p.pop} flip>
      <path d="M50 40q-3-16 13-16 12 0 13 10-12-3-15 6-5 7-11 0z" fill={p.ink} />
      <Arm d="M66 74l24-6 6-10M64 80l26 2 8-16" ink={p.ink} />
    </Sitter>
    <Cloth {...p} />
    <g>
      <path
        d="M50 112l-4 52M66 112l6 52"
        stroke={p.ink}
        strokeWidth="13"
        strokeLinecap="round"
        fill="none"
      />
      <path d="M40 170v-9h12q7 1 8 9zM66 170v-9h12q7 1 8 9z" fill={p.ink} />
      <path d="M40 74q16-9 32 0 5 24 1 48H39q-4-26 1-48z" fill={p.pale} />
      <path d="M44 96h26v30H44z" fill={p.pop} />
      <path d="M52 66h9v10h-9z" fill={p.ink} />
      <circle cx="57" cy="56" r="13" fill={p.ink} />
      <path d="M46 48q-10-4-6-13 5-7 12-3 6-7 13 0 9-1 9 7-1 8-8 9z" fill={p.pale} />
      <path
        d="M62 62q6 3 9-2"
        stroke={p.pale}
        strokeWidth="2.4"
        strokeLinecap="round"
        fill="none"
      />
      <Arm d="M42 78L22 60l8-28M70 78l22-18-6-28" ink={p.ink} />
    </g>
  </>
)

/** A regular. */
const regular: Table = (p) => (
  <>
    <g>
      <path d={CHAIR} stroke={p.ink} strokeWidth="4.5" strokeLinecap="round" fill="none" />
      <path
        className="stage-wag"
        d="M46 114q-22 6-24-14"
        stroke={p.ink}
        strokeWidth="6.5"
        strokeLinecap="round"
        fill="none"
      />
      <path d="M44 119q-6-34 10-44h18q12 12 8 44z" fill={p.ink} />
      <path d="M46 62q-3-9-1-24l12 8q6-2 12 0l12-8q2 15-1 24-4 16-17 16T46 62z" fill={p.ink} />
      <path d="M52 78q11 8 23 0l-4 20-8-6-8 6z" fill={p.pop} />
      <circle cx="58" cy="58" r="2.6" fill={p.pale} />
      <circle cx="71" cy="58" r="2.6" fill={p.pale} />
      <path d="M76 92l14 0" stroke={p.ink} strokeWidth="8" strokeLinecap="round" />
      <path
        d="M92 92V66M88 66v8M92 66v8M96 66v8"
        stroke={p.pale}
        strokeWidth="2.4"
        strokeLinecap="round"
      />
    </g>
    <path d="M112 90q18 6 38 0l3-3q-20-3-44 0z" fill={p.pale} />
    <path d="M118 84q10-10 24-1l8-6v13l-8-4q-14 8-24-2z" fill={p.pop} />
    <Cloth {...p} />
    <g transform="translate(260 0) scale(-1 1)">
      <path
        d="M46 108l-4 56M62 108l6 56"
        stroke={p.ink}
        strokeWidth="13"
        strokeLinecap="round"
        fill="none"
      />
      <path d="M36 170v-9h12q7 1 8 9zM62 170v-9h12q7 1 8 9z" fill={p.ink} />
      <path d="M38 48q15-9 30 0 6 28 2 64H36q-4-34 2-64z" fill={p.ink} />
      <path d="M50 46l6 14 6-14z" fill={p.pale} />
      <path d="M50 48l6 3 5-3v7l-5-3-6 3z" fill={p.pop} />
      <circle cx="56" cy="28" r="13.5" fill={p.ink} />
      <path d="M68 27l5 4-6 2z" fill={p.ink} />
      <Arm d="M64 58l22 4 14-14" ink={p.ink} />
      <path d="M88 46q0-20 24-20t24 20z" fill={p.pale} />
      <circle cx="112" cy="23" r="3.6" fill={p.pale} />
    </g>
  </>
)

export const TABLES: Table[] = [
  date,
  sundae,
  waiter,
  writer,
  accordion,
  noodle,
  toast,
  regular,
  chess,
  pizza,
]
