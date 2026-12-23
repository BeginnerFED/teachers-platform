'use client'

import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react'
import { ArrowRightIcon, PlayIcon, RotateCcwIcon, SquareIcon } from 'lucide-react'
import { hashString } from '@tp/shared'
import { Button } from '@/components/ui/button'
import { seededRandom, shuffleWith } from '@/lib/random'
import { cn } from '@/lib/utils'
import { castFor, Portrait, voiceOf } from '../stage/cast'
import { CatFace } from '../stage/cat'
import { Confetti } from '../stage/confetti'
import { STAGE_BUTTON, STAGE_LISTEN } from '../stage/controls'
import { useFly } from '../stage/flip'
import { useJust } from '../stage/just'
import { hue } from '../stage/palette'
import { Bubble } from '../stage/prose'
import { Ring } from '../stage/ring'
import { isEnglish, onTheRight, spoken } from '../stage/script'
import { play } from '../stage/sound'
import { hush, say, useVoice } from '../stage/voice'
import { GameDoor, Pips } from './choice'
import { SharedField, SharedTextarea } from './shared-text'
import { ExerciseShell } from './shell'
import {
  advanceGame,
  IDLE_GAME,
  isNumber,
  isStrings,
  shape,
  startGame,
  tileClass,
  timedGameShape,
  toneFor,
  useBlockState,
  useCountdown,
  type BlockProps,
  type TimedGame,
} from './types'
import { gapClass, gapWidth, WRITING } from './writing'

/** The games. Each is a small machine of its own; all of them sit in the same shell. */

const asObject = (answer: unknown): Record<string, unknown> =>
  answer !== null && typeof answer === 'object' && !Array.isArray(answer)
    ? (answer as Record<string, unknown>)
    : {}

const asStringArray = (answer: unknown): string[] =>
  Array.isArray(answer) ? answer.filter((v): v is string => typeof v === 'string') : []

/* ---------------------------------------------------------------- memory match --- */

type Card = { key: string; pairId: string; text: string }

/**
 * Practice, not assessment: the pairs are on the client because finding them is the
 * whole game. The layout is shuffled from the block's id so the server and the browser
 * deal the same hand.
 */
type MemoryGame = { flipped: string[]; matched: string[]; moves: number }
const memoryShape = shape<MemoryGame>({ flipped: isStrings, matched: isStrings, moves: isNumber })
const FRESH_MEMORY: MemoryGame = { flipped: [], matched: [], moves: 0 }

/** How long two cards that do not match stay up. Long enough to read both, and turn. */
const PEEK_MS = 1000

/** How many across, where there is room to choose: a table without a short last row. */
const across = (cards: number) =>
  ({ 4: 4, 6: 3, 8: 4, 10: 5, 12: 4, 14: 5, 16: 4, 18: 6, 20: 5 })[cards] ?? 6

