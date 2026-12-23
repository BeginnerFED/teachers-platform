import type { ReactNode } from 'react'

/**
 * What happens in a hairdresser's chair. Each is drawn in a box 240 wide and 220 tall, the
 * floor at the bottom edge, in front of a mirror bright enough to read a silhouette by.
 */
type Paint = { ink: string; pop: string; pale: string; glow: string }
export type Chair = (paint: Paint) => ReactNode

/** The chair by itself, as it stands at every mirror nobody has got to yet. */
export const Seat = ({ ink }: { ink: string }) => (
  <>
    <path d="M123 184h12v26h-12zM94 220q0-12 35-12t35 12z" fill={ink} />
    <path d="M80 102q-9 0-8 11l7 66q1 11 13 11h68q9 0 9-9t-9-9h-58l-8-61q-2-9-14-9z" fill={ink} />
  </>
)

/** Somebody in it up to the chin; a cape hides the rest. */
const Client = ({
  ink,
  cape,
  bare,
  children,
}: {
  ink: string
  cape: string
  /** Without the head, for whoever has one of their own to bring. */
  bare?: boolean
  children?: ReactNode
}) => (
  <>
    <Seat ink={ink} />
    <path
      d="M148 170l22 6 8 28"
      stroke={ink}
      strokeWidth="13"
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
    />
    <path d="M172 214v-10h15q8 1 9 10zM146 211h52v5h-52z" fill={ink} />
    <path d="M111 103q17-9 33 0 12 24 27 62-32 20-78 6 2-42 18-68z" fill={cape} />
    {bare ? null : (
      <>
        <path d="M121 82h13v24h-13z" fill={ink} />
        <circle cx="128" cy="74" r="17" fill={ink} />
        <path d="M144 71l7 6-8 3z" fill={ink} />
      </>
    )}
    {children}
  </>
)

/** Whoever is doing the hair, standing behind it. */
const Stylist = ({
  ink,
  apron,
  children,
}: {
  ink: string
  apron: string
  children?: ReactNode
}) => (
  <>
    <path d="M42 150l-3 62M60 150l7 62" stroke={ink} strokeWidth="13" strokeLinecap="round" />
    <path d="M30 220v-9h13q7 1 8 9zM60 220v-9h13q7 1 8 9z" fill={ink} />
    <path d="M35 86q16-9 32 0 6 36 5 72H30q-2-38 5-72z" fill={ink} />
    <path d="M41 106h22l4 50H37z" fill={apron} />
    <path d="M46 68h11v20H46z" fill={ink} />
    <circle cx="53" cy="58" r="15.5" fill={ink} />
    <path d="M67 56l7 6-8 2z" fill={ink} />
    {children}
  </>
)

const Arm = ({ d, ink }: { d: string; ink: string }) => (
  <path
    d={d}
    stroke={ink}
    strokeWidth="9"
    strokeLinecap="round"
    strokeLinejoin="round"
    fill="none"
  />
)

/** It started as a bun. */
const beehive: Chair = (p) => (
  <>
    <Client ink={p.ink} cape={p.pop}>
      <path d="M110 78Q92 38 112 14q20-20 38 0 16 26 1 56-8-8-20-6-8 24-21 14z" fill={p.ink} />
      <path
        d="M105 50q24-14 52-4M107 32q22-13 47-3M114 16q17-10 32-1"
        stroke={p.pop}
        strokeWidth="3.4"
        strokeLinecap="round"
        fill="none"
      />
      <path d="M130 62l-17-9v18zM130 62l17-9v18z" fill={p.glow} />
      <circle cx="130" cy="62" r="5" fill={p.glow} />
    </Client>
    <path
      d="M24 220l16-42M80 220l-14-42M33 200h42M29 210h48"
      stroke={p.pop}
      strokeWidth="5"
      strokeLinecap="round"
    />
    <path d="M32 176h42v7H32z" fill={p.pop} />
    <g transform="translate(0 -44)">
      <Stylist ink={p.ink} apron={p.pale}>
        <path d="M38 62q-6-22 15-22 17 0 16 14-12-4-18 2-4 8-13 6z" fill={p.ink} />
        <circle cx="38" cy="46" r="9" fill={p.ink} />
        <Arm d="M62 96l20-8 8-18" ink={p.ink} />
        <path d="M86 52h11v20H86z" fill={p.glow} />
        <path d="M88 47h7v6h-7z" fill={p.ink} />
      </Stylist>
    </g>
    <g className="stage-flicker" fill={p.pale}>
      <circle cx="104" cy="4" r="3" />
      <circle cx="100" cy="12" r="2.4" />
      <circle cx="108" cy="-4" r="2.4" />
    </g>
  </>
)

