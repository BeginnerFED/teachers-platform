const RAYS = Array.from({ length: 12 }, (_, i) => i * 30)

/** One firework, going off again and again. Only ever at the end of something. */
export function Fireworks({
  x,
  y,
  tone,
  size = 1,
  after = 0,
}: {
  x: number
  y: number
  tone: string
  size?: number
  /** Milliseconds behind the others, so that they take turns. */
  after?: number
}) {
  return (
    <g transform={`translate(${x} ${y}) scale(${size})`}>
      <g className="stage-firework" style={{ animationDelay: `${after}ms` }}>
        {RAYS.map((turn, i) => (
          <g key={turn} transform={`rotate(${turn})`}>
            <path
              d={i % 2 ? 'M24 0h26' : 'M30 0h40'}
              stroke={tone}
              strokeWidth="5"
              strokeLinecap="round"
            />
            <circle cx={i % 2 ? 64 : 84} r={i % 2 ? 4 : 5} fill={tone} />
          </g>
        ))}
        <circle r="6" fill={tone} />
      </g>
    </g>
  )
}