export function MemoryMatchBlock({ block, ui, onUi, t }: BlockProps<'memory_match'>) {
  const cards = useMemo(() => {
    const all: Card[] = block.pairs.flatMap((pair) => [
      { key: `${pair.id}-a`, pairId: pair.id, text: pair.a },
      { key: `${pair.id}-b`, pairId: pair.id, text: pair.b },
    ])

    return shuffleWith(all, seededRandom(hashString(block.id)))
  }, [block.id, block.pairs])

  // The table — which cards are up, which pairs are found — is the game's state, and the
  // room's in a live lesson. A mismatch is turned back down by whoever turned it up.
  const [game, setGame] = useBlockState<MemoryGame>(ui, onUi, FRESH_MEMORY, memoryShape)
  const { flipped, moves } = game
  const matched = new Set(game.matched)
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => () => clearTimeout(timer.current ?? undefined), [])

  const flip = (card: Card) => {
    if (flipped.includes(card.key) || matched.has(card.pairId)) return

    // Two cards up that did not match are on their way back down. Should the browser that
    // turned them have gone before they went, the next tap turns them down itself, so a
    // room is never left staring at a pair nobody can touch.
    const next = flipped.length === 2 ? [card.key] : [...flipped, card.key]
    play('flip')

    if (next.length < 2) {
      setGame({ ...game, flipped: next })
      return
    }

    const [first] = next
    const other = cards.find((c) => c.key === first)

    if (other && other.pairId === card.pairId) {
      const last = matched.size + 1 === block.pairs.length
      play(last ? 'right' : 'pick', matched.size)
      setGame({ flipped: [], matched: [...game.matched, card.pairId], moves: moves + 1 })
    } else {
      setGame({ ...game, flipped: next, moves: moves + 1 })
      // Only these two are turned back down — whatever else happened at the table in the
      // meantime stays.
      if (timer.current) clearTimeout(timer.current)
      timer.current = setTimeout(
        () =>
          setGame((current) =>
            current.flipped.length === 2 && current.flipped.every((key) => next.includes(key))
              ? { ...current, flipped: [] }
              : current,
          ),
        PEEK_MS,
      )
    }
  }

  const done = matched.size === block.pairs.length
  const justDone = useJust(done)

  return (
    <ExerciseShell
      type="memory_match"
      label={t.library.blocks.memory}
      prompt={block.prompt}
      className="relative"
    >
      {justDone ? (
        <div className="z-2 pointer-events-none absolute inset-0" aria-hidden>
          <Confetti />
        </div>
      ) : null}

      <div
        className="stage-table"
        style={{ '--across': across(cards.length) } as React.CSSProperties}
      >
        {cards.map((card, at) => {
          const found = matched.has(card.pairId)
          const up = found || flipped.includes(card.key)

          return (
            <button
              key={card.key}
              type="button"
              onClick={() => flip(card)}
              disabled={up}
              aria-label={up ? card.text : `${t.library.blocks.card} ${at + 1}`}
              data-up={up || undefined}
              data-found={found || undefined}
              className="stage-flip"
            >
              <span className="stage-flip-in" aria-hidden>
                <span className="stage-flip-back">
                  <CatFace className="w-[46%]" />
                </span>
                <span className="stage-flip-front">{card.text}</span>
              </span>
            </button>
          )
        })}
      </div>

      <div className="mt-5 flex min-h-9 flex-wrap items-center justify-between gap-3 text-[15px]">
        <span className="text-(--s-muted) tabular-nums">
          {t.library.blocks.memoryMoves}: {moves}
        </span>

        {done ? (
          <span className="flex flex-wrap items-center gap-3">
            <strong className="font-semibold">{t.library.blocks.memoryDone}</strong>
            <Button
              type="button"
              variant="ghost"
              className={STAGE_LISTEN}
              onClick={() => {
                play('flip')
                setGame(FRESH_MEMORY)
              }}
            >
              <RotateCcwIcon />
              {t.library.blocks.memoryRestart}
            </Button>
          </span>
        ) : null}
      </div>
    </ExerciseShell>
  )
}

/* ----------------------------------------------------------------- word search --- */

type Cell = { r: number; c: number }
const cellKey = (cell: Cell) => `${cell.r},${cell.c}`

/** The straight line from one cell to another, or nothing if they are not aligned. */
function lineBetween(from: Cell, to: Cell): Cell[] {
  const dr = Math.sign(to.r - from.r)
  const dc = Math.sign(to.c - from.c)
  const length = Math.max(Math.abs(to.r - from.r), Math.abs(to.c - from.c))

  // Rows, columns and the two diagonals only.
  if (dr !== 0 && dc !== 0 && Math.abs(to.r - from.r) !== Math.abs(to.c - from.c)) return [from]

  return Array.from({ length: length + 1 }, (_, i) => ({ r: from.r + dr * i, c: from.c + dc * i }))
}

/** One pass of the marker, from the middle of the first letter to the middle of the last. */
export function Stroke({ cells, ...props }: { cells: Cell[] } & React.ComponentProps<'line'>) {
  const from = cells[0]
  const to = cells.at(-1)
  if (!from || !to) return null

  return (
    <line
      x1={from.c + 0.5}
      y1={from.r + 0.5}
      // A line with no length is not drawn at all, not even its round ends.
      x2={to.c + 0.5 + (cells.length === 1 ? 0.001 : 0)}
      y2={to.r + 0.5}
      {...props}
    />
  )
}

/**
 * Sweep a marker across the letters; if it covers one of the words, forwards or backwards,
 * the stroke stays. The letters are on the client so that check is instant; where the words
 * actually sit is not, and marking compares the swept cells against that.
 */
