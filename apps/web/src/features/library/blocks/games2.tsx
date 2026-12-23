'use client'

import { useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { ArrowDownIcon, ArrowRightIcon, CheckIcon, RotateCcwIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import type { Messages } from '@/messages'
import { Balloons, WordBoxes } from '../stage/balloons'
import { STAGE_LISTEN } from '../stage/controls'
import { useFly } from '../stage/flip'
import { SayButton } from '../stage/say-button'
import { play } from '../stage/sound'
import { SharedField } from './shared-text'
import { ExerciseShell } from './shell'
import {
  boardOf,
  isStrings,
  shape,
  tileClass,
  toneFor,
  useBlockState,
  type BlockProps,
  type Tone,
} from './types'

/** The second set of games: letters, words in sentences, and a crossword. */

/** Laid out as on a keyboard, which is where hands already know the letters are. */
const KEYS = ['QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM']

const asStringMap = (answer: unknown): Record<string, string> =>
  answer !== null && typeof answer === 'object' && !Array.isArray(answer)
    ? Object.fromEntries(
        Object.entries(answer as Record<string, unknown>).filter(
          (entry): entry is [string, string] => typeof entry[1] === 'string',
        ),
      )
    : {}

const asNumberMap = (answer: unknown): Record<string, number> =>
  answer !== null && typeof answer === 'object' && !Array.isArray(answer)
    ? Object.fromEntries(
        Object.entries(answer as Record<string, unknown>).filter(
          (entry): entry is [string, number] => typeof entry[1] === 'number',
        ),
      )
    : {}

const asNumbers = (answer: unknown): number[] =>
  Array.isArray(answer) ? answer.filter((v): v is number => typeof v === 'number') : []

/* --------------------------------------------------------------------- hangman --- */

const hangmanShape = shape<{ guessed: string[] }>({ guessed: isStrings })

/**
 * Practice: the word is here so its letters can be shown as they are found. The cat is up
 * in the air on as many balloons as there are mistakes to make, and comes down as they pop.
 */
export function HangmanBlock({ block, ui, onUi, t }: BlockProps<'hangman'>) {
  // The letters tried so far are the game; in a live lesson, the room's game.
  const [state, setState] = useBlockState(ui, onUi, { guessed: [] as string[] }, hangmanShape)
  const guessed = new Set(state.guessed)

  const letters = [...block.word]
  const misses = [...guessed].filter((letter) => !letters.includes(letter))
  const won = letters.every((letter) => guessed.has(letter))
  const lost = misses.length >= block.maxMisses
  const over = won || lost

  const guess = (letter: string) => {
    const next = [...state.guessed, letter]
    if (!letters.includes(letter)) {
      play('pop')
      if (misses.length + 1 >= block.maxMisses) play('wrong')
    } else if (letters.every((one) => next.includes(one))) {
      play('right')
    } else {
      play('pick', next.length - misses.length)
    }
    setState({ guessed: next })
  }

  return (
    <ExerciseShell
      type="hangman"
      label={t.library.blocks.hangman}
      prompt={block.prompt}
      hint={block.hint}
    >
      <Balloons
        total={block.maxMisses}
        popped={misses.length}
        state={won ? 'won' : lost ? 'lost' : 'flying'}
        label={`${t.library.blocks.hangmanMisses}: ${misses.length} / ${block.maxMisses}`}
      />

      <WordBoxes length={letters.length}>
        {letters.map((letter, index) => {
          const shown = guessed.has(letter) || lost

          return (
            <span
              key={index}
              className="stage-letter-box"
              data-shown={shown || undefined}
              data-missed={(lost && !guessed.has(letter)) || undefined}
            >
              {shown ? <span className="stage-pop">{letter}</span> : null}
            </span>
          )
        })}
      </WordBoxes>

      {over ? (
        <div className="stage-pop flex flex-wrap items-center justify-center gap-x-4 gap-y-3 text-center text-[1.0625rem] font-semibold">
          <span>
            {won ? t.library.blocks.hangmanWon : `${t.library.blocks.hangmanLost} ${block.word}`}
          </span>
          <Button
            type="button"
            variant="ghost"
            className={STAGE_LISTEN}
            onClick={() => {
              play('flip')
              setState({ guessed: [] })
            }}
          >
            <RotateCcwIcon />
            {t.library.blocks.memoryRestart}
          </Button>
        </div>
      ) : (
        <div className="mx-auto flex max-w-[34rem] flex-col gap-1.5">
          {KEYS.map((row) => (
            <div key={row} className="@2xl:gap-1.5 flex justify-center gap-1">
              {[...row].map((letter) => {
                const used = guessed.has(letter)

                return (
                  <button
                    key={letter}
                    type="button"
                    disabled={used}
                    onClick={() => guess(letter)}
                    data-hit={used ? letters.includes(letter) : undefined}
                    className="stage-typekey"
                  >
                    {letter}
                  </button>
                )
              })}
            </div>
          ))}
        </div>
      )}
    </ExerciseShell>
  )
}

/* --------------------------------------------------------------------- anagram --- */

/**
 * Which letter tile went into the word, read back from the word itself: the first unused
 * tile with each letter, in order. Positional, since letters repeat — and derived rather
 * than kept, so a word built in another browser lights up the same tiles here.
 */
function tilesOf(word: string, letters: string[]): number[] {
  const used: number[] = []

  for (const char of word) {
    const index = letters.findIndex((letter, i) => letter === char && !used.includes(i))
    if (index === -1) break
    used.push(index)
  }

  return used
}

export function AnagramBlock({
  block,
  answer,
  onAnswer,
  result,
  locked,
  t,
}: BlockProps<'anagram'>) {
  const given = asStringMap(answer)

  return (
    <ExerciseShell
      type="anagram"
      label={t.library.blocks.anagram}
      prompt={block.prompt}
      hint={t.library.blocks.anagramHint}
      result={result}
    >
      <ul className="flex flex-col gap-7">
        {block.items.map((item) => (
          <li key={item.id}>
            <AnagramWord
              id={`${block.id}:${item.id}`}
              letters={item.letters}
              hint={item.hint}
              word={given[item.id] ?? ''}
              tone={toneFor(result, item.id)}
              locked={locked}
              onWord={(word) => onAnswer({ ...given, [item.id]: word })}
              t={t}
            />
          </li>
        ))}
      </ul>
    </ExerciseShell>
  )
}

/** One word: a place for each letter, and the letters, which fly to them. */
function AnagramWord({
  id,
  letters,
  hint,
  word,
  tone,
  locked,
  onWord,
  t,
}: {
  id: string
  letters: string[]
  hint?: string
  word: string
  tone: Tone
  locked?: boolean
  onWord: (word: string) => void
  t: Messages
}) {
  const board = useRef<HTMLDivElement>(null)
  const picked = tilesOf(word, letters)
  const spell = (indexes: number[]) => onWord(indexes.map((i) => letters[i] ?? '').join(''))
  const full = picked.length === letters.length

  useFly(board, picked.join('.'))

  return (
    <div
      ref={board}
      style={
        {
          '--n': letters.length,
          // On a phone a long word takes two rows, so that its letters stay big enough to tap.
          '--row': letters.length > 7 ? Math.ceil(letters.length / 2) : letters.length,
        } as React.CSSProperties
      }
    >
      {hint ? <p className="mb-2.5 text-[1.0625rem] font-medium">{hint}</p> : null}

      <div
        data-tone={tone}
        className={cn('flex min-h-12 items-center gap-3', tone && 'stage-mark-in')}
      >
        <div className="stage-tiles">
          {letters.map((_, position) => {
            const index = picked[position]

            return index === undefined ? (
              <span key={`_${position}`} className="stage-hole" aria-hidden />
            ) : (
              <button
                key={index}
                type="button"
                data-fly={index}
                disabled={locked}
                onClick={() => {
                  play('drop')
                  spell(picked.filter((_, p) => p !== position))
                }}
                className={cn('stage-piece', tone && `is-${tone}`)}
              >
                {letters[index]}
              </button>
            )
          })}
        </div>
        {full ? <SayButton id={id} text={word} t={t} /> : null}
      </div>

      {locked ? null : (
        <div className="stage-tiles mt-3">
          {letters.map((letter, index) => {
            const gone = picked.includes(index)

            return (
              <button
                key={index}
                type="button"
                data-fly={gone ? undefined : index}
                disabled={gone}
                onClick={() => {
                  play(full ? 'right' : 'pick', picked.length)
                  spell([...picked, index])
                }}
                className={cn('stage-piece', gone && 'is-gone')}
              >
                {letter}
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}

/* -------------------------------------------------------------- spot the mistake --- */

/** A red pen's circle: not quite closed, and not quite round. */
export function PenCircle() {
  return (
    <svg className="stage-circle" viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden>
      <path
        d="M20 7C44 0 84 1 95 14c8 12-16 23-45 23C20 37 2 29 5 17 8 7 32 3 60 4"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  )
}

export function SpotMistakeBlock({
  block,
  answer,
  onAnswer,
  result,
  locked,
  t,
}: BlockProps<'spot_mistake'>) {
  const given = asNumberMap(answer)

  return (
    <ExerciseShell
      type="spot_mistake"
      label={t.library.blocks.spotMistake}
      prompt={block.prompt}
      hint={t.library.blocks.spotHint}
      result={result}
    >
      <ul className="flex flex-col gap-2.5">
        {block.items.map((item) => {
          const tone = toneFor(result, item.id)
          const chosen = given[item.id]

          return (
            <li
              key={item.id}
              data-tone={tone}
              className={cn(
                tileClass(tone),
                tone && 'stage-mark-in',
                'px-4 py-3 text-lg leading-[1.9]',
              )}
            >
              {item.words.map((word, index) => (
                <button
                  key={index}
                  type="button"
                  disabled={locked}
                  aria-pressed={chosen === index}
                  onClick={() => {
                    play('tap')
                    onAnswer({ ...given, [item.id]: index })
                  }}
                  className="stage-tapword mr-[3px]"
                >
                  {word}
                  {chosen === index ? <PenCircle /> : null}
                </button>
              ))}
            </li>
          )
        })}
      </ul>
    </ExerciseShell>
  )
}

/* -------------------------------------------------------------- highlight words --- */

export function HighlightWordsBlock({
  block,
  answer,
  onAnswer,
  result,
  locked,
  t,
}: BlockProps<'highlight_words'>) {
  const selected = new Set(asNumbers(answer))

  const toggle = (index: number) => {
    const next = new Set(selected)
    if (next.has(index)) next.delete(index)
    else next.add(index)
    play(next.has(index) ? 'pick' : 'drop', next.size)
    onAnswer([...next].sort((a, b) => a - b))
  }

  return (
    <ExerciseShell
      type="highlight_words"
      label={t.library.blocks.highlight}
      prompt={block.prompt}
      hint={t.library.blocks.highlightHint}
      result={result}
    >
      <p className="text-lg leading-[2.1]">
        {block.words.map((word, index) => {
          // After marking: a target the student found is green, one they missed is
          // underlined, and something they tapped that was not asked for is red.
          const isTarget = result ? `w${index}` in result.parts : false
          const tone = result
            ? isTarget
              ? result.parts[`w${index}`]
                ? 'correct'
                : 'missed'
              : selected.has(index)
                ? 'wrong'
                : undefined
            : undefined

          return (
            <button
              key={index}
              type="button"
              disabled={locked}
              aria-pressed={selected.has(index)}
              data-tone={tone}
              onClick={() => toggle(index)}
              className="stage-tapword stage-marker mr-[3px]"
            >
              {word}
            </button>
          )
        })}
      </p>

      <p className="text-(--s-muted) mt-4 text-sm tabular-nums">
        {selected.size} {t.library.blocks.found}
        {result && result.parts.precision === false
          ? `, ${t.library.blocks.highlightPrecision}`
          : ''}
      </p>
    </ExerciseShell>
  )
}

/* ------------------------------------------------------------------- crossword --- */

type Placement = { id: string; r: number; c: number; dir: 'across' | 'down' }

const cellsOf = (placement: Placement, length: number) =>
  Array.from({ length }, (_, i) => ({
    r: placement.dir === 'down' ? placement.r + i : placement.r,
    c: placement.dir === 'across' ? placement.c + i : placement.c,
  }))

export function CrosswordBlock({
  block,
  answer,
  onAnswer,
  result,
  locked,
  t,
}: BlockProps<'crossword'>) {
  const given = asStringMap(answer)

  const lengthOf = new Map(block.entries.map((entry) => [entry.id, entry.length]))
  const placements = block.placements.filter((p) => lengthOf.has(p.id))

  // Number the entries the way a printed crossword does: by where they start, top to
  // bottom then left to right, sharing a number when they share a starting cell.
  const starts = [...new Set(placements.map((p) => `${p.r},${p.c}`))].sort((a, b) => {
    const [ar, ac] = a.split(',').map(Number)
    const [br, bc] = b.split(',').map(Number)
    return (ar ?? 0) - (br ?? 0) || (ac ?? 0) - (bc ?? 0)
  })
  const numberOf = (p: Placement) => starts.indexOf(`${p.r},${p.c}`) + 1
  const listOf = (dir: Placement['dir']) =>
    placements.filter((p) => p.dir === dir).sort((a, b) => numberOf(a) - numberOf(b))
  // The order the clues are printed in, which is the order to go through them in.
  const inOrder = [...listOf('across'), ...listOf('down')]
  const [active, setActive] = useState<string | null>(inOrder[0]?.id ?? null)

  // What each cell shows: the active entry's letter wins at a crossing.
  const cellLetter = new Map<string, string>()
  const cellEntries = new Map<string, string[]>()
  for (const p of placements) {
    const typed = (given[p.id] ?? '').toUpperCase()
    cellsOf(p, lengthOf.get(p.id) ?? 0).forEach((cell, i) => {
      const key = `${cell.r},${cell.c}`
      cellEntries.set(key, [...(cellEntries.get(key) ?? []), p.id])
      const letter = typed[i] ?? ''
      if (letter && (p.id === active || !cellLetter.get(key))) cellLetter.set(key, letter)
    })
  }

  const { rows, cols } = boardOf(cellEntries.keys())

  const activePlacement = placements.find((p) => p.id === active)
  const activeCells = activePlacement
    ? cellsOf(activePlacement, lengthOf.get(activePlacement.id) ?? 0).map((c) => `${c.r},${c.c}`)
    : []
  const cursor = locked ? undefined : activeCells[(given[active ?? ''] ?? '').length]

  const toneOfCell = (key: string): Tone => {
    if (!result) return undefined
    const ids = cellEntries.get(key) ?? []
    if (ids.some((id) => result.parts[id] === false)) return 'wrong'
    if (ids.length > 0 && ids.every((id) => result.parts[id])) return 'correct'
    return undefined
  }

  const activeEntry = block.entries.find((entry) => entry.id === active)
  const box = useRef<HTMLInputElement>(null)
  /**
   * Whoever asks for a clue means to write its word. The box for it is a new one (see
   * below), so it is put there at once and given the caret within the same tap: a phone
   * brings the keyboard up for nothing later than that.
   */
  const pick = (id: string | null) => {
    play('tap')
    flushSync(() => setActive(id))
    box.current?.focus()
  }
  /** The next clue still short of letters, going round from this one. */
  const onwards = () => {
    const from = inOrder.findIndex((p) => p.id === active)
    const rest = [...inOrder.slice(from + 1), ...inOrder.slice(0, from)]
    const next = rest.find((p) => (given[p.id] ?? '').length < (lengthOf.get(p.id) ?? 0))
    if (next) pick(next.id)
  }

  return (
    <ExerciseShell
      type="crossword"
      label={t.library.blocks.crossword}
      prompt={block.prompt}
      hint={t.library.blocks.crosswordHint}
      result={result}
    >
      {activeEntry && activePlacement ? (
        <div className="stage-clue">
          <span className="stage-key" aria-hidden>
            {numberOf(activePlacement)}
          </span>
          <span className="min-w-[14ch] flex-1 leading-snug">{activeEntry.clue}</span>
          <SharedField
            // One box serves every clue, so it is named after the clue it is serving:
            // otherwise moving to the next one keeps the letters typed into the last.
            key={activeEntry.id}
            ref={box}
            value={given[activeEntry.id] ?? ''}
            disabled={locked}
            maxLength={activeEntry.length}
            autoComplete="off"
            autoCapitalize="characters"
            spellCheck={false}
            aria-label={activeEntry.clue}
            transform={(raw) => raw.toUpperCase().replace(/[^A-Z]/g, '')}
            onValue={(next) => {
              if (next.length > (given[activeEntry.id] ?? '').length) play('pick', next.length - 1)
              onAnswer({ ...given, [activeEntry.id]: next })
            }}
            onKeyDown={(event) => {
              if (event.key === 'Enter') onwards()
            }}
            style={{ '--len': activeEntry.length } as React.CSSProperties}
            className="stage-spell"
          />
        </div>
      ) : null}

      <div className="@2xl:flex-row @2xl:items-start flex flex-col gap-7">
        <div
          className="stage-cells @2xl:max-w-[58%] shrink-0"
          style={{ '--n': cols } as React.CSSProperties}
        >
          {Array.from({ length: rows * cols }, (_, index) => {
            const r = Math.floor(index / cols)
            const c = index % cols
            const key = `${r},${c}`
            const ids = cellEntries.get(key)
            if (!ids) return <span key={key} />

            const start = placements.find((p) => p.r === r && p.c === c)

            return (
              <button
                key={key}
                type="button"
                disabled={locked}
                tabIndex={-1}
                aria-hidden
                // A crossing belongs to two words: tapping it again asks for the other.
                onClick={() =>
                  pick(ids[(ids.indexOf(active ?? '') + 1) % ids.length] ?? ids[0] ?? null)
                }
                data-active={(!locked && activeCells.includes(key)) || undefined}
                data-cursor={key === cursor || undefined}
                data-tone={toneOfCell(key)}
                className="stage-cell"
              >
                {start ? <i>{numberOf(start)}</i> : null}
                {cellLetter.get(key) ?? ''}
              </button>
            )
          })}
        </div>

        <div className="min-w-0 flex-1 space-y-5">
          {(['across', 'down'] as const).map((dir) => {
            const list = listOf(dir)
            if (list.length === 0) return null

            return (
              <div key={dir}>
                <p className="mb-1.5 flex items-center gap-1.5 text-sm font-semibold">
                  {dir === 'across' ? (
                    <ArrowRightIcon className="size-4" />
                  ) : (
                    <ArrowDownIcon className="size-4" />
                  )}
                  {dir === 'across' ? t.library.blocks.across : t.library.blocks.down}
                </p>
                <ol className="flex flex-col gap-0.5">
                  {list.map((p) => {
                    const entry = block.entries.find((e) => e.id === p.id)
                    if (!entry) return null
                    const tone = toneFor(result, p.id)
                    const filled = (given[p.id] ?? '').length >= entry.length

                    return (
                      <li key={p.id}>
                        <button
                          type="button"
                          onClick={() => pick(p.id)}
                          aria-current={active === p.id || undefined}
                          data-tone={tone}
                          data-filled={filled || undefined}
                          className="stage-clueline"
                        >
                          <span className="w-5 shrink-0 font-semibold tabular-nums">
                            {numberOf(p)}
                          </span>
                          <span className="min-w-0 flex-1">
                            {entry.clue}{' '}
                            <span className="text-(--s-muted) tabular-nums">({entry.length})</span>
                          </span>
                          {filled || tone === 'correct' ? (
                            <CheckIcon className="mt-0.5 size-4 shrink-0" strokeWidth={3} />
                          ) : null}
                        </button>
                      </li>
                    )
                  })}
                </ol>
              </div>
            )
          })}
        </div>
      </div>
    </ExerciseShell>
  )
}
