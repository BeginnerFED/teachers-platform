import type { ReactNode } from 'react'
import { ArrowRightIcon, CheckIcon } from 'lucide-react'
import type { AiLessonBlock } from '@tp/shared'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { cn } from '@/lib/utils'
import type { Messages } from '@/messages'

type Segments = Extract<AiLessonBlock, { type: 'gap_fill' }>['segments']

function Prompt({ children }: { children?: string }) {
  if (!children) return null

  return <div className="whitespace-pre-wrap text-sm font-medium">{children}</div>
}

const ROW = 'bg-muted/30 rounded-md px-2.5 py-2 text-sm'

/** Everything there is to choose from, with the right one marked. */
function Options({
  options,
  label,
  t,
}: {
  options: { id: string; text: string; right: boolean; note?: string }[]
  label: string
  t: Messages
}) {
  return (
    <ul className="grid gap-1.5" aria-label={label}>
      {options.map((option) => (
        <li
          key={option.id}
          className={cn(
            'flex items-start gap-2 rounded-md border px-2.5 py-2 text-sm',
            option.right ? 'border-primary/25 bg-primary/8' : 'bg-muted/35 border-transparent',
          )}
        >
          {option.right ? (
            <CheckIcon className="text-primary mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
          ) : (
            <span
              className="border-muted-foreground/40 mt-1 size-2.5 shrink-0 rounded-full border"
              aria-hidden="true"
            />
          )}
          <span className="min-w-0 flex-1 whitespace-pre-wrap">
            {option.text}
            {option.note ? (
              <span className="text-muted-foreground mt-0.5 block text-xs">{option.note}</span>
            ) : null}
          </span>
          {option.right ? (
            <span className="text-primary shrink-0 text-xs font-medium">
              {t.library.editor.fields.correct}
            </span>
          ) : null}
        </li>
      ))}
    </ul>
  )
}

function Pairs({
  pairs,
  label,
}: {
  pairs: { id: string; left: string; right: string; hint?: string }[]
  label: string
}) {
  return (
    <ul className="grid gap-1.5" aria-label={label}>
      {pairs.map((pair) => (
        <li
          key={pair.id}
          className={cn(ROW, 'grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-start gap-2')}
        >
          <span className="min-w-0 whitespace-pre-wrap font-medium">{pair.left}</span>
          <ArrowRightIcon
            className="text-muted-foreground mt-0.5 size-3.5 shrink-0"
            aria-hidden="true"
          />
          <span className="min-w-0 whitespace-pre-wrap">
            {pair.right}
            {pair.hint ? (
              <span className="text-muted-foreground mt-0.5 block text-xs">{pair.hint}</span>
            ) : null}
          </span>
        </li>
      ))}
    </ul>
  )
}

/** A sentence with its gaps already filled in. */
function Filled({ segments, t }: { segments: Segments; t: Messages }) {
  const fields = t.library.editor.fields

  return (
    <div className="bg-muted/30 flex flex-wrap items-baseline gap-x-1 gap-y-1.5 rounded-md px-3 py-2.5 text-sm leading-7">
      {segments.map((segment, index) =>
        segment.kind === 'text' ? (
          <span key={`${index}-${segment.text}`} className="whitespace-pre-wrap">
            {segment.text}
          </span>
        ) : (
          <span
            key={segment.id}
            className="border-primary/25 bg-primary/8 text-primary inline-flex min-h-7 items-center rounded-md border px-2 font-medium"
          >
            <span className="sr-only">{fields.answer}: </span>
            {segment.answers.join(' / ')}
            {segment.hint ? (
              <span className="text-muted-foreground ml-1.5 text-xs font-normal">
                {fields.hint}: {segment.hint}
              </span>
            ) : null}
          </span>
        ),
      )}
    </div>
  )
}

function Lines({ children }: { children: ReactNode }) {
  return <ul className="grid gap-1.5">{children}</ul>
}

