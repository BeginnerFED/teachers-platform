import { aiLessonBlockSchema, type AiLessonBlock, type GeneratedLessonStep } from '@tp/shared'
import type { Level, RoleMood } from '@tp/shared'
import { randomInt, randomUUID } from 'node:crypto'
import { z } from 'zod'

/**
 * A lesson the way a writer thinks of it: pages, and on each of them one thing to do. No
 * ids, no segments, no indexes into arrays of words — those are the server's bookkeeping,
 * and every one of them left to a language model is a lesson that fails to open. The same
 * form holds the stories we wrote ourselves, which is why a model can be shown one of them
 * and asked for another.
 *
 * It is read kindly. A line that is too long is cut, a question with a missing half is
 * dropped, a page nothing can be made of is left out: a lesson of nine pages is worth more
 * to a teacher than an apology.
 */

const MOODS: Record<string, RoleMood> = {
  calm: 'calm',
  neutral: 'calm',
  polite: 'calm',
  serious: 'calm',
  happy: 'happy',
  excited: 'happy',
  proud: 'happy',
  amused: 'happy',
  friendly: 'happy',
  relieved: 'happy',
  grateful: 'happy',
  thrilled: 'happy',
  cross: 'cross',
  angry: 'cross',
  annoyed: 'cross',
  irritated: 'cross',
  furious: 'cross',
  grumpy: 'cross',
  impatient: 'cross',
  worried: 'worried',
  nervous: 'worried',
  sad: 'worried',
  scared: 'worried',
  confused: 'worried',
  embarrassed: 'worried',
  upset: 'worried',
  anxious: 'worried',
  surprised: 'surprised',
  shocked: 'surprised',
  curious: 'surprised',
}

const mood = z
  .string()
  .optional()
  .catch(undefined)
  .transform((word): RoleMood => MOODS[word?.trim().toLowerCase() ?? ''] ?? 'calm')

/** Cut where a word ends, so that nothing stops in the middle of one. */
function clip(text: string, max: number): string {
  const clean = text.trim()
  if (clean.length <= max) return clean

  const cut = clean.slice(0, max - 1)
  const space = cut.lastIndexOf(' ')

  return `${(space > max / 2 ? cut.slice(0, space) : cut).trimEnd()}…`
}

