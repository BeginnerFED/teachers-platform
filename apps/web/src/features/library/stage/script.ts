import type { StudentMaterial } from '@tp/shared'
import { creatureIn } from './creatures'
import { isShe, isYou, personOf } from './names'

/**
 * What a teacher typed, read for its shape. A lesson's text is plain — there is no toolbar
 * and nobody has to learn a markup — but people write the same few shapes over and over: a
 * numbered list of questions, "word — meaning", "WAITER: Are you ready to order?". Each of
 * those deserves better than a grey paragraph, and saying so should cost the author
 * nothing.
 *
 * Careful in one direction only: a shape is recognised when several lines in a row agree on
 * it. A lone dash in a sentence is a dash in a sentence. The one exception is a line that
 * somebody says on their own, in a text where people have been talking all along.
 */
export type Passage =
  | { kind: 'prose'; lines: string[] }
  | { kind: 'numbered'; items: string[] }
  | { kind: 'bullets'; items: string[] }
  | { kind: 'pairs'; items: { term: string; sense: string }[] }
  | { kind: 'change'; items: { from: string | null; to: string }[] }
  | { kind: 'dialogue'; lines: { speaker: string; text: string }[] }

const NUMBERED = /^\s*\d{1,2}[.)]\s+(.+)$/
const BULLET = /^\s*[•·▪*-]\s+(.+)$/
const PAIR = /^(.{1,70}?)\s+[—–]\s+(.+)$/
const NAMED = /^([\p{L}][\p{L}\p{N} .'’-]{0,28}):\s+(.+)$/u
const ARROW = /^\s*(.*?)\s*→\s*(.+)$/

type Kind = Passage['kind']

function kindOf(line: string): Kind {
  if (NUMBERED.test(line)) return 'numbered'
  if (BULLET.test(line)) return 'bullets'
  if (ARROW.test(line)) return 'change'
  if (NAMED.test(line)) return 'dialogue'
  if (PAIR.test(line)) return 'pairs'

  return 'prose'
}

const isShout = (name: string) => name === name.toUpperCase() && name !== name.toLowerCase()

/** "WAITER" is how a script writes it, not how a person is called. */
const asName = (name: string) =>
  isShout(name) ? name.charAt(0) + name.slice(1).toLowerCase() : name

/** People talk in turns; a list of headings does not come back to the first one. */
function isTalk(names: string[]) {
  return names.length > 1 && (names.every(isShout) || new Set(names).size < names.length)
}

function read(kind: Kind, lines: string[]): Passage {
  const named = lines.map((line) => line.match(NAMED))

  switch (kind) {
    case 'numbered':
      return { kind, items: lines.map((line) => line.match(NUMBERED)?.[1] ?? line) }
    case 'bullets':
      return { kind, items: lines.map((line) => line.match(BULLET)?.[1] ?? line) }
    case 'pairs':
      return {
        kind,
        items: lines.map((line) => {
          const [, term = line, sense = ''] = line.match(PAIR) ?? []
          return { term, sense }
        }),
      }
    case 'dialogue':
      return isTalk(named.map((match) => match?.[1] ?? ''))
        ? {
            kind,
            lines: named.map((match) => ({
              speaker: asName(match?.[1] ?? ''),
              text: match?.[2] ?? '',
            })),
          }
        : {
            kind: 'pairs',
            items: named.map((match) => ({ term: match?.[1] ?? '', sense: match?.[2] ?? '' })),
          }
    default:
      return { kind: 'prose', lines }
  }
}

/** How many lines in a row it takes to believe a shape. */
const ENOUGH: Record<Kind, number> = {
  prose: 1,
  numbered: 2,
  bullets: 2,
  pairs: 2,
  change: 1,
  dialogue: 2,
}

export function passagesOf(text: string): Passage[] {
  const out: Passage[] = []

  for (const paragraph of text.replace(/\r/g, '').split(/\n\s*\n/)) {
    const lines = paragraph.split('\n').filter((line) => line.trim())
    let prose: string[] = []
    const settle = () => {
      if (prose.length > 0) out.push({ kind: 'prose', lines: prose })
      prose = []
    }

    for (let at = 0; at < lines.length;) {
      const kind = kindOf(lines[at] ?? '')
      let end = at + 1
      while (end < lines.length && kindOf(lines[end] ?? '') === kind) end += 1
      const run = lines.slice(at, end)

      if (kind === 'prose' || run.length < ENOUGH[kind]) {
        prose.push(...run)
      } else if (kind === 'change') {
        // "→ She lives in Berlin" is about the line above it, wherever that line went.
        const items = run.map((line, i) => {
          const [, before = '', to = ''] = line.match(ARROW) ?? []
          return { from: before || (i === 0 ? (prose.pop() ?? null) : null), to }
        })
        settle()
        const last = out.at(-1)
        if (last?.kind === 'change') last.items.push(...items)
        else out.push({ kind, items })
      } else {
        settle()
        out.push(read(kind, run))
      }

      at = end
    }

    settle()
  }

  return withLoneLines(out)
}

const REPORTED = /\b(?:sa(?:id|ys)|ask(?:s|ed)|wr(?:ote|ites)|answer(?:s|ed))\b/i

/** "Click. Two round eyes. — Captain: Good evening!" is Captain talking, last word or not. */
function withLoneLines(passages: Passage[]): Passage[] {
  const talk = passages.flatMap((passage) => (passage.kind === 'dialogue' ? passage.lines : []))
  if (talk.length === 0) return passages

  const known = new Set(talk.map((line) => line.speaker.toLowerCase()))
  const isSomebody = (name: string) =>
    known.has(name.toLowerCase()) ||
    isYou(name) ||
    (!REPORTED.test(name) && (isShe(name) !== undefined || creatureIn(name) !== undefined))

  return passages.map((passage) => {
    const alone = passage.kind === 'prose' && passage.lines.length === 1 ? passage.lines[0] : ''
    const [, name = '', text = ''] = alone?.match(NAMED) ?? []

    return name && isSomebody(name)
      ? { kind: 'dialogue', lines: [{ speaker: asName(name), text }] }
      : passage
  })
}

/** Whether a line can be read out by an English voice without it being a joke. */
export const isEnglish = (text: string) => /[a-z]/i.test(text) && !/\p{Script=Cyrillic}/u.test(text)

/** What the voice should be given: no stage directions, no slashes, no gaps read aloud. */
export const spoken = (text: string) =>
  text
    .replace(/\([^)]*\)/g, ' ')
    .replace(/\/[^/\s]*[ˈˌəɪʊɔæɑʌɜθðʃʒŋː][^/]*\//g, ' ')
    .replace(/[_…]+/g, ', ')
    .replace(/\s+/g, ' ')
    .trim()

/**
 * Who sits on the right in a conversation: the student, wherever "You" is one of the
 * people talking, and otherwise everybody who is not the first, the third and so on.
 */
export function onTheRight(speakers: string[]): (speaker: string) => boolean {
  const seats = [...new Set(speakers.map(personOf))]
  const withYou = speakers.some(isYou)

  return (speaker) => (withYou ? isYou(speaker) : seats.indexOf(personOf(speaker)) % 2 === 1)
}

/**
 * Everybody the student is going to meet in a lesson, once each, as they turn up and at
 * their best: Carla in a moustache says more about an evening than Carla does.
 */
export function peopleIn(lesson: Pick<StudentMaterial, 'steps'>): string[] {
  const names = new Map<string, string>()
  const meet = (name: string) => {
    const key = personOf(name)
    if (!key || isYou(name)) return
    if (name.trim().length > (names.get(key)?.length ?? 0)) names.set(key, name.trim())
  }

  for (const step of lesson.steps) {
    for (const block of step.blocks) {
      if (block.type === 'dialogue_order') for (const line of block.lines) meet(line.speaker)
      if (block.type === 'role_play') meet(block.character)
      if (block.type === 'reading' || block.type === 'text') {
        const text = block.type === 'reading' ? block.passage : block.text
        for (const passage of passagesOf(text)) {
          if (passage.kind === 'dialogue') for (const line of passage.lines) meet(line.speaker)
        }
      }
    }
  }

  return [...names.values()]
}
