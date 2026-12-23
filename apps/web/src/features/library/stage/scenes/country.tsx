import { memo } from 'react'

/**
 * The country a train goes through, in three distances. Each is 1800 wide and ends at the
 * height it began, so it can be laid end to end for as long as there is a line.
 */

export const Mountains = memo(function Mountains() {
  return (
    <g>
      <path
        d="M0 -52L104 -92L176 -62L304 -132L436 -56L524 -90L644 -46L782 -116L932 -54L1042 -98L1152 -66L1312 -140L1472 -58L1582 -94L1702 -44L1801 -52V420H0z"
        fill="#86c1b6"
      />
      <path
        d="M104 -92L176 -62L150 -30L112 -58zM304 -132L436 -56L356 -10L318 -78zM782 -116L932 -54L848 -8L798 -70zM1042 -98L1152 -66L1098 -30L1052 -64zM1312 -140L1472 -58L1372 -10L1326 -84zM1582 -94L1702 -44L1622 -20L1592 -62z"
        fill="#73b0a6"
      />
      <path
        d="M304 -132L262 -109l14 5 12 12 14-13 14 12 14-9 10 3zM782 -116l-34 17 13 3 10 11 13-12 12 9 14-10zM1312 -140l-46 24 15 4 13 13 15-14 14 13 15-10 11 4z"
        fill="#f6fcf4"
      />
    </g>
  )
})

/** A round tree or a tall thin one, one side of it in the shade. */
export function Tree({
  x,
  y,
  size = 1,
  thin,
  tone,
  shade,
  trunk = '#5b4630',
}: {
  x: number
  y: number
  size?: number
  thin?: boolean
  tone: string
  shade: string
  trunk?: string
}) {
  return (
    <g transform={`translate(${x} ${y}) scale(${size})`}>
      <path d="M-2 0v-16h4V0z" fill={trunk} />
      {thin ? (
        <>
          <path d="M0 -62q9 22 9 36T0 -8t-9 -18T0 -62z" fill={tone} />
          <path d="M0 -62q9 22 9 36T0 -8z" fill={shade} />
        </>
      ) : (
        <>
          <circle cy="-28" r="17" fill={tone} />
          <path d="M0 -45a17 17 0 0 1 0 34z" fill={shade} />
        </>
      )}
    </g>
  )
}

export const Farms = memo(function Farms() {
  return (
    <g>
      <path
        d="M0 -34C120 -62 210 -96 350 -90S610 -36 760 -48 980 -104 1140 -96 1400 -40 1530 -46 1700 -20 1801 -34V420H0z"
        fill="#efbd55"
      />
      {/* Rows in the wheat. */}
      <path
        d="M262 -86q-60 40 -90 120M302 -91q-50 50 -70 130M342 -91q-34 50 -40 130M384 -89q-14 50 -6 130M426 -82q10 50 30 130M1072 -98q-50 50 -70 130M1112 -98q-34 50 -40 130M1154 -95q-14 50 -6 130M1196 -88q10 50 30 130"
        stroke="#dda63e"
        strokeWidth="5"
        fill="none"
      />
      <path
        d="M0 6C140 -26 250 -58 420 -46S700 14 900 -10 1190 -74 1370 -58 1640 24 1801 6V420H0z"
        fill="#7cba66"
      />

      {/* A village on the hill. */}
      <g transform="translate(560 -46)">
        <path d="M-70 8v-22l16 -13 16 13v22zM22 12v-20l15 -12 15 12v20z" fill="#fff6e2" />
        <path d="M-74 -13l20 -17 20 17zM18 -7l19 -16 19 16z" fill="#cf4a34" />
        <path d="M-30 8v-46h18v46z" fill="#fff6e2" />
        <path d="M-33 -38l12 -34 12 34z" fill="#1f6b5a" />
        <path d="M-12 8v-24H16v24z" fill="#fff6e2" />
        <path d="M-15 -16l6 -12h22l6 12z" fill="#cf4a34" />
        <path d="M-24 -28h6v9h-6zM-2 -8h8v16h-8zM-58 -6h8v8h-8zM32 -1h9v8h-9z" fill="#1f6b5a" />
      </g>
      <Tree x={470} y={-38} thin tone="#2f7f57" shade="#256a48" />
      <Tree x={632} y={-24} thin tone="#2f7f57" shade="#256a48" />
      <Tree x={650} y={-20} size={0.8} thin tone="#2f7f57" shade="#256a48" />
      <Tree x={176} y={-34} size={0.9} tone="#4d9c5a" shade="#3f8a4e" />
      <Tree x={206} y={-40} size={0.7} tone="#4d9c5a" shade="#3f8a4e" />

      {/* A windmill on the next one. */}
      <g transform="translate(1290 -60)">
        <path d="M-13 12l5 -52h16l5 52z" fill="#fff6e2" />
        <path d="M-10 -40q10 -14 20 0z" fill="#cf4a34" />
        <path d="M-3 12v-14h6v14z" fill="#1f6b5a" />
        <path
          d="M0 -42l-26 -25M0 -42l25 -26M0 -42l26 25M0 -42l-25 26"
          stroke="#1f4a3a"
          strokeWidth="2.6"
          strokeLinecap="round"
        />
        <path
          d="M-26 -67l12 0 10 10zM25 -68l0 12 -10 10zM26 -17l-12 0 -10 -10zM-25 -16l0 -12 10 -10z"
          fill="#fff6e2"
        />
      </g>
      <Tree x={1420} y={-46} tone="#4d9c5a" shade="#3f8a4e" />
      <Tree x={1452} y={-38} size={0.8} tone="#4d9c5a" shade="#3f8a4e" />
      <Tree x={980} y={-22} size={0.9} thin tone="#2f7f57" shade="#256a48" />
      <Tree x={1004} y={-26} thin tone="#2f7f57" shade="#256a48" />
      <Tree x={1028} y={-30} size={0.8} thin tone="#2f7f57" shade="#256a48" />
    </g>
  )
})

