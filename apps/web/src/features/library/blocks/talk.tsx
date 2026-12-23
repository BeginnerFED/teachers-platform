'use client'

import { useEffect, useRef, useState } from 'react'
import {
  ArrowRightIcon,
  LightbulbIcon,
  LoaderPinwheelIcon,
  MicIcon,
  PlayIcon,
  RotateCcwIcon,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import type { Messages } from '@/messages'
import { castFor, Portrait, studentAs, voiceOf, type Character, type Mood } from '../stage/cast'
import { Confetti } from '../stage/confetti'
import { STAGE_BUTTON, STAGE_LISTEN } from '../stage/controls'
import { AtTheCounter } from '../stage/counter'
import { useEar } from '../stage/ear'
import { useJust } from '../stage/just'
import { Dialogue, type Said } from '../stage/prose'
import { SayButton } from '../stage/say-button'
import { spoken } from '../stage/script'
import { play, soundIsOn } from '../stage/sound'
import { hush, say, useVoice } from '../stage/voice'
import { useSpin, Wheel } from '../stage/wheel'
import { Pips } from './choice'
import { ExerciseShell } from './shell'
import {
  isBoolean,
  isNumber,
  isStrings,
  shape,
  useBlockState,
  type BlockProps,
  type StudentBlockOf,
} from './types'

/** The blocks that are talked rather than answered: a scene to play, a wheel to spin. */

/* ------------------------------------------------------------------- role play --- */

type Scene = { started: boolean; turn: number; picks: string[] }
const WAITING: Scene = { started: false, turn: 0, picks: [] }
const sceneShape = shape<Scene>({ started: isBoolean, turn: isNumber, picks: isStrings })

type Turn = StudentBlockOf<'role_play'>['turns'][number]
type Choice = Turn['choices'][number]

/** Nobody has said which line is the good one, or this is it. */
const landed = (turn: Turn, pick: Choice) =>
  pick.best || turn.choices.every((choice) => !choice.best)

/** How long the mouth keeps moving, where there is no voice to follow. */
const mouthful = (text: string) => 260 + text.split(/\s+/).length * 55

/**
 * Somebody walks up and says something, and the student says something back. They are
 * pleased, or put out, and the conversation goes on from there; how it could have gone is
 * shown at the end, as lines worth saying rather than as marks lost.
 */
export function RolePlayBlock({ block, ui, onUi, t }: BlockProps<'role_play'>) {
  const [scene, setScene] = useBlockState(ui, onUi, WAITING, sceneShape)
  const voice = useVoice()
  const ear = useEar()

  const who = castFor(block.character)
  const me = block.role ?? t.library.stage.you
  const you = studentAs(block.role)
  const turn = block.turns[scene.turn]
  const pickAt = (at: number) =>
    block.turns[at]?.choices.find((choice) => choice.id === scene.picks[at])
  const pick = pickAt(scene.turn)
  const over = scene.started && turn === undefined

  const good = block.turns.filter((one, at) => {
    const picked = pickAt(at)
    return picked !== undefined && landed(one, picked)
  }).length
  const verdict =
    good === block.turns.length ? 'great' : good * 2 >= block.turns.length ? 'fine' : 'tense'
  const mood: Mood = over
    ? ({ great: 'happy', fine: 'calm', tense: 'cross' } as const)[verdict]
    : (pick?.mood ?? turn?.mood ?? 'calm')

  const beat = scene.turn * 2 + (pick ? 1 : 0)
  const line = over ? '' : pick ? (pick.reply ?? '') : (turn?.says ?? '')
  const lines = `${block.id}:line-`
  const lineKey = (at: number) => `${lines}${at}`
  const talking = useMouthful(scene.started ? beat : -1, line)
  const justOver = useJust(over)

  // Whoever pressed the button is taken on to the next one; nobody else's page moves.
  const next = useRef<HTMLButtonElement>(null)
  const pressed = useRef(false)
  useEffect(() => {
    if (!pressed.current) return
    pressed.current = false
    next.current?.focus({ preventScroll: true })
    next.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
  }, [beat])

  const speak = (key: string, text: string | undefined) => {
    if (text && soundIsOn()) say({ key, text: spoken(text), speaker: voiceOf(who) })
    else hush()
  }

  const begin = () => {
    play('start')
    setScene({ started: true, turn: 0, picks: [] })
    speak(lineKey(0), block.turns[0]?.says)
  }

  const choose = (choice: Choice) => {
    ear.stop()
    pressed.current = true
    play(choice.mood === 'happy' ? 'right' : choice.mood === 'cross' ? 'wrong' : 'drop')
    setScene({ ...scene, picks: [...scene.picks.slice(0, scene.turn), choice.id] })
    speak(lineKey(scene.turn * 2 + 1), choice.reply)
  }

  const goOn = () => {
    const to = scene.turn + 1
    pressed.current = true
    setScene({ ...scene, turn: to })
    play(to < block.turns.length ? 'turn' : verdict === 'great' ? 'finish' : 'right')
    speak(lineKey(to * 2), block.turns[to]?.says)
  }

  return (
    <ExerciseShell type="role_play" label={t.library.blocks.rolePlay} prompt={block.prompt}>
      <div className="@2xl:grid-cols-[minmax(0,19rem)_minmax(0,1fr)] @2xl:gap-8 relative grid gap-5">
        {justOver && verdict === 'great' ? <Confetti /> : null}
        <AtTheCounter
          who={who}
          name={scene.started ? block.character : undefined}
          mood={mood}
          beat={beat}
          lit={scene.started}
          speaking={talking || (voice.key?.startsWith(lines) ?? false)}
        />

        {!scene.started ? (
          <div className="flex flex-col items-start justify-center gap-5">
            <div className="flex items-center gap-4">
              <Portrait who={you} mood="happy" className="size-16 rounded-[20px]" />
              <dl className="grid min-w-0 grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-[15px]">
                <dt className="text-(--s-muted)">{t.library.blocks.roleYou}</dt>
                <dd className="font-semibold">{me}</dd>
                <dt className="text-(--s-muted)">{t.library.blocks.roleWith}</dt>
                <dd className="font-semibold">{block.character}</dd>
              </dl>
            </div>
            <p className="max-w-[38ch] leading-relaxed">{t.library.blocks.roleIntro}</p>
            <Button type="button" onClick={begin} className={STAGE_BUTTON}>
              <PlayIcon className="fill-current" />
              {t.library.blocks.roleStart}
            </Button>
          </div>
        ) : turn ? (
          <div className="flex min-w-0 flex-col gap-4">
            <Pips total={block.turns.length} index={scene.turn} />

            <div aria-live="polite" className="flex flex-col gap-4">
              <SaidThere
                key={`says-${scene.turn}`}
                id={lineKey(scene.turn * 2)}
                text={turn.says}
                who={block.character}
                past={pick !== undefined}
                t={t}
              />

              {pick ? (
                <>
                  <div className="stage-pop flex items-end justify-end gap-2.5">
                    <p className="stage-reply" data-said>
                      {pick.text}
                    </p>
                    <Portrait who={you} className="size-11 rounded-2xl" />
                  </div>
                  {pick.reply ? (
                    <SaidThere
                      id={lineKey(beat)}
                      text={pick.reply}
                      who={block.character}
                      after={320}
                      t={t}
                    />
                  ) : null}
                </>
              ) : null}
            </div>

            {pick ? (
              <>
                {pick.note ? (
                  <p
                    className="stage-in flex max-w-[52ch] gap-2.5 text-[15px] leading-relaxed"
                    style={{ animationDelay: '520ms' }}
                  >
                    <LightbulbIcon className="text-(--w-glow) mt-1 size-4 shrink-0" />
                    <span className="min-w-0">{pick.note}</span>
                  </p>
                ) : null}
                <Button
                  ref={next}
                  type="button"
                  onClick={goOn}
                  className={cn(STAGE_BUTTON, 'mt-1 scroll-mb-28 self-start')}
                >
                  {scene.turn + 1 === block.turns.length
                    ? t.library.blocks.roleEnd
                    : t.library.blocks.roleNext}
                  <ArrowRightIcon />
                </Button>
              </>
            ) : (
              <div className="flex flex-col gap-2.5">
                <p className="text-(--s-muted) text-sm">{t.library.blocks.roleYourLine}</p>
                {turn.choices.map((choice, at) => (
                  <button
                    key={choice.id}
                    ref={at === 0 ? next : undefined}
                    type="button"
                    onClick={() => choose(choice)}
                    className="stage-reply stage-in scroll-mb-28"
                    style={{ animationDelay: `${mouthful(turn.says) + at * 70}ms` }}
                  >
                    {choice.text}
                  </button>
                ))}

                {/* In a room the other person is listening already. */}
                {ear.able && !onUi ? (
                  <SayIt
                    ear={ear}
                    onSay={() =>
                      ear.listen(
                        turn.choices.map((choice) => choice.text),
                        (at) => {
                          const said = turn.choices[at]
                          if (said) choose(said)
                        },
                      )
                    }
                    t={t}
                  />
                ) : null}
              </div>
            )}
          </div>
        ) : (
          <CurtainCall verdict={verdict} onAgain={begin} t={t} />
        )}
      </div>

      {over ? (
        <div className="stage-in mt-8" style={{ animationDelay: '260ms' }}>
          <p className="mb-4 text-[1.0625rem] font-semibold">{t.library.blocks.roleScript}</p>
          <Dialogue
            id={`${block.id}:script`}
            lines={block.turns.flatMap((one, at) =>
              asPlayed(one, pickAt(at), block.character, { name: me, who: you }, t),
            )}
            t={t}
          />
        </div>
      ) : null}
    </ExerciseShell>
  )
}

/** One turn of the scene as it went, with the line that would have gone better beside it. */
function asPlayed(
  turn: Turn,
  pick: Choice | undefined,
  character: string,
  me: { name: string; who: Character },
  t: Messages,
): Said[] {
  if (!pick) return []
  const better = landed(turn, pick) ? undefined : turn.choices.find((choice) => choice.best)

  return [
    { speaker: character, text: turn.says, mood: turn.mood },
    {
      speaker: me.name,
      who: me.who,
      text: pick.text,
      after: better ? (
        <p className="flex items-start justify-end gap-2 text-[15px] leading-snug">
          <LightbulbIcon className="text-(--w-glow) mt-0.5 size-4 shrink-0" />
          <span className="min-w-0">
            <span className="text-(--s-muted)">{t.library.blocks.roleBetter} </span>
            <span className="font-semibold">{better.text}</span>
          </span>
        </p>
      ) : undefined,
    },
    ...(pick.reply ? [{ speaker: character, text: pick.reply, mood: pick.mood }] : []),
  ]
}

/** True for about as long as it takes to say this, from the moment it is said. */
function useMouthful(beat: number, text: string): boolean {
  const [said, setSaid] = useState(-1)

  useEffect(() => {
    if (beat < 0 || !text) return
    const done = setTimeout(() => setSaid(beat), mouthful(text))
    return () => clearTimeout(done)
  }, [beat, text])

  return beat >= 0 && text !== '' && said !== beat
}

/** What the other one says, arriving a word at a time, the way it is said. */
function SaidThere({
  id,
  text,
  who,
  past = false,
  after = 0,
  t,
}: {
  id: string
  text: string
  who: string
  /** It has been answered, and somebody is speaking after it. */
  past?: boolean
  /** Waits its turn, in ms. */
  after?: number
  t: Messages
}) {
  return (
    <div
      className="stage-speech stage-pop"
      data-past={past || undefined}
      style={{ animationDelay: `${after}ms` }}
    >
      <p className="min-w-0 flex-1">
        {text.split(/(?<=\s)/).map((word, at) => (
          <span
            key={at}
            className="stage-word-in"
            style={{ animationDelay: `${after + 120 + at * 55}ms` }}
          >
            {word}
          </span>
        ))}
      </p>
      <SayButton id={id} text={text} speaker={voiceOf(castFor(who))} t={t} />
    </div>
  )
}

/** Say the line instead of tapping it. Only this browser's microphone, and only when asked. */
function SayIt({
  ear,
  onSay,
  t,
}: {
  ear: ReturnType<typeof useEar>
  onSay: () => void
  t: Messages
}) {
  const listening = ear.state === 'listening'
  const said =
    ear.state === 'refused'
      ? t.library.blocks.roleNoMic
      : ear.state === 'missed'
        ? ear.heard
          ? `${t.library.blocks.roleHeard} “${ear.heard}”. ${t.library.blocks.roleMissed}`
          : t.library.blocks.roleSilence
        : listening
          ? ear.heard || t.library.blocks.roleListening
          : ''

  return (
    <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-2">
      <Button
        type="button"
        variant="ghost"
        aria-pressed={listening}
        onClick={listening ? ear.stop : onSay}
        className={cn(
          STAGE_LISTEN,
          'h-11 px-5 text-[15px]',
          listening && 'bg-(--w-glow) text-(--w-on-glow)',
        )}
      >
        {listening ? (
          <span className="stage-wave" aria-hidden>
            <i />
            <i />
            <i />
          </span>
        ) : (
          <MicIcon />
        )}
        {listening ? t.library.blocks.roleStopMic : t.library.blocks.roleSayIt}
      </Button>
      {/* Beside the button where a sentence fits there, and under it where it does not. */}
      <p aria-live="polite" className="text-(--s-muted) min-w-[min(100%,14rem)] flex-1 text-[15px]">
        {said}
      </p>
    </div>
  )
}

/** The scene is over: how it went, in a sentence, and another go at it. */
function CurtainCall({
  verdict,
  onAgain,
  t,
}: {
  verdict: 'great' | 'fine' | 'tense'
  onAgain: () => void
  t: Messages
}) {
  const { title, body } = t.library.blocks.roleVerdicts[verdict]

  return (
    <div className="stage-in flex flex-col items-start justify-center gap-4">
      <p className="stage-title text-[1.75rem] leading-tight">{title}</p>
      <p className="max-w-[40ch] leading-relaxed">{body}</p>
      <Button type="button" variant="ghost" onClick={onAgain} className={STAGE_LISTEN}>
        <RotateCcwIcon />
        {t.library.blocks.roleAgain}
      </Button>
    </div>
  )
}

/* ----------------------------------------------------------------------- wheel --- */

const wheelShape = shape<{ asked: string[] }>({ asked: isStrings })

/**
 * A wheel of things to talk about. It never stops at the same one twice, so ten minutes of
 * conversation is ten spins, and nobody has to choose what comes next.
 */
export function WheelBlock({ block, ui, onUi, t }: BlockProps<'wheel'>) {
  const [state, setState] = useBlockState(ui, onUi, { asked: [] as string[] }, wheelShape)
  const order = block.items.map((item) => item.id)
  const { disc, pin, angle, turning, seen } = useSpin(order, state.asked)

  const left = order.filter((id) => !state.asked.includes(id))
  const at = turning ? -1 : order.indexOf(state.asked.at(-1) ?? '')
  const current = block.items[at]
  const spent = state.asked.slice(0, seen)

  const spin = () => {
    const next = left[Math.floor(Math.random() * left.length)]
    if (next === undefined || turning) return
    hush()
    play('turn')
    setState({ asked: [...state.asked, next] })
  }

  return (
    <ExerciseShell type="wheel" label={t.library.blocks.wheel} prompt={block.prompt}>
      <div className="@2xl:grid-cols-[minmax(0,20rem)_minmax(0,1fr)] @2xl:gap-9 grid items-center gap-7">
        <Wheel
          order={order}
          spent={spent}
          lit={current?.id}
          angle={angle}
          disc={disc}
          pin={pin}
          className="mx-auto w-full max-w-[20rem]"
        />

        <div className="flex min-w-0 flex-col items-start gap-5" aria-live="polite">
          {current ? (
            <div key={current.id} className="stage-pop on-glow w-full rounded-[24px] p-5">
              <div className="flex items-center justify-between">
                <span className="stage-count" aria-hidden>
                  {at + 1}
                </span>
                <SayButton id={`${block.id}:${current.id}`} text={current.text} t={t} />
              </div>
              <p className="mt-3 text-balance text-[1.375rem] font-semibold leading-snug">
                {current.text}
              </p>
            </div>
          ) : (
            <p className="max-w-[38ch] text-[1.0625rem] leading-relaxed">
              {turning ? t.library.blocks.wheelTurning : t.library.blocks.wheelIntro}
            </p>
          )}

          {left.length > 0 || turning ? (
            <Button type="button" disabled={turning} onClick={spin} className={STAGE_BUTTON}>
              <LoaderPinwheelIcon />
              {state.asked.length > 0 ? t.library.blocks.wheelAgain : t.library.blocks.wheelSpin}
            </Button>
          ) : (
            <div className="flex flex-wrap items-center gap-x-4 gap-y-3 font-semibold">
              {t.library.blocks.wheelDone}
              <Button
                type="button"
                variant="ghost"
                onClick={() => {
                  play('flip')
                  setState({ asked: [] })
                }}
                className={STAGE_LISTEN}
              >
                <RotateCcwIcon />
                {t.library.blocks.memoryRestart}
              </Button>
            </div>
          )}
        </div>
      </div>
    </ExerciseShell>
  )
}
