'use client'

import Link from 'next/link'
import { useCallback, useEffect, useMemo, useRef, useState, useTransition } from 'react'
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  Loader2Icon,
  Maximize2Icon,
  Minimize2Icon,
  RotateCcwIcon,
  Volume2Icon,
  VolumeXIcon,
} from 'lucide-react'
import {
  GRADED_BLOCK_TYPES,
  hashString,
  worldFor,
  type StepCheckResult,
  type StudentBlock,
  type StudentMaterial,
} from '@tp/shared'
import { Button } from '@/components/ui/button'
import { unbroken } from '@/lib/format'
import { cn } from '@/lib/utils'
import type { Messages } from '@/messages'
import { checkStep } from '../actions'
import { BlockRenderer } from '../blocks/block-renderer'
import { isDealt } from '../blocks/presentation'
import { Cat } from '../stage/cat'
import { Confetti } from '../stage/confetti'
import { STAGE_BUTTON, STAGE_QUIET, STAGE_TOOL } from '../stage/controls'
import { Cover, Finale } from '../stage/cover'
import { stageFont } from '../stage/font'
import { Scene, seedFor } from '../stage/scene'
import { peopleIn } from '../stage/script'
import { play, useSoundSetting } from '../stage/sound'
import { hush } from '../stage/voice'

const GRADED = new Set<string>(GRADED_BLOCK_TYPES)

type StepAnswers = Record<string, unknown>
type StepUi = Record<string, unknown>
/** The opening picture, a step of the lesson, or its end. */
type Phase = 'cover' | 'step' | 'finale'

/**
 * One step at a time, because that is what a lesson is: a sequence, not a page. The step
 * is the unit of attention — everything on it is meant to be seen together, and what comes
 * next is meant not to be seen yet.
 *
 * It happens somewhere. Over every step is a picture of a place taken from the lesson's own
 * words — see `worlds.ts` — and the place keeps the score: a floor of the hotel lights up
 * for each step, and by the last one the sun is over the roof.
 *
 * Marking is a round trip. The answer key never reaches this component, which is the point:
 * a student with the developer tools open sees the questions and nothing else.
 *
 * The same player serves four occasions. Opened from the library it remembers nothing.
 * Opened as homework it is handed what the student answered so far and told whom to tell
 * about each step; the last page hands the work in instead of leaving. Opened by the
 * teacher afterwards it is read-only: every answer locked, every mark shown. Opened in a
 * live lesson it owns nothing at all — the step, the answers, the marks and the state of
 * every block are handed to it from the room's shared board, and every change goes back
 * there.
 */
