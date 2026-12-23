'use client'

import { useEffect, useRef } from 'react'

/** The colours of the places lessons happen in, so the paper matches the picture. */
const PAPER = ['#ea6248', '#ffd37a', '#17686b', '#fff1c9', '#f9c9a0', '#1c7a5a']

type Piece = {
  x: number
  y: number
  vx: number
  vy: number
  turn: number
  spin: number
  w: number
  h: number
  color: string
  round: boolean
}

/**
 * Paper in the air, once, for something finished well. Thrown from two corners the way
 * people throw it, and gone in three seconds. A canvas rather than two hundred elements,
 * and nothing at all for somebody who has asked their computer to hold still.
 */
export function Confetti({ big = false }: { big?: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const element = canvas.current
    const ctx = element?.getContext('2d')
    if (!element || !ctx) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const ratio = Math.min(window.devicePixelRatio || 1, 2)
    const width = element.clientWidth
    const height = element.clientHeight
    element.width = width * ratio
    element.height = height * ratio
    ctx.scale(ratio, ratio)

    const power = Math.sqrt(height) * (big ? 0.95 : 0.8)
    const pieces: Piece[] = Array.from({ length: big ? 170 : 90 }, (_, i) => {
      const left = i % 2 === 0
      const angle = ((left ? -62 : -118) + (Math.random() - 0.5) * 44) * (Math.PI / 180)
      const speed = power * (0.45 + Math.random() * 0.75)

      return {
        x: left ? -8 : width + 8,
        y: height * (big ? 0.72 : 0.94),
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        turn: Math.random() * Math.PI,
        spin: (Math.random() - 0.5) * 0.32,
        w: 6 + Math.random() * 6,
        h: 9 + Math.random() * 8,
        color: PAPER[i % PAPER.length] ?? '#ffd37a',
        round: i % 5 === 0,
      }
    })

    let frame = 0
    let last = performance.now()
    const started = last

    const draw = (now: number) => {
      const beat = Math.min((now - last) / 16.7, 2.5)
      last = now
      ctx.clearRect(0, 0, width, height)
      ctx.globalAlpha = Math.max(0, Math.min(1, (3200 - (now - started)) / 700))

      for (const piece of pieces) {
        piece.vx *= 0.985 ** beat
        piece.vy = piece.vy * 0.985 ** beat + 0.34 * beat
        piece.x += piece.vx * beat
        piece.y += piece.vy * beat
        piece.turn += piece.spin * beat

        ctx.save()
        ctx.translate(piece.x, piece.y)
        ctx.rotate(piece.turn)
        // Paper shows its edge as it tumbles.
        ctx.scale(1, Math.abs(Math.cos(piece.turn * 1.7)) * 0.85 + 0.15)
        ctx.fillStyle = piece.color
        if (piece.round) {
          ctx.beginPath()
          ctx.arc(0, 0, piece.w * 0.55, 0, Math.PI * 2)
          ctx.fill()
        } else {
          ctx.fillRect(-piece.w / 2, -piece.h / 2, piece.w, piece.h)
        }
        ctx.restore()
      }

      if (now - started < 3200) frame = requestAnimationFrame(draw)
      else ctx.clearRect(0, 0, width, height)
    }

    frame = requestAnimationFrame(draw)
    return () => cancelAnimationFrame(frame)
  }, [big])

  return (
    <canvas
      ref={canvas}
      aria-hidden
      className="pointer-events-none absolute inset-0 z-20 size-full"
    />
  )
}
