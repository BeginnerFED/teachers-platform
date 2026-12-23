import { createHmac } from 'node:crypto'
import { env } from '../env'

/**
 * A run of numbers between 0 and 1 for mixing the pieces of an exercise: the same run for
 * the same block every time, so that everybody in a live room — and the same student after a
 * reload — is looking at the same words in the same places, under the same pointers.
 *
 * Keyed with something only the server has, because a mix anybody could work out is a mix
 * anybody could undo, and the order of the words is the answer.
 */
export function dealFor(blockId: string): () => number {
  let drawn = 0

  return () =>
    createHmac('sha256', env.SUPABASE_SECRET_KEY)
      .update(`deal:${blockId}:${drawn++}`)
      .digest()
      .readUInt32BE(0) /
    2 ** 32
}
