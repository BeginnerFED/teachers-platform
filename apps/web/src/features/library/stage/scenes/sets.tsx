import type { ReactNode } from 'react'

/**
 * What is being filmed today. Every set is drawn in a box 320 wide and 236 tall with the
 * studio floor at the bottom edge: a painted wall, somebody in front of it, and the one
 * thing the viewer at home does not get to see.
 */
type Paint = { ink: string; wall: string; pop: string; pale: string }
export type Set = (paint: Paint) => ReactNode

const GOLD = '#ffc845'
const RED = '#e2483d'

const Limb = ({ d, ink, w = 9 }: { d: string; ink: string; w?: number }) => (
  <path
    d={d}
    stroke={ink}
    strokeWidth={w}
    strokeLinecap="round"
    strokeLinejoin="round"
    fill="none"
  />
)

/** Somebody on their feet, looking right, the floor at the origin. Hair and arms from outside. */
export const Person = ({
  x,
  y = 236,
  flip,
  ink,
  wear,
  children,
}: {
  x: number
  y?: number
  flip?: boolean
  ink: string
  wear?: string
  children?: ReactNode
}) => (
  <g transform={`translate(${x} ${y})${flip ? ' scale(-1 1)' : ''}`}>
    <Limb ink={ink} w={12} d="M-8 -56L-10 -8M9 -56L11 -8" />
    <path d="M-18 0q0 -12 9 -12h7V0zM4 0v-12h9q10 1 10 12z" fill={ink} />
    <path d="M-20 -103q20 -12 40 0l7 53h-54z" fill={wear ?? ink} />
    <path d="M-6 -118h12v18H-6z" fill={ink} />
    <circle cy="-127" r="14" fill={ink} />
    <path d="M13 -129l6 5-7 2z" fill={ink} />
    {children}
  </g>
)

/** A set nobody has switched on yet: the back of the scenery, in one colour. */
export const DarkSet = ({ tone, line }: { tone: string; line: string }) => (
  <g>
    <rect x="20" y="16" width="280" height="220" rx="10" fill={tone} />
    <path
      d="M34 30h252v192H34zM34 30l252 192M286 30L34 222"
      stroke={line}
      strokeWidth="7"
      fill="none"
      strokeLinejoin="round"
    />
  </g>
)

const Wall = ({ fill }: { fill: string }) => (
  <rect x="14" y="10" width="292" height="226" rx="12" fill={fill} />
)

/** Whoever is quicker. */
const quiz: Set = ({ ink, wall, pop, pale }) => (
  <>
    <Wall fill={wall} />
    <path
      d="M160 128L14 60V10h52zM160 128L118 10h84zM160 128L254 10h52v50zM160 128L306 118v84zM160 128L14 118v84z"
      fill={pale}
      opacity="0.4"
    />
    <text x="160" y="84" textAnchor="middle" className="stage-sign" fontSize="72" fill={ink}>
      ?
    </text>
    <Person x={82} ink={ink} wear={pop}>
      <path
        d="M-14 -130q-4 -18 14 -18 16 0 15 14 -10 -4 -18 0 -2 14 -8 20 -4 -6 -3 -16z"
        fill={ink}
      />
      <Limb ink={ink} d="M14 -94l24 18 26 14" />
    </Person>
    <Person x={238} flip ink={ink} wear={pale}>
      <path
        d="M-15 -124q-6 -22 15 -24 20 2 14 22 4 16 -2 26 -2 -18 -6 -26 -8 -4 -14 2 0 14 -4 24 -6 -10 -3 -24z"
        fill={ink}
      />
      <Limb ink={ink} d="M14 -94l16 -14 2 -22" />
    </Person>
    <path d="M52 236l7 -82h52l7 82zM202 236l7 -82h52l7 82z" fill={ink} />
    <path d="M52 146h66v10H52zM202 146h66v10h-66z" fill={pale} />
    <g className="stage-sign" fontSize="34" textAnchor="middle" fill={GOLD}>
      <text x="85" y="206">
        7
      </text>
      <text x="235" y="206">
        6
      </text>
    </g>
    <path d="M140 236l5 -48h30l5 48z" fill={pop} />
    <path d="M134 188a26 20 0 0 1 52 0z" fill={RED} />
    <path d="M130 186h60v8h-60z" fill={ink} />
    <g fill={GOLD}>
      <circle className="stage-twinkle" cx="62" cy="66" r="6" />
      <circle className="stage-twinkle" style={{ animationDelay: '300ms' }} cx="82" cy="58" r="6" />
      <circle
        className="stage-twinkle"
        style={{ animationDelay: '600ms' }}
        cx="102"
        cy="66"
        r="6"
      />
    </g>
  </>
)