export function WordSearchBlock({
  block,
  answer,
  onAnswer,
  result,
  locked,
  t,
}: BlockProps<'word_search'>) {
  const found = asObject(answer) as Record<string, Cell[]>
  const [start, setStart] = useState<Cell | null>(null)
  const [current, setCurrent] = useState<Cell | null>(null)
  const gridRef = useRef<HTMLDivElement>(null)

  const selecting = start && current ? lineBetween(start, current) : []

  const cellAt = (x: number, y: number): Cell | null => {
    const element = document.elementFromPoint(x, y) as HTMLElement | null
    const target = element?.closest<HTMLElement>('[data-cell]')
    if (!target || !gridRef.current?.contains(target)) return null

    const [r, c] = (target.dataset.cell ?? '').split(',').map(Number)
    return r === undefined || c === undefined || Number.isNaN(r) || Number.isNaN(c)
      ? null
      : { r, c }
  }

  const commit = () => {
    if (start && current && !locked) {
      const cells = lineBetween(start, current)
      const letters = cells.map((cell) => block.grid[cell.r]?.[cell.c] ?? '').join('')
      const reversed = [...letters].reverse().join('')
      const word = block.words.find((w) => w === letters || w === reversed)

      if (word && !found[word]) {
        const count = Object.keys(found).length
        play(count + 1 === block.words.length ? 'right' : 'pick', count)
        onAnswer({ ...found, [word]: cells })
      } else if (cells.length > 1) {
        play('drop')
      }
    }

    setStart(null)
    setCurrent(null)
  }

  return (
    <ExerciseShell
      type="word_search"
      label={t.library.blocks.wordSearch}
      prompt={block.prompt}
      hint={t.library.blocks.wordSearchHint}
      result={result}
    >
      <div className="@2xl:flex-row @2xl:items-start flex flex-col gap-6">
        {/* Pointer events on the grid, with the cell read from under the pointer: that is
            what makes a finger sweep on a phone select cells the way a mouse drag does. */}
        <div
          ref={gridRef}
          className="stage-letters touch-none select-none"
          style={{ '--n': block.size } as React.CSSProperties}
          onPointerDown={(event) => {
            if (locked) return
            const cell = cellAt(event.clientX, event.clientY)
            if (cell) {
              setStart(cell)
              setCurrent(cell)
              event.currentTarget.setPointerCapture(event.pointerId)
            }
          }}
          onPointerMove={(event) => {
            if (!start) return
            const cell = cellAt(event.clientX, event.clientY)
            if (cell) setCurrent(cell)
          }}
          onPointerUp={commit}
          onPointerCancel={commit}
        >
          <svg viewBox={`0 0 ${block.size} ${block.size}`} className="stage-strokes" aria-hidden>
            {block.words.map((word, at) =>
              found[word] ? (
                <Stroke
                  key={word}
                  cells={found[word]}
                  data-tone={toneFor(result, word)}
                  style={hue(at)}
                />
              ) : null,
            )}
            {selecting.length > 0 ? <Stroke cells={selecting} className="is-live" /> : null}
          </svg>

          {block.grid.map((row, r) =>
            row.map((letter, c) => (
              <span key={cellKey({ r, c })} data-cell={cellKey({ r, c })}>
                {letter}
              </span>
            )),
          )}
        </div>

        <div className="min-w-0 flex-1">
          <ul className="@2xl:flex-col @2xl:items-start flex flex-wrap gap-2">
            {block.words.map((word, at) => (
              <li
                key={word}
                className="stage-word"
                data-found={word in found || undefined}
                data-tone={toneFor(result, word)}
                style={hue(at)}
              >
                {word}
              </li>
            ))}
          </ul>

          <p className="text-(--s-muted) mt-4 text-sm tabular-nums">
            {Object.keys(found).length} / {block.words.length} {t.library.blocks.found}
          </p>
        </div>
      </div>
    </ExerciseShell>
  )
}

/* -------------------------------------------------------------- dialogue order --- */

/**
 * A conversation to put back together. The lines wait at the bottom with their speaker's
 * face on them and go up into the chat one after another; whole, it can be listened to.
 */