/** Twenty more minutes. She is on the last page. */
const dryer: Chair = (p) => (
  <>
    <path
      d="M92 60H48q-10 0-10 10v140"
      stroke={p.ink}
      strokeWidth="7"
      strokeLinecap="round"
      fill="none"
    />
    <path d="M14 220q0-11 24-11t24 11z" fill={p.ink} />
    <Client ink={p.ink} cape={p.pop}>
      <path d="M90 84q-6-54 40-54 42 0 38 46l-9 10q-30-14-69-2z" fill={p.pale} />
      <path d="M94 74q30-14 70-3" stroke={p.ink} strokeWidth="4" fill="none" opacity="0.4" />
      <circle cx="118" cy="50" r="6" fill={p.pop} />
      <Arm d="M138 122l20 12 20-10" ink={p.ink} />
      <path d="M172 134l-4-38 22-6 4 38zM194 128l-4-38 20-2 6 34z" fill={p.pale} />
      <path
        d="M176 104l12-3M177 112l12-3M196 100l12-1M197 108l12-1"
        stroke={p.ink}
        strokeWidth="2.6"
        opacity="0.5"
      />
    </Client>
    <path
      className="stage-note"
      d="M118 22q-8-6 0-13M132 20q-8-6 0-13M146 22q-8-6 0-13"
      stroke={p.pale}
      strokeWidth="3.4"
      strokeLinecap="round"
      fill="none"
    />
  </>
)

/** Is the water all right? */
const wash: Chair = (p) => (
  <>
    <path
      d="M112 132l58 42h40M150 178v34M192 176v36"
      stroke={p.ink}
      strokeWidth="9"
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
    />
    <path d="M132 220q0-9 18-9t18 9zM176 220q0-9 17-9t17 9z" fill={p.ink} />
    <path
      d="M176 156l30 10 10 34M212 200h14"
      stroke={p.ink}
      strokeWidth="13"
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
    />
    <path d="M108 100q48-6 84 48l-14 24q-46-2-74-40z" fill={p.pop} />
    <circle cx="102" cy="98" r="16" fill={p.ink} />
    <path d="M103 83l4-9 6 8z" fill={p.ink} />
    <Stylist ink={p.ink} apron={p.glow}>
      <path d="M38 60q-4-20 15-20 16 0 16 13-14-2-20 6-2 20-10 26-8-10-1-25z" fill={p.ink} />
      <Arm d="M62 96l16 8 10-6" ink={p.ink} />
    </Stylist>
    <path d="M62 110h58q-2 28-29 28t-29-28z" fill={p.pale} />
    <path d="M85 136h12v78H85zM72 220q0-9 19-9t19 9z" fill={p.pale} />
    <g fill={p.pale}>
      <circle cx="84" cy="98" r="10" />
      <circle cx="94" cy="88" r="8" />
      <circle cx="78" cy="108" r="7" />
      <circle cx="98" cy="104" r="9" />
      <circle className="stage-note" cx="104" cy="66" r="6" />
      <circle className="stage-note" cx="90" cy="58" r="4" />
    </g>
  </>
)