/** The forecast was right. */
const weather: Set = ({ ink, wall, pop, pale }) => (
  <>
    <Wall fill={wall} />
    <path
      d="M40 62q18 -26 46 -18 20 -20 44 -4 30 -4 26 24 18 18 2 38 8 30 -20 36 -10 28 -38 16 -30 10 -36 -18 -30 -4 -24 -34 -14 -20 0 -40z"
      fill={pale}
    />
    <circle cx="70" cy="78" r="12" fill={GOLD} />
    <path
      d="M70 58v-7M70 98v7M50 78h-7M90 78h7M56 64l-5 -5M84 92l5 5M84 64l5 -5M56 92l-5 5"
      stroke={GOLD}
      strokeWidth="4.500"
      strokeLinecap="round"
    />
    <path d="M104 122q-10 0 -10 -9t11 -9q3 -11 15 -9 12 1 12 11 10 1 9 9t-11 7z" fill={ink} />
    <path
      d="M106 130l-4 9M118 130l-4 9M130 130l-4 9"
      stroke={ink}
      strokeWidth="3.500"
      strokeLinecap="round"
    />
    <path d="M196 0v24M252 0v24" stroke={ink} strokeWidth="2.500" />
    <path
      d="M176 50q-14 -2 -13 -15t17 -13q4 -16 24 -14 8 -12 26 -6 16 4 17 18 18 -2 19 14t-18 16z"
      fill={pale}
    />
    <path
      className="stage-rain"
      d="M178 54v30M194 54v22M210 54v14M226 54v14M242 54v22M258 54v30M172 100v132M268 100v132"
      stroke={ink}
      strokeWidth="3"
      strokeLinecap="round"
      opacity="0.7"
    />
    <Person x={220} flip ink={ink} wear={pop}>
      <path d="M-14 -128q-2 -18 14 -18 15 0 14 12 -12 -4 -18 4 -2 8 -8 10z" fill={ink} />
      <Limb ink={ink} d="M14 -94l26 -12 22 -18" />
      <Limb ink={ink} d="M-14 -94l-8 -22 10 -22" />
    </Person>
    <path d="M230 98V72" stroke={ink} strokeWidth="4" />
    <path
      d="M176 98q4 -36 46 -38 42 2 46 38 -8 -9 -15 0 -8 -9 -15 0 -8 -9 -16 0 -8 -9 -16 0 -8 -9 -15 0 -8 -9 -15 0z"
      fill={RED}
    />
  </>
)

