'use client'

import { useState } from 'react'

/**
 * Whether something became so while it was being watched, as opposed to having been so when
 * the page was opened. Only the first is worth a sound and a shower of paper.
 */
export function useJust(now: boolean): boolean {
  const [seen, setSeen] = useState({ now, just: false })
  if (seen.now === now) return seen.just

  setSeen({ now, just: now })
  return now
}