/** What is on a page and what the right answers are, for somebody deciding whether to keep it. */
function DraftBlockContent({ block, t }: { block: AiLessonBlock; t: Messages }) {
  const fields = t.library.editor.fields

  switch (block.type) {
    case 'heading':
      return (
        <div className={block.level === 2 ? 'text-base font-semibold' : 'text-sm font-semibold'}>
          {block.text}
        </div>
      )

    case 'text':
      return <div className="whitespace-pre-wrap text-sm leading-relaxed">{block.text}</div>

    case 'callout':
      return (
        <div className="bg-muted/45 flex flex-col gap-1.5 rounded-lg border px-3 py-2.5">
          <div className="flex flex-wrap items-center gap-2">
            {block.title ? <span className="text-sm font-medium">{block.title}</span> : null}
            <Badge variant="outline" className="bg-background">
              {fields.tones[block.tone]}
            </Badge>
          </div>
          <div className="text-muted-foreground whitespace-pre-wrap text-sm leading-relaxed">
            {block.text}
          </div>
        </div>
      )

    case 'divider':
      return <Separator className="my-2" />

    case 'reading':
      return (
        <div className="flex flex-col gap-1.5">
          {block.title ? <div className="text-sm font-medium">{block.title}</div> : null}
          <div className="text-muted-foreground whitespace-pre-wrap text-sm leading-relaxed">
            {block.passage}
          </div>
        </div>
      )

    case 'role_play':
      return (
        <>
          <Prompt>{block.prompt}</Prompt>
          <ol className="grid gap-4">
            {block.turns.map((turn) => (
              <li key={turn.id} className="grid gap-1.5">
                <div className="text-sm">
                  <span className="font-medium">{block.character}: </span>
                  {turn.says}
                </div>
                <Options
                  label={fields.options}
                  options={turn.choices.map((choice) => ({
                    id: choice.id,
                    text: choice.text,
                    right: choice.best,
                    note: choice.note,
                  }))}
                  t={t}
                />
              </li>
            ))}
          </ol>
        </>
      )

    case 'multiple_choice':
      return (
        <>
          <Prompt>{block.prompt}</Prompt>
          <Options
            label={fields.options}
            options={block.options.map((option) => ({
              ...option,
              right: block.correctIds.includes(option.id),
            }))}
            t={t}
          />
          {block.explanation ? (
            <div className="text-muted-foreground text-xs leading-relaxed">
              <span className="text-foreground font-medium">{fields.explanation}: </span>
              {block.explanation}
            </div>
          ) : null}
        </>
      )

    case 'quiz_game':
      return (
        <>
          <Prompt>{block.prompt}</Prompt>
          <ol className="grid gap-4">
            {block.questions.map((question) => (
              <li key={question.id} className="grid gap-1.5">
                <div className="text-sm">{question.prompt}</div>
                <Options
                  label={fields.options}
                  options={question.options.map((option) => ({
                    ...option,
                    right: option.id === question.correctId,
                  }))}
                  t={t}
                />
              </li>
            ))}
          </ol>
        </>
      )

    case 'gap_fill':
      return (
        <>
          <Prompt>{block.prompt}</Prompt>
          <Filled segments={block.segments} t={t} />
        </>
      )

    case 'speed_round':
      return (
        <>
          <Prompt>{block.prompt}</Prompt>
          {block.items.map((item) => (
            <Filled key={item.id} segments={item.segments} t={t} />
          ))}
        </>
      )

    case 'matching':
      return (
        <>
          <Prompt>{block.prompt}</Prompt>
          <Pairs label={fields.pairs} pairs={block.pairs} />
        </>
      )

    case 'memory_match':
      return (
        <>
          <Prompt>{block.prompt}</Prompt>
          <Pairs
            label={fields.pairs}
            pairs={block.pairs.map(({ id, a, b }) => ({ id, left: a, right: b }))}
          />
        </>
      )

    case 'flashcards':
      return (
        <>
          <Prompt>{block.prompt}</Prompt>
          <Pairs
            label={fields.cards}
            pairs={block.cards.map(({ id, front, back, hint }) => ({
              id,
              left: front,
              right: back,
              hint,
            }))}
          />
        </>
      )

    case 'categorize':
      return (
        <>
          <Prompt>{block.prompt}</Prompt>
          <Pairs
            label={fields.pairs}
            pairs={block.categories.map((group) => ({
              id: group.id,
              left: group.label,
              right: block.items
                .filter((item) => item.categoryId === group.id)
                .map((item) => item.text)
                .join(', '),
            }))}
          />
        </>
      )

    case 'true_false':
      return (
        <>
          <Prompt>{block.prompt}</Prompt>
          <Lines>
            {block.statements.map((statement) => (
              <li key={statement.id} className={cn(ROW, 'flex items-start justify-between gap-3')}>
                <span className="min-w-0 whitespace-pre-wrap">{statement.text}</span>
                <Badge variant={statement.isTrue ? 'default' : 'secondary'}>
                  {statement.isTrue ? t.library.blocks.isTrue : t.library.blocks.isFalse}
                </Badge>
              </li>
            ))}
          </Lines>
        </>
      )

    case 'spot_mistake':
      return (
        <>
          <Prompt>{block.prompt}</Prompt>
          <Lines>
            {block.items.map((item) => (
              <li key={item.id} className={ROW}>
                {item.words.map((word, at) =>
                  at === item.wrongIndex ? (
                    <span key={at}>
                      <s className="text-muted-foreground">{word}</s>{' '}
                      <span className="text-primary font-medium">{item.correction}</span>{' '}
                    </span>
                  ) : (
                    <span key={at}>{word} </span>
                  ),
                )}
              </li>
            ))}
          </Lines>
        </>
      )

    case 'dialogue_order':
      return (
        <>
          <Prompt>{block.prompt}</Prompt>
          <Lines>
            {block.lines.map((line) => (
              <li key={line.id} className={ROW}>
                <span className="font-medium">{line.speaker}: </span>
                {line.text}
              </li>
            ))}
          </Lines>
        </>
      )

    case 'wheel':
      return (
        <>
          <Prompt>{block.prompt}</Prompt>
          <Lines>
            {block.items.map((item) => (
              <li key={item.id} className={ROW}>
                {item.text}
              </li>
            ))}
          </Lines>
        </>
      )

    case 'dictation':
      return (
        <>
          <Prompt>{block.prompt}</Prompt>
          <div className={ROW}>{block.text}</div>
        </>
      )

    case 'sentence_builder':
      return (
        <>
          <Prompt>{block.prompt}</Prompt>
          <div className={ROW}>
            {block.correct.join(' ')}
            {block.distractors.length > 0 ? (
              <span className="text-muted-foreground"> ({block.distractors.join(', ')})</span>
            ) : null}
          </div>
        </>
      )

    case 'free_writing':
      return (
        <>
          <Prompt>{block.prompt}</Prompt>
          {block.minWords || block.maxWords ? (
            <div className="flex flex-wrap gap-1.5">
              {block.minWords ? (
                <Badge variant="secondary">
                  {fields.minWords}: {block.minWords}
                </Badge>
              ) : null}
              {block.maxWords ? (
                <Badge variant="secondary">
                  {fields.maxWords}: {block.maxWords}
                </Badge>
              ) : null}
            </div>
          ) : null}
          {block.rubric ? (
            <div className="text-muted-foreground text-xs leading-relaxed">
              <span className="text-foreground font-medium">{fields.rubric}: </span>
              {block.rubric}
            </div>
          ) : null}
        </>
      )
  }
}

export function DraftBlockPreview({ block, t }: { block: AiLessonBlock; t: Messages }) {
  return (
    <section
      className="border-border/60 bg-background flex flex-col gap-2.5 rounded-lg border p-3"
      aria-label={t.library.editor.blocks[block.type]}
    >
      <Badge variant="outline">{t.library.editor.blocks[block.type]}</Badge>
      <DraftBlockContent block={block} t={t} />
    </section>
  )
}