/** Take one. Take two. Take nine. */
const cooking: Set = ({ ink, wall, pop, pale }) => (
  <>
    <Wall fill={wall} />
    <path d="M36 74h92M196 60h84" stroke={ink} strokeWidth="6" strokeLinecap="round" />
    <path d="M44 71V48h16v23zM68 71V54h18v17zM94 71V42h15v29z" fill={pale} />
    <path d="M46 48h12v-6H46zM96 42h11v-6H96z" fill={pop} />
    <path d="M206 57q0 -20 14 -20t14 20zM246 57V38h20v19z" fill={pale} />
    {/* Take three. */}
    <path
      d="M206 6h54q6 10 -4 13 -2 16 -9 4 -8 14 -14 0 -8 10 -14 -2 -14 -2 -13 -15z"
      fill="#e6a14b"
    />
    <g className="stage-toss">
      <path d="M190 90q30 -14 60 0 -28 14 -60 0z" fill="#f0bd74" />
      <path d="M190 90q30 14 60 0v5q-30 13 -60 0z" fill="#c98a45" />
    </g>
    <Person x={142} ink={ink} wear={pale}>
      <path
        d="M-14 -134q-14 -4 -8 -18 6 -10 16 -5 9 -11 18 0 12 -2 12 9 -1 11 -10 14z"
        fill={pale}
      />
      <path d="M-14 -136h29v7h-29z" fill={ink} opacity="0.2" />
      <path
        d="M-3 -120q8 6 17 0"
        stroke={pale}
        strokeWidth="3.500"
        fill="none"
        strokeLinecap="round"
      />
      <Limb ink={ink} d="M14 -94l22 14 16 -14" />
      <Limb ink={ink} d="M-14 -94l-12 26" />
    </Person>
    <path d="M186 128h16v6h-16z" fill={ink} />
    <path d="M200 124h58q-2 14 -16 14h-26q-14 0 -16 -14z" fill={ink} />
    <path d="M34 160h252v76H34z" fill={pop} />
    <path d="M24 150h272v12H24z" fill={ink} />
    <path d="M58 180h60v40H58zM202 180h60v40h-60z" fill={ink} opacity="0.18" />
    <path d="M50 130h44q-2 20 -22 20t-22 -20z" fill={pale} />
    <path d="M76 134l22 -26" stroke={ink} strokeWidth="4" strokeLinecap="round" />
    <g fill="#fff8ea">
      <ellipse cx="262" cy="144" rx="7" ry="8" />
      <ellipse cx="278" cy="144" rx="7" ry="8" />
    </g>
  </>
)

/** Good evening. The desk is there for a reason. */
const news: Set = ({ ink, wall, pop, pale }) => (
  <>
    <Wall fill={wall} />
    <circle cx="160" cy="88" r="66" fill={pale} opacity="0.55" />
    <path
      d="M94 88h132M160 22v132M160 22q-52 66 0 132M160 22q52 66 0 132M104 54h112M104 122h112"
      stroke={wall}
      strokeWidth="5"
      fill="none"
    />
    <rect x="34" y="26" width="84" height="30" rx="5" fill={RED} />
    <text x="76" y="48" textAnchor="middle" className="stage-sign" fontSize="21" fill="#fff">
      NEWS
    </text>
    <path d="M124 150q0 -42 36 -44 36 2 36 44z" fill={ink} />
    <path d="M148 106l12 22 12 -22z" fill={pale} />
    <path d="M156 114h8l3 24 -7 8 -7 -8z" fill={pop} />
    <path d="M154 92h12v18h-12z" fill={ink} />
    <circle cx="160" cy="80" r="16" fill={ink} />
    <path d="M144 78q-1 -17 17 -17 17 0 15 14 -14 2 -20 -5 -4 8 -12 8z" fill="#7a4a2a" />
    <path d="M152 88q8 6 16 0" stroke={pale} strokeWidth="3" fill="none" strokeLinecap="round" />
    <path d="M196 130h34v20h-34zM202 126h34v20h-34z" fill={pale} />
    <g transform="translate(92 150)">
      <path
        className="stage-tail"
        d="M-18 -8q-22 -2 -18 -30"
        stroke={ink}
        strokeWidth="6"
        strokeLinecap="round"
        fill="none"
      />
      <path
        d="M-22 0v-15q2 -9 14 -9h16l2 -12 7 6h6l7 -6 2 17q-2 9 -11 8L19 0h-6l-1 -10h-20L-10 0h-5l-2 -8z"
        fill={ink}
      />
      <circle cx="16" cy="-24" r="1.800" fill={GOLD} />
      <circle cx="24" cy="-24" r="1.800" fill={GOLD} />
    </g>
    <path d="M44 150h232v12H44z" fill={ink} />
    <path d="M60 162h10v74H60zM250 162h10v74h-10z" fill={ink} />
    {/* What they cannot see at home. */}
    <path d="M140 162h18l-3 58h-16zM162 162h18l1 58h-16z" fill={pale} />
    <path
      d="M140 176h17M139 190h17M139 204h16M163 176h17M164 190h17M164 204h17"
      stroke={pop}
      strokeWidth="4"
    />
    <path d="M126 236q0 -17 17 -17h14v17zM163 236v-17h14q17 0 17 17z" fill={pop} />
    <path d="M134 222q-8 -16 -2 -20 7 5 8 18zM186 222q8 -16 2 -20 -7 5 -8 18z" fill={pop} />
  </>
)

