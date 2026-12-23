'use client'

import { cn } from '@/lib/utils'
import { SharedField, SharedTextarea } from './shared-text'
import { ExerciseShell } from './shell'
import { toneFor, type BlockProps, type Tone } from './types'

/** Blocks answered by typing. */

const asMap = (answer: unknown): Record<string, string> =>
  answer !== null && typeof answer === 'object' && !Array.isArray(answer)
    ? (answer as Record<string, string>)
    : {}

/** A sheet of ruled paper to write on. The rows are the stage's; this is the sheet. */
export const WRITING =
  'stage-lines rounded-2xl border-0 bg-(--w-paper) px-5 py-1.5 text-[1.0625rem] shadow-none disabled:bg-(--w-paper) disabled:opacity-100 md:text-[1.0625rem]'

/** A gap in a sentence: a soft slot that takes the colour of what became of it. */
export const gapClass = (tone: Tone, value: string) =>
  cn('stage-gap', value && 'is-filled', tone && `is-${tone}`)

/**
 * Grows with what is typed, with a floor wide enough to look like a gap rather than a
 * typo. `ch` because the content is a word, not a box.
 */
export const gapWidth = (value: string, hint?: string) => ({
  width: `${Math.max(7, value.length + 3, (hint?.length ?? 0) + 3)}ch`,
})

export function GapFillBlock({
  block,
  answer,
  onAnswer,
  result,
  locked,
  t,
}: BlockProps<'gap_fill'>) {
  const given = asMap(answer)

  return (
    <ExerciseShell
      type="gap_fill"
      label={t.library.blocks.fillGaps}
      prompt={block.prompt}
      result={result}
    >
      {/* The sentence stays a sentence: gaps sit inline in the text rather than being
          lifted out into a numbered list, which is what makes it a reading task. */}
      <p className="text-[1.0625rem] leading-[2.6]">
        {block.segments.map((segment, index) => {
          if (segment.kind === 'text') {
            return (
              <span key={index} className="whitespace-pre-wrap">
                {segment.text}
              </span>
            )
          }

          const tone = toneFor(result, segment.id)
          const value = given[segment.id] ?? ''

          return (
            <SharedField
              key={segment.id}
              value={value}
              disabled={locked}
              onValue={(next) => onAnswer({ ...given, [segment.id]: next })}
              placeholder={segment.hint}
              aria-label={segment.hint ?? t.library.blocks.fillGaps}
              autoComplete="off"
              autoCapitalize="none"
              spellCheck={false}
              style={gapWidth(value, segment.hint)}
              className={gapClass(tone, value)}
            />
          )
        })}
      </p>
    </ExerciseShell>
  )
}

export function FreeWritingBlock({
  block,
  answer,
  onAnswer,
  result,
  locked,
  reviewed = false,
  t,
}: BlockProps<'free_writing'> & { reviewed?: boolean }) {
  const value = typeof answer === 'string' ? answer : ''
  const words = value.trim() ? value.trim().split(/\s+/).length : 0
  const { minWords, maxWords } = block
  const over = maxWords !== undefined && words > maxWords
  const enough = !over && words >= (minWords ?? 1)

  return (
    <ExerciseShell
      type="free_writing"
      label={t.library.blocks.writing}
      prompt={block.prompt}
      hint={block.rubric}
      result={result}
    >
      <SharedTextarea
        value={value}
        disabled={locked}
        onValue={onAnswer}
        placeholder={t.library.blocks.writingPlaceholder}
        className={cn(WRITING, 'min-h-[13.4rem]')}
      />

      <WordMeter
        words={words}
        full={minWords ?? maxWords}
        state={over ? 'over' : enough ? 'enough' : undefined}
      />

      <div className="text-(--s-muted) mt-2 flex flex-wrap justify-between gap-x-4 gap-y-1 text-sm tabular-nums">
        <span className={cn(over && 'text-(--w-wrong) font-semibold')}>
          {words} {t.library.blocks.words}
        </span>

        {/* Says plainly that no machine is going to mark this, so the absence of a green
            tick is not read as a wrong answer. */}
        {result?.manual && !reviewed ? (
          <span>{t.library.player.awaitingTeacher}</span>
        ) : minWords !== undefined || maxWords !== undefined ? (
          <span>
            {[
              minWords !== undefined ? `${t.library.blocks.minWords} ${minWords}` : null,
              maxWords !== undefined ? `${t.library.blocks.maxWords} ${maxWords}` : null,
            ]
              .filter(Boolean)
              .join(', ')}
          </span>
        ) : null}
      </div>
    </ExerciseShell>
  )
}

/** How much has been written, against how much was asked for — if anything was. */
export function WordMeter({
  words,
  full,
  state,
}: {
  words: number
  full?: number
  state?: 'enough' | 'over'
}) {
  if (!full) return null

  return (
    <span className="stage-meter mt-3" data-state={state} aria-hidden>
      <span style={{ transform: `scaleX(${Math.min(1, words / full)})` }} />
    </span>
  )
}
