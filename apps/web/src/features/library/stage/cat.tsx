/**
 * The cat from the third floor. It lives in the windows of every place a lesson happens
 * in, and comes down to sit on the edge of the page when there is something to say: pleased
 * when a step is right, looking at the mistakes when it is not.
 */
export function Cat({ mood, className }: { mood: 'pleased' | 'curious'; className?: string }) {
  const pleased = mood === 'pleased'

  return (
    <svg viewBox="0 0 110 84" aria-hidden className={className}>
      <path
        className="stage-wag"
        style={{ transformOrigin: '80px 78px' }}
        d="M78 78q26 0 24-24-1-10-9-9"
        fill="none"
        stroke="#0f2b2c"
        strokeWidth="8"
        strokeLinecap="round"
      />
      <path d="M30 84q-5-28 22-30 30 0 32 30z" fill="#0f2b2c" />
      <g className={pleased ? undefined : 'stage-tilt'}>
        <path d="M24 38l-2-25 17 12q8-3 16 0l17-12-2 25q2 22-23 22T24 38z" fill="#0f2b2c" />
        <path d="M27 21l9 7-8 6zM67 21l-9 7 8 6z" fill="#ea6248" />
        {pleased ? (
          <path
            d="M32 41q4-6 9 0M53 41q4-6 9 0"
            stroke="#ffcf5c"
            strokeWidth="3.4"
            strokeLinecap="round"
            fill="none"
          />
        ) : (
          <>
            <g className="stage-blink">
              <circle cx="37" cy="40" r="5.6" fill="#ffcf5c" />
              <circle cx="57" cy="40" r="5.6" fill="#ffcf5c" />
              <circle cx="39" cy="40.5" r="2.6" fill="#0f2b2c" />
              <circle cx="59" cy="40.5" r="2.6" fill="#0f2b2c" />
            </g>
          </>
        )}
        <path d="M45 48h5l-2.5 3z" fill="#ea6248" />
        <path
          d="M47.5 51v2q-3 4-6 1M47.5 53q3 4 6 1M24 46l-13-3M24 50l-12 3M71 46l13-3M71 50l12 3"
          stroke="#4d6766"
          strokeWidth="1.8"
          strokeLinecap="round"
          fill="none"
        />
      </g>
      {pleased ? (
        <path
          className="stage-note"
          d="M92 24q-8-6-8-11 0-5 4.5-5 2.5 0 3.5 2.5 1-2.5 3.5-2.5 4.5 0 4.5 5 0 5-8 11z"
          fill="#ea6248"
        />
      ) : null}
    </svg>
  )
}

/** Only its face, asleep: what is on the back of a playing card here. */
export function CatFace({ className }: { className?: string }) {
  return (
    <svg viewBox="18 10 60 54" aria-hidden className={className}>
      <path d="M24 38l-2-25 17 12q8-3 16 0l17-12-2 25q2 22-23 22T24 38z" fill="currentColor" />
      <path
        d="M32 39q4 5 9 0M54 39q4 5 9 0M45 49q2.5 3 5 0"
        stroke="var(--w-deep)"
        strokeWidth="3"
        strokeLinecap="round"
        fill="none"
      />
    </svg>
  )
}
