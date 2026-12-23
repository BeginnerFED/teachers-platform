import type { CSSProperties } from 'react'

/** How many colours there are before they come round again. */
const HUES = 8

/**
 * Colours handed out one after another — to the pairs of a matching, the baskets of a
 * sorting, the strokes of a word search — so that what belongs together looks it. Each comes
 * as a `--hue` to draw with on white and a `--tint` of it for when the lights are down. Here
 * is only the order; the colours are the stage's, and so is what is done with them.
 */
export const hue = (at: number) => {
  const n = (((at % HUES) + HUES) % HUES) + 1

  return { '--hue': `var(--hue-${n})`, '--tint': `var(--tint-${n})` } as CSSProperties
}

/**
 * Two baskets are nearly always a yes and a no — "Nina can eat it", "Nina can't" — and the
 * yes is written first, so green goes before red.
 */
export const basketHue = (at: number) => hue(at < 2 ? 1 - at : at)
