'use client'

import { useLayoutEffect, useRef, type RefObject } from 'react'

const MOVE = 'cubic-bezier(0.23, 1, 0.32, 1)'

/**
 * Things that travel. Give two places on the page the same `data-fly` name and whatever
 * carries it glides from the one to the other when it moves, instead of vanishing here
 * and appearing there: a word into a sentence, a card into a basket, a line of dialogue
 * up the page.
 *
 * It looks at where things were after the last paint and where they are now, so it does
 * not care who moved them — this browser, or somebody else's in a live lesson.
 */
export function useFly(root: RefObject<HTMLElement | null>, signature: string) {
  const places = useRef(new Map<string, DOMRect>())
  const drawn = useRef<string | null>(null)

  useLayoutEffect(() => {
    const element = root.current
    if (!element) return

    const origin = element.getBoundingClientRect()
    const now = new Map<string, DOMRect>()
    const still =
      drawn.current === null ||
      drawn.current === signature ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches

    for (const item of element.querySelectorAll<HTMLElement>('[data-fly]')) {
      const name = item.dataset.fly ?? ''
      const box = item.getBoundingClientRect()
      // Kept relative to the block, so scrolling between two moves is not a move.
      const place = new DOMRect(box.x - origin.x, box.y - origin.y, box.width, box.height)
      const before = places.current.get(name)
      now.set(name, place)

      if (still || !before) continue
      const dx = before.x - place.x
      const dy = before.y - place.y
      if (Math.abs(dx) < 1 && Math.abs(dy) < 1) continue

      item.animate(
        [
          { transform: `translate(${dx}px, ${dy}px)`, zIndex: 2 },
          { transform: 'translate(0, 0)', zIndex: 2 },
        ],
        { duration: 300, easing: MOVE },
      )
    }

    places.current = now
    drawn.current = signature
  })
}