/** Just the ends, please. */
const cut: Chair = (p) => (
  <>
    <Client ink={p.ink} cape={p.pop}>
      <path
        d="M109 82q-6-32 20-32 20 0 19 20-14-7-20 4-2 34 0 62-16 6-28-2 8-24 9-52z"
        fill={p.ink}
      />
    </Client>
    <Stylist ink={p.ink} apron={p.pale}>
      <path d="M37 62q-8-14 2-20 10-10 22-4 12 4 8 15-14-4-19 3-4 8-13 6z" fill={p.ink} />
      <path d="M42 66q10 14 26 4 0 12-12 12-12-2-14-16z" fill={p.ink} />
      <Arm d="M62 96l16 2 12-16M58 104l18 26 12-2" ink={p.ink} />
    </Stylist>
    <path
      d="M88 74h22v5H88zM90 79v7M94 79v7M98 79v7M102 79v7M106 79v7"
      stroke={p.glow}
      strokeWidth="2.4"
      fill={p.glow}
    />
    <g className="stage-snip" stroke={p.glow} strokeWidth="4" strokeLinecap="round" fill="none">
      <path d="M92 130l22 10M92 138l22-10" />
      <circle cx="88" cy="126" r="5" />
      <circle cx="88" cy="142" r="5" />
    </g>
    <path
      d="M88 158l5 9M104 172l-4 9M84 186l6 8M102 200l6 6M78 214l9 3M108 216l10-2"
      stroke={p.ink}
      strokeWidth="3.6"
      strokeLinecap="round"
    />
  </>
)

/** Level three. */
const blow: Chair = (p) => (
  <>
    <g className="stage-gust">
      <path
        d="M138 62q-6-14-24-12-34 0-62-16 6 14 26 20-28 0-60-10 14 18 46 22-24 6-46 4 20 14 54 6-14 10-34 14 28 10 58-6l16-6q14 6 26-16z"
        fill={p.ink}
      />
      <path
        d="M124 60q-34 4-66-6M116 70q-34 8-70 0M108 80q-20 10-44 12"
        stroke={p.pop}
        strokeWidth="3.4"
        strokeLinecap="round"
        fill="none"
      />
    </g>
    <Client ink={p.ink} cape={p.pop}>
      <path d="M128 57q14-2 18 10-12-2-22 6-10-2-10-8 4-7 14-8z" fill={p.ink} />
      <path
        d="M134 82q6 4 10 0"
        stroke={p.pale}
        strokeWidth="2.6"
        strokeLinecap="round"
        fill="none"
      />
    </Client>
    <g transform="translate(276 0) scale(-1 1)">
      <Stylist ink={p.ink} apron={p.pale}>
        <path d="M37 62q-8-20 10-24 20-4 23 12-14-2-20 6-4 8-13 6z" fill={p.ink} />
        <circle cx="36" cy="66" r="8" fill={p.ink} />
        <Arm d="M62 98l14 16 16-14" ink={p.ink} />
      </Stylist>
    </g>
    <path d="M180 78l6 26h-11l-6-26z" fill={p.ink} />
    <path d="M168 62h22q12 0 12 11t-12 11h-22z" fill={p.glow} />
    <path d="M159 65h10v16h-10z" fill={p.ink} />
    <path
      className="stage-flicker"
      d="M152 64q-6-2-4-8M154 86q-6 3-4 9"
      stroke={p.pale}
      strokeWidth="3.4"
      strokeLinecap="round"
      fill="none"
    />
  </>
)

/** Her usual, once a month. */
const poodle: Chair = (p) => (
  <>
    <Seat ink={p.ink} />
    <g fill={p.pop} stroke={p.pop}>
      <path d="M100 168l-20-28" strokeWidth="6" strokeLinecap="round" />
      <path d="M130 112l4-26" strokeWidth="16" strokeLinecap="round" />
      <path d="M146 140l4 32M132 144l0 28" strokeWidth="9" strokeLinecap="round" />
      <g stroke="none">
        <circle cx="76" cy="134" r="12" />
        <circle cx="110" cy="158" r="20" />
        <ellipse cx="124" cy="138" rx="21" ry="28" />
        <circle cx="124" cy="114" r="15" />
        <circle cx="141" cy="118" r="15" />
        <circle cx="148" cy="132" r="13" />
        <circle cx="134" cy="172" r="10" />
        <circle cx="152" cy="172" r="10" />
        <circle cx="134" cy="70" r="14" />
        <path d="M134 60q24 0 34 9 4 7-5 10-16 4-30 1z" />
        <circle cx="124" cy="52" r="13" />
        <circle cx="137" cy="45" r="14" />
        <circle cx="148" cy="55" r="10" />
        <circle cx="117" cy="72" r="11" />
        <circle cx="113" cy="87" r="12" />
      </g>
    </g>
    <path
      d="M106 84q6-8 13-1M126 42q8-8 15 0M128 112q8-8 16 0M102 156q8-8 16 0M70 132q6-7 12 0"
      stroke={p.pale}
      strokeWidth="2.8"
      strokeLinecap="round"
      fill="none"
    />
    <circle cx="168" cy="72" r="4.6" fill={p.ink} />
    <circle cx="147" cy="66" r="2.8" fill={p.ink} />
    <path d="M136 32l-16-8q-3 9 1 16zM136 32l16-8q3 9-1 16z" fill={p.glow} />
    <circle cx="136" cy="32" r="5" fill={p.glow} />
    <Stylist ink={p.ink} apron={p.pale}>
      <path d="M38 58q-2-20 16-19 16 0 15 14-12-4-20 4-2 10-10 10z" fill={p.ink} />
      <Arm d="M62 96l16-4 12-14" ink={p.ink} />
    </Stylist>
    <path
      d="M86 68l20 6-2 7-20-6zM91 76l-2 7M96 78l-2 7M101 80l-2 7"
      stroke={p.glow}
      strokeWidth="2.6"
      fill={p.glow}
    />
  </>
)

