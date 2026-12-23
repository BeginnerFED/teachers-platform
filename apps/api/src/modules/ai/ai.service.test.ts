import { describe, expect, it, vi } from 'vitest'
import { LESSON_SHAPES, type GenerateLessonDraftBody } from '@tp/shared'
import { UpstreamUnavailableError } from '../../http/errors'
import type { AiQuotaService } from './ai-quota.service'
import {
  ProviderRequestFailedError,
  type AiProvider,
  type StructuredGenerationRequest,
} from './ai.provider'
import { createAiService } from './ai.service'
import { STORIES } from './stories'

const body: GenerateLessonDraftBody = {
  topic: 'Ordering food',
  targetLanguage: 'English',
  level: 'A2',
  shape: 'shift',
  stepCount: 7,
}

const openQuota = (reportUsage = vi.fn()): AiQuotaService => ({
  getStatus: vi.fn(),
  async withReservation(_profileId, _kind, operation) {
    return operation({ markProviderAttempted: vi.fn(), reportUsage })
  },
})

const talk = {
  title: 'A man with a spoon',
  task: 'He is hungry. Be kind.',
  who: 'Mr Spoon',
  you: 'Waiter',
  turns: [
    {
      says: 'I would like some soup.',
      mood: 'happy',
      best: { say: 'Certainly. Which soup would you like?', back: 'A big one.', mood: 'happy' },
      others: [
        { say: 'What soup?', back: 'Any soup!', mood: 'angry', why: 'Which soup would you like?' },
        { say: 'We has soup.', back: 'You has?', mood: 'surprised', why: 'We have.' },
      ],
    },
    {
      says: 'It is cold.',
      mood: 'furious',
      best: { say: 'I am so sorry. I will warm it up.', back: 'Thank you.', mood: 'hangry' },
      others: [{ say: 'So?', back: 'So warm it!', mood: 'cross', why: 'Say sorry first.' }],
    },
  ],
}

/** What the writer has to say on each kind of page it may be asked for. */
const PAGES: Record<string, unknown> = {
  scene: {
    title: 'Table nine',
    text: 'It is noon.',
    lines: ['Chef: Hurry!', 'You: Yes, Chef!', 'a line nobody says'],
  },
  memory: {
    title: 'Things on a table',
    task: 'Find the pairs.',
    pairs: [
      ['a fork', 'for the salad'],
      ['a spoon', 'for the soup'],
      ['a napkin', 'for the rest'],
    ],
  },
  talk,
  rule: {
    title: 'Softly, softly',
    text: 'I want is rude. I would like is not.',
    task: 'Fill in.',
    sentences: ['I [would] like some soup.', '[Could] I have a spoon?'],
  },
  quiz: {
    title: 'What do you say?',
    task: 'Quick!',
    questions: [
      { question: 'A guest thanks you.', right: 'You’re welcome.', wrong: ['Please.', 'Yes.'] },
      { question: 'A guest is thirsty.', right: 'Some water?', wrong: ['Some bread?'] },
      { question: 'A guest sneezes.', right: 'Bless you!', wrong: ['Goodbye!'] },
      { question: 'Half a question.' },
    ],
  },
  write: { title: 'A note for the night cook', task: 'What happened to the soup?' },
}

const OUTLINE = {
  title: 'The hungry man',
  description: 'Soup, twice.',
  tags: ['food', ''],
  people: ['Mr Spoon, a guest who brings his own spoon.'],
  truth: 'He is the owner.',
  pages: [{ title: 'Table nine', happens: 'A man sits down.' }],
}

type Asked = StructuredGenerationRequest<unknown>
type Page = { page: number; kind: string }

const pagesOf = (request: Asked): Page[] | undefined => JSON.parse(request.user).write