export function MaterialPlayer({
  material,
  backHref,
  onExit,
  initialAnswers,
  initialResults,
  answers: controlledAnswers,
  onAnswer,
  results: controlledResults,
  ui,
  onUi,
  leads = true,
  onCheck,
  onLeaveStep,
  submit,
  handedIn = false,
  readOnly = false,
  disabled = false,
  reviewed = false,
  compactHeader = false,
  index: controlledIndex,
  onIndexChange,
  canNavigate = true,
  canCheck = true,
  canFinish = true,
  t,
}: {
  material: StudentMaterial
  /** Where "finish" goes when the player is a page of its own. */
  backHref?: string
  /** What "finish" does when the player is opened on top of the editor. */
  onExit?: () => void
  /** Answers already given, by step then by block, when the player keeps them itself. */
  initialAnswers?: Record<string, StepAnswers>
  /** Marks already earned, for the steps that were checked, when the player keeps them itself. */
  initialResults?: Record<string, StepCheckResult>
  /** The answers, when something outside — a live lesson — keeps them. */
  answers?: Record<string, StepAnswers>
  /** Told of every answer, when something outside keeps them. */
  onAnswer?: (stepId: string, blockId: string, value: unknown) => void
  /** The marks, when something outside keeps them. */
  results?: Record<string, StepCheckResult>
  /** The state of every block that is not an answer, by step then by block, when shared. */
  ui?: Record<string, StepUi>
  /** Told of every change to a block's own state, when shared. */
  onUi?: (stepId: string, blockId: string, value: unknown) => void
  /** Whether this browser drives the clocks in timed games. */
  leads?: boolean
  /** Marks a step. The library's stateless check unless the caller has somewhere to record it. */
  onCheck?: (
    stepId: string,
    answers: StepAnswers,
  ) => Promise<{ result: StepCheckResult | null; error: string | null }>
  /** A step left before being checked. What was typed there should not be lost. */
  onLeaveStep?: (stepId: string, answers: StepAnswers) => void
  /** On the last step, hand the work in rather than leave. */
  submit?: { label: string; pending: boolean; onSubmit: () => void }
  /** The work was handed in on this page a moment ago: it opens on the end of the lesson. */
  handedIn?: boolean
  /** Nothing can be answered or checked; everything can be seen. */
  readOnly?: boolean
  /** Temporarily lock interaction while homework finishes saving and submitting. */
  disabled?: boolean
  /** The teacher has finished reviewing the homework's written answers. */
  reviewed?: boolean
  /** The page already has a heading for this lesson: show the step, not the title again. */
  compactHeader?: boolean
  /** Which step to show, when something outside — a live lesson — decides that. */
  index?: number
  /** Told when the reader moves, so a live lesson can carry everyone else along. */
  onIndexChange?: (index: number) => void
  /** Whether the reader may move between steps at all. A guest in a live lesson may not. */
  canNavigate?: boolean
  /**
   * Whether the reader may have the step marked. In a live lesson that locks everybody's
   * answers, so it is the host's call.
   */
  canCheck?: boolean
  /** Whether the last step offers a way out. A guest in a live lesson has none to take. */
  canFinish?: boolean
  t: Messages
}) {
  const [ownIndex, setOwnIndex] = useState(0)
  // Driven from outside when a live lesson says so; otherwise the reader's own.
  const controlled = controlledIndex !== undefined
  const index = controlledIndex ?? ownIndex
  const top = useRef<HTMLDivElement>(null)
  const previousStepIndex = useRef(index)
  const [ownAnswers, setOwnAnswers] = useState<Record<string, StepAnswers>>(initialAnswers ?? {})
  const [ownResults, setOwnResults] = useState<Record<string, StepCheckResult>>(
    initialResults ?? {},
  )
  const answers = controlledAnswers ?? ownAnswers
  const results = controlledResults ?? ownResults
  const [failed, setFailed] = useState(false)
  const [checking, startChecking] = useTransition()
  const [sound, toggleSound] = useSoundSetting()
  const [wide, setWide] = useState(false)

  const world = useMemo(() => worldFor(material), [material])
  const seed = seedFor(material.id)
  const people = useMemo(() => peopleIn(material), [material])

  // A lesson opens on its cover, once, and only to somebody who is about to do it: work
  // already begun, work being read, and a room somebody else is leading all go straight in.
  const [phase, setPhase] = useState<Phase>(() =>
    handedIn
      ? 'finale'
      : !controlled &&
          !readOnly &&
          material.steps.length > 0 &&
          Object.keys(answers).length === 0 &&
          Object.keys(results).length === 0
        ? 'cover'
        : 'step',
  )
  // The sheet is drawn up over the picture when somebody opens the lesson, not when a page
  // that was already in the middle of it is.
  const [openedOn] = useState(phase)

  useEffect(() => {
    if (handedIn) play('finish')
  }, [handedIn])

  // The scene is keyed by step, so this ref runs when the page changes. Set the direction
  // during the commit: the new scene then gets the right entrance before its first paint,
  // including when a live host turns the page for everybody else.
  const setStepScene = useCallback(
    (node: HTMLDivElement | null) => {
      if (!node) return
      node.dataset.direction = index < previousStepIndex.current ? 'backward' : 'forward'
      previousStepIndex.current = index
    },
    [index],
  )

  // A step turned from outside starts at the top too. Not on arrival: the page the player
  // sits in has its own heading, and jumping past it on the first paint would be rude.
  const arrived = useRef(false)
  useEffect(() => {
    if (!controlled) return
    if (!arrived.current) {
      arrived.current = true
      return
    }
    top.current?.scrollIntoView({ block: 'start', behavior: prefersStill() ? 'auto' : 'smooth' })
  }, [controlled, index])

  // The page has moved on: whoever was reading the last one aloud has stopped.
  useEffect(() => hush, [index, phase])

  // Leaving full screen with Escape is leaving it, whoever noticed first.
  useEffect(() => {
    if (!wide) return

    const onChange = () => {
      if (!document.fullscreenElement) setWide(false)
    }
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !document.fullscreenElement) setWide(false)
    }
    document.addEventListener('fullscreenchange', onChange)
    document.addEventListener('keydown', onKey)
    document.documentElement.style.overflow = 'hidden'

    return () => {
      document.removeEventListener('fullscreenchange', onChange)
      document.removeEventListener('keydown', onKey)
      document.documentElement.style.overflow = ''
    }
  }, [wide])

  const step = material.steps[index]
  const total = material.steps.length
  const last = index === total - 1
  const result = step ? results[step.id] : undefined

  // The learner sees correctness, not a hidden point calculation. Derive the summary from
  // the same per-answer checks that are visible beside each exercise.
  const blockResults = result ? Object.values(result.byBlock) : []
  const automaticResults = blockResults.filter((blockResult) => !blockResult.manual)
  const hasAutomaticResults = automaticResults.length > 0
  const allRight =
    hasAutomaticResults &&
    automaticResults.every((blockResult) => Object.values(blockResult.parts).every(Boolean))
  const awaitsTeacher = blockResults.some((blockResult) => blockResult.manual)

  // Whether the marks on this step arrived while somebody was looking at it. Only that is a
  // moment; a step that was marked last week is just a marked step.
  const marked = Boolean(result)
  const [watch, setWatch] = useState({ stepId: step?.id, marked, now: false })
  if (watch.stepId !== step?.id || watch.marked !== marked) {
    setWatch({ stepId: step?.id, marked, now: watch.stepId === step?.id && marked })
  }
  const justMarked = watch.now && hasAutomaticResults
  useEffect(() => {
    if (justMarked) play(allRight ? 'right' : 'wrong')
  }, [justMarked, allRight])

  // The way out, in whichever form this player was given one.
  const exit = (
    label: string,
    variant: 'default' | 'outline' = 'outline',
    className: string = STAGE_BUTTON,
  ) =>
    onExit ? (
      <Button type="button" variant={variant} onClick={onExit} className={className}>
        {label}
      </Button>
    ) : (
      <Button asChild variant={variant} className={className}>
        <Link href={backHref ?? '/library'}>{label}</Link>
      </Button>
    )

  if (!step) {
    return (
      <div className="mx-auto flex max-w-2xl flex-col items-center gap-4 py-16 text-center">
        <p className="text-muted-foreground text-sm">{t.library.detail.noSteps}</p>
        {exit(t.library.player.exit)}
      </div>
    )
  }

  const stepAnswers = answers[step.id] ?? {}
  const stepUi = ui?.[step.id]
  const markable = step.blocks.some((block) => GRADED.has(block.type))
  const locked = readOnly || disabled || checking || Boolean(result)

  const setAnswer = (blockId: string, value: unknown) => {
    if (onAnswer) {
      onAnswer(step.id, blockId, value)
      return
    }

    setOwnAnswers((current) => ({
      ...current,
      [step.id]: { ...(current[step.id] ?? {}), [blockId]: value },
    }))
  }

  const check = () =>
    startChecking(async () => {
      setFailed(false)
      const mark = onCheck ?? ((stepId, given) => checkStep(material.id, stepId, given))
      const { result: graded, error } = await mark(step.id, stepAnswers)

      // No marks and no error is a homework check whose answer gave way to another device's:
      // the page that keeps the answers has already said so, and nothing here failed.
      if (error || !graded) {
        setFailed(Boolean(error))
        return
      }

      // Kept here unless somebody outside keeps the marks, in which case they arrive
      // from there — for everyone at once.
      if (!controlledResults) setOwnResults((current) => ({ ...current, [step.id]: graded }))
    })

  // A new page starts at the top. Landing halfway down the next exercise because the last
  // one was long is disorienting in a way nobody reports but everybody feels. Scrolled by
  // element rather than by window, so it works inside an overlay too.
  const toTop = () => top.current?.scrollIntoView({ block: 'start' })

  const goTo = (target: number) => {
    // Leaving a step with unchecked answers on it: tell whoever is keeping them.
    if (!result && !readOnly && Object.keys(stepAnswers).length > 0) {
      onLeaveStep?.(step.id, stepAnswers)
    }

    const next = Math.min(Math.max(target, 0), total - 1)
    play('turn')
    setFailed(false)
    if (!controlled) {
      setOwnIndex(next)
      toTop()
    }
    onIndexChange?.(next)
  }

  const start = () => {
    play('start')
    setPhase('step')
    toTop()
  }

  const finish = () => {
    play('finish')
    setPhase('finale')
    toTop()
  }

  const again = () => {
    play('start')
    setOwnAnswers({})
    setOwnResults({})
    setOwnIndex(0)
    setPhase('step')
    toTop()
  }

  /** The first thing on the page that is not right, brought to the middle of it. */
  const showMistake = () => {
    const wrong = step.blocks.find((block) => {
      const mark = result?.byBlock[block.id]
      return mark && !mark.manual && !Object.values(mark.parts).every(Boolean)
    })
    if (!wrong) return

    top.current
      ?.querySelector(`[data-block-id="${CSS.escape(wrong.id)}"]`)
      ?.scrollIntoView({ block: 'center', behavior: prefersStill() ? 'auto' : 'smooth' })
  }

  const toggleWide = () => {
    if (wide) {
      setWide(false)
      if (document.fullscreenElement) void document.exitFullscreen().catch(() => {})
      return
    }
    setWide(true)
    // The page fills the window either way; the browser's own frame goes too if it may.
    void document.documentElement.requestFullscreen?.().catch(() => {})
  }

  // Handing in is the one action that must not be a reflex: it is offered plainly only
  // once the step in front of the student is marked or has nothing to mark.
  const settled = Boolean(result) || !markable
  const checkable = markable && !result && !readOnly && canCheck
  // Homework is marked once and for good, and on the pages before this one the same corner
  // said "next": a page nobody has touched cannot be marked by a thumb in a rhythm.
  const untouched = Boolean(submit) && Object.keys(stepAnswers).length === 0
  // Waiting for the teacher is said where the marks would have been.
  const waiting = Boolean(result) && awaitsTeacher && !readOnly
  const verdict = !hasAutomaticResults ? undefined : allRight ? 'right' : 'nearly'
  // The same words for the same step on every screen in the room, and not the same words
  // on every step.
  const praise = t.library.stage.praise
  const cheer = praise[hashString(step.id) % praise.length] ?? t.library.player.allCorrect

  // On a phone the last page has two long buttons and the way back: they share the row.
  const pairButton = cn(STAGE_BUTTON, '@max-lg:grow @max-lg:px-3')
  const endButton = checkable ? pairButton : STAGE_BUTTON

  // A player inside a dialog or a live room is already where it belongs.
  const canWiden = !onExit && !controlled
  // Only somebody playing for themselves is shown the end: homework is handed in, a room is
  // closed, and work being read is only being read.
  const celebrates = !controlled && !readOnly && !submit
  const party = phase === 'finale' ? 'finale' : justMarked && allRight ? step.id : null

  return (
    <div
      ref={top}
      data-world={world}
      data-phase={phase}
      data-wide={wide || undefined}
      className={cn(stageFont.variable, 'lesson-stage w-full scroll-mt-4')}
    >
      <Scene world={world} seed={seed} total={total} index={index} phase={phase} />

      <div className="stage-top">
        <Marks
          material={material}
          index={index}
          phase={phase}
          results={results}
          onPick={canNavigate && phase === 'step' && !disabled ? goTo : undefined}
          t={t}
        />

        <div className="flex shrink-0 gap-1.5">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={toggleSound}
            aria-label={sound ? t.library.stage.soundOff : t.library.stage.soundOn}
            title={sound ? t.library.stage.soundOff : t.library.stage.soundOn}
            className={STAGE_TOOL}
          >
            {sound ? <Volume2Icon /> : <VolumeXIcon />}
          </Button>
          {canWiden ? (
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={toggleWide}
              aria-label={wide ? t.library.stage.narrow : t.library.stage.widen}
              title={wide ? t.library.stage.narrow : t.library.stage.widen}
              className={STAGE_TOOL}
            >
              {wide ? <Minimize2Icon /> : <Maximize2Icon />}
            </Button>
          ) : null}
        </div>
      </div>

      {party ? (
        <div className="stage-party" aria-hidden>
          <Confetti key={party} big={phase === 'finale'} />
        </div>
      ) : null}

      <div
        key={phase}
        className="stage-sheet"
        data-phase={phase}
        data-drawn={phase !== openedOn || undefined}
      >
        <div className="@2xl:px-8 @2xl:pt-9 mx-auto w-full max-w-[49rem] px-4 pb-10 pt-7">
          {phase === 'cover' ? (
            <Cover lesson={material} people={people} onStart={start} t={t} />
          ) : phase === 'finale' ? (
            <Finale
              title={handedIn ? t.library.stage.handedIn : t.library.stage.finished}
              body={handedIn ? t.library.stage.handedInBody : t.library.stage.endings[world]}
              people={people}
            >
              {handedIn ? (
                <Button type="button" variant="outline" onClick={start} className={STAGE_BUTTON}>
                  {t.library.stage.seeAnswers}
                </Button>
              ) : (
                <Button type="button" variant="outline" onClick={again} className={STAGE_BUTTON}>
                  <RotateCcwIcon />
                  {t.library.stage.again}
                </Button>
              )}
              {exit(t.library.player.finish, 'default')}
            </Finale>
          ) : (
            <div
              key={step.id}
              ref={setStepScene}
              data-direction="forward"
              className="stage-step flex flex-col gap-6"
            >
              {/* The page around a live lesson or homework is already headed by the lesson. */}
              {compactHeader ? null : <h1 className="sr-only">{material.title}</h1>}
              {step.title ? (
                <h2 className="stage-title @2xl:text-[2.125rem] text-[1.625rem] leading-[1.15]">
                  {unbroken(step.title)}
                </h2>
              ) : null}

              <div className="flex flex-col gap-5">
                {arrange(step.blocks).map((group) => (
                  <div
                    key={group[0]?.id}
                    className={group.length > 1 ? '@2xl:grid-cols-2 grid gap-4' : 'contents'}
                  >
                    {/* Each block is named in the DOM, so a live lesson can say where somebody
                        is looking, typing or selecting in terms every screen understands. */}
                    {group.map((block) => (
                      <div key={block.id} data-block-id={block.id}>
                        <BlockRenderer
                          block={block}
                          answer={stepAnswers[block.id]}
                          onAnswer={(value) => setAnswer(block.id, value)}
                          result={result?.byBlock[block.id]}
                          // Locked once checked: changing an answer after its correctness
                          // appears would make the saved review disagree with the work shown
                          // on screen.
                          locked={locked}
                          reviewed={reviewed}
                          ui={stepUi?.[block.id]}
                          onUi={onUi ? (value) => onUi(step.id, block.id, value) : undefined}
                          leads={leads}
                          t={t}
                        />
                      </div>
                    ))}
                  </div>
                ))}
              </div>

              {failed && !result ? (
                <p role="alert" className="stage-pop on-alarm rounded-2xl px-4 py-3 text-[15px]">
                  {t.library.player.checkFailed}
                </p>
              ) : null}
            </div>
          )}
        </div>
      </div>

      {/* Sticky, because a long step would otherwise put the only way forward below the
          fold of a phone — and a lesson you have to scroll to leave is a lesson people
          leave by closing the tab. */}
      {phase === 'step' ? (
        <footer className="stage-bar" data-verdict={verdict}>
          {verdict ? (
            <div key={`${step.id}-${verdict}`} className="stage-cat" aria-hidden>
              <Cat
                mood={verdict === 'right' ? 'pleased' : 'curious'}
                className={cn('h-full w-auto', justMarked && 'stage-peek')}
              />
            </div>
          ) : null}

          <div className="@2xl:px-8 mx-auto flex w-full max-w-[49rem] flex-wrap items-center gap-x-3 gap-y-2.5 px-4 py-3">
            {/* Somebody who does not turn the pages has nothing on this side. */}
            {canNavigate ? (
              <Button
                type="button"
                variant="ghost"
                aria-label={t.library.player.previous}
                disabled={disabled || index === 0}
                onClick={() => goTo(index - 1)}
                className={cn(STAGE_QUIET, '-ml-2 pl-2.5 pr-4')}
              >
                <ChevronLeftIcon />
                <span className="@max-lg:sr-only">{t.library.player.previous}</span>
              </Button>
            ) : null}

            <div
              role="status"
              aria-live="polite"
              className={cn(
                'min-w-0 flex-1 text-[15px] leading-snug',
                // On a phone what is said comes first, on a line of its own, and silence
                // takes no room from the buttons.
                verdict || waiting ? '@max-lg:order-first @max-lg:basis-full' : '@max-lg:absolute',
                verdict && '@max-lg:pr-16',
              )}
            >
              {verdict ? (
                <p key={verdict} className={cn('font-semibold', justMarked && 'stage-pop')}>
                  {verdict === 'right' ? cheer : t.library.stage.nearly}
                </p>
              ) : null}
              {waiting ? (
                <p className="text-sm opacity-80">{t.library.player.awaitingTeacher}</p>
              ) : null}
            </div>

            <div className="@max-lg:min-w-0 @max-lg:flex-1 @max-lg:flex-wrap ml-auto flex items-center justify-end gap-2">
              {verdict === 'nearly' ? (
                <Button
                  type="button"
                  variant="ghost"
                  onClick={showMistake}
                  aria-label={t.library.stage.mistakes}
                  className={STAGE_QUIET}
                >
                  {/* Two words more than a phone has room for beside the way on. */}
                  <span className="@max-lg:hidden">{t.library.stage.mistakes}</span>
                  <span className="@lg:hidden">{t.library.stage.mistakesShort}</span>
                </Button>
              ) : null}

              {checkable ? (
                <Button
                  type="button"
                  disabled={disabled || checking || untouched}
                  onClick={check}
                  className={last ? pairButton : STAGE_BUTTON}
                >
                  {checking ? <Loader2Icon className="animate-spin" /> : null}
                  {checking ? t.library.player.checking : t.library.player.check}
                </Button>
              ) : null}

              {!canNavigate ? null : last ? (
                !canFinish ? null : submit && !readOnly ? (
                  <Button
                    type="button"
                    variant={settled ? 'default' : 'outline'}
                    disabled={disabled || submit.pending || checking}
                    onClick={() => {
                      if (!result && Object.keys(stepAnswers).length > 0) {
                        onLeaveStep?.(step.id, stepAnswers)
                      }
                      submit.onSubmit()
                    }}
                    className={endButton}
                  >
                    {submit.pending ? <Loader2Icon className="animate-spin" /> : null}
                    {submit.label}
                  </Button>
                ) : celebrates ? (
                  <Button
                    type="button"
                    variant={settled ? 'default' : 'outline'}
                    onClick={finish}
                    className={endButton}
                  >
                    {t.library.player.finish}
                  </Button>
                ) : (
                  exit(t.library.player.finish, settled ? 'default' : 'outline', endButton)
                )
              ) : (
                <Button
                  type="button"
                  variant={settled ? 'default' : 'outline'}
                  onClick={() => goTo(index + 1)}
                  disabled={disabled}
                  className={STAGE_BUTTON}
                >
                  {t.library.player.next}
                  <ChevronRightIcon />
                </Button>
              )}
            </div>
          </div>
        </footer>
      ) : null}
    </div>
  )
}

