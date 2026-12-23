'use client'

import { Checkbox } from '@/components/ui/checkbox'
import { cn } from '@/lib/utils'
import type { Messages } from '@/messages'
import { KeyCap, letterOf, optionGrid, OptionRow, TrueOrFalse } from '../../blocks/choice'
import { ExerciseShell } from '../../blocks/shell'
import { tileClass } from '../../blocks/types'
import { hue } from '../../stage/palette'
import { newId, type EditorProps } from '../block-defaults'
import { AddRow, RemoveRow } from '../fields'
import { InlineText, SettingNumber, SettingToggle, Settings } from '../inline'

/**
 * The blocks whose answer is one of a set the author writes down. Each is the player's
 * own frame with the author's words typed into it: an option is edited on the row the
 * student will tap, and tapping its letter is what marks it right.
 */

/** An answer's letter, which ticks it: green for right, as it will be when it is marked. */
function CorrectKey({
  at,
  correct,
  onToggle,
  t,
}: {
  at: number
  correct: boolean
  onToggle: () => void
  t: Messages
}) {
  return (
    <span className="relative shrink-0" title={t.library.editor.fields.correct}>
      <KeyCap letter={letterOf(at)} tone={correct ? 'correct' : undefined} />
      <Checkbox
        checked={correct}
        onCheckedChange={onToggle}
        aria-label={`${t.library.editor.fields.correct}: ${letterOf(at)}`}
        className="absolute inset-0 size-full cursor-pointer rounded-[11px] opacity-0"
      />
    </span>
  )
}

export function MultipleChoiceEditor({ draft, onChange, t }: EditorProps<'multiple_choice'>) {
  const options = draft.options ?? []
  const correct = draft.correctIds ?? []
  const multiple = draft.multiple ?? false

  const setOption = (id: string, text: string) =>
    onChange({ options: options.map((o) => (o.id === id ? { ...o, text } : o)) })

  const toggleCorrect = (id: string) => {
    if (multiple) {
      onChange({
        correctIds: correct.includes(id) ? correct.filter((c) => c !== id) : [...correct, id],
      })
    } else {
      // One right answer: ticking a second one moves the tick rather than adding it.
      onChange({ correctIds: correct.includes(id) ? [] : [id] })
    }
  }

  return (
    <div>
      <Settings>
        <SettingToggle
          label={t.library.editor.fields.multiple}
          checked={multiple}
          onChange={(next) =>
            // Going back to single-answer keeps at most one tick.
            onChange({ multiple: next, correctIds: next ? correct : correct.slice(0, 1) })
          }
        />
        <SettingToggle
          label={t.library.editor.fields.shuffle}
          checked={draft.shuffle ?? true}
          onChange={(shuffle) => onChange({ shuffle })}
        />
      </Settings>

      <ExerciseShell
        type="multiple_choice"
        label={multiple ? t.library.blocks.selectMany : t.library.blocks.selectOne}
        hint={correct.length === 0 ? t.library.editor.fields.tickCorrect : undefined}
        prompt={
          <InlineText
            value={draft.prompt ?? ''}
            onChange={(prompt) => onChange({ prompt })}
            placeholder={t.library.editor.fields.prompt}
            maxLength={1000}
          />
        }
      >
        <div className={optionGrid(options.map((option) => option.text))}>
          {options.map((option, index) => {
            const isCorrect = correct.includes(option.id)

            return (
              <OptionRow
                key={option.id}
                checked={isCorrect}
                tone={isCorrect ? 'correct' : undefined}
                onSelect={() => toggleCorrect(option.id)}
                control={
                  <CorrectKey
                    at={index}
                    correct={isCorrect}
                    onToggle={() => toggleCorrect(option.id)}
                    t={t}
                  />
                }
              >
                <span className="flex items-center gap-1">
                  <InlineText
                    value={option.text}
                    onChange={(text) => setOption(option.id, text)}
                    placeholder={`${t.library.editor.fields.option} ${index + 1}`}
                    maxLength={300}
                    className="leading-snug"
                  />
                  <RemoveRow
                    label={t.library.editor.fields.remove}
                    disabled={options.length <= 2}
                    onClick={() =>
                      onChange({
                        options: options.filter((o) => o.id !== option.id),
                        correctIds: correct.filter((c) => c !== option.id),
                      })
                    }
                  />
                </span>
              </OptionRow>
            )
          })}
        </div>

        {options.length < 8 ? (
          <AddRow
            className="mt-2"
            onClick={() => onChange({ options: [...options, { id: newId(), text: '' }] })}
          >
            {t.library.editor.fields.addOption}
          </AddRow>
        ) : null}

        {/* The note the player opens under the answers once they are in. */}
        <div className="on-glow mt-4 rounded-2xl px-4 py-3 text-[15px] leading-relaxed">
          <InlineText
            value={draft.explanation ?? ''}
            onChange={(explanation) => onChange({ explanation: explanation || undefined })}
            placeholder={t.library.editor.fields.explanation}
            maxLength={1000}
          />
        </div>
      </ExerciseShell>
    </div>
  )
}