/** You may pick up the radio like that. */
const foils: Chair = (p) => (
  <>
    <Client ink={p.ink} cape={p.pop}>
      {[-168, -142, -116, -90, -64, -38].map((turn, i) => (
        <g key={turn} transform={`translate(126 72) rotate(${turn})`}>
          <rect
            x="14"
            y="-7"
            width={i % 2 ? 30 : 36}
            height="14"
            rx="3"
            fill={i % 2 ? p.pale : p.glow}
          />
          <path d="M20 0h18" stroke={p.ink} strokeWidth="2" opacity="0.35" />
        </g>
      ))}
      <path d="M109 80q-4-24 18-24 14 0 17 10-14 0-20 8-4 10-15 6z" fill={p.ink} />
      <Arm d="M140 124l22 10 16-16" ink={p.ink} />
      <path d="M174 100h13v22h-13z" fill={p.pale} />
      <path d="M176 104h9v12h-9z" fill={p.ink} />
    </Client>
    <Stylist ink={p.ink} apron={p.glow}>
      <path d="M38 62q-10-8-2-18 10-10 20-6 14 0 14 14-14-2-20 6-4 8-12 4z" fill={p.ink} />
      <path
        d="M36 58q-12 12-8 28"
        stroke={p.ink}
        strokeWidth="7"
        strokeLinecap="round"
        fill="none"
      />
      <Arm d="M62 94l18-14 12-2M56 106l18 10" ink={p.ink} />
      <path d="M72 112h24l-4 13H76z" fill={p.pop} />
      <path d="M90 74l16 4" stroke={p.pop} strokeWidth="6" strokeLinecap="round" />
    </Stylist>
  </>
)

/** Do not disturb. */
const mask: Chair = (p) => (
  <>
    <Client ink={p.ink} cape={p.pale}>
      <path d="M130 58q16 2 15 13l6 6-7 3q-1 12-14 11-9-14 0-33z" fill="#a9d86e" />
      <circle cx="139" cy="68" r="6.5" fill="#e9f7c8" />
      <circle cx="139" cy="68" r="3" fill="#7fb544" />
      <path d="M107 74q-14-20 0-38 18-20 38-4 10 12 2 26-20-6-28 6-4 10-12 10z" fill={p.pop} />
      <path
        d="M108 48q18 8 38 4M106 60q12 4 22-2"
        stroke={p.pale}
        strokeWidth="3.4"
        strokeLinecap="round"
        fill="none"
      />
      <Arm d="M140 124l24 6 14-14" ink={p.ink} />
      <path d="M170 84h22l-8 18v14h7v4h-20v-4h7v-14z" fill={p.glow} />
      <path
        d="M184 96l10-24 8-2"
        stroke={p.pop}
        strokeWidth="3.4"
        strokeLinecap="round"
        fill="none"
      />
      <circle cx="172" cy="84" r="6" fill={p.pop} />
    </Client>
    <path
      d="M24 168h48v5H24zM30 173l-6 47M66 173l6 47M28 196h40"
      stroke={p.ink}
      strokeWidth="4.5"
      fill={p.ink}
    />
    <path d="M30 150h12v18H30z" fill={p.pop} />
    <path d="M46 142h9v26h-9z" fill={p.pale} />
    <path d="M48 134h5v8h-5z" fill={p.ink} />
    <path d="M59 156h10v12H59z" fill={p.glow} />
    <g className="stage-note" fill={p.pale}>
      <circle cx="66" cy="112" r="6" />
      <circle cx="50" cy="96" r="4" />
    </g>
  </>
)

