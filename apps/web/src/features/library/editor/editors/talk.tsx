'use client'

import { CornerDownRightIcon, LightbulbIcon, StarIcon } from 'lucide-react'
import type { RoleMood } from '@tp/shared'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { cn } from '@/lib/utils'
import type { Messages } from '@/messages'
import { ExerciseShell } from '../../blocks/shell'
import { castFor, MOODS, Portrait, studentAs, type Character } from '../../stage/cast'
import { AtTheCounter } from '../../stage/counter'
import { Wheel } from '../../stage/wheel'
import { newId, newRoleChoice, newRoleTurn, type EditorProps } from '../block-defaults'
import { AddRow, RemoveRow } from '../fields'
import { InlineText, InlineTextarea } from '../inline'

/** A scene and a wheel, written on the stage they are going to be played on. */

/** The face a line is said with, or taken with. Press it for the others. */
function MoodPicker({
  who,
  mood,
  onChange,
  className,
  t,
}: {
  who: Character
  mood: RoleMood
  onChange: (mood: RoleMood) => void
  className?: string
  t: Messages
}) {
  const { mood: label, moods } = t.library.editor.fields

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          aria-label={`${label}: ${moods[mood]}`}
          title={moods[mood]}
          className={cn(
            'focus-visible:ring-(--w-glow) hover:ring-(--w-glow) data-[state=open]:ring-(--w-glow) shrink-0 overflow-hidden outline-none ring-2 ring-transparent transition-shadow duration-150',
            className,
          )}
        >
          <Portrait who={who} mood={mood} className="size-full" />
        </button>
      </DropdownMenuTrigger>

      <DropdownMenuContent
        align="start"
        collisionPadding={8}
        className="flex w-auto min-w-0 gap-0.5"
      >
        {MOODS.map((one) => (
          <DropdownMenuItem
            key={one}
            onSelect={() => onChange(one)}
            className="flex-col gap-1.5 px-2 py-2 text-xs"
          >
            <Portrait who={who} mood={one} className="size-12 rounded-2xl" />
            {moods[one]}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

export function RolePlayEditor({ draft, onChange, t }: EditorProps<'role_play'>) {
  const words = t.library.editor.fields
  const turns = draft.turns ?? []
  const who = castFor(draft.character ?? '')

  type Turn = (typeof turns)[number]
  type Choice = Turn['choices'][number]

  const setTurn = (id: string, patch: Partial<Turn>) =>
    onChange({ turns: turns.map((turn) => (turn.id === id ? { ...turn, ...patch } : turn)) })
  const setChoice = (turn: Turn, id: string, patch: Partial<Choice>) =>
    setTurn(turn.id, {
      choices: turn.choices.map((one) => (one.id === id ? { ...one, ...patch } : one)),
    })

  return (
    <ExerciseShell
      type="role_play"
      label={t.library.blocks.rolePlay}
      prompt={
        <InlineTextarea
          value={draft.prompt ?? ''}
          onChange={(prompt) => onChange({ prompt: prompt || undefined })}
          placeholder={words.prompt}
          maxLength={1000}
        />
      }
    >
      <div className="@2xl:grid-cols-[minmax(0,15rem)_minmax(0,1fr)] @2xl:gap-8 grid gap-6">
        {/* They stay in sight while everything they are going to hear is being written. */}
        <div className="@2xl:sticky @2xl:top-4 @2xl:self-start flex flex-col gap-4">
          <AtTheCounter
            who={who}
            mood={turns[0]?.mood ?? 'calm'}
            // There is less room beside their head here than on the stage.
            className="@2xl:[&_.stage-emote]:right-[7%]"
            name={
              <InlineText
                value={draft.character ?? ''}
                onChange={(character) => onChange({ character })}
                placeholder={words.character}
                maxLength={40}
                className="text-center"
              />
            }
          />
          <div className="flex items-center gap-3">
            <Portrait who={studentAs(draft.role)} mood="happy" className="size-11 rounded-2xl" />
            <InlineText
              value={draft.role ?? ''}
              onChange={(role) => onChange({ role: role || undefined })}
              placeholder={words.role}
              maxLength={40}
              className="font-semibold"
            />
          </div>
        </div>

        <div className="flex min-w-0 flex-col gap-3">
          <ol className="flex flex-col gap-8">
            {turns.map((turn) => (
              <li key={turn.id} className="flex flex-col gap-3">
                <div className="flex items-start gap-3">
                  <MoodPicker
                    who={who}
                    mood={turn.mood}
                    onChange={(mood) => setTurn(turn.id, { mood })}
                    className="size-11 rounded-2xl"
                    t={t}
                  />
                  <div className="stage-speech min-w-0 flex-1 before:hidden">
                    <InlineTextarea
                      value={turn.says}
                      onChange={(says) => setTurn(turn.id, { says })}
                      placeholder={words.says}
                      maxLength={300}
                    />
                  </div>
                  <RemoveRow
                    label={words.remove}
                    disabled={turns.length <= 1}
                    className="mt-2.5"
                    onClick={() => onChange({ turns: turns.filter((one) => one.id !== turn.id) })}
                  />
                </div>

                <ul className="@lg:pl-14 flex flex-col gap-3">
                  {turn.choices.map((choice) => (
                    <li key={choice.id} className="flex items-start gap-2">
                      <button
                        type="button"
                        aria-pressed={choice.best}
                        aria-label={words.best}
                        title={words.best}
                        onClick={() => setChoice(turn, choice.id, { best: !choice.best })}
                        className="aria-pressed:text-(--w-glow) focus-visible:ring-(--w-glow) text-(--s-muted) hover:text-(--w-glow) mt-3 grid size-7 shrink-0 place-items-center rounded-full outline-none transition-colors duration-150 focus-visible:ring-2"
                      >
                        <StarIcon className={cn('size-[18px]', choice.best && 'fill-current')} />
                      </button>

                      <div className="stage-reply min-w-0 flex-1">
                        <InlineText
                          value={choice.text}
                          onChange={(text) => setChoice(turn, choice.id, { text })}
                          placeholder={words.reply}
                          maxLength={200}
                        />
                        <div className="mt-2 flex items-center gap-2.5 text-[15px] font-normal">
                          <CornerDownRightIcon className="size-4 shrink-0 opacity-60" />
                          <MoodPicker
                            who={who}
                            mood={choice.mood}
                            onChange={(mood) => setChoice(turn, choice.id, { mood })}
                            className="size-8 rounded-xl"
                            t={t}
                          />
                          <InlineText
                            value={choice.reply ?? ''}
                            onChange={(reply) =>
                              setChoice(turn, choice.id, { reply: reply || undefined })
                            }
                            placeholder={words.reaction}
                            maxLength={200}
                          />
                        </div>
                        <div className="mt-2 flex items-start gap-2.5 text-[15px] font-normal">
                          <LightbulbIcon className="mt-1 size-4 shrink-0 opacity-60" />
                          <InlineText
                            value={choice.note ?? ''}
                            onChange={(note) =>
                              setChoice(turn, choice.id, { note: note || undefined })
                            }
                            placeholder={words.advice}
                            maxLength={200}
                          />
                        </div>
                      </div>

                      <RemoveRow
                        label={words.remove}
                        disabled={turn.choices.length <= 2}
                        className="mt-3"
                        onClick={() =>
                          setTurn(turn.id, {
                            choices: turn.choices.filter((one) => one.id !== choice.id),
                          })
                        }
                      />
                    </li>
                  ))}

                  {turn.choices.length < 4 ? (
                    <li className="pl-9">
                      <AddRow
                        onClick={() =>
                          setTurn(turn.id, { choices: [...turn.choices, newRoleChoice(false)] })
                        }
                      >
                        {words.addLine}
                      </AddRow>
                    </li>
                  ) : null}
                </ul>
              </li>
            ))}
          </ol>

          {turns.length < 12 ? (
            <AddRow onClick={() => onChange({ turns: [...turns, newRoleTurn()] })}>
              {words.addTurn}
            </AddRow>
          ) : null}
        </div>
      </div>
    </ExerciseShell>
  )
}

export function WheelEditor({ draft, onChange, t }: EditorProps<'wheel'>) {
  const words = t.library.editor.fields
  const items = draft.items ?? []

  return (
    <ExerciseShell
      type="wheel"
      label={t.library.blocks.wheel}
      prompt={
        <InlineTextarea
          value={draft.prompt ?? ''}
          onChange={(prompt) => onChange({ prompt: prompt || undefined })}
          placeholder={words.prompt}
          maxLength={1000}
        />
      }
    >
      <div className="@2xl:grid-cols-[minmax(0,17rem)_minmax(0,1fr)] @2xl:gap-9 grid items-start gap-6">
        <Wheel order={items.map((item) => item.id)} className="mx-auto w-full max-w-[17rem]" />

        <div className="flex min-w-0 flex-col gap-2">
          <ol className="flex flex-col gap-2">
            {items.map((item, at) => (
              <li key={item.id} className="stage-row">
                <span className="stage-count" aria-hidden>
                  {at + 1}
                </span>
                <InlineText
                  value={item.text}
                  onChange={(text) =>
                    onChange({
                      items: items.map((one) => (one.id === item.id ? { ...one, text } : one)),
                    })
                  }
                  placeholder={words.topic}
                  maxLength={200}
                />
                <RemoveRow
                  label={words.remove}
                  disabled={items.length <= 3}
                  onClick={() => onChange({ items: items.filter((one) => one.id !== item.id) })}
                />
              </li>
            ))}
          </ol>

          {items.length < 12 ? (
            <AddRow onClick={() => onChange({ items: [...items, { id: newId(), text: '' }] })}>
              {words.addTopic}
            </AddRow>
          ) : null}
        </div>
      </div>
    </ExerciseShell>
  )
}
