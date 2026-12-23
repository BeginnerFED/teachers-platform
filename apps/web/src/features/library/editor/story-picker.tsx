'use client'

import { useId, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { Loader2Icon, PlusIcon } from 'lucide-react'
import {
  LESSON_SHAPES,
  LEVELS,
  READY_STORIES,
  type AiLimitDetails,
  type LessonShape,
  type Level,
} from '@tp/shared'
import { Button } from '@/components/ui/button'
import { Field, FieldDescription, FieldError, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { cn } from '@/lib/utils'
import type { Messages } from '@/messages'
import type { StoryRequest } from '../actions'
import { LevelChip } from '../components/level-chip'
import { Tour } from '../stage/tour'
import { draftFailure } from './draft-failure'

type Failure = { error: string; limit: AiLimitDetails | null }

/** The one window that is the same thing before and after a press. */
const WINDOW = 'story-window'

/** The picture that was pressed becomes the big one, where a browser can show that. */
function growFrom(card: HTMLElement | null, change: () => void) {
  const picture = card?.querySelector<HTMLElement>('.stage-poster')

  if (
    !picture ||
    typeof document.startViewTransition !== 'function' ||
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  ) {
    change()
    return
  }

  picture.style.viewTransitionName = WINDOW
  document.startViewTransition(() => flushSync(change))
}

/**
 * How a lesson begins: not with a blank page, which is how lessons come out as a row of
 * exercises, but with a story that has somebody to talk to, something that goes wrong and a
 * way out. One press and the lesson is ten pages long and works; from there on it is the
 * teacher's to change. A topic, if there is one, is what the story is then written about.
 */
export function StoryPicker({
  defaultLevel,
  onBegin,
  onBlank,
  openingBlank,
  locale,
  t,
}: {
  defaultLevel: Level
  /** Resolves with what went wrong, or with nothing once the lesson has its pages. */
  onBegin: (story: StoryRequest) => Promise<Failure | null>
  onBlank: () => void
  openingBlank: boolean
  locale: string
  t: Messages
}) {
  const copy = t.library.editor.start
  const headingId = useId()
  const topicId = useId()
  const stories = useRef<HTMLUListElement>(null)
  const [topic, setTopic] = useState('')
  // Follows the lesson's own level until it is chosen here.
  const [chosenLevel, setChosenLevel] = useState<Level | null>(null)
  const [near, setNear] = useState<LessonShape | null>(null)
  const [picked, setPicked] = useState<StoryRequest | null>(null)
  const [failure, setFailure] = useState<(Failure & { story: StoryRequest }) | null>(null)

  const level = chosenLevel ?? defaultLevel
  const about = topic.trim()
  // A letter is not a topic yet: the cards would change what they say at every keystroke.
  const hasTopic = about.length > 1

  const begin = async (story: StoryRequest, card: HTMLElement | null) => {
    setFailure(null)
    growFrom(card, () => setPicked(story))

    let failed: Failure | null
    try {
      failed = await onBegin(story)
    } catch {
      failed = { error: 'internal', limit: null }
    }

    // On success the lesson is already on the screen, in place of all this.
    if (!failed) return
    setFailure({ ...failed, story })
    setPicked(null)
  }

  if (picked) {
    return (
      <section className="flex flex-col gap-5">
        <Tour
          world={READY_STORIES[picked.shape].world}
          going
          className="aspect-[3/2] rounded-[28px] sm:aspect-[5/2]"
          style={{ viewTransitionName: WINDOW }}
        />
        <div role="status" className="flex items-start gap-2.5 px-1">
          <Loader2Icon
            className="text-muted-foreground mt-0.5 size-4 shrink-0 animate-spin"
            aria-hidden="true"
          />
          <p className="text-sm">{picked.topic ? copy.writing : copy.opening}</p>
        </div>
      </section>
    )
  }

  return (
    <section aria-labelledby={headingId} className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h2 id={headingId} className="text-lg font-medium tracking-tight">
          {copy.title}
        </h2>
        <p className="text-muted-foreground text-sm">{copy.body}</p>
      </div>

      <Field>
        <FieldLabel htmlFor={topicId}>{copy.topic}</FieldLabel>
        <div className="relative max-w-xl">
          <Input
            id={topicId}
            value={topic}
            onChange={(event) => setTopic(event.target.value)}
            onKeyDown={(event) => {
              // There is nothing to submit yet: the next thing to do is to choose a story.
              if (event.key === 'Enter') stories.current?.querySelector('button')?.focus()
            }}
            placeholder={copy.topicPlaceholder}
            maxLength={500}
            className="h-10 pr-20"
          />
          {/* Our own stories have their level; only one that is yet to be written needs to
              be told. */}
          <div
            inert={!hasTopic}
            className={cn(
              'absolute inset-y-0 right-1.5 flex items-center transition-opacity duration-150',
              !hasTopic && 'opacity-0',
            )}
          >
            <Select value={level} onValueChange={(next) => setChosenLevel(next as Level)}>
              <SelectTrigger size="sm" aria-label={copy.level} className="bg-muted border-0">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {LEVELS.map((option) => (
                  <SelectItem key={option} value={option}>
                    {option}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
        <FieldDescription>{hasTopic ? copy.withTopic : copy.withoutTopic}</FieldDescription>
      </Field>

      {failure ? (
        <div className="flex flex-wrap items-center gap-3">
          <FieldError>
            {draftFailure({ code: failure.error, limit: failure.limit, locale, t })}
          </FieldError>
          {failure.story.topic ? (
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="corner-brackets"
              onClick={() => void begin({ ...failure.story, topic: '' }, null)}
            >
              {copy.openReady}
            </Button>
          ) : null}
        </div>
      ) : null}

      <ul
        ref={stories}
        className="divide-border/60 border-border/60 grid divide-y border-y sm:grid-cols-2 sm:gap-x-4 sm:gap-y-7 sm:divide-y-0 sm:border-y-0 lg:grid-cols-3"
      >
        {LESSON_SHAPES.map((shape, at) => {
          const words = copy.stories[shape]
          const ready = READY_STORIES[shape]

          return (
            <li
              key={shape}
              style={{ animationDelay: `${at * 35}ms` }}
              className="animate-rise-in py-3 motion-reduce:animate-none sm:py-0"
            >
              <button
                type="button"
                onClick={(event) =>
                  void begin({ shape, topic: hasTopic ? about : '', level }, event.currentTarget)
                }
                onPointerEnter={(event) => {
                  if (event.pointerType === 'mouse') setNear(shape)
                }}
                onPointerLeave={() => setNear((now) => (now === shape ? null : now))}
                className="focus-visible:ring-ring/50 focus-visible:ring-3 group flex w-full items-center gap-4 rounded-2xl text-left outline-none sm:flex-col sm:items-stretch sm:gap-3"
              >
                <Tour
                  world={ready.world}
                  going={near === shape}
                  className="w-32 shrink-0 rounded-xl transition-transform duration-150 ease-out group-active:scale-[0.985] sm:w-full sm:rounded-2xl"
                />
                <span className="flex min-w-0 flex-col gap-0.5">
                  <span className="flex items-center gap-2 text-[15px] font-medium">
                    {words.name}
                    {hasTopic ? null : <LevelChip level={ready.level} />}
                  </span>
                  <span className="text-muted-foreground text-sm leading-snug">
                    {hasTopic ? words.kind : words.ready}
                  </span>
                </span>
              </button>
            </li>
          )
        })}
      </ul>

      <div>
        <Button
          type="button"
          variant="ghost"
          disabled={openingBlank}
          onClick={onBlank}
          className="corner-brackets text-muted-foreground -ml-2.5"
        >
          {openingBlank ? <Loader2Icon className="animate-spin" /> : <PlusIcon />}
          {copy.blank}
        </Button>
      </div>
    </section>
  )
}