export function TrueFalseEditor({ draft, onChange, t }: EditorProps<'true_false'>) {
  const statements = draft.statements ?? []

  const set = (id: string, patch: Partial<(typeof statements)[number]>) =>
    onChange({ statements: statements.map((s) => (s.id === id ? { ...s, ...patch } : s)) })

  return (
    <ExerciseShell
      type="true_false"
      label={t.library.blocks.trueFalse}
      prompt={
        <InlineText
          value={draft.prompt ?? ''}
          onChange={(prompt) => onChange({ prompt: prompt || undefined })}
          placeholder={t.library.editor.fields.prompt}
          maxLength={1000}
        />
      }
    >
      <ul className="flex flex-col gap-2">
        {statements.map((statement) => (
          <li
            key={statement.id}
            className={cn(
              tileClass(undefined),
              'flex flex-wrap items-center justify-between gap-x-3 gap-y-2 py-2.5 pl-4 pr-2.5 leading-snug',
            )}
          >
            <span className="min-w-[14ch] flex-1">
              <InlineText
                value={statement.text}
                onChange={(text) => set(statement.id, { text })}
                placeholder={t.library.editor.fields.statements}
                maxLength={400}
              />
            </span>

            {/* The same two choices the student gets; here they set which one is right. */}
            <TrueOrFalse
              value={statement.isTrue}
              onChange={(isTrue) => set(statement.id, { isTrue })}
              t={t}
            />

            <RemoveRow
              label={t.library.editor.fields.remove}
              disabled={statements.length <= 1}
              onClick={() =>
                onChange({ statements: statements.filter((s) => s.id !== statement.id) })
              }
            />
          </li>
        ))}
      </ul>

      {statements.length < 10 ? (
        <AddRow
          className="mt-2"
          onClick={() =>
            onChange({ statements: [...statements, { id: newId(), text: '', isTrue: true }] })
          }
        >
          {t.library.editor.fields.addStatement}
        </AddRow>
      ) : null}
    </ExerciseShell>
  )
}

export function QuizGameEditor({ draft, onChange, t }: EditorProps<'quiz_game'>) {
  const questions = draft.questions ?? []

  const setQuestion = (id: string, patch: Partial<(typeof questions)[number]>) =>
    onChange({ questions: questions.map((q) => (q.id === id ? { ...q, ...patch } : q)) })

  return (
    <div>
      <Settings>
        <SettingNumber
          label={t.library.editor.fields.secondsPerQuestion}
          value={draft.secondsPerQuestion ?? 20}
          min={5}
          max={120}
          onChange={(seconds) => onChange({ secondsPerQuestion: seconds ?? 20 })}
        />
      </Settings>

      <ExerciseShell
        type="quiz_game"
        label={t.library.blocks.quiz}
        hint={
          questions.some((question) => !question.correctId)
            ? t.library.editor.fields.tickCorrect
            : undefined
        }
        prompt={
          <InlineText
            value={draft.prompt ?? ''}
            onChange={(prompt) => onChange({ prompt: prompt || undefined })}
            placeholder={t.library.editor.fields.prompt}
            maxLength={1000}
          />
        }
      >
        {/* Every board of the game, one under another; the student gets them one by one. */}
        <ol className="flex flex-col gap-8">
          {questions.map((question, index) => (
            <li key={question.id}>
              <div className="stage-type @2xl:text-[1.375rem] mb-4 flex items-start gap-3 text-lg font-semibold leading-snug">
                <span className="text-(--s-muted) tabular-nums" aria-hidden>
                  {index + 1}
                </span>
                <InlineText
                  value={question.prompt}
                  onChange={(prompt) => setQuestion(question.id, { prompt })}
                  placeholder={t.library.editor.fields.question}
                  maxLength={300}
                />
                <RemoveRow
                  label={t.library.editor.fields.remove}
                  disabled={questions.length <= 1}
                  onClick={() =>
                    onChange({ questions: questions.filter((q) => q.id !== question.id) })
                  }
                />
              </div>

              <div className="@lg:grid-cols-2 grid gap-3">
                {question.options.map((option, at) => {
                  const right = question.correctId === option.id

                  return (
                    <div
                      key={option.id}
                      style={hue(at)}
                      className={cn('stage-answer cursor-auto', right && 'is-correct')}
                    >
                      <CorrectKey
                        at={at}
                        correct={right}
                        onToggle={() =>
                          setQuestion(question.id, { correctId: right ? '' : option.id })
                        }
                        t={t}
                      />
                      <InlineText
                        value={option.text}
                        onChange={(text) =>
                          setQuestion(question.id, {
                            options: question.options.map((o) =>
                              o.id === option.id ? { ...o, text } : o,
                            ),
                          })
                        }
                        placeholder={t.library.editor.fields.option}
                        maxLength={300}
                      />
                      <RemoveRow
                        label={t.library.editor.fields.remove}
                        disabled={question.options.length <= 2}
                        onClick={() =>
                          setQuestion(question.id, {
                            options: question.options.filter((o) => o.id !== option.id),
                            correctId: right ? '' : question.correctId,
                          })
                        }
                      />
                    </div>
                  )
                })}
              </div>

              {question.options.length < 4 ? (
                <AddRow
                  className="mt-3"
                  onClick={() =>
                    setQuestion(question.id, {
                      options: [...question.options, { id: newId(), text: '' }],
                    })
                  }
                >
                  {t.library.editor.fields.addOption}
                </AddRow>
              ) : null}
            </li>
          ))}
        </ol>

        {questions.length < 20 ? (
          <AddRow
            className="mt-4"
            onClick={() =>
              onChange({
                questions: [
                  ...questions,
                  {
                    id: newId(),
                    prompt: '',
                    options: [
                      { id: newId(), text: '' },
                      { id: newId(), text: '' },
                    ],
                    correctId: '',
                  },
                ],
              })
            }
          >
            {t.library.editor.fields.addQuestion}
          </AddRow>
        ) : null}
      </ExerciseShell>
    </div>
  )
}