/** He has just written a book. */
const talk: Set = ({ ink, wall, pop, pale }) => (
  <>
    <Wall fill={wall} />
    <path d="M118 34h84v58h-84z" fill={pale} />
    <path d="M124 86l18 -26 14 14 16 -24 24 36z" fill={pop} opacity="0.55" />
    <path d="M160 34v-24M118 34l42 -20 42 20" stroke={ink} strokeWidth="2.500" fill="none" />
    <ellipse cx="164" cy="230" rx="132" ry="9" fill={ink} opacity="0.16" />

    <path d="M44 236v-60q0 -14 13 -14t13 14v60z" fill={pop} />
    <path d="M52 200h58v24H52z" fill={pop} />
    <path d="M56 224v12M106 224v12" stroke={ink} strokeWidth="6" strokeLinecap="round" />
    <Limb ink={ink} w={12} d="M76 192h34v34" />
    <path d="M104 236v-9h12q9 1 9 9z" fill={ink} />
    <path d="M58 142q18 -11 36 0l4 52H54z" fill={ink} />
    <path d="M70 126h12v18H70z" fill={ink} />
    <circle cx="76" cy="118" r="14" fill={ink} />
    <path
      d="M62 116q-2 -18 15 -18 14 0 14 12 -14 0 -16 8 -4 16 -10 14 -4 -6 -3 -16z"
      fill="#c9782f"
    />
    <Limb ink={ink} d="M88 152l16 16 14 -10" />
    <path d="M112 142l18 -5 6 20 -18 5z" fill={pale} />

    <path d="M172 236v-66q0 -12 12 -12h96q12 0 12 12v66z" fill={RED} />
    <path
      d="M166 236v-38q0 -12 11 -12t11 12v38zM276 236v-38q0 -12 11 -12t11 12v38z"
      fill="#c23329"
    />
    <path d="M186 206h92v18h-92z" fill="#c23329" />
    <g transform="translate(232 0)">
      <path d="M-18 206v24M14 206v24" stroke="#7f93a8" strokeWidth="11" />
      <path d="M-30 236v-10h20v10zM4 236v-10h20v10z" fill={ink} />
      <rect x="-28" y="142" width="56" height="64" rx="8" fill="#9db0c4" />
      <rect x="-16" y="156" width="32" height="18" rx="4" fill={ink} />
      <path className="stage-twinkle" d="M-11 162h8v6h-8zM3 162h8v6H3z" fill={GOLD} />
      <path d="M-6 130H6v14H-6z" fill="#7f93a8" />
      <rect x="-24" y="92" width="48" height="40" rx="9" fill="#9db0c4" />
      <circle cx="-10" cy="110" r="6" fill={ink} />
      <circle cx="10" cy="110" r="6" fill={ink} />
      <circle cx="-8" cy="108" r="2" fill="#fff" />
      <circle cx="12" cy="108" r="2" fill="#fff" />
      <path d="M-9 122h18" stroke={ink} strokeWidth="3.500" strokeLinecap="round" />
      <path d="M0 92V78" stroke="#7f93a8" strokeWidth="4" />
      <circle className="stage-twinkle" cy="75" r="6" fill={RED} />
      <path
        d="M-28 158l-18 14 -6 -10"
        stroke="#7f93a8"
        strokeWidth="9"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
      <path d="M-62 146h16v16h-16z" fill={pale} />
      <path d="M-62 150q-8 0 -7 5t7 4" stroke={pale} strokeWidth="3" fill="none" />
    </g>
  </>
)

