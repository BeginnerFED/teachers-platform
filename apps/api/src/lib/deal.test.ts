import { describe, expect, it } from 'vitest'
import { dealFor } from './deal'

const run = (blockId: string, count = 8) => {
  const next = dealFor(blockId)

  return Array.from({ length: count }, () => next())
}

describe('dealFor', () => {
  it('deals the same block the same way every time', () => {
    expect(run('block-1')).toEqual(run('block-1'))
  })

  it('deals another block another way', () => {
    expect(run('block-1')).not.toEqual(run('block-2'))
  })

  it('draws numbers a shuffle can use', () => {
    const drawn = run('block-1', 200)

    expect(drawn.every((n) => n >= 0 && n < 1)).toBe(true)
    expect(new Set(drawn).size).toBe(200)
  })
})