/** A provider that writes these pages, and remembers what it was asked. */
function writer(pages = PAGES, trouble: (request: Asked) => Error | undefined = () => undefined) {
  const asked: Asked[] = []
  const provider: AiProvider = {
    async generateStructured<T>(request: StructuredGenerationRequest<T>) {
      asked.push(request)
      const error = trouble(request)
      if (error) throw error

      request.onUsage?.(4.5)
      const answer = pagesOf(request)
        ? { pages: pagesOf(request)!.map((page) => ({ ...page, ...(pages[page.kind] as object) })) }
        : OUTLINE

      return { value: request.schema.parse(answer), model: 'test-model' }
    },
  }

  return { provider, asked }
}

describe('AI lesson service', () => {
  it('does not reserve quota if the provider is not configured', async () => {
    const quota: AiQuotaService = { getStatus: vi.fn(), withReservation: vi.fn() }
    const provider: AiProvider = {
      assertConfigured: () => {
        throw new Error('AI generation is not configured')
      },
      generateStructured: vi.fn(),
    }

    await expect(
      createAiService({ provider, quota }).generateLessonDraft(body, 'profile-id'),
    ).rejects.toThrow('AI generation is not configured')
    expect(quota.withReservation).not.toHaveBeenCalled()
  })

  it('makes pages of what was written, with ids and an answer key of its own', async () => {
    const reportUsage = vi.fn()
    const { provider, asked } = writer()
    let next = 0
    const service = createAiService({
      provider,
      quota: openQuota(reportUsage),
      createId: () => `id-${++next}`,
      // Always the last one left, so the right answer never stays first.
      draw: (below) => below - 1,
    })

    const draft = await service.generateLessonDraft(body, 'profile-id')

    expect(draft).toMatchObject({
      title: 'The hungry man',
      tags: ['food'],
      level: 'A2',
      model: 'test-model',
    })
    // In the order of the story, whoever wrote them.
    expect(draft.steps.map((step) => step.title)).toEqual([
      'Table nine',
      'Things on a table',
      'A man with a spoon',
      'Softly, softly',
      'What do you say?',
      'A man with a spoon',
      'A note for the night cook',
    ])

    const blocks = draft.steps.flatMap((step) => step.blocks)
    const opening = blocks[0]
    if (opening?.type !== 'text') throw new Error('Expected a scene')
    expect(opening.text).toBe('It is noon.\n\nChef: Hurry!\nYou: Yes, Chef!')

    const conversation = blocks.find((block) => block.type === 'role_play')
    if (conversation?.type !== 'role_play') throw new Error('Expected a conversation')
    expect(conversation.character).toBe('Mr Spoon')
    // A mood nobody can draw is a calm face.
    expect(conversation.turns.map((turn) => turn.mood)).toEqual(['happy', 'cross'])
    expect(conversation.turns[1]!.choices.find((choice) => choice.best)?.mood).toBe('calm')
    expect(conversation.turns[0]!.choices.map((choice) => [choice.best, choice.mood])).toEqual([
      [true, 'happy'],
      [false, 'cross'],
      [false, 'surprised'],
    ])

    const game = blocks.find((block) => block.type === 'quiz_game')
    if (game?.type !== 'quiz_game') throw new Error('Expected a quiz')
    // The question without answers is gone, and the others point at the right ones.
    expect(
      game.questions.map(
        (question) => question.options.find((option) => option.id === question.correctId)?.text,
      ),
    ).toEqual(['You’re welcome.', 'Some water?', 'Bless you!'])
    expect(game.questions[0]!.options.map((option) => option.text)).toEqual([
      'Yes.',
      'Please.',
      'You’re welcome.',
    ])

    const ids = JSON.stringify(draft.steps).match(/"id":"[^"]+"/g)!
    expect(new Set(ids).size).toBe(ids.length)
    // Every answer costs something: the outline and each of the writers.
    expect(reportUsage).toHaveBeenCalledTimes(asked.length)
    expect(asked).toHaveLength(5)
  })

  it('leaves out a page it cannot read, and refuses what is left without a story', async () => {
    const ask = (broken: string[]) =>
      createAiService({
        provider: writer({
          ...PAGES,
          ...Object.fromEntries(broken.map((kind) => [kind, { title: 'Nothing here' }])),
        }).provider,
        quota: openQuota(),
      }).generateLessonDraft(body, 'profile-id')

    const draft = await ask(['rule'])
    expect(draft.steps).toHaveLength(6)
    expect(draft.steps.map((step) => step.title)).not.toContain('Nothing here')

    await expect(ask(['memory', 'rule', 'quiz'])).rejects.toThrow('valid response')
    await expect(ask(['talk'])).rejects.toThrow('valid response')
  })

  it('decides on the story first, then has every page written once from it', async () => {
    const { provider, asked } = writer()
    const service = createAiService({ provider, quota: openQuota() })

    await service.generateLessonDraft({ ...body, stepCount: 6 }, 'profile-id')
    const [outline, ...writers] = asked
    const prompt = JSON.parse(outline!.user)

    for (const request of asked) {
      expect(request.system).toContain('Do not assign scores, grades, or point weights.')
      expect(request.user).not.toMatch(/"points"|"score"|"grade"/i)
    }
    // The pages a short story cannot do without.
    expect(prompt.pages.map((page: Page) => page.kind)).toEqual([
      'scene',
      'memory',
      'talk',
      'rule',
      'talk',
      'write',
    ])

    const written = writers.flatMap((request) => pagesOf(request)!)
    expect(written.map((page) => page.page).sort()).toEqual([1, 2, 3, 4, 5, 6])

    for (const request of writers) {
      const { outline: story, example } = JSON.parse(request.user)
      expect(story).toMatchObject({ title: 'The hungry man', truth: 'He is the owner.' })
      // Shown the same kinds of pages as it is asked for.
      expect(example.map((page: Page) => page.kind)).toEqual(
        pagesOf(request)!.map((page) => page.kind),
      )
    }
  })

  it('asks once more for a page that is missing, and for that one alone', async () => {
    const { provider, asked } = writer()
    let slips = 1
    const forgetful: AiProvider = {
      async generateStructured<T>(request: StructuredGenerationRequest<T>) {
        const answer = await provider.generateStructured(request)
        const { pages } = answer.value as { pages: Page[] }
        const quiz = pagesOf(request as Asked)?.findIndex((page) => page.kind === 'quiz') ?? -1

        // The first time round there is nothing on the page but its title.
        return quiz >= 0 && slips-- > 0
          ? {
              ...answer,
              value: request.schema.parse({
                pages: pages.map((page, at) =>
                  at === quiz ? { ...page, questions: undefined } : page,
                ),
              }),
            }
          : answer
      },
    }

    const service = createAiService({ provider: forgetful, quota: openQuota() })
    const draft = await service.generateLessonDraft(body, 'profile-id')

    expect(draft.steps).toHaveLength(7)
    expect(draft.steps[4]!.title).toBe('What do you say?')
    expect(asked).toHaveLength(6)
    expect(pagesOf(asked.at(-1)!)).toMatchObject([{ page: 5, kind: 'quiz' }])
  })

  it('asks once more for a part that came out unreadable, and not when it was refused', async () => {
    const once = (error: Error) => {
      let left = 1
      return (request: Asked) => (pagesOf(request) && left-- > 0 ? error : undefined)
    }
    const unreadable = writer(PAGES, once(new UpstreamUnavailableError()))
    const refused = writer(PAGES, once(new ProviderRequestFailedError(429)))
    const ask = ({ provider }: { provider: AiProvider }) =>
      createAiService({ provider, quota: openQuota() }).generateLessonDraft(body, 'profile-id')

    await expect(ask(unreadable)).resolves.toMatchObject({ title: 'The hungry man' })
    expect(unreadable.asked).toHaveLength(6)

    await expect(ask(refused)).rejects.toThrow('request failed (429)')
    expect(refused.asked).toHaveLength(5)
  })

  it('hands out our own stories without asking anybody', () => {
    const provider: AiProvider = { generateStructured: vi.fn() }
    const service = createAiService({ provider, quota: openQuota() })

    for (const shape of LESSON_SHAPES) {
      const draft = service.storyLesson(shape)
      expect(draft.steps).toHaveLength(STORIES[shape].example.pages.length)
    }
    expect(provider.generateStructured).not.toHaveBeenCalled()
  })
})
