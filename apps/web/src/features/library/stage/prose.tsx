'use client'

import { useMemo } from 'react'
import { CornerDownRightIcon, PlayIcon, SquareIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import type { Messages } from '@/messages'
import { castFor, Portrait, voiceOf, type Character, type Mood } from './cast'
import { STAGE_LISTEN } from './controls'
import { SayButton } from './say-button'
import { isEnglish, onTheRight, passagesOf, spoken, type Passage } from './script'
import { hush, say, useVoice } from './voice'

/**
 * A lesson's text, set the way it was meant: questions as questions, a word beside its
 * meaning, a conversation as a conversation. The words are exactly the author's; only
 * their arrangement is ours.
 */
export function Prose({
  id,
  text,
  phrases = false,
  className,
  t,
}: {
  /** The block's id, so every line in it can be named. */
  id: string
  text: string
  /** Lines of a list of useful phrases, each worth hearing on its own. */
  phrases?: boolean
  className?: string
  t: Messages
}) {
  const passages = useMemo(() => passagesOf(text), [text])

  return (
    <div className={cn('flex flex-col gap-4 text-[1.0625rem] leading-relaxed', className)}>
      {passages.map((passage, at) => (
        <PassageView key={at} id={`${id}:${at}`} passage={passage} phrases={phrases} t={t} />
      ))}
    </div>
  )
}

/** Short enough, and enough of them, to be a list of things to say. */
const arePhrases = (lines: string[]) =>
  lines.length > 2 && lines.every((line) => line.length <= 120 && isEnglish(line))

function PassageView({
  id,
  passage,
  phrases,
  t,
}: {
  id: string
  passage: Passage
  phrases: boolean
  t: Messages
}) {
  switch (passage.kind) {
    case 'prose':
      return phrases && arePhrases(passage.lines) ? (
        <ul className="flex flex-col gap-1">
          {passage.lines.map((line, at) => (
            <li key={at} className="flex items-start gap-3 py-0.5">
              <SayButton id={`${id}:${at}`} text={line} t={t} />
              <span className="min-w-0 pt-[3px]">{line}</span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="max-w-[65ch] whitespace-pre-line">{passage.lines.join('\n')}</p>
      )

    case 'numbered':
      return (
        <ol className="flex flex-col gap-2">
          {passage.items.map((item, at) => (
            <li key={at} className="stage-row">
              <span className="stage-count" aria-hidden>
                {at + 1}
              </span>
              <span className="min-w-0 flex-1">{item}</span>
              <SayButton id={`${id}:${at}`} text={item} t={t} />
            </li>
          ))}
        </ol>
      )

    case 'bullets':
      return (
        <ul className="flex flex-col gap-2">
          {passage.items.map((item, at) => (
            <li key={at} className="stage-row">
              <span className="min-w-0 flex-1">{item}</span>
              <SayButton id={`${id}:${at}`} text={item} t={t} />
            </li>
          ))}
        </ul>
      )

    case 'pairs':
      return (
        <dl className="flex flex-col">
          {passage.items.map((item, at) => (
            <div key={at} className="stage-pair">
              <dt className="flex min-w-0 items-start gap-3 font-semibold">
                <SayButton id={`${id}:${at}`} text={item.term} t={t} className="-my-1" />
                <span className="min-w-0">{item.term}</span>
              </dt>
              <dd className="text-(--s-muted) min-w-0">{item.sense}</dd>
            </div>
          ))}
        </dl>
      )

    case 'change':
      return (
        <ul className="flex flex-col gap-3">
          {passage.items.map((item, at) => (
            <li key={at} className="stage-change">
              {item.from ? <p className="text-(--s-muted)">{item.from}</p> : null}
              <p className="flex items-start gap-2 font-semibold">
                <CornerDownRightIcon className="mt-1 size-4 shrink-0 opacity-60" />
                <span className="min-w-0 flex-1">{item.to}</span>
                <SayButton id={`${id}:${at}`} text={item.to} t={t} className="-my-1" />
              </p>
            </li>
          ))}
        </ul>
      )

    case 'dialogue':
      return <Dialogue id={id} lines={passage.lines} t={t} />
  }
}

export type Said = {
  speaker: string
  /** Whose face it is, when it is not the one that goes with the name. */
  who?: Character
  text: string
  mood?: Mood
  /** Something to say about the line, under it. */
  after?: React.ReactNode
}

/**
 * People talking, on two sides, the way everybody already reads a conversation on a phone
 * — and any line, or all of it, can be heard in as many voices as there are people.
 */
export function Dialogue({ id, lines, t }: { id: string; lines: Said[]; t: Messages }) {
  const voice = useVoice()
  const isRight = onTheRight(lines.map((line) => line.speaker))
  const keyOf = (at: number) => `${id}:line-${at}`
  const playing = lines.some((_, at) => voice.key === keyOf(at))
  const canSpeak =
    voice.supported && lines.length > 1 && lines.every((line) => isEnglish(line.text))

  return (
    <div className="flex flex-col gap-3">
      {canSpeak ? (
        <Button
          type="button"
          variant="secondary"
          data-live-skip
          className={cn(STAGE_LISTEN, 'self-start')}
          onClick={() =>
            playing
              ? hush()
              : say(
                  lines.map((line, at) => ({
                    key: keyOf(at),
                    text: spoken(line.text),
                    speaker: voiceOf(line.who ?? castFor(line.speaker)),
                  })),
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

      <ol className="flex flex-col gap-3">
        {lines.map((line, at) => {
          const right = isRight(line.speaker)
          const speaking = voice.key === keyOf(at)

          return (
            <li key={at}>
              <Bubble
                speaker={line.speaker}
                who={line.who}
                mood={line.mood}
                right={right}
                speaking={speaking}
                named={lines[at - 1]?.speaker !== line.speaker}
              >
                {line.text}
              </Bubble>
              {line.after ? (
                <div className={cn('mt-2', right ? 'mr-14' : 'ml-14')}>{line.after}</div>
              ) : null}
            </li>
          )
        })}
      </ol>
    </div>
  )
}

/** One turn in a conversation: a face, a name when it changes, and what was said. */
export function Bubble({
  speaker,
  who = castFor(speaker),
  mood,
  right = false,
  speaking = false,
  named = true,
  name = speaker,
  children,
}: {
  speaker: string
  who?: Character
  mood?: Mood
  right?: boolean
  speaking?: boolean
  named?: boolean
  /** What stands where the name does, when it is more than the name: a field to type it in. */
  name?: React.ReactNode
  children: React.ReactNode
}) {
  return (
    <div className={cn('flex items-end gap-2.5', right && 'flex-row-reverse')}>
      <Portrait who={who} mood={mood} speaking={speaking} className="size-11 rounded-2xl" />
      <div className={cn('flex min-w-0 max-w-[82%] flex-col', right && 'items-end')}>
        {named ? <span className="px-1 pb-1 text-[13px] font-semibold">{name}</span> : null}
        <span
          className="stage-bubble"
          data-side={right ? 'right' : 'left'}
          data-on={speaking || undefined}
        >
          {children}
        </span>
      </div>
    </div>
  )
}

const SHORTENED = /\b(?:Mr|Mrs|Ms|Dr|St|vs|e\.g|i\.e|No)\.\s*$/

/** A paragraph as sentences, so that the one being read can be the one that is lit. */
export function sentencesOf(paragraph: string): string[] {
  const parts = paragraph.match(/[^.!?…]+(?:[.!?…]+["'”’)]*\s*|$)/g) ?? [paragraph]
  const out: string[] = []

  for (const part of parts) {
    const last = out.at(-1)
    if (last !== undefined && SHORTENED.test(last)) out[out.length - 1] = last + part
    else out.push(part)
  }

  return out
}

/** A passage to read, or to listen to with the sentence being read marked as it goes. */
export function ReadAlong({ id, text, t }: { id: string; text: string; t: Messages }) {
  const voice = useVoice()
  const paragraphs = useMemo(
    () =>
      text
        .split(/\n+/)
        .filter((paragraph) => paragraph.trim())
        .map(sentencesOf),
    [text],
  )
  const keyOf = (p: number, s: number) => `${id}:${p}.${s}`
  const playing = voice.key?.startsWith(`${id}:`) ?? false

  return (
    <div className="flex flex-col gap-4">
      {voice.supported && isEnglish(text) ? (
        <Button
          type="button"
          variant="secondary"
          data-live-skip
          className={cn(STAGE_LISTEN, 'self-start')}
          onClick={() =>
            playing
              ? hush()
              : say(
                  paragraphs.flatMap((sentences, p) =>
                    sentences.map((sentence, s) => ({
                      key: keyOf(p, s),
                      text: spoken(sentence),
                    })),
                  ),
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

      <div className="flex max-w-[65ch] flex-col gap-4 text-[1.0625rem] leading-[1.8]">
        {paragraphs.map((sentences, p) => (
          <p key={p}>
            {sentences.map((sentence, s) => (
              <span
                key={s}
                className="stage-sentence"
                data-on={voice.key === keyOf(p, s) || undefined}
              >
                {sentence}
              </span>
            ))}
          </p>
        ))}
      </div>
    </div>
  )
}