/** A little higher at the back. */
const mohawk: Chair = (p) => (
  <>
    <Client ink={p.ink} cape={p.ink}>
      <g fill={p.pop}>
        {[-176, -150, -124, -98, -72, -46].map((turn, i) => (
          <path
            key={turn}
            transform={`translate(126 74) rotate(${turn})`}
            d={`M10 -9L${[46, 56, 64, 64, 58, 46][i]} 0L10 9z`}
          />
        ))}
      </g>
      <circle cx="128" cy="74" r="17" fill={p.ink} />
      <path d="M132 66h18v8q-10 6-16 0z" fill={p.glow} />
      <circle cx="122" cy="84" r="4" stroke={p.glow} strokeWidth="2.6" fill="none" />
      <g fill={p.glow}>
        <circle cx="112" cy="122" r="2.6" />
        <circle cx="122" cy="126" r="2.6" />
        <circle cx="132" cy="128" r="2.6" />
        <circle cx="142" cy="126" r="2.6" />
        <circle cx="106" cy="140" r="2.6" />
        <circle cx="152" cy="140" r="2.6" />
      </g>
    </Client>
    <Stylist ink={p.ink} apron={p.pale}>
      <path d="M37 60q-4-22 16-22 16 0 17 14-16-6-22 4-2 10-11 4z" fill={p.ink} />
      <circle cx="62" cy="57" r="5.4" stroke={p.glow} strokeWidth="2.6" fill="none" />
      <Arm d="M62 96l14-24-4-30M58 104l24-8" ink={p.ink} />
    </Stylist>
    <path d="M66 22h7v64h-7z" fill={p.glow} transform="rotate(8 70 54)" />
    <path d="M71 30h4M70 40h4M68 50h4M67 60h4M66 70h4" stroke={p.ink} strokeWidth="2.4" />
  </>
)

/** Hold still. Still. */
const bowl: Chair = (p) => (
  <>
    <path d="M178 76q8 40-10 96" stroke={p.ink} strokeWidth="2.6" fill="none" />
    <g className="stage-bob">
      <path d="M182 8q24 2 22 32-4 24-24 34-20-12-22-36 2-28 24-30z" fill={p.glow} />
      <path d="M176 72h9l-4 9z" fill={p.glow} />
      <path
        d="M170 22q-6 8-4 18"
        stroke={p.pale}
        strokeWidth="4"
        strokeLinecap="round"
        fill="none"
      />
    </g>
    <Client ink={p.ink} cape={p.pop} bare>
      <path d="M92 150h72v22H92z" fill={p.glow} />
      <path d="M112 120q16-8 30 0 10 18 16 38h-60q4-22 14-38z" fill={p.pop} />
      <path d="M121 100h12v22h-12z" fill={p.ink} />
      <circle cx="127" cy="92" r="18" fill={p.ink} />
      <path d="M144 90l6 5-7 3z" fill={p.ink} />
      <path d="M103 90q-2-32 25-32 26 0 25 30z" fill={p.pale} />
      <path d="M104 80h48" stroke={p.pop} strokeWidth="4" />
      <path d="M120 58h16v-6h-16z" fill={p.pale} />
      <Arm d="M138 132l16 4 8-22" ink={p.ink} />
      <circle cx="163" cy="102" r="11" fill={p.pop} />
      <path
        d="M163 102a4 4 0 0 1 6 4 8 8 0 0 1-13-4"
        stroke={p.pale}
        strokeWidth="2.6"
        fill="none"
      />
    </Client>
    <Stylist ink={p.ink} apron={p.pale}>
      <path d="M38 62q-10-14 4-20 16-8 26 2 4 6 1 10-14-4-20 4-3 8-11 4z" fill={p.ink} />
      <circle cx="44" cy="36" r="9" fill={p.ink} />
      <Arm d="M62 98l16 6 14-6" ink={p.ink} />
    </Stylist>
    <g className="stage-snip" stroke={p.glow} strokeWidth="4" strokeLinecap="round" fill="none">
      <path d="M96 92l20 9M96 100l20-9" />
      <circle cx="92" cy="88" r="5" />
      <circle cx="92" cy="104" r="5" />
    </g>
  </>
)