/** The whole song, again, from the top. */
const music: Set = ({ ink, wall, pop, pale }) => (
  <>
    <Wall fill={wall} />
    <path
      d="M160 18l24 52 56 7 -42 39 11 56 -49 -28 -49 28 11 -56 -42 -39 56 -7z"
      fill={pale}
      stroke={pop}
      strokeWidth="6"
      strokeLinejoin="round"
    />
    {[30, 246].map((x) => (
      <g key={x} transform={`translate(${x} 122)`}>
        <rect width="46" height="114" rx="5" fill={ink} />
        <circle cx="23" cy="30" r="12" fill={pop} />
        <circle cx="23" cy="30" r="5" fill={ink} />
        <g className="stage-squeeze" style={{ transformOrigin: '23px 78px' }}>
          <circle cx="23" cy="78" r="17" fill={pop} />
          <circle cx="23" cy="78" r="7" fill={ink} />
        </g>
      </g>
    ))}
    <path d="M86 236q0 -14 74 -14t74 14z" fill={pop} />
    <Person x={154} y={226} ink={ink} wear={RED}>
      <path
        d="M-22 -118q-14 -40 22 -40t22 40q2 10 -6 12 -2 -20 -14 -24 -14 2 -14 24 -12 0 -10 -12z"
        fill={ink}
      />
      <path d="M-9 -131h24v7q-6 6 -11 0 -7 6 -13 0z" fill={GOLD} />
      <g transform="translate(-2 -72) rotate(-22)">
        <path d="M18 -4h52v7H18z" fill="#8a5427" />
        <path d="M66 -8h14v15H66z" fill={ink} />
        <path
          d="M-20 -15q14 -6 22 4 10 -10 20 -2v24q-10 8 -20 -2 -8 10 -22 4 -10 -14 0 -28z"
          fill={GOLD}
        />
        <circle cx="4" cy="0" r="6" fill={ink} />
      </g>
      <Limb ink={ink} d="M14 -96l20 6 14 -10" />
      <Limb ink={ink} d="M-14 -96l-14 22 22 6" />
    </Person>
    <path d="M196 226V100" stroke={ink} strokeWidth="4.500" strokeLinecap="round" />
    <path d="M182 230h28" stroke={ink} strokeWidth="6" strokeLinecap="round" />
    <path d="M196 102l-13 -8" stroke={ink} strokeWidth="8" strokeLinecap="round" />
    <g fill={ink}>
      {[0, 1, 2].map((i) => (
        <path
          key={i}
          className="stage-note"
          style={{ animationDelay: `${i * 800}ms` }}
          d={`M${64 + i * 88} ${66 - (i % 2) * 22}v-20l13 -4v18a5.500 5 0 1 1 -3 -4v-8l-7 2v16a5.500 5 0 1 1 -3 -4z`}
        />
      ))}
    </g>
  </>
)

/** The horse is not a real horse. */
const western: Set = ({ ink, pale }) => (
  <>
    <Wall fill="#ffb673" />
    <circle cx="224" cy="92" r="42" fill="#fff0c2" />
    <path d="M14 150l28 -4 8 -56h46l10 48 40 6 10 -34h44l12 36 40 4 54 4v36H14z" fill="#e8704a" />
    <path d="M14 172q80 -16 160 -4t132 -2v58q0 12 -12 12H26q-12 0 -12 -12z" fill="#f0a35c" />
    <g transform="translate(58 230)">
      <path d="M-9 0v-104q0 -10 9 -10t9 10V0z" fill="#1c8a66" />
      <path
        d="M-34 -78q0 -8 7 -8t7 8v18h16v13h-22q-8 0 -8 -8zM34 -92q0 -8 -7 -8t-7 8v18H4v13h22q8 0 8 -8z"
        fill="#1c8a66"
      />
      <path d="M-2 -100V-8M4 -90v78" stroke="#15704f" strokeWidth="3" strokeLinecap="round" />
      <path d="M6 -96l26 96" stroke="#8a5427" strokeWidth="5" />
    </g>
    {/* A sawhorse, a mop, and a great deal of cardboard. */}
    <g transform="translate(186 236)">
      <path
        d="M-44 0l12 -62M-20 0l-10 -62M34 0l-10 -62M58 0L46 -62"
        stroke="#8a5427"
        strokeWidth="8"
        strokeLinecap="round"
      />
      <path d="M-52 -74H62v18H-52z" fill="#b9793f" />
      <path d="M58 -66l20 -52q4 -14 18 -10l28 14q6 10 -6 14l-20 -4 -14 40z" fill={pale} />
      <path d="M78 -124l6 -16 8 14z" fill={pale} />
      <path d="M76 -120q-12 14 -20 46l-8 -2q8 -36 22 -50z" fill={ink} />
      <circle cx="100" cy="-114" r="3" fill={ink} />
      <path d="M-52 -66q-22 4 -26 46l8 -6 3 12 6 -12 6 8q0 -26 10 -40z" fill={pale} />
      <Limb ink={ink} w={12} d="M2 -78L14 -46 6 -18" />
      <path d="M0 -8q2 -12 12 -12l14 8v8H0z" fill={ink} />
      <path d="M-20 -128q20 -12 40 0l3 52h-46z" fill={RED} />
      <path d="M-6 -142H6v18H-6z" fill={ink} />
      <circle cy="-150" r="14" fill={ink} />
      <path d="M13 -152l6 5 -7 2z" fill={ink} />
      <path
        d="M-34 -160q34 14 68 0 -8 -4 -16 -4l-3 -18q-14 -8 -30 0l-3 18q-8 0 -16 4z"
        fill="#8a5427"
      />
      <path d="M-8 -132q10 8 20 -2l2 14 -12 -4z" fill={GOLD} />
      <Limb ink={ink} d="M14 -120l24 14 24 -6" />
      <Limb ink={ink} d="M-14 -120l-20 -14 -2 -24" />
      <g className="stage-swinging" style={{ transformOrigin: '-36px -158px' }}>
        <ellipse cx="-58" cy="-178" rx="27" ry="10" fill="none" stroke="#fff0c2" strokeWidth="4" />
      </g>
    </g>
  </>
)