const prefersStill = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

/** Situation cards that follow one another are dealt side by side; the rest go one by one. */
function arrange(blocks: StudentBlock[]): StudentBlock[][] {
  const groups: StudentBlock[][] = []

  for (const block of blocks) {
    const before = groups.at(-1)
    if (isDealt(block) && before?.[0] && isDealt(before[0])) before.push(block)
    else groups.push([block])
  }

  return groups
}

/**
 * Where the lesson has got to: a mark per step along the top of the picture, lit as they
 * go. Somebody who may turn the pages can turn to any of them from here.
 */
function Marks({
  material,
  index,
  phase,
  results,
  onPick,
  t,
}: {
  material: StudentMaterial
  index: number
  phase: Phase
  results: Record<string, StepCheckResult>
  onPick?: (index: number) => void
  t: Messages
}) {
  const total = material.steps.length
  const here = phase === 'cover' ? -1 : phase === 'finale' ? total : index

  return (
    <div className="stage-marks flex min-w-0 flex-1 items-center gap-3">
      <div
        role="group"
        aria-label={`${t.library.player.step} ${index + 1} ${t.library.player.of} ${total}`}
        className="@2xl:gap-1.5 flex min-w-0 flex-1 gap-1"
      >
        {material.steps.map((step, at) => {
          const state = {
            'data-done': at < here || Boolean(results[step.id]) || undefined,
            'data-here': at === here || undefined,
          }
          const name = `${t.library.stage.goTo} ${at + 1}${step.title ? `. ${step.title}` : ''}`

          return onPick ? (
            <button
              key={step.id}
              type="button"
              title={name}
              aria-label={name}
              aria-current={at === here ? 'step' : undefined}
              disabled={at === here}
              onClick={() => onPick(at)}
              className="stage-mark"
              {...state}
            />
          ) : (
            <span key={step.id} className="stage-mark" {...state} />
          )
        })}
      </div>

      {phase === 'step' ? (
        <span aria-hidden className="stage-counter">
          {index + 1}/{total}
        </span>
      ) : null}
    </div>
  )
}
