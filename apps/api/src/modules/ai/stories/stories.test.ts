import { describe, expect, it } from 'vitest'
import { AI_LESSON_MAX_STEPS, LESSON_SHAPES, READY_STORIES, worldFor } from '@tp/shared'
import { stepsFrom } from '../lesson-pages'
import { STORIES } from './index'

/** Every text in a value, however deep, without the ids and the names of things. */
function said(value: unknown, key = ''): string[] {
  if (['id', 'type', 'kind', 'mood', 'categoryId', 'correctId', 'format', 'tone'].includes(key)) {
    return []
  }
  if (typeof value === 'string') return [value]
  if (Array.isArray(value)) return value.flatMap((one) => said(one))
  if (value && typeof value === 'object') {
    return Object.entries(value).flatMap(([name, one]) => said(one, name))
  }

  return []
}

const letters = (texts: string[]) =>
  texts
    .join(' ')
    .replace(/[^\p{L}\p{N}]/gu, '')
    .split('')
    .sort()
    .join('')

describe.each(LESSON_SHAPES)('the %s story', (shape) => {
  const { plan, example } = STORIES[shape]
  const steps = stepsFrom(example.pages, { level: example.level })

  it('is told the way its plan says', () => {
    expect(example.pages.map((page) => page.kind)).toEqual(plan.map((page) => page.kind))
    expect(plan.length).toBeLessThanOrEqual(AI_LESSON_MAX_STEPS)
    expect(plan.filter((page) => page.core).length).toBeGreaterThanOrEqual(5)
  })

  it('is what its picture promises', () => {
    const { title, description, level } = example

    expect({ level, world: worldFor({ id: shape, title, description, steps }) }).toEqual(
      READY_STORIES[shape],
    )
  })

  it('opens as a lesson, with nothing left out', () => {
    expect(steps.map((step) => step.title)).toEqual(example.pages.map((page) => page.title))

    // Kind by kind: what was written on the page is on the page. A rule loses the bracket
    // around its gaps, a wrong word is named twice on paper and once on screen, so those
    // are counted instead.
    example.pages.forEach((page, at) => {
      const blocks = steps[at]!.blocks
      const last = blocks.at(-1)!

      if (page.kind === 'mistakes' && last.type === 'spot_mistake') {
        expect(last.items).toHaveLength(page.sentences.length)
      } else if (page.kind === 'talk' && last.type === 'role_play') {
        expect(last.turns).toHaveLength(page.turns.length)
        for (const turn of last.turns) {
          expect(turn.choices).toHaveLength(3)
          expect(turn.choices.filter((choice) => choice.best)).toHaveLength(1)
          expect(turn.choices.every((choice) => choice.best || choice.note)).toBe(true)
        }
      } else if (page.kind !== 'rule' && page.kind !== 'race' && page.kind !== 'build') {
        expect(letters(said(blocks))).toBe(letters(said({ ...page, title: '' })))
      }
    })
  })

  it('keeps its pages short', () => {
    for (const page of example.pages) {
      if (page.kind !== 'scene' && page.kind !== 'rule') continue
      const words = said({ ...page, sentences: [] })
        .join(' ')
        .split(/\s+/).length
      expect(words, page.title).toBeLessThan(140)
    }
  })
})