/** One small step, and mind the rope. */
const space: Set = ({ ink, pale, pop }) => (
  <>
    <Wall fill="#141a3a" />
    <g fill="#fff1c9">
      {[
        [40, 44],
        [78, 82],
        [128, 34],
        [176, 62],
        [262, 118],
        [290, 48],
        [36, 122],
        [212, 26],
        [110, 122],
      ].map(([x, y], i) => (
        <circle
          key={x}
          className={i % 3 ? undefined : 'stage-twinkle'}
          cx={x}
          cy={y}
          r={i % 2 ? 2.5 : 3.5}
        />
      ))}
    </g>
    <circle cx="240" cy="76" r="33" fill="#57b8f0" />
    <path
      d="M218 54q18 -8 24 6 -4 16 -20 12 -12 8 -14 0 0 -12 10 -18zM246 84q18 -8 24 2 -2 16 -20 20 -14 -8 -4 -22z"
      fill="#8fd9c8"
    />
    <path d="M14 190q60 -26 130 -8t162 -10v52q0 12 -12 12H26q-12 0 -12 -12z" fill="#c9cfdd" />
    <g fill="#a9b1c4">
      <ellipse cx="66" cy="208" rx="22" ry="7" />
      <ellipse cx="150" cy="222" rx="16" ry="5" />
      <ellipse cx="214" cy="200" rx="18" ry="6" />
    </g>
    <path d="M60 206v-76" stroke={pale} strokeWidth="5" strokeLinecap="round" />
    <path d="M62 130h42v28H62z" fill={GOLD} />
    <path
      d="M76 139v3M90 139v3M74 147q9 8 18 0"
      stroke={ink}
      strokeWidth="3"
      fill="none"
      strokeLinecap="round"
    />
    <g className="stage-lift">
      <path d="M150 -60V74" stroke="#d9b27c" strokeWidth="3.500" />
      <g transform="translate(150 176)">
        <path
          d="M-10 -40l-16 26M10 -40l18 20"
          stroke={pale}
          strokeWidth="19"
          strokeLinecap="round"
        />
        <path d="M-38 -14l22 8 -6 10 -22 -8zM22 -14l18 -12 8 10 -18 12z" fill={ink} />
        <path d="M-32 -92h64v44q0 10 -10 10h-44q-10 0 -10 -10z" fill={pale} />
        <path
          d="M-26 -84l-30 -8M26 -84l26 14"
          stroke={pale}
          strokeWidth="16"
          strokeLinecap="round"
        />
        <circle cx="-60" cy="-93" r="8" fill={pop} />
        <circle cx="56" cy="-68" r="8" fill={pop} />
        <circle cy="-104" r="27" fill={pale} />
        <path d="M-15 -116q18 -14 36 0 6 14 -2 26 -16 10 -34 0 -8 -14 0 -26z" fill={ink} />
        <path
          d="M-6 -114q8 -6 16 -4"
          stroke="#57b8f0"
          strokeWidth="4"
          strokeLinecap="round"
          fill="none"
        />
        <path d="M-14 -76h28v14h-28z" fill={ink} opacity="0.25" />
        <circle cx="-7" cy="-69" r="3" fill={RED} />
        <circle cx="5" cy="-69" r="3" fill={GOLD} />
      </g>
    </g>
  </>
)