/** The first trim since 1987. */
const beard: Chair = (p) => (
  <>
    <Client ink={p.ink} cape={p.pale}>
      <path d="M112 66q0-18 17-18t17 14q-10-5-17 0-6 8-17 4z" fill={p.ink} />
      <path
        d="M114 78q16 14 32 0 4 26 16 48t16 44q14 26 32 34-10 8-22 4 2 8 8 10-16 6-26-6-2 6 0 10-16-8-24-34-12-24-20-48-12-32-12-62z"
        fill={p.pop}
      />
      <path d="M124 80q8-9 16-3 10-3 16 4-9 6-17 1-8 5-15-2z" fill={p.pop} />
      <path
        d="M126 98q2 30 16 58t24 40M138 96q4 28 16 50t20 44M130 84q6 4 14 0"
        stroke={p.ink}
        strokeWidth="2.4"
        strokeLinecap="round"
        fill="none"
        opacity="0.4"
      />
    </Client>
    <Stylist ink={p.ink} apron={p.glow}>
      <path d="M38 60q-4-20 15-20t17 14q-14-4-20 4-4 8-12 2z" fill={p.ink} />
      <path d="M50 66q8 4 16-2-2 10-9 10-6-2-7-8z" fill={p.ink} />
      <Arm d="M62 98l20 26 14 6M52 108l20 38 18 8" ink={p.ink} />
    </Stylist>
    {/* Scissors would take all day. */}
    <g className="stage-snip" stroke={p.ink} strokeWidth="6" strokeLinecap="round">
      <path d="M94 128l24 20M88 154l30-8" />
      <path d="M116 147l32 4M116 147l30 14" stroke={p.glow} strokeWidth="7" />
    </g>
  </>
)

/** Nobody has told him the price yet. */
const lion: Chair = (p) => (
  <>
    <Client ink={p.ink} cape={p.pale} bare>
      <path d="M121 92h16v18h-16z" fill={p.ink} />
      <g fill={p.pop}>
        {Array.from({ length: 11 }, (_, i) => (
          <circle
            key={i}
            cx={round(126 + Math.cos((i / 11) * Math.PI * 2) * 28)}
            cy={round(66 + Math.sin((i / 11) * Math.PI * 2) * 28)}
            r="14"
          />
        ))}
        <circle cx="126" cy="66" r="30" />
      </g>
      <circle cx="104" cy="38" r="9" fill={p.glow} />
      <circle cx="146" cy="36" r="9" fill={p.glow} />
      <circle cx="130" cy="66" r="20" fill={p.glow} />
      <path d="M134 74h18q5 6-2 11-10 4-18-2z" fill={p.pale} />
      <path d="M146 71h9l-3 7h-5z" fill={p.ink} />
      <path d="M150 78v4q-5 5-10 1" stroke={p.ink} strokeWidth="2.6" fill="none" />
      <path
        d="M132 62q4-3 8 0"
        stroke={p.ink}
        strokeWidth="3.4"
        strokeLinecap="round"
        fill="none"
      />
      <path
        className="stage-wag"
        d="M92 172q-26 4-26-22"
        stroke={p.glow}
        strokeWidth="6"
        strokeLinecap="round"
        fill="none"
      />
      <circle cx="66" cy="148" r="8" fill={p.pop} />
    </Client>
    <Stylist ink={p.ink} apron={p.pop}>
      <path d="M37 64q-6-24 16-24 17 0 17 14-14-4-20 4 0 18-4 26-10-4-9-20z" fill={p.ink} />
      <Arm d="M62 98l12-6 12-14" ink={p.ink} />
    </Stylist>
    <path
      d="M80 70l22 6-2 7-22-6zM84 80l-2 7M90 82l-2 7M96 83l-2 7"
      stroke={p.glow}
      strokeWidth="2.6"
      fill={p.glow}
    />
  </>
)

const round = (value: number) => Math.round(value * 10) / 10

export const CHAIRS: Chair[] = [
  beehive,
  cut,
  poodle,
  blow,
  foils,
  wash,
  mohawk,
  dryer,
  bowl,
  mask,
  beard,
  lion,
]
