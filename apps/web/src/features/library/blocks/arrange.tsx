'use client'

import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { ArrowLeftIcon, ArrowRightIcon, RotateCcwIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { CatFace } from '../stage/cat'
import { STAGE_LISTEN } from '../stage/controls'
import { useFly } from '../stage/flip'
import { basketHue, hue } from '../stage/palette'
import { SayButton } from '../stage/say-button'
import { isEnglish } from '../stage/script'
import { play } from '../stage/sound'
import { ExerciseShell } from './shell'
import {
  isBoolean,
  isNumber,
  shape,
  tileClass,
  toneFor,
  useBlockState,
  type BlockProps,
} from './types'

/**
 * Blocks answered by putting things in order or in groups.
 *
 * All of them work by tapping, and what is tapped travels to where it belongs. On a phone
 * a drag competes with the page's own scroll, and a tap target is usable with one thumb on
 * a bus, which is where a lot of homework actually happens.
 */

const asMap = (answer: unknown): Record<string, string> =>
  answer !== null && typeof answer === 'object' && !Array.isArray(answer)
    ? (answer as Record<string, string>)
    : {}

const asArray = (answer: unknown): string[] =>
  Array.isArray(answer) ? answer.filter((v): v is string => typeof v === 'string') : []

export function ResetButton({
  label,
  onClick,
  disabled,
}: {
  label: string
  onClick: () => void
  disabled?: boolean
}) {
  return (
    <Button
      type="button"
      variant="ghost"
      disabled={disabled}
      onClick={() => {
        play('drop')
        onClick()
      }}
      className={STAGE_LISTEN}
    >
      <RotateCcwIcon />
      {label}
    </Button>
  )
}

/* -------------------------------------------------------------------- matching --- */

/**
 * Which left holds each right-hand card, card by card. The answer stores text — the cards
 * arrive shuffled and carry no ids, and the grader compares text — so two lefts may both
 * hold "are" when two cards say it. Each claims the first card with its text that no left
 * before it has claimed, the way the sentence builder places a word used twice.
 */
export function claimCards(
  lefts: { id: string }[],
  rights: string[],
  given: Record<string, string>,
): (string | null)[] {
  const holders: (string | null)[] = rights.map(() => null)

  for (const left of lefts) {
    const text = given[left.id]
    if (text === undefined) continue

    const index = rights.findIndex((card, at) => card === text && holders[at] === null)
    if (index !== -1) holders[index] = left.id
  }

  return holders
}

/**
 * The answer once `leftId` takes card `index`. One card, one place: a card another left
 * holds moves here. Only that card, though — a second card with the same text is a card
 * of its own, and the left holding it keeps it.
 */
export function assignCard(
  lefts: { id: string }[],
  rights: string[],
  given: Record<string, string>,
  leftId: string,
  index: number,
): Record<string, string> {
  const text = rights[index]
  if (text === undefined) return given

  const holder = claimCards(lefts, rights, given)[index]
  const next = { ...given, [leftId]: text }
  if (holder && holder !== leftId) delete next[holder]

  return next
}

/** A slack wire between two points: it leaves the one and enters the other level. */
const wire = (x1: number, y1: number, x2: number, y2: number) => {
  const slack = Math.max(18, Math.abs(x2 - x1) * 0.55)

  return `M${x1} ${y1}C${x1 + slack} ${y1} ${x2 - slack} ${y2} ${x2} ${y2}`
}

/**
 * Lays every wire between the tiles it joins. Where those have come to rest only the
 * browser knows, so this is done after each paint, and whenever the width changes.
 */
function drawWires(root: HTMLElement | null) {
  if (!root) return
  const origin = root.getBoundingClientRect()

  for (const path of root.querySelectorAll<SVGPathElement>('path[data-from]')) {
    const from = root.querySelector(`[data-left="${CSS.escape(path.dataset.from ?? '')}"]`)
    const to = root.querySelector(`[data-card="${path.dataset.to}"]`)
    if (!from || !to) continue
    const a = from.getBoundingClientRect()
    const b = to.getBoundingClientRect()
    path.setAttribute(
      'd',
      wire(
        a.right - origin.x,
        a.top + a.height / 2 - origin.y,
        b.left - origin.x,
        b.top + b.height / 2 - origin.y,
      ),
    )
  }
}

/** Far enough that a hand meant to pull rather than to press. */
const PULL = 6

/**
 * How wide each side of the pairs is: as much more as it has more to say, and never so
 * narrow that its longest word breaks in two — unless both sides need half of a phone.
 */
function sides(lefts: string[], rights: string[]): string {
  const size = (texts: string[]) =>
    Math.sqrt(texts.reduce((sum, text) => sum + text.length, 0) / texts.length)
  const share = Math.min(6, Math.max(4.5, (11 * size(lefts)) / (size(lefts) + size(rights))))
  const room = (texts: string[]) => {
    const longest = Math.max(...texts.flatMap((text) => text.split(/[\s-]+/).map((w) => w.length)))
    return `min(calc(${longest}ch + 1.75rem), calc(50% - 0.875rem))`
  }

  return `minmax(${room(lefts)}, ${share}fr) minmax(${room(rights)}, ${11 - share}fr)`
}

/**
 * Two columns and the wires between them. The first word still on its own is live from the
 * start, so the quickest way through is to tap meanings; tapping another word makes that
 * one live instead. With a mouse a wire can be pulled out of a word and dropped on its
 * meaning, which is what everybody tries first.
 */
export function MatchingBlock({
  block,
  answer,
  onAnswer,
  result,
  locked,
  t,
}: BlockProps<'matching'>) {
  const given = asMap(answer)
  const holders = claimCards(block.lefts, block.rights, given)
  const [picked, setPicked] = useState<string | null>(null)
  const alone = block.lefts.find((left) => !holders.includes(left.id))?.id ?? null
  const live = locked ? null : (picked ?? alone)

  const board = useRef<HTMLDivElement>(null)
  const loose = useRef<SVGPathElement>(null)

  const join = (leftId: string, index: number) => {
    if (locked) return

    if (holders[index] === leftId) {
      const next = { ...given }
      delete next[leftId]
      play('drop')
      onAnswer(next)
      setPicked(leftId)
      return
    }

    play('pick', holders.filter(Boolean).length)
    onAnswer(assignCard(block.lefts, block.rights, given, leftId, index))
    setPicked(null)
  }

  const tapCard = (index: number) => {
    if (live) join(live, index)
    // Every word has its meaning: a meaning tapped now is a word about to be moved.
    else if (holders[index]) setPicked(holders[index])
  }

  useLayoutEffect(() => drawWires(board.current))
  useEffect(() => {
    if (!board.current) return
    const watch = new ResizeObserver(() => drawWires(board.current))
    watch.observe(board.current)

    return () => watch.disconnect()
  }, [])

  const pull = (event: React.PointerEvent, leftId: string) => {
    const root = board.current
    const line = loose.current
    if (locked || !root || !line || event.pointerType !== 'mouse' || event.button !== 0) return

    const at = { x: event.clientX, y: event.clientY }
    const start = event.currentTarget.getBoundingClientRect()
    let pulled = false

    const move = (next: PointerEvent) => {
      if (!pulled && Math.hypot(next.clientX - at.x, next.clientY - at.y) < PULL) return
      if (!pulled) {
        pulled = true
        setPicked(leftId)
      }
      const origin = root.getBoundingClientRect()
      line.setAttribute(
        'd',
        wire(
          start.right - origin.x,
          start.top + start.height / 2 - origin.y,
          next.clientX - origin.x,
          next.clientY - origin.y,
        ),
      )
    }
    const drop = (next: PointerEvent) => {
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', drop)
      window.removeEventListener('pointercancel', drop)
      line.setAttribute('d', '')
      if (!pulled || next.type === 'pointercancel') return

      const card = document
        .elementFromPoint(next.clientX, next.clientY)
        ?.closest<HTMLElement>('[data-card]')
      if (card && root.contains(card) && holders[Number(card.dataset.card)] !== leftId) {
        join(leftId, Number(card.dataset.card))
      }
    }

    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', drop)
    window.addEventListener('pointercancel', drop)
  }

  return (
    <ExerciseShell
      type="matching"
      label={t.library.blocks.matchPairs}
      prompt={block.prompt}
      hint={t.library.blocks.matchHint}
      result={result}
    >
      <div
        ref={board}
        style={{
          gridTemplateColumns: sides(
            block.lefts.map((left) => left.text),
            block.rights,
          ),
        }}
        className="@2xl:gap-x-24 @md:gap-x-9 relative grid items-center gap-x-7"
      >
        <svg className="stage-wires" aria-hidden>
          {holders.map((leftId, index) => {
            if (!leftId) return null
            const at = block.lefts.findIndex((left) => left.id === leftId)

            return (
              <path
                key={`${leftId}-${index}`}
                data-from={leftId}
                data-to={index}
                data-tone={toneFor(result, leftId)}
                pathLength={1}
                style={hue(at)}
              />
            )
          })}
          <path ref={loose} className="stage-wire-loose" />
        </svg>

        <ul className="flex flex-col gap-2.5">
          {block.lefts.map((left, at) => {
            const tone = toneFor(result, left.id)
            const joined = holders.includes(left.id)

            return (
              <li key={left.id}>
                <button
                  type="button"
                  data-left={left.id}
                  data-tone={tone}
                  disabled={locked}
                  aria-pressed={live === left.id}
                  onPointerDown={(event) => pull(event, left.id)}
                  onClick={() => {
                    play('tap')
                    setPicked(picked === left.id ? null : left.id)
                  }}
                  style={hue(at)}
                  className={cn(
                    tileClass(tone, live === left.id),
                    tone && 'stage-mark-in',
                    'stage-end min-h-13 wrap-anywhere @2xl:text-[1.0625rem] @md:px-3.5 flex w-full items-center px-3 py-2.5 text-left text-base font-semibold leading-snug',
                  )}
                  data-side="right"
                  data-joined={joined || undefined}
                >
                  {left.text}
                </button>
              </li>
            )
          })}
        </ul>

        <ul className="flex flex-col gap-2.5">
          {block.rights.map((text, index) => {
            const holder = holders[index] ?? null
            const at = holder ? block.lefts.findIndex((left) => left.id === holder) : 0
            const tone = holder ? toneFor(result, holder) : undefined

            return (
              // By place: two cards may carry the same text.
              <li key={index}>
                <button
                  type="button"
                  data-card={index}
                  disabled={locked}
                  onClick={() => tapCard(index)}
                  style={hue(at)}
                  className={cn(
                    tileClass(tone),
                    'stage-end min-h-13 wrap-anywhere @2xl:text-base @md:px-3.5 flex w-full items-center px-3 py-2.5 text-left text-[15px] leading-snug',
                  )}
                  data-side="left"
                  data-joined={holder ? true : undefined}
                >
                  {text}
                </button>
              </li>
            )
          })}
        </ul>
      </div>

      {!locked ? (
        <div className="mt-4 flex justify-end">
          <ResetButton
            label={t.library.blocks.reset}
            disabled={holders.every((holder) => !holder)}
            onClick={() => {
              onAnswer({})
              setPicked(null)
            }}
          />
        </div>
      ) : null}
    </ExerciseShell>
  )
}

/* ------------------------------------------------------------------ categorize --- */

/**
 * A pile and some baskets. The next thing on the pile is already in the hand, so sorting
 * is one tap each — on the basket — and the thing flies in.
 */
export function CategorizeBlock({
  block,
  answer,
  onAnswer,
  result,
  locked,
  t,
}: BlockProps<'categorize'>) {
  const given = asMap(answer)
  const [picked, setPicked] = useState<string | null>(null)
  const board = useRef<HTMLDivElement>(null)

  const pile = block.items.filter((item) => !given[item.id])
  const inHand = locked
    ? null
    : ((pile.some((item) => item.id === picked) ? picked : null) ?? pile[0]?.id ?? null)

  useFly(board, `${block.items.map((item) => given[item.id] ?? '').join('|')}`)

  const sort = (categoryId: string) => {
    if (!inHand) return
    play('pick', block.items.length - pile.length)
    onAnswer({ ...given, [inHand]: categoryId })
    setPicked(null)
  }

  return (
    <ExerciseShell
      type="categorize"
      label={t.library.blocks.categorise}
      prompt={block.prompt}
      hint={t.library.blocks.categoriseHint}
      result={result}
    >
      <div ref={board} className="flex flex-col gap-5">
        {pile.length > 0 ? (
          <ul className="flex flex-wrap items-center gap-2.5">
            {pile.map((item) => (
              <li key={item.id}>
                <button
                  type="button"
                  data-fly={item.id}
                  disabled={locked}
                  aria-pressed={inHand === item.id}
                  onClick={() => {
                    play('tap')
                    setPicked(item.id)
                  }}
                  className={cn(
                    'stage-piece px-4 py-2 text-base font-medium',
                    inHand === item.id && 'is-chosen',
                  )}
                >
                  {item.text}
                </button>
              </li>
            ))}
          </ul>
        ) : null}

        <div
          className={cn(
            '@lg:grid-cols-2 grid gap-3',
            block.categories.length % 3 === 0 && '@2xl:grid-cols-3',
          )}
        >
          {block.categories.map((category, at) => (
            <div
              key={category.id}
              style={basketHue(at)}
              data-open={inHand ? true : undefined}
              className="stage-basket"
            >
              <button
                type="button"
                disabled={!inHand}
                onClick={() => sort(category.id)}
                className="stage-basket-lid"
              >
                {category.label}
              </button>

              <ul className="pointer-events-none relative flex flex-wrap content-start gap-2 p-3">
                {block.items
                  .filter((item) => given[item.id] === category.id)
                  .map((item) => {
                    const tone = toneFor(result, item.id)

                    return (
                      <li key={item.id}>
                        <button
                          type="button"
                          data-fly={item.id}
                          data-tone={tone}
                          disabled={locked}
                          onClick={() => {
                            // Tapping a placed word takes it back out, which is how you fix
                            // a mistake without a reset that throws away everything.
                            const next = { ...given }
                            delete next[item.id]
                            play('drop')
                            onAnswer(next)
                            setPicked(item.id)
                          }}
                          className={cn(
                            'stage-piece pointer-events-auto px-3 py-1.5 text-[15px] font-medium',
                            tone && `stage-mark-in is-${tone}`,
                          )}
                        >
                          {item.text}
                        </button>
                      </li>
                    )
                  })}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </ExerciseShell>
  )
}

/* ------------------------------------------------------------ sentence builder --- */

export function SentenceBuilderBlock({
  block,
  answer,
  onAnswer,
  result,
  locked,
  t,
}: BlockProps<'sentence_builder'>) {
  const built = asArray(answer)
  const tone = toneFor(result, block.id)
  const board = useRef<HTMLDivElement>(null)

  // Positional, not by value: "the" can legitimately appear twice, and matching by text
  // would grey out both the moment one is used.
  const used: number[] = []
  for (const token of built) {
    const index = block.tokens.findIndex(
      (candidate, position) => candidate === token && !used.includes(position),
    )
    used.push(index)
  }

  useFly(board, used.join('.'))

  return (
    <ExerciseShell
      type="sentence_builder"
      label={t.library.blocks.buildSentence}
      prompt={block.prompt}
      hint={t.library.blocks.buildHint}
      result={result}
    >
      <div ref={board}>
        <div
          data-tone={tone}
          className={cn(
            'stage-slot flex min-h-[4.5rem] flex-wrap items-center gap-2 p-3',
            tone && `stage-mark-in is-${tone}`,
          )}
        >
          {built.map((token, index) => (
            <button
              key={used[index] === -1 ? `?${index}` : used[index]}
              type="button"
              data-fly={used[index]}
              disabled={locked}
              onClick={() => {
                play('drop')
                onAnswer(built.filter((_, position) => position !== index))
              }}
              className="stage-piece px-3.5 py-2 text-[1.0625rem] font-medium"
            >
              {token}
            </button>
          ))}

          {/* Heard whole, a sentence in the wrong order gives itself away. */}
          {built.length > 2 && isEnglish(built.join(' ')) ? (
            <SayButton id={block.id} text={built.join(' ')} t={t} className="ml-auto" />
          ) : null}
        </div>

        <ul className="mt-4 flex flex-wrap gap-2">
          {block.tokens.map((token, index) => {
            const gone = used.includes(index)

            return (
              <li key={index}>
                <button
                  type="button"
                  data-fly={gone ? undefined : index}
                  disabled={locked || gone}
                  onClick={() => {
                    play('pick', built.length)
                    onAnswer([...built, token])
                  }}
                  className={cn(
                    'stage-piece px-3.5 py-2 text-[1.0625rem] font-medium',
                    gone && 'is-gone',
                  )}
                >
                  {token}
                </button>
              </li>
            )
          })}
        </ul>
      </div>
    </ExerciseShell>
  )
}

/* ------------------------------------------------------------------ flashcards --- */

type Deck = { index: number; flipped: boolean }
const deckShape = shape<Deck>({ index: isNumber, flipped: isBoolean })

/** How far a thumb has to travel for it to have been a swipe. */
const SWIPE = 44

/**
 * Practice rather than assessment: it carries no marks, so it asks for no answer. Which
 * card is up, and which side, is the deck's state — the room's, in a live lesson, so a
 * card the teacher turns is turned for everyone.
 */
export function FlashcardsBlock({ block, ui, onUi, t }: BlockProps<'flashcards'>) {
  const [deck, setDeck] = useBlockState<Deck>(ui, onUi, { index: 0, flipped: false }, deckShape)
  const total = block.cards.length
  const index = ((deck.index % total) + total) % total
  const flipped = deck.flipped
  const touch = useRef<{ x: number; y: number } | null>(null)
  // Which way the deck is going, so the next card comes in from the right side of it.
  const [back, setBack] = useState(false)

  const card = block.cards[index]
  if (!card) return null

  const turn = () => {
    play('flip')
    setDeck({ index, flipped: !flipped })
  }
  const move = (delta: number) => {
    play('tap')
    setBack(delta < 0)
    setDeck({ index: (index + delta + total) % total, flipped: false })
  }

  return (
    <ExerciseShell type="flashcards" label={t.library.blocks.flashcards} prompt={block.prompt}>
      <div className="mx-auto max-w-[34rem]">
        <div
          className="stage-pack relative touch-pan-y"
          onTouchStart={(event) => {
            const finger = event.touches[0]
            touch.current = finger ? { x: finger.clientX, y: finger.clientY } : null
          }}
          onTouchEnd={(event) => {
            const finger = event.changedTouches[0]
            const from = touch.current
            touch.current = null
            if (!finger || !from) return
            const dx = finger.clientX - from.x
            if (Math.abs(dx) < SWIPE || Math.abs(dx) < Math.abs(finger.clientY - from.y)) return
            // A swipe is not also a tap on whatever it started on.
            event.preventDefault()
            move(dx < 0 ? 1 : -1)
          }}
        >
          {total > 2 ? <span className="stage-under" data-depth="2" /> : null}
          {total > 1 ? <span className="stage-under" data-depth="1" /> : null}

          <div key={index} data-back={back || undefined} className="stage-flash">
            <button
              type="button"
              onClick={turn}
              aria-label={t.library.blocks.flip}
              className="absolute inset-0 cursor-pointer rounded-3xl outline-none"
            />
            <div className="stage-turn" data-flipped={flipped || undefined}>
              <div className="stage-side on-glow" inert={flipped}>
                <CardWords text={card.front} id={`${block.id}:${index}:front`} t={t} />
              </div>
              <div className="stage-side stage-side-back on-deep" inert={!flipped}>
                <CardWords
                  text={card.back}
                  hint={card.hint}
                  id={`${block.id}:${index}:back`}
                  t={t}
                />
              </div>
            </div>
          </div>
        </div>

        <div className="mt-9 flex items-center justify-between gap-3">
          <CardButton label={t.library.player.previous} onClick={() => move(-1)} back />
          <p className="text-(--s-muted) text-[15px] tabular-nums" aria-live="polite">
            {t.library.blocks.card} {index + 1} / {total}
          </p>
          <CardButton label={t.library.player.next} onClick={() => move(1)} />
        </div>
      </div>
    </ExerciseShell>
  )
}

/** One face of a card: the bigger the fewer letters there are on it. */
function CardWords({
  id,
  text,
  hint,
  t,
}: {
  id: string
  text: string
  hint?: string
  t: BlockProps<'flashcards'>['t']
}) {
  return (
    <>
      <span
        className={cn(
          'wrap-anywhere text-balance font-semibold',
          text.length <= 24
            ? 'stage-type @2xl:text-[2rem] text-2xl leading-tight'
            : text.length <= 60
              ? '@2xl:text-2xl text-xl leading-snug'
              : 'text-lg leading-snug',
        )}
      >
        {text}
      </span>
      {hint ? <span className="text-(--s-muted) max-w-[34ch] text-[15px]">{hint}</span> : null}
      <SayButton id={id} text={text} t={t} />
      <CatFace className="stage-pip-cat" />
      <CatFace className="stage-pip-cat" />
    </>
  )
}

function CardButton({
  label,
  onClick,
  back = false,
}: {
  label: string
  onClick: () => void
  back?: boolean
}) {
  return (
    <button type="button" aria-label={label} onClick={onClick} className="stage-say size-12">
      {back ? <ArrowLeftIcon className="size-5" /> : <ArrowRightIcon className="size-5" />}
    </button>
  )
}
