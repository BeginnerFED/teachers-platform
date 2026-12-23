import { Unbounded } from 'next/font/google'
import './stage.css'

/**
 * The lesson's display face. Wide, round and a little loud, which is what the shell's Inter
 * is not — and it speaks Ukrainian, because half of every lesson's titles do.
 *
 * Whatever draws a lesson, the player or the editor's canvas, takes the face from here and
 * the stylesheet along with it. Neither is loaded by a page with no lesson on it.
 */
export const stageFont = Unbounded({
  variable: '--font-stage',
  subsets: ['latin', 'cyrillic'],
  display: 'swap',
})