export function DialogueOrderBlock({
  block,
  answer,
  onAnswer,
  result,
  locked,
  t,
}: BlockProps<'dialogue_order'>) {
  const byId = new Map(block.lines.map((line) => [line.id, line]))
  const arranged = asStringArray(answer).filter((id) => byId.has(id))
  const bank = block.lines.filter((line) => !arranged.includes(line.id))
  // Who is on which side is settled by the lines as dealt, so nobody changes seats while
  // the conversation is being put in order.
  const onRight = onTheRight(block.lines.map((line) => line.speaker))

  const board = useRef<HTMLDivElement>(null)
  useFly(board, arranged.join('|'))

  const voice = useVoice()
  const keyOf = (id: string) => `${block.id}:${id}`
  const playing = arranged.some((id) => voice.key === keyOf(id))
  const whole = bank.length === 0
  const canSpeak = voice.supported && block.lines.every((line) => isEnglish(line.text))

  return (
    <ExerciseShell
      type="dialogue_order"
      label={t.library.blocks.dialogue}
      prompt={block.prompt}
      hint={t.library.blocks.dialogueHint}
      result={result}
    >
      <div ref={board}>
        <ol className="stage-slot flex min-h-24 flex-col gap-3 p-4">
          {arranged.map((id, at) => {
            const line = byId.get(id)
            if (!line) return null
            const before = byId.get(arranged[at - 1] ?? '')

            return (
              <li key={id} data-fly={id}>
                <button
                  type="button"
                  disabled={locked}
                  data-tone={toneFor(result, line.id)}
                  onClick={() => {
                    play('drop')
                    onAnswer(arranged.filter((other) => other !== id))
                  }}
                  className="stage-line"
                >
                  <Bubble
                    speaker={line.speaker}
                    right={onRight(line.speaker)}
                    named={before?.speaker !== line.speaker}
                    speaking={voice.key === keyOf(id)}
                  >
                    {line.text}
                  </Bubble>
                </button>
              </li>
            )
          })}
        </ol>

        {whole && canSpeak ? (
          <Button
            type="button"
            variant="ghost"
            data-live-skip
            className={cn(STAGE_LISTEN, 'mt-4')}
            onClick={() =>
              playing
                ? hush()
                : say(
                    arranged.flatMap((id) => {
                      const line = byId.get(id)
                      return line
                        ? {
                            key: keyOf(id),
                            text: spoken(line.text),
                            speaker: voiceOf(castFor(line.speaker)),
                          }
                        : []
                    }),
                  )
            }
          >
            {playing ? (
              <SquareIcon className="fill-current" />
            ) : (
              <PlayIcon className="fill-current" />
            )}
            {playing ? t.library.stage.stop : t.library.stage.sayAll}
          </Button>
        ) : null}

        {bank.length > 0 ? (
          <ul className="@2xl:grid-cols-2 mt-4 grid gap-2.5">
            {bank.map((line) => (
              <li key={line.id} data-fly={line.id}>
                <button
                  type="button"
                  disabled={locked}
                  onClick={() => {
                    play('pick', arranged.length)
                    onAnswer([...arranged, line.id])
                  }}
                  className="stage-piece flex h-full w-full items-center gap-3 p-2.5 pr-4 text-left"
                >
                  <Portrait who={castFor(line.speaker)} className="size-11 rounded-xl" />
                  <span className="min-w-0 leading-snug">
                    <span className="text-(--w-muted) block text-[13px] font-semibold">
                      {line.speaker}
                    </span>
                    {line.text}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        ) : null}
      </div>
    </ExerciseShell>
  )
}

/* ------------------------------------------------------------------- dictation --- */

/** How many bars the recording is drawn with. */
const BARS = 34

/**
 * A voice message: a button, the shape of the sound, and whatever goes at the end of it.
 * Exported for the editor, where the author listens to what the student will hear.
 */
export function VoiceNote({
  id,
  speaking,
  disabled,
  onPlay,
  children,
  t,
}: {
  id: string
  speaking: boolean
  disabled?: boolean
  onPlay: () => void
  children?: React.ReactNode
  t: BlockProps<'dictation'>['t']
}) {
  // Not the sound itself, which nobody has: a shape of its own for each recording.
  const bars = useMemo(() => {
    const rand = seededRandom(hashString(id))
    return Array.from({ length: BARS }, (_, at) =>
      Math.round(24 + 76 * rand() * Math.sin((Math.PI * (at + 1)) / (BARS + 1)) ** 0.5),
    )
  }, [id])

  return (
    <div className="stage-voice on-deep mb-4">
      <button
        type="button"
        disabled={disabled}
        onClick={onPlay}
        aria-label={t.library.blocks.listen}
        className="stage-voice-play"
      >
        {speaking ? (
          <span className="stage-wave" aria-hidden>
            <i />
            <i />
            <i />
          </span>
        ) : (
          <PlayIcon className="ml-0.5 size-5 fill-current" />
        )}
      </button>

      <span className="stage-voiceprint" data-on={speaking || undefined} aria-hidden>
        {bars.map((height, at) => (
          <i key={at} style={{ height: `${height}%`, animationDelay: `${(at % 7) * -90}ms` }} />
        ))}
      </span>

      {children}
    </div>
  )
}

/**
 * Read aloud by the browser's own voice. No file to host, nothing to download, and a
 * teacher can put a dictation in a lesson in the time it takes to type the sentence. It
 * looks like the voice message it feels like.
 */
export function DictationBlock({
  block,
  answer,
  onAnswer,
  result,
  locked,
  t,
}: BlockProps<'dictation'>) {
  const value = typeof answer === 'string' ? answer : ''
  // The server has no speech synthesis and must not disagree with the browser about the
  // first paint. An external-store read with a server snapshot of "unknown" renders the
  // same thing on both sides and settles to the browser's answer after hydration.
  const supported = useSyncExternalStore(
    () => () => {},
    () => ('speechSynthesis' in window ? 'yes' : 'no'),
    () => 'unknown' as const,
  )
  // The voice is this browser's own, and so is the count of listens: a room shares the
  // text, not one browser's speaker.
  const [plays, setPlays] = useState(0)
  const voice = useVoice()
  const speaking = voice.key === block.id
  const exhausted = block.plays > 0 && plays >= block.plays

  const speak = () => {
    if (supported !== 'yes' || exhausted || speaking) return

    setPlays((count) => count + 1)
    say({ key: block.id, text: block.text, rate: block.rate })
  }

  const words = value.trim() ? value.trim().split(/\s+/).length : 0

  return (
    <ExerciseShell
      type="dictation"
      label={t.library.blocks.dictation}
      prompt={block.prompt}
      result={result}
    >
      <VoiceNote
        id={block.id}
        speaking={speaking}
        disabled={supported === 'no' || (exhausted && !speaking)}
        onPlay={speak}
        t={t}
      >
        {supported === 'no' ? (
          <span className="text-sm">{t.library.blocks.noSpeech}</span>
        ) : block.plays > 0 ? (
          <span
            role="img"
            className="stage-plays"
            aria-label={`${Math.max(0, block.plays - plays)} ${t.library.blocks.listensLeft}`}
            title={`${Math.max(0, block.plays - plays)} ${t.library.blocks.listensLeft}`}
          >
            {Array.from({ length: block.plays }, (_, at) => (
              <i key={at} data-spent={at < plays || undefined} />
            ))}
          </span>
        ) : null}
      </VoiceNote>

      <SharedTextarea
        value={value}
        disabled={locked}
        onValue={onAnswer}
        placeholder={t.library.blocks.dictationPlaceholder}
        spellCheck={false}
        className={cn(WRITING, 'min-h-[7.1rem]')}
      />

      <p className="text-(--s-muted) mt-2 text-sm tabular-nums">
        {words} {t.library.blocks.words}
      </p>
    </ExerciseShell>
  )
}

/* ------------------------------------------------------------------ speed round --- */

/** Gap-fills against a clock, one after another. Running out of time moves on. */
export function SpeedRoundBlock({
  block,
  answer,
  onAnswer,
  result,
  locked,
  ui,
  onUi,
  leads = true,
  t,
}: BlockProps<'speed_round'>) {
  const given = asObject(answer) as Record<string, Record<string, string>>
  // The clock is the moment the item came up, shared by the room — see the quiz.
  const [game, setGame] = useBlockState<TimedGame>(ui, onUi, IDLE_GAME, timedGameShape)
  const { started, index } = game
  const firstInput = useRef<HTMLInputElement>(null)

  const item = block.items[index]
  const finished = started && index >= block.items.length
  const review = Boolean(result) || locked || finished
  const running = started && !review
  const remaining = useCountdown(game, block.secondsPerItem, running)

  useEffect(() => {
    if (!running || !leads) return

    const left = game.startedAt + block.secondsPerItem * 1000 - Date.now()
    const timer = setTimeout(() => setGame(advanceGame(game)), Math.max(left, 0))

    return () => clearTimeout(timer)
  }, [running, leads, game, block.secondsPerItem, setGame])

  useEffect(() => {
    if (started && !review) firstInput.current?.focus({ preventScroll: true })
  }, [started, review, index])

  const advance = () => {
    play('pick', index)
    setGame(advanceGame(game))
  }

  const setGap = (itemId: string, gapId: string, value: string) =>
    onAnswer({ ...given, [itemId]: { ...(given[itemId] ?? {}), [gapId]: value } })

  return (
    <ExerciseShell
      type="speed_round"
      label={t.library.blocks.speedRound}
      prompt={running ? undefined : block.prompt}
      result={result}
    >
      {!started ? (
        <GameDoor
          count={block.items.length}
          seconds={block.secondsPerItem}
          label={t.library.blocks.speedStart}
          disabled={locked}
          onStart={() => setGame(startGame())}
          t={t}
        />
      ) : review || !item ? (
        <ol className="flex flex-col gap-2">
          {block.items.map((entry) => (
            <li
              key={entry.id}
              className={cn(tileClass(undefined), 'px-4 py-2 text-[1.0625rem] leading-[2.3]')}
            >
              {entry.segments.map((segment, position) =>
                segment.kind === 'text' ? (
                  <span key={position} className="whitespace-pre-wrap">
                    {segment.text}
                  </span>
                ) : (
                  <span
                    key={segment.id}
                    className={cn(
                      gapClass(
                        toneFor(result, `${entry.id}:${segment.id}`),
                        given[entry.id]?.[segment.id] ?? '',
                      ),
                      'inline-block min-w-[7ch]',
                    )}
                  >
                    {given[entry.id]?.[segment.id] || '\u00a0'}
                  </span>
                ),
              )}
            </li>
          ))}
        </ol>
      ) : (
        <div>
          <div className="flex items-center gap-4">
            <Pips total={block.items.length} index={index} />
            <Ring key={item.id} left={remaining} of={block.secondsPerItem} className="-mt-12" />
          </div>

          <p
            key={item.id}
            className="stage-step @2xl:text-2xl @2xl:leading-[2.2] my-4 text-xl font-medium leading-[2.2]"
          >
            {item.segments.map((segment, position) =>
              segment.kind === 'text' ? (
                <span key={position} className="whitespace-pre-wrap">
                  {segment.text}
                </span>
              ) : (
                <SharedField
                  // The item as well as the gap: gaps are numbered from g1 inside every
                  // item, so keying by the gap alone would hand the next item's box the
                  // same instance — and with it the last answer, sitting in a fresh gap.
                  key={`${item.id}:${segment.id}`}
                  ref={
                    position === item.segments.findIndex((s) => s.kind === 'gap')
                      ? firstInput
                      : undefined
                  }
                  value={given[item.id]?.[segment.id] ?? ''}
                  onValue={(next) => setGap(item.id, segment.id, next)}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter') advance()
                  }}
                  placeholder={segment.hint}
                  aria-label={segment.hint ?? t.library.blocks.fillGaps}
                  autoComplete="off"
                  autoCapitalize="none"
                  spellCheck={false}
                  style={gapWidth(given[item.id]?.[segment.id] ?? '', segment.hint)}
                  className={gapClass(undefined, given[item.id]?.[segment.id] ?? '')}
                />
              ),
            )}
          </p>

          <div className="flex justify-end">
            <Button type="button" onClick={advance} className={STAGE_BUTTON}>
              {index + 1 >= block.items.length
                ? t.library.blocks.speedDone
                : t.library.blocks.speedNext}
              <ArrowRightIcon />
            </Button>
          </div>
        </div>
      )}
    </ExerciseShell>
  )
}
