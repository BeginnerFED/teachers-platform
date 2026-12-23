import { memo } from 'react'

const INK = '#14322a'
const CREAM = '#fff1d9'
const RED = '#dd4632'
const GOLD = '#ffcb52'

/** The end of the line: the sun going down, and those who took the train before. */
export const Seaside = memo(function Seaside({ x }: { x: number }) {
  return (
    <g transform={`translate(${x} 0)`}>
      {/* Half a sun, and the road it lays on the water. */}
      <circle cx="560" cy="-150" r="164" fill="#fff0c2" opacity="0.32" />
      <circle cx="560" cy="-150" r="118" fill="#fff0c2" />
      <path d="M-1500 -150h4000v400h-4000z" fill="#2b8fa3" />
      <path d="M-1500 -110h4000v300h-4000z" fill="#23809a" />
      <path d="M-1500 -58h4000v300h-4000z" fill="#1b6e88" />
      <g fill="#ffe9b0">
        <rect x="462" y="-142" width="196" height="8" rx="4" />
        <rect x="496" y="-126" width="140" height="7" rx="3.5" />
        <rect x="478" y="-108" width="120" height="8" rx="4" />
        <rect x="528" y="-90" width="118" height="7" rx="3.5" />
        <rect x="500" y="-72" width="84" height="8" rx="4" />
      </g>
      <path
        d="M-420 -124h70M-250 -92h96M-80 -128h54M160 -100h70M250 -132h46M760 -120h80M900 -88h110M1080 -128h60M-560 -74h80"
        stroke="#8fd0d6"
        strokeWidth="4"
        strokeLinecap="round"
        opacity="0.7"
      />

      {/* An island with a lighthouse on it. */}
      <g transform="translate(-300 -150)">
        <path d="M-150 4q30 -34 80 -32 40 -34 92 -8 60 -2 92 40z" fill="#3a7f78" />
        <path d="M-6 -30l6 -76h20l6 76z" fill={CREAM} />
        <path d="M-3 -52l2 -18h26l2 18zM1 -88l1 -14h18l1 14z" fill={RED} />
        <path d="M-3 -106h26v-16H-3z" fill={GOLD} />
        <path d="M-8 -122h36l-18 -14z" fill={INK} />
      </g>

      {/* Boats. */}
      <g className="stage-afloat">
        <path d="M250 -104h70q-8 20 -22 20h-28q-12 0 -20 -20z" fill={INK} />
        <path d="M284 -110v-92l44 84z" fill={CREAM} />
        <path d="M278 -116v-70l-30 64z" fill={RED} />
      </g>
      <g transform="translate(880 -142) scale(0.62)">
        <path d="M-36 0h70q-8 18 -20 18h-30q-12 0 -20 -18z" fill={INK} />
        <path d="M0 -6v-80l40 74z" fill={CREAM} />
        <path d="M-6 -10v-60l-28 56z" fill={GOLD} />
      </g>
      <path
        d="M420 -300q12 -12 22 0 10 -12 22 0M500 -334q9 -9 17 0 8 -9 17 0M352 -346q9 -9 17 0 8 -9 17 0"
        stroke={INK}
        strokeWidth="4.5"
        strokeLinecap="round"
        fill="none"
      />

      {/* The beach. */}
      <path
        d="M-900 400V26q600 -22 1180 -14 120 0 180 -22 200 -44 520 -34 500 10 1520 4V400z"
        fill="#f8dca0"
      />
      <path
        d="M430 -2q200 -44 550 -36 500 10 1520 4v12q-1020 6 -1520 -4 -330 -8 -520 30z"
        fill="#fff6e2"
      />

      {/* Where the rails stop. */}
      <path d="M296 -62h16v70h-16zM326 -62h16v70h-16z" fill={INK} />
      <path d="M280 -66h78v20h-78z" fill={RED} />
      <path d="M296 -66l-10 20h16l10 -20zM328 -66l-10 20h16l10 -20z" fill={CREAM} />

      <Palm x={470} y={2} lean={1} tall={250} />
      <Palm x={1010} y={-20} lean={-1} tall={290} />
      <Palm x={1090} y={-16} lean={1} tall={230} />

      <g transform="translate(720 0)">
        <path d="M-6 6L30 -150" stroke={INK} strokeWidth="6" strokeLinecap="round" />
        <path d="M-66 -128Q-14 -204 58 -172q50 22 58 78z" fill={RED} />
        <path
          d="M-30 -160q14 -16 34 -20l-10 60 -34 -8zM58 -172q22 10 36 28l-6 40 -40 -10z"
          fill={CREAM}
        />
        <path
          d="M40 4l22 -26 70 26M62 -22l-20 -26"
          stroke={INK}
          strokeWidth="7"
          strokeLinecap="round"
          fill="none"
        />
        <circle cx="50" cy="-62" r="12.5" fill={INK} />
        <path d="M40 -66h26" stroke={GOLD} strokeWidth="5" />
        <path
          d="M54 -46l18 22 52 4"
          stroke="#1c6a73"
          strokeWidth="15"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
        <path d="M110 -18l22 -2" stroke={INK} strokeWidth="9" strokeLinecap="round" />
      </g>
      <g transform="translate(610 6)">
        <circle cy="-14" r="14" fill={CREAM} />
        <path
          d="M0 -28a14 14 0 0 1 12 7L0 -14zM-12 -7A14 14 0 0 0 0 0v-14zM12 -21a14 14 0 0 1 0 14L0 -14z"
          fill={RED}
        />
      </g>
      <g transform="translate(890 0)">
        <g className="stage-hop">
          <circle cy="-86" r="12.5" fill={INK} />
          <path d="M-12 -70q12 -7 24 0l2 34h-28z" fill={GOLD} />
          <path
            d="M-10 -66L-32 -92M10 -66L32 -92M-6 -36l-12 26M6 -36l14 24"
            stroke={INK}
            strokeWidth="8"
            strokeLinecap="round"
            fill="none"
          />
        </g>
      </g>
    </g>
  )
})

function Palm({ x, y, lean, tall }: { x: number; y: number; lean: 1 | -1; tall: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${lean} 1)`}>
      <path d={`M-8 0Q-4 ${-tall * 0.55} 30 ${-tall}h11Q14 ${-tall * 0.5} 10 0z`} fill="#8a6238" />
      <g transform={`translate(35 ${-tall})`} fill="#1f7a55">
        <path d="M0 0Q-40 -46 -92 -18Q-46 -22 0 6zM0 0Q-62 -14 -84 40Q-48 2 0 8z" />
        <path d="M0 0Q-8 -56 -58 -72Q-20 -40 -2 6zM0 0Q14 -58 66 -62Q26 -38 4 6z" fill="#279267" />
        <path d="M0 0Q48 -36 92 2Q46 -10 0 8zM0 0Q58 6 66 58Q40 14 -2 8z" />
        <circle cx="-6" cy="8" r="7" fill="#8a4a24" />
        <circle cx="8" cy="10" r="7" fill="#8a4a24" />
      </g>
    </g>
  )
}
