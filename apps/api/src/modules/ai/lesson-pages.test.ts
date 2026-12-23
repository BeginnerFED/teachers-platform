import { describe, expect, it } from 'vitest'
import { stepsFrom } from './lesson-pages'

type Page = { kind: string; title: string }

const blockOf = (page: Omit<Page, 'title'> & Record<string, unknown>) =>
  stepsFrom([{ title: 'A page', ...page } as Page], { level: 'A2' })[0]?.blocks.at(-1)

/** The sentences the way they were written, with every accepted answer in the gap. */
function sentences(written: string[]): string[] {
  const block = blockOf({ kind: 'rule', text: 'A rule.', task: 'Fill in.', sentences: written })
  if (block?.type !== 'gap_fill') throw new Error('Expected gaps')

  return block.segments
    .map((part) => (part.kind === 'gap' ? `[${part.answers.join(' / ')}]` : part.text))
    .join('')
    .split('\n')
}

describe('a sentence with a gap', () => {
  it('takes the short and the long form for one answer', () => {
    expect(
      sentences([
        'Sorry, I [can’t] talk now.',
        'She [did not] call.',
        'You [don’t have to] cook.',
        'I [will] call you.',
        'We[’re] late. (be)',
      ]),
    ).toEqual([
      'Sorry, I [can’t / cannot] talk now.',
      "She [did not / didn't] call.",
      'You [don’t have to / do not have to] cook.',
      "I [will / 'll] call you.",
      'We[’re / are] late. (be)',
    ])
  })

  it('offers no other form where there is none', () => {
    const same = [
      'Why [didn’t] you call?',
      'Yes, I [am].',
      'Yes, we [are]. (be)',
      'Marta [is] late.',
      'They [have] two dogs.',
      '[Would] you like some tea?',
    ]

    expect(sentences(same)).toEqual(same)
  })

  it('has one answer, and the verb that was put beside it goes behind the sentence', () => {
    expect(
      sentences([
        'I [lost|lose] my keys.',
        'I [went|go] home. (go)',
        'I [can’t|cannot] swim.',
        'I [will|’ll] wait.',
      ]),
    ).toEqual([
      'I [lost] my keys. (lose)',
      'I [went] home. (go)',
      'I [can’t / cannot] swim.',
      "I [will / 'll] wait.",
    ])
  })
})

it('keeps the brackets of a gap out of everything else that is said', () => {
  const scene = blockOf({
    kind: 'scene',
    text: 'It [was|is] ten o’clock.',
    lines: ['Dora: I [am|’m] late!', 'You: You [are] early.'],
  })
  const wheel = blockOf({
    kind: 'wheel',
    task: 'Spin.',
    questions: ['What [did|do] you lose?', 'Where?', 'When?', 'Why?', '[]'],
  })

  expect(scene).toMatchObject({
    text: 'It was ten o’clock.\n\nDora: I am late!\nYou: You are early.',
  })
  if (wheel?.type !== 'wheel') throw new Error('Expected a wheel')
  expect(wheel.items.map((item) => item.text)).toEqual([
    'What did you lose?',
    'Where?',
    'When?',
    'Why?',
  ])
})

describe('a sentence with a mistake in it', () => {
  const items = (sentences: unknown[]) => {
    const block = blockOf({ kind: 'mistakes', task: 'Find it.', sentences })
    if (block?.type !== 'spot_mistake') return []

    return block.items.map(({ words, wrongIndex, correction }) => [
      words.join(' '),
      words[wrongIndex],
      correction,
    ])
  }

  it('is made of the right one, with its commas and capitals where they were', () => {
    expect(
      items([
        { right: 'Yesterday, she went home.', word: 'went', mistake: 'goed' },
        { right: 'I didn’t tell her, honestly.', word: "didn't", mistake: 'don’t' },
        { right: 'We were late, sorry.', word: 'late', mistake: 'lately' },
      ]),
    ).toEqual([
      ['Yesterday, she goed home.', 'goed', 'went'],
      ['I don’t tell her, honestly.', 'don’t', 'didn’t'],
      ['We were lately, sorry.', 'lately,', 'late'],
    ])
  })

  it('is left out when there is no telling the one wrong word', () => {
    expect(
      items([
        { right: 'He is bigger than me.', word: 'bigger', mistake: 'big' },
        { right: 'He is bigger than me.', word: 'bigger', mistake: 'more big' },
        { right: 'He is bigger than me.', word: 'taller', mistake: 'tall' },
        { right: 'He is bigger than me.', word: 'than', mistake: 'than' },
        { right: 'She is the best.', word: 'best', mistake: 'goodest' },
      ]),
    ).toEqual([
      ['He is big than me.', 'big', 'bigger'],
      ['She is the goodest.', 'goodest.', 'best'],
    ])
  })
})

it('says things, and does not typeset them', () => {
  expect(
    blockOf({
      kind: 'scene',
      text: '**Big** $\\rightarrow$ *bigger* \\rightarrow the `biggest`. 2 * 3 * 4.',
    }),
  ).toMatchObject({ text: 'Big → bigger → the biggest. 2 * 3 * 4.' })
})