/** Nobody asks where the rabbit was before. */
const magic: Set = ({ ink, wall, pop, pale }) => (
  <>
    <Wall fill={wall} />
    <path
      d="M14 22q0 -12 12 -12h70q2 100 -48 150 -12 40 -34 60zM306 22q0 -12 -12 -12h-70q-2 100 48 150 12 40 34 60z"
      fill={RED}
    />
    <path
      d="M46 10q-2 90 -26 140M72 10q-2 96 -40 150M274 10q2 90 26 140M248 10q2 96 40 150"
      stroke="#c23329"
      strokeWidth="6"
      fill="none"
    />
    <g transform="translate(74 236)">
      <path d="M-26 0l6 -64h40l6 64z" fill={pop} />
      <path d="M-28 -70h56v9h-56z" fill={GOLD} />
      <g className="stage-lift" style={{ animationDuration: '3400ms' }}>
        <path d="M-13 -96q-2 -22 13 -22t13 22l3 30h-32z" fill={pale} />
        <path d="M-10 -114q-8 -32 0 -34 8 4 6 32zM10 -114q8 -32 0 -34 -8 4 -6 32z" fill={pale} />
        <circle cx="-5" cy="-102" r="2.500" fill={ink} />
        <circle cx="5" cy="-102" r="2.500" fill={ink} />
        <path d="M-3 -96h6l-3 4z" fill={RED} />
      </g>
      <path d="M-20 -104h40l-4 36h-32z" fill={ink} />
      <path d="M-30 -108h60v8h-60z" fill={ink} />
      <path d="M-18 -88h36l-1 7h-34z" fill={RED} />
    </g>
    <Person x={168} ink={ink}>
      <path d="M-20 -103q-26 40 -28 92h24l8 -40zM20 -103q22 40 26 92H24l-4 -40z" fill={pop} />
      <path d="M-13 -170h28v30h-28z" fill={ink} />
      <path d="M-22 -142h46v7h-46z" fill={ink} />
      <path d="M-13 -150h28v6h-28z" fill={RED} />
      <path d="M-10 -101l10 8 10 -8v14l-10 -6 -10 6z" fill={RED} />
      <path d="M2 -120q8 5 14 -2" stroke={pale} strokeWidth="3" fill="none" strokeLinecap="round" />
      <Limb ink={ink} d="M-15 -94l-20 6 -16 -14" />
      <path d="M-50 -102l-20 -18" stroke={pale} strokeWidth="5" strokeLinecap="round" />
      <Limb ink={ink} d="M15 -94l22 -2 16 -20" />
    </Person>
    <g fill={GOLD}>
      {[
        [104, 58, 0],
        [126, 84, 700],
        [90, 88, 1400],
        [232, 70, 400],
        [250, 100, 1100],
      ].map(([x, y, after]) => (
        <path
          key={x}
          className="stage-twinkle"
          style={{ animationDelay: `${after}ms`, animationDuration: '2400ms' }}
          transform={`translate(${x} ${y})`}
          d="M0 -11q2 9 11 11 -9 2 -11 11 -2 -9 -11 -11 9 -2 11 -11z"
        />
      ))}
    </g>
    {/* The other half of his assistant. */}
    <g transform="translate(262 236)">
      <path d="M-34 -58h68v40h-68z" fill={GOLD} />
      <path d="M-28 -52h56v28h-56z" fill={pop} />
      <path d="M-28 -18v18M28 -18v18" stroke={ink} strokeWidth="7" strokeLinecap="round" />
      <path d="M34 -46h12M34 -32h12" stroke={ink} strokeWidth="9" />
      <g className="stage-wag" style={{ transformOrigin: '44px -30px' }}>
        <path d="M44 -58h9v18h-9zM44 -38h9v18h-9z" fill={ink} />
      </g>
    </g>
  </>
)

export const SETS: Set[] = [quiz, weather, cooking, talk, news, western, music, space, magic]