/** Said, not typeset: without the Markdown and the LaTeX a model falls into now and then. */
const plain = (text: string) =>
  text
    .replace(/\$?(?:\\(?:long)?r|\r)ightarrow\$?/g, '→')
    .replace(/\*\*|__|`/g, '')
    .replace(/(^|\s)\*(\S(?:[^*\n]*\S)?)\*/g, '$1$2')

/** Square brackets are a gap. Anywhere but in a sentence with a gap they are a slip. */
const ungapped = (text: string) => plain(text).replace(/\[([^\][|]*)(?:\|[^\][]*)?\]/g, '$1')

const words = (max: number) =>
  z
    .string()
    .transform((text) => clip(ungapped(text), max))
    .refine((text) => text.length > 0)

const maybe = (max: number) =>
  z
    .string()
    .nullish()
    .catch(undefined)
    .transform((text) => (text?.trim() ? clip(ungapped(text), max) : undefined))

/** Those of a list that make sense, as many as there is room for. */
const several = <T extends z.ZodType>(item: T, min: number, max: number) =>
  z
    .array(z.unknown())
    .transform((all) =>
      all.flatMap((one) => {
        const parsed = item.safeParse(one)
        return parsed.success ? [parsed.data as z.output<T>] : []
      }),
    )
    .refine((all) => all.length >= min)
    .transform((all) => all.slice(0, max))

const base = { title: words(120) }
const task = words(600)

/** "Marta: Name, please?" */
const spoken = z
  .string()
  .transform((line) => /^\s*([^:]{1,40}?)\s*:\s*([\s\S]+)$/.exec(line))
  .refine((match) => match !== null)
  .transform((match) => ({
    speaker: match![1]!.trim(),
    text: clip(ungapped(match![2]!).replace(/\s+/g, ' '), 300),
  }))

const GAP = /\[([^\][]{1,120})\]/

/**
 * A gap has one answer in it. When there is a second, "I [lost|lose] my keys", it is the
 * verb to be changed and no answer at all: its place is behind the sentence.
 */
function oneAnswer(written: string): string {
  const sentence = plain(written)
  const [, first = '', second = ''] = /\[([^\][|]+)\|([^\][|]+)/.exec(sentence) ?? []
  const clean = sentence.replace(/\|[^\][]*\]/g, ']')
  const isVerb = second.trim() !== '' && !/['’]|not\b/.test(first + second)

  return isVerb && !/\)\W*$/.test(clean) ? `${clean} (${second.trim()})` : clean
}

const gapped = z
  .string()
  .trim()
  .max(400)
  .transform(oneAnswer)
  .refine((sentence) => GAP.test(sentence))

const pair = z.tuple([words(200), words(200)])

/** A word without the comma it stands before. */
const bareEnds = (word: string) => word.replace(/^[^\p{L}\p{N}’']+|[^\p{L}\p{N}’']+$/gu, '') || word

/**
 * A sentence as it should be, one word of it, and what somebody wrote in its place. The
 * sentence is written whole and right, and the wrong one is made of it here: a model that
 * has to write both of them ends up bending the right one towards the wrong one.
 */
const slip = z
  .object({ right: words(300), word: words(40), mistake: words(40) })
  .transform(({ right, word, mistake }) => {
    const same = (text: string) => bareEnds(text).replace(/[‘’ʼ]/g, "'")
    const all = right.split(/\s+/)
    const exact = all.findIndex((one) => same(one) === same(word))
    const wrongIndex =
      exact >= 0
        ? exact
        : all.findIndex((one) => same(one).toLowerCase() === same(word).toLowerCase())
    const correction = bareEnds(all[wrongIndex] ?? '')

    return {
      words: all.map((one, at) =>
        at === wrongIndex ? one.replace(correction, () => mistake) : one,
      ),
      wrongIndex,
      correction,
      isOne: wrongIndex >= 0 && !/\s/.test(mistake) && same(mistake) !== same(word),
    }
  })
  .refine(({ isOne }) => isOne)

const reply = z.object({ say: words(200), back: maybe(200), mood, why: maybe(200) })

const pages = {
  /** Something happens, and somebody says something about it. */
  scene: z.object({
    ...base,
    text: words(1200),
    lines: several(spoken, 0, 12).optional().catch([]),
    tip: z
      .object({ title: maybe(120), text: words(600) })
      .nullish()
      .catch(undefined),
  }),
  /** Words worth having before they are needed. */
  cards: z.object({
    ...base,
    task,
    cards: several(z.object({ word: words(200), meaning: words(300), example: maybe(200) }), 3, 12),
  }),
  memory: z.object({ ...base, task, pairs: several(pair, 3, 8) }),
  match: z.object({ ...base, task, pairs: several(pair, 3, 8) }),
  /** The heart of it: somebody to talk to. */
  talk: z.object({
    ...base,
    task,
    who: words(40),
    you: maybe(40),
    turns: several(
      z.object({ says: words(300), mood, best: reply, others: several(reply, 1, 3) }),
      2,
      8,
    ),
  }),
  /** One piece of grammar, and at once something to do with it. */
  rule: z.object({ ...base, text: words(900), task, sentences: several(gapped, 2, 8) }),
  quiz: z.object({
    ...base,
    task,
    questions: several(
      z.object({ question: words(300), right: words(200), wrong: several(words(200), 1, 3) }),
      3,
      10,
    ),
  }),
  race: z.object({ ...base, task, sentences: several(gapped, 3, 12) }),
  mistakes: z.object({
    ...base,
    task,
    sentences: several(slip, 2, 8),
  }),
  order: z.object({ ...base, task, lines: several(spoken, 4, 10) }),
  sort: z.object({
    ...base,
    task,
    groups: several(z.object({ name: words(80), items: several(words(120), 1, 6) }), 2, 4),
  }),
  listen: z.object({ ...base, task, text: words(400) }),
  build: z.object({
    ...base,
    task,
    sentence: words(300),
    extra: several(words(40), 0, 4).optional().catch([]),
  }),
  wheel: z.object({ ...base, task, questions: several(words(180), 4, 10) }),
  write: z.object({
    ...base,
    task,
    least: z.coerce.number().int().min(10).max(300).optional().catch(undefined),
    most: z.coerce.number().int().min(20).max(500).optional().catch(undefined),
    help: maybe(400),
  }),
}

export type PageKind = keyof typeof pages
/** A page as it is written down, in a story of ours or by a model. */
export type LessonPage = {
  [K in PageKind]: { kind: K } & z.input<(typeof pages)[K]>
}[PageKind]

/** What happens in it, decided before anybody writes a page. */
export const outlineSchema = z.object({
  title: z.string().trim().min(1),
  description: z.string().trim().catch(''),
  tags: z.array(z.string()).catch([]),
  people: z.array(z.string()).catch([]),
  truth: z.string().catch(''),
  pages: z.array(z.object({ title: z.string(), happens: z.string() })).min(1),
})

/** What a model is held to. The pages are looked at one by one, further down. */
export const writtenPagesSchema = z.object({
  pages: z
    .array(
      z.looseObject({
        page: z.number().int().optional().catch(undefined),
        kind: z.string(),
        title: z.string(),
      }),
    )
    .min(1),
})

export type WrittenPage = z.infer<typeof writtenPagesSchema>['pages'][number]

/** How slowly the browser reads aloud. */
const RATE: Record<Level, number> = { A1: 0.75, A2: 0.82, B1: 0.9, B2: 0.95, C1: 1, C2: 1 }

export type Builder = {
  level: Level
  createId?: () => string
  /** A whole number from 0 up to, not including, `below`. */
  draw?: (below: number) => number
}

const NOT = 'is|are|was|were|do|does|did|has|have|had|would|could|should'
const SHORT_NOT: [RegExp, string][] = [
  [/\bcan't\b/i, 'cannot'],
  [/\bcannot\b/i, "can't"],
  [/\bwon't\b/i, 'will not'],
  [/\bwill not\b/i, "won't"],
  [new RegExp(`\\b(${NOT})n't\\b`, 'i'), '$1 not'],
  [new RegExp(`\\b(${NOT}) not\\b`, 'i'), "$1n't"],
]
const SHORT_VERB: [RegExp, string][] = [
  [/^am\b/, "'m"],
  [/^is\b/, "'s"],
  [/^are\b/, "'re"],
  [/^will\b/, "'ll"],
  [/^would\b/, "'d"],
  [/^'m\b/, 'am'],
  [/^'re\b/, 'are'],
  [/^'ll\b/, 'will'],
  [/^'ve\b/, 'have'],
]
const PRONOUN = /\b(?:i|you|he|she|it|we|they|there|that) ?$/i
/** Nothing left to say but a full stop and the verb in brackets: "Yes, I am." */
const LAST_WORD = /^\W*(?:\([^)]*\)\W*)?$/

/**
 * "Can't" and "cannot", "we will" and "we'll": the same answer, and whoever types the other
 * one is right. A question keeps to its own form, for nobody says "why did not you call?".
 */
function bothWays(answer: string, before: string, after: string): string[] {
  const typed = answer.replace(/[‘’ʼ]/g, "'")
  const [rest = ''] = after.split('\n', 1)
  const ways = [
    ...(/^[^.!]*\?/.test(rest) ? [] : SHORT_NOT),
    ...(PRONOUN.test(before) && !LAST_WORD.test(rest) ? SHORT_VERB : []),
  ]
  const way = ways.find(([form]) => form.test(typed))

  return way ? [answer, typed.replace(way[0], way[1])] : [answer]
}

function blocksOf(page: { kind: string }, { level, createId, draw }: Required<Builder>): unknown[] {
  const id = createId
  const mixed = <T>(items: readonly T[]): T[] => {
    const left = [...items]
    return items.map(() => left.splice(draw(left.length), 1)[0] as T)
  }
  const named = (text: string) => ({ id: id(), text })
  const segments = (text: string) => {
    const out: unknown[] = []
    let rest = text

    for (let match = GAP.exec(rest); match; match = GAP.exec(rest)) {
      const before = rest.slice(0, match.index)
      rest = rest.slice(match.index + match[0].length)
      if (before) out.push({ kind: 'text', text: before })
      out.push({ kind: 'gap', id: id(), answers: bothWays(match[1]!.trim(), before, rest) })
    }
    if (rest) out.push({ kind: 'text', text: rest })

    return out
  }

  // Zod's own union would have to name every kind it did not find; this only has to not
  // find it.
  const read = <K extends PageKind>(kind: K) =>
    pages[kind].parse(page) as z.output<(typeof pages)[K]>

  switch (page.kind as PageKind) {
    case 'scene': {
      const { text, lines = [], tip } = read('scene')
      const talk = lines.map((line) => `${line.speaker}: ${line.text}`).join('\n')

      return [
        { id: id(), type: 'text', format: 'plain', text: talk ? `${text}\n\n${talk}` : text },
        ...(tip
          ? [{ id: id(), type: 'callout', tone: 'tip', title: tip.title, text: tip.text }]
          : []),
      ]
    }

    case 'cards': {
      const { task: prompt, cards } = read('cards')

      return [
        {
          id: id(),
          type: 'flashcards',
          prompt,
          cards: cards.map(({ word, meaning, example }) => ({
            id: id(),
            front: word,
            back: meaning,
            ...(example ? { hint: example } : {}),
          })),
        },
      ]
    }

    case 'memory':
    case 'match': {
      const { task: prompt, pairs } = read('match')
      // A card in the game is small. Whatever does not fit on one is matched in two columns.
      const small = page.kind === 'memory' && pairs.flat().every((side) => side.length <= 44)

      return [
        small
          ? {
              id: id(),
              type: 'memory_match',
              prompt,
              pairs: pairs.map(([a, b]) => ({ id: id(), a, b })),
            }
          : {
              id: id(),
              type: 'matching',
              prompt,
              pairs: pairs.map(([left, right]) => ({ id: id(), left, right })),
            },
      ]
    }

    case 'talk': {
      const { task: prompt, who, you, turns } = read('talk')

      return [
        {
          id: id(),
          type: 'role_play',
          prompt,
          character: who,
          ...(you ? { role: you } : {}),
          turns: turns.map((turn) => ({
            id: id(),
            says: turn.says,
            mood: turn.mood,
            choices: [turn.best, ...turn.others].map((choice, at) => ({
              id: id(),
              text: choice.say,
              mood: choice.mood,
              best: at === 0,
              ...(choice.back ? { reply: choice.back } : {}),
              ...(choice.why && at > 0 ? { note: choice.why } : {}),
            })),
          })),
        },
      ]
    }

    case 'rule': {
      const { text, task: prompt, sentences } = read('rule')

      return [
        { id: id(), type: 'text', format: 'plain', text },
        {
          id: id(),
          type: 'gap_fill',
          prompt,
          caseSensitive: false,
          segments: segments(sentences.join('\n')),
        },
      ]
    }

    case 'quiz': {
      const { task: prompt, questions } = read('quiz')

      return [
        {
          id: id(),
          type: 'quiz_game',
          prompt,
          secondsPerQuestion: 20,
          questions: questions.map(({ question, right, wrong }) => {
            const answer = named(right)

            return {
              id: id(),
              prompt: question,
              options: mixed([answer, ...wrong.map(named)]),
              correctId: answer.id,
            }
          }),
        },
      ]
    }

    case 'race': {
      const { task: prompt, sentences } = read('race')

      return [
        {
          id: id(),
          type: 'speed_round',
          prompt,
          secondsPerItem: 12,
          caseSensitive: false,
          items: sentences.map((sentence) => ({ id: id(), segments: segments(sentence) })),
        },
      ]
    }

    case 'mistakes': {
      const { task: prompt, sentences } = read('mistakes')

      return [
        {
          id: id(),
          type: 'spot_mistake',
          prompt,
          items: sentences.map(({ words: all, wrongIndex, correction }) => ({
            id: id(),
            words: all,
            wrongIndex,
            correction,
          })),
        },
      ]
    }

    case 'order': {
      const { task: prompt, lines } = read('order')

      return [
        {
          id: id(),
          type: 'dialogue_order',
          prompt,
          lines: lines.map((line) => ({ id: id(), ...line })),
        },
      ]
    }

    case 'sort': {
      const { task: prompt, groups } = read('sort')
      const categories = groups.map(({ name }) => ({ id: id(), label: name }))

      return [
        {
          id: id(),
          type: 'categorize',
          prompt,
          categories,
          items: mixed(
            groups.flatMap(({ items }, at) =>
              items.map((text) => ({ ...named(text), categoryId: categories[at]!.id })),
            ),
          ),
        },
      ]
    }

    case 'listen': {
      const { task: prompt, text } = read('listen')

      return [{ id: id(), type: 'dictation', prompt, text, rate: RATE[level], plays: 3 }]
    }

    case 'build': {
      const { task: prompt, sentence, extra = [] } = read('build')

      return [
        {
          id: id(),
          type: 'sentence_builder',
          prompt,
          correct: sentence.split(/\s+/),
          distractors: extra,
        },
      ]
    }

    case 'wheel': {
      const { task: prompt, questions } = read('wheel')

      return [{ id: id(), type: 'wheel', prompt, items: questions.map(named) }]
    }

    case 'write': {
      const { task: prompt, least = 40, most, help } = read('write')

      return [
        {
          id: id(),
          type: 'free_writing',
          prompt,
          minWords: least,
          maxWords: Math.max(most ?? least * 3, least + 20),
          ...(help ? { rubric: help } : {}),
        },
      ]
    }

    default:
      return []
  }
}

/**
 * The pages, made into steps the editor and the player can open. Whatever does not make a
 * page comes back as nothing, and the caller decides how much of a lesson is a lesson.
 */
export function stepsFrom(
  written: readonly { kind: string; title: string }[],
  { level, createId = randomUUID, draw = (below) => randomInt(below) }: Builder,
): GeneratedLessonStep[] {
  return written.flatMap((page) => {
    try {
      const { title } = z.object(base).parse(page)
      const blocks: AiLessonBlock[] = blocksOf(page, { level, createId, draw }).map((block) =>
        aiLessonBlockSchema.parse(block),
      )

      return blocks.length > 0 ? [{ title, blocks }] : []
    } catch (error) {
      if (error instanceof z.ZodError) return []
      throw error
    }
  })
}
