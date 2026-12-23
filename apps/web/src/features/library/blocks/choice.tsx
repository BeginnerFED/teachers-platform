'use client'

import { useEffect, useState } from 'react'
import { CheckIcon, PlayIcon, XIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { cn } from '@/lib/utils'
import type { Messages } from '@/messages'
import { STAGE_BUTTON } from '../stage/controls'
import { hue } from '../stage/palette'
import { Ring } from '../stage/ring'
import { play } from '../stage/sound'
import { ExerciseShell } from './shell'
import {
  advanceGame,
  IDLE_GAME,
  startGame,
  tileClass,
  timedGameShape,
  toneFor,
  useBlockState,
  useCountdown,
  type BlockProps,
  type TimedGame,
  type Tone,
} from './types'

/** Blocks where the answer is one of a set of things the author wrote down. */

const asArray = (answer: unknown): string[] =>
  Array.isArray(answer) ? answer.filter((v): v is string => typeof v === 'string') : []

const asMap = (answer: unknown): Record<string, unknown> =>
  answer !== null && typeof answer === 'object' && !Array.isArray(answer)
    ? (answer as Record<string, unknown>)
    : {}

/** A, B, C: how people name an answer to each other out loud. */
export const letterOf = (at: number) => String.fromCharCode(65 + (at % 26))

/** Two columns, but only where every answer is short enough to be one line of one. */
export const optionGrid = (texts: string[]) =>
  cn(
    'grid gap-2.5',
    texts.length % 2 === 0 && texts.every((text) => text.length <= 32) && '@2xl:grid-cols-2',
  )

/**
 * An answer that can be tapped, all of it: a phone is the hard case. Exported for the
 * editor, which draws the author's options as exactly these tiles.
 */
export function OptionRow({
  checked,
  tone,
  disabled,
  onSelect,
  control,
  children,
}: {
  checked: boolean
  tone: Tone
  disabled?: boolean
  onSelect: () => void
  control: React.ReactNode
  children: React.ReactNode
}) {
  return (
    <label
      data-disabled={disabled || undefined}
      data-tone={tone}
      className={cn(
        tileClass(tone, checked),
        tone && 'stage-mark-in',
        'relative flex min-h-14 cursor-pointer items-center gap-3.5 px-3 py-2.5 text-[1.0625rem] leading-snug',
        disabled && 'cursor-default',
      )}
      onClick={(event) => {
        // A tap on the padding, which on a phone is most of the row. The label would also
        // pass that click on to its control as it does any other, and a checkbox toggled
        // twice is left as it was — so the click is handled here and the pass stopped.
        if (!disabled && event.target === event.currentTarget) {
          event.preventDefault()
          onSelect()
        }
      }}
    >
      {control}
      <span className="min-w-0 flex-1">{children}</span>
    </label>
  )
}

/** The cap in front of an answer: its letter, until there is something better to say. */
export function KeyCap({
  letter,
  tone,
  ticked = false,
}: {
  letter: string
  tone?: Tone
  /** One of several answers that has been picked. */
  ticked?: boolean
}) {
  return (
    <span className="stage-key" aria-hidden>
      {tone === 'wrong' ? (
        <XIcon className="size-4" strokeWidth={3} />
      ) : tone === 'correct' || ticked ? (
        <CheckIcon className="size-4" strokeWidth={3} />
      ) : (
        letter
      )}
    </span>
  )
}

export function MultipleChoiceBlock({
  block,
  answer,
  onAnswer,
  result,
  locked,
  t,
}: BlockProps<'multiple_choice'>) {
  const chosen = asArray(answer)
  // Marked as one unit whether it takes one answer or several, so the whole block is
  // green or red rather than each option.
  const tone = toneFor(result, block.id)

  const toggle = (optionId: string) => {
    if (locked) return

    play('tap')
    if (block.multiple) {
      onAnswer(
        chosen.includes(optionId) ? chosen.filter((id) => id !== optionId) : [...chosen, optionId],
      )
    } else {
      onAnswer([optionId])
    }
  }

  return (
    <ExerciseShell
      type="multiple_choice"
      label={block.multiple ? t.library.blocks.selectMany : t.library.blocks.selectOne}
      prompt={block.prompt}
      result={result}
    >
      <div className={optionGrid(block.options.map((option) => option.text))}>
        {block.options.map((option, at) => {
          const checked = chosen.includes(option.id)
          const mark = checked ? tone : undefined

          return (
            <OptionRow
              key={option.id}
              checked={checked}
              tone={mark}
              disabled={locked}
              onSelect={() => toggle(option.id)}
              control={
                <>
                  <KeyCap letter={letterOf(at)} tone={mark} ticked={block.multiple && checked} />
                  {/* The control itself is the whole tile and drawn by none of it. */}
                  {block.multiple ? (
                    <Checkbox
                      checked={checked}
                      disabled={locked}
                      onCheckedChange={() => toggle(option.id)}
                      className="absolute inset-0 size-full cursor-[inherit] rounded-2xl opacity-0 disabled:opacity-0"
                    />
                  ) : (
                    <input
                      type="radio"
                      name={block.id}
                      checked={checked}
                      disabled={locked}
                      onChange={() => toggle(option.id)}
                      className="absolute inset-0 size-full cursor-[inherit] opacity-0"
                    />
                  )}
                </>
              }
            >
              {option.text}
            </OptionRow>
          )
        })}
      </div>
    </ExerciseShell>
  )
}

/**
 * A deck of claims, judged one at a time: the top card goes to the side it is sent to and
 * the next one comes up. What has been judged is listed underneath, where a change of mind
 * is one tap.
 */
export function TrueFalseBlock({
  block,
  answer,
  onAnswer,
  result,
  locked,
  t,
}: BlockProps<'true_false'>) {
  const given = asMap(answer)
  const waiting = block.statements.filter((statement) => typeof given[statement.id] !== 'boolean')
  const top = locked ? undefined : waiting[0]
  const listed = locked
    ? block.statements
    : block.statements.filter((statement) => typeof given[statement.id] === 'boolean')
  // The card on its way out. It has been answered already; only the eye is catching up.
  const [thrown, setThrown] = useState<{ id: string; text: string; value: boolean } | null>(null)

  const judge = (value: boolean) => {
    if (!top) return
    play('pick', listed.length)
    setThrown({ id: top.id, text: top.text, value })
    onAnswer({ ...given, [top.id]: value })
  }

  return (
    <ExerciseShell
      type="true_false"
      label={t.library.blocks.trueFalse}
      prompt={block.prompt}
      result={result}
    >
      {top ? (
        <div className={cn(listed.length > 0 && 'mb-5')}>
          <div className="relative">
            {waiting.length > 2 ? <span className="stage-under" data-depth="2" /> : null}
            {waiting.length > 1 ? <span className="stage-under" data-depth="1" /> : null}

            <div key={top.id} className="stage-claim stage-claim-up">
              <p className="@2xl:text-2xl text-balance text-xl font-semibold leading-snug">
                {top.text}
              </p>
              <span className="text-(--s-muted) text-sm font-medium tabular-nums" aria-hidden>
                {listed.length + 1}/{block.statements.length}
              </span>
            </div>

            {thrown ? (
              <div
                key={thrown.id}
                data-live-skip
                data-side={thrown.value ? 'left' : 'right'}
                className="stage-claim stage-thrown"
                aria-hidden
                onAnimationEnd={() => setThrown(null)}
              >
                <p className="@2xl:text-2xl text-balance text-xl font-semibold leading-snug">
                  {thrown.text}
                </p>
              </div>
            ) : null}
          </div>

          <div className="mt-6 grid grid-cols-2 gap-3">
            {([true, false] as const).map((value) => (
              <button
                key={String(value)}
                type="button"
                onClick={() => judge(value)}
                style={hue(value ? 1 : 0)}
                className="stage-piece flex h-14 items-center justify-center gap-2.5 text-[1.0625rem] font-semibold"
              >
                <span className="stage-dot" aria-hidden>
                  {value ? <CheckIcon strokeWidth={3.5} /> : <XIcon strokeWidth={3.5} />}
                </span>
                {value ? t.library.blocks.isTrue : t.library.blocks.isFalse}
              </button>
            ))}
          </div>
        </div>
      ) : null}

      {listed.length > 0 ? (
        <ul className="flex flex-col gap-2">
          {listed.map((statement) => {
            const value = given[statement.id]
            const tone = toneFor(result, statement.id)

            return (
              <li
                key={statement.id}
                data-tone={tone}
                className={cn(
                  tileClass(tone),
                  tone ? 'stage-mark-in' : 'stage-in',
                  'flex flex-wrap items-center justify-between gap-x-4 gap-y-2 py-2.5 pl-4 pr-2.5 leading-snug',
                )}
              >
                <span className="min-w-[12ch] flex-1">{statement.text}</span>

                <TrueOrFalse
                  value={typeof value === 'boolean' ? value : null}
                  disabled={locked}
                  onChange={(next) => {
                    play('tap')
                    onAnswer({ ...given, [statement.id]: next })
                  }}
                  t={t}
                />
              </li>
            )
          })}
        </ul>
      ) : null}
    </ExerciseShell>
  )
}

/** The two verdicts as one switch. The editor sets the right answer on the same one. */
export function TrueOrFalse({
  value,
  disabled,
  onChange,
  t,
}: {
  value: boolean | null
  disabled?: boolean
  onChange: (value: boolean) => void
  t: Messages
}) {
  return (
    <RadioGroup
      value={value === null ? '' : String(value)}
      onValueChange={(next) => !disabled && onChange(next === 'true')}
      disabled={disabled}
      className="stage-switch ml-auto flex w-auto gap-0.5"
    >
      {(['true', 'false'] as const).map((option) => (
        <label key={option} data-on={String(value) === option || undefined}>
          <RadioGroupItem
            value={option}
            className="absolute inset-0 size-full cursor-[inherit] rounded-full opacity-0 after:hidden disabled:opacity-0"
          />
          {option === 'true' ? t.library.blocks.isTrue : t.library.blocks.isFalse}
        </label>
      ))}
    </RadioGroup>
  )
}

/** How far a timed game has got: a pip per question, lit as they go by. */
export function Pips({ total, index }: { total: number; index: number }) {
  return (
    <span className="flex min-w-0 flex-1 gap-1.5" aria-hidden>
      {Array.from({ length: total }, (_, at) => (
        <span
          key={at}
          className="stage-pip"
          data-done={at < index || undefined}
          data-here={at === index || undefined}
        />
      ))}
    </span>
  )
}

/** The door to a timed game: what is coming, how long there is, and the way in. */
export function GameDoor({
  count,
  seconds,
  label,
  disabled,
  onStart,
  t,
}: {
  count: number
  seconds: number
  label: string
  disabled?: boolean
  onStart: () => void
  t: Messages
}) {
  return (
    <div className="flex flex-wrap items-center gap-x-6 gap-y-5">
      <Ring left={seconds} of={seconds} resting />
      {/* Never squeezed: when the row is short it is the button that goes to the next line. */}
      <dl className="grid flex-[1_0_auto] grid-cols-[auto_1fr] gap-x-3 gap-y-1 whitespace-nowrap text-[15px]">
        <dt className="text-(--s-muted)">{t.library.blocks.gameQuestions}</dt>
        <dd className="font-semibold tabular-nums">{count}</dd>
        <dt className="text-(--s-muted)">{t.library.blocks.gameEach}</dt>
        <dd className="font-semibold tabular-nums">
          {seconds} {t.library.blocks.seconds}
        </dd>
      </dl>
      <Button
        type="button"
        disabled={disabled}
        onClick={() => {
          play('start')
          onStart()
        }}
        className={STAGE_BUTTON}
      >
        <PlayIcon className="fill-current" />
        {label}
      </Button>
    </div>
  )
}

/**
 * The same questions as a multiple choice, one at a time and against a clock. Running out
 * of time moves on rather than blocking: the point of the format is pace.
 *
 * The clock is a moment in time — when the question came up — rather than a count that
 * ticks. That is what lets a room share it: every browser reads the same moment and draws
 * the same seconds left, and only the one that leads decides that time is up.
 */
export function QuizGameBlock({
  block,
  answer,
  onAnswer,
  result,
  locked,
  ui,
  onUi,
  leads = true,
  t,
}: BlockProps<'quiz_game'>) {
  const given = asMap(answer)
  const [game, setGame] = useBlockState<TimedGame>(ui, onUi, IDLE_GAME, timedGameShape)
  const { started, index } = game

  const question = block.questions[index]
  const finished = started && index >= block.questions.length
  const running = started && !finished && !locked
  const remaining = useCountdown(game, block.secondsPerQuestion, running)

  const advance = () => setGame(advanceGame(game))

  useEffect(() => {
    if (!running || !leads) return

    // Running out of time moves on, and that decision is taken inside the timer rather
    // than in the effect body: a setState in the body of an effect is a cascading render.
    // The timer is armed from the moment the question came up, so re-arming it on a
    // render costs nothing and drifts nowhere.
    const left = game.startedAt + block.secondsPerQuestion * 1000 - Date.now()
    const timer = setTimeout(() => setGame(advanceGame(game)), Math.max(left, 0))

    return () => clearTimeout(timer)
  }, [running, leads, game, block.secondsPerQuestion, setGame])

  // Once the step has been marked, showing the clock again would be nonsense.
  const showReview = Boolean(result) || locked

  return (
    <ExerciseShell
      type="quiz_game"
      label={t.library.blocks.quiz}
      prompt={started && !showReview ? undefined : block.prompt}
      result={result}
    >
      {showReview ? (
        <ol className="flex flex-col gap-2">
          {block.questions.map((item) => {
            const tone = toneFor(result, item.id)
            const picked = item.options.find((option) => option.id === given[item.id])

            return (
              <li
                key={item.id}
                data-tone={tone}
                className={cn(tileClass(tone), tone && 'stage-mark-in', 'px-4 py-3 leading-snug')}
              >
                <p className="text-[15px]">{item.prompt}</p>
                <p className="mt-1 text-[1.0625rem] font-semibold">{picked?.text ?? '—'}</p>
              </li>
            )
          })}
        </ol>
      ) : !started ? (
        <GameDoor
          count={block.questions.length}
          seconds={block.secondsPerQuestion}
          label={t.library.blocks.quizStart}
          onStart={() => setGame(startGame())}
          t={t}
        />
      ) : finished || !question ? (
        <GameOver t={t} />
      ) : (
        <div>
          <div className="flex items-center gap-4">
            <Pips total={block.questions.length} index={index} />
            <Ring
              key={question.id}
              left={remaining}
              of={block.secondsPerQuestion}
              className="-mt-12"
            />
          </div>

          <div key={question.id} className="stage-step mt-3">
            <p className="stage-type @2xl:text-[1.625rem] mb-5 max-w-[24em] text-balance text-xl font-semibold leading-snug">
              {question.prompt}
            </p>

            <div className="@lg:grid-cols-2 grid gap-3">
              {question.options.map((option, at) => (
                <button
                  key={option.id}
                  type="button"
                  style={hue(at)}
                  className="stage-answer"
                  onClick={() => {
                    play('pick', at)
                    onAnswer({ ...given, [question.id]: option.id })
                    advance()
                  }}
                >
                  <span className="stage-key" aria-hidden>
                    {letterOf(at)}
                  </span>
                  <span className="min-w-0 flex-1">{option.text}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </ExerciseShell>
  )
}

/** Every question has gone by. The marks are given with the rest of the step's. */
export function GameOver({ t }: { t: Messages }) {
  return (
    <p className="stage-pop flex items-center gap-3 text-[1.0625rem] font-semibold">
      <span className="stage-emblem" aria-hidden>
        <CheckIcon className="size-5" strokeWidth={3} />
      </span>
      {t.library.blocks.gameOver}
    </p>
  )
}