export function Cow({ x, y, flip }: { x: number; y: number; flip?: boolean }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -1 : 1} 1)`}>
      <path d="M-20 0v-14M-12 0v-14M10 0v-14M18 0v-14" stroke="#23362c" strokeWidth="4" />
      <rect x="-25" y="-34" width="48" height="23" rx="9" fill="#fff8ea" />
      <path d="M-18 -34q10 0 9 10t-13 6 4 -16zM4 -22q9 -5 13 2t-6 9 -7 -11z" fill="#23362c" />
      <path d="M20 -40l15 3q5 9 -2 15h-9l-6 -8z" fill="#fff8ea" />
      <path d="M30 -25h8q0 -8 -4 -8z" fill="#f0a58d" />
      <path d="M20 -40l-5 -4M27 -40l3 -6" stroke="#23362c" strokeWidth="3" strokeLinecap="round" />
      <path d="M-25 -30q-6 8 -4 18" stroke="#23362c" strokeWidth="2.6" fill="none" />
    </g>
  )
}

export const Meadow = memo(function Meadow() {
  return (
    <g>
      <path
        d="M0 -26C150 -58 300 -74 470 -60S760 -10 940 -30 1240 -76 1420 -62 1680 -8 1801 -26V420H0z"
        fill="#4f9c57"
      />
      <path
        d="M0 14C190 -14 360 -34 560 -18S880 26 1080 8 1420 -36 1580 -20 1740 26 1801 14V420H0z"
        fill="#3f8a4e"
      />
      <Tree x={118} y={-46} size={1.5} tone="#2f7f57" shade="#256a48" />
      <Tree x={166} y={-52} size={1.1} tone="#2f7f57" shade="#256a48" />
      <Tree x={700} y={-24} size={1.7} thin tone="#246b4a" shade="#1c593c" />
      <Tree x={736} y={-18} size={1.4} thin tone="#246b4a" shade="#1c593c" />
      <Tree x={770} y={-16} size={1.6} thin tone="#246b4a" shade="#1c593c" />
      <Tree x={1250} y={-66} size={1.6} tone="#2f7f57" shade="#256a48" />
      <Tree x={1660} y={-30} size={1.3} tone="#2f7f57" shade="#256a48" />
      <path
        d="M986 -12a20 20 0 0 1 40 0zM1040 -12a20 20 0 0 1 40 0zM1013 -30a20 20 0 0 1 40 0z"
        fill="#f0c25c"
        stroke="#d6a43f"
        strokeWidth="2.6"
      />
    </g>
  )
})
