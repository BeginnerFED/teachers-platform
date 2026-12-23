'use client'

import { useState } from 'react'
import { ShuffleIcon } from 'lucide-react'
import { hashString } from '@tp/shared'
import { Textarea } from '@/components/ui/textarea'
import { cn } from '@/lib/utils'
import { Stroke, VoiceNote } from '../../blocks/games'
import { ExerciseShell } from '../../blocks/shell'
import { tileClass } from '../../blocks/types'
import { WRITING } from '../../blocks/writing'
import { hue } from '../../stage/palette'
import { Bubble } from '../../stage/prose'
import { onTheRight } from '../../stage/script'
import { hush, say, useVoice } from '../../stage/voice'
import { newId, segmentsToText, textToSegments, type EditorProps } from '../block-defaults'
import { AddRow, RemoveRow } from '../fields'
import { GapText } from '../gap-text'
import { InlineText, InlineTextarea, SettingNumber, SettingToggle, Settings } from '../inline'
import { generateWordSearch, normaliseWord } from '../word-search'

/** The games, as the author writes them: the player's own frame with the words typed in. */

export function MemoryMatchEditor({ draft, onChange, t }: EditorProps<'memory_match'>) {
  const pairs = draft.pairs ?? []

  const set = (id: string, patch: Partial<(typeof pairs)[number]>) =>
    onChange({ pairs: pairs.map((p) => (p.id === id ? { ...p, ...patch } : p)) })

  return (
    <ExerciseShell
      type="memory_match"
      label={t.library.blocks.memory}
      prompt={
        <InlineText
          value={draft.prompt ?? ''}
          onChange={(prompt) => onChange({ prompt: prompt || undefined })}
          placeholder={t.library.editor.fields.prompt}
          maxLength={1000}
        />
      }
    >
      {/* Both cards of every pair face up, side by side, the way the student will see
          them once found. */}
      <ul className="flex flex-col gap-2">
        {pairs.map((pair) => (
          <li key={pair.id} className="grid grid-cols-[1fr_1fr_auto] items-stretch gap-2">
            <div className="text-(--w-ink) flex min-h-14 items-center rounded-2xl bg-white px-3 py-2 font-semibold leading-snug">
              <InlineText
                value={pair.a}
                onChange={(a) => set(pair.id, { a })}
                placeholder={t.library.editor.fields.pairA}
                maxLength={60}
                className="text-center"
              />
            </div>
            <div className="text-(--w-ink) flex min-h-14 items-center rounded-2xl bg-white px-3 py-2 font-semibold leading-snug">
              <InlineText
                value={pair.b}
                onChange={(b) => set(pair.id, { b })}
                placeholder={t.library.editor.fields.pairB}
                maxLength={60}
                className="text-center"
              />
            </div>
            <div className="flex items-center">
              <RemoveRow
                label={t.library.editor.fields.remove}
                disabled={pairs.length <= 2}
                onClick={() => onChange({ pairs: pairs.filter((p) => p.id !== pair.id) })}
              />
            </div>
          </li>
        ))}
      </ul>

      {pairs.length < 12 ? (
        <AddRow
          className="mt-2"
          onClick={() => onChange({ pairs: [...pairs, { id: newId(), a: '', b: '' }] })}
        >
          {t.library.editor.fields.addPair}
        </AddRow>
      ) : null}
    </ExerciseShell>
  )
}

export function WordSearchEditor({ draft, onChange, t }: EditorProps<'word_search'>) {
  // What is being typed, one row per word; what is stored is the normalised, non-empty
  // subset. A row being typed into must not vanish for being empty.
  const [rows, setRows] = useState<string[]>(() => (draft.words?.length ? draft.words : ['']))
  const [nonce, setNonce] = useState(0)

  const size = draft.size ?? 10
  const placements = draft.placements ?? []
  const grid = draft.grid ?? []

  const rebuild = (nextRows: string[], nextSize: number, nextNonce: number) => {
    const words = [...new Set(nextRows.map(normaliseWord).filter((w) => w.length >= 2))]
    const built =
      words.length > 0
        ? generateWordSearch(
            words,
            nextSize,
            hashString(words.join('|')) + nextSize * 7919 + nextNonce,
          )
        : null

    onChange({
      words,
      size: nextSize,
      grid: built?.grid ?? [],
      placements: built?.placements ?? [],
    })
  }

  const failed = (draft.words?.length ?? 0) > 0 && grid.length === 0

  return (
    <div>
      <Settings>
        <SettingNumber
          label={t.library.editor.fields.gridSize}
          value={size}
          min={6}
          max={16}
          onChange={(next) => rebuild(rows, Math.min(16, Math.max(6, next ?? 10)), nonce)}
        />
        <button
          type="button"
          onClick={() => {
            setNonce(nonce + 1)
            rebuild(rows, size, nonce + 1)
          }}
          className="hover:text-foreground flex items-center gap-1"
        >
          <ShuffleIcon className="size-3" />
          {t.library.editor.fields.regenerate}
        </button>
      </Settings>

      <ExerciseShell
        type="word_search"
        label={t.library.blocks.wordSearch}
        prompt={
          <InlineText
            value={draft.prompt ?? ''}
            onChange={(prompt) => onChange({ prompt: prompt || undefined })}
            placeholder={t.library.editor.fields.prompt}
            maxLength={1000}
          />
        }
      >
        <div className="@2xl:flex-row @2xl:items-start flex flex-col gap-6">
          {/* The puzzle as the student gets it, with every word already found. */}
          {grid.length > 0 ? (
            <div
              className="stage-letters cursor-default"
              style={{ '--n': size } as React.CSSProperties}
            >
              <svg viewBox={`0 0 ${size} ${size}`} className="stage-strokes" aria-hidden>
                {placements.map((placement, at) => (
                  <Stroke key={placement.word} cells={placement.cells} style={hue(at)} />
                ))}
              </svg>
              {grid.map((row, r) =>
                row.map((letter, c) => <span key={`${r},${c}`}>{letter}</span>),
              )}
            </div>
          ) : (
            <div className="bg-(--w-paper) text-(--s-muted) flex min-h-40 flex-1 items-center justify-center rounded-[20px] p-5 text-center text-[15px]">
              {failed ? t.library.editor.fields.gridTooSmall : t.library.editor.fields.words}
            </div>
          )}

          <div className="flex min-w-40 flex-1 flex-col gap-1.5">
            {rows.map((row, index) => (
              <div key={index} className="stage-word flex items-center gap-1 pr-1.5">
                <InlineText
                  value={row}
                  onChange={(next) => {
                    const upper = next.toUpperCase()
                    const nextRows = rows.map((r, i) => (i === index ? upper : r))
                    setRows(nextRows)
                    rebuild(nextRows, size, nonce)
                  }}
                  placeholder={t.library.editor.fields.addWord}
                  maxLength={12}
                  className="uppercase"
                />
                <RemoveRow
                  label={t.library.editor.fields.remove}
                  disabled={rows.length <= 1}
                  className="size-5"
                  onClick={() => {
                    const nextRows = rows.filter((_, i) => i !== index)
                    setRows(nextRows)
                    rebuild(nextRows, size, nonce)
                  }}
                />
              </div>
            ))}

            {rows.length < 12 ? (
              <AddRow onClick={() => setRows([...rows, ''])}>
                {t.library.editor.fields.addWord}
              </AddRow>
            ) : null}
          </div>
        </div>
      </ExerciseShell>
    </div>
  )
}

export function DialogueOrderEditor({ draft, onChange, t }: EditorProps<'dialogue_order'>) {
  const lines = draft.lines ?? []
  const onRight = onTheRight(lines.map((line) => line.speaker))

  const set = (id: string, patch: Partial<(typeof lines)[number]>) =>
    onChange({ lines: lines.map((l) => (l.id === id ? { ...l, ...patch } : l)) })

  return (
    <ExerciseShell
      type="dialogue_order"
      label={t.library.blocks.dialogue}
      prompt={
        <InlineText
          value={draft.prompt ?? ''}
          onChange={(prompt) => onChange({ prompt: prompt || undefined })}
          placeholder={t.library.editor.fields.prompt}
          maxLength={1000}
        />
      }
      hint={t.library.blocks.dialogueHint}
    >
      {/* The conversation whole, in the order it is spoken; the student gets it in pieces. */}
      <ol className="stage-slot flex flex-col gap-3 p-4">
        {lines.map((line) => {
          const right = onRight(line.speaker)

          return (
            <li
              key={line.id}
              className={cn('flex items-center gap-1', right && 'flex-row-reverse')}
            >
              <div className="min-w-0 flex-1">
                <Bubble
                  speaker={line.speaker}
                  right={right}
                  name={
                    <InlineText
                      value={line.speaker}
                      onChange={(speaker) => set(line.id, { speaker })}
                      placeholder={t.library.editor.fields.speaker}
                      maxLength={40}
                      className={cn('mx-0 w-auto min-w-[8ch]', right && 'text-right')}
                    />
                  }
                >
                  <InlineText
                    value={line.text}
                    onChange={(text) => set(line.id, { text })}
                    placeholder={t.library.editor.fields.line}
                    maxLength={300}
                    className="w-auto min-w-[14ch] max-w-full"
                  />
                </Bubble>
              </div>
              <RemoveRow
                label={t.library.editor.fields.remove}
                disabled={lines.length <= 2}
                onClick={() => onChange({ lines: lines.filter((l) => l.id !== line.id) })}
              />
            </li>
          )
        })}
      </ol>

      {lines.length < 12 ? (
        <AddRow
          className="mt-2"
          onClick={() =>
            onChange({
              lines: [...lines, { id: newId(), speaker: lines.at(-2)?.speaker ?? '', text: '' }],
            })
          }
        >
          {t.library.editor.fields.addLine}
        </AddRow>
      ) : null}
    </ExerciseShell>
  )
}

export function DictationEditor({ draft, onChange, t }: EditorProps<'dictation'>) {
  const voice = useVoice()
  const speaking = voice.key === draft.id

  return (
    <div>
      <Settings>
        <SettingNumber
          label={t.library.editor.fields.rate}
          value={draft.rate ?? 0.9}
          min={0.5}
          max={1.2}
          step={0.1}
          onChange={(rate) => onChange({ rate: rate ?? 0.9 })}
        />
        <SettingNumber
          label={`${t.library.editor.fields.plays} (0 = ${t.library.editor.fields.unlimited})`}
          value={draft.plays ?? 3}
          min={0}
          max={10}
          onChange={(plays) => onChange({ plays: plays ?? 3 })}
        />
      </Settings>

      <ExerciseShell
        type="dictation"
        label={t.library.blocks.dictation}
        prompt={
          <InlineText
            value={draft.prompt ?? ''}
            onChange={(prompt) => onChange({ prompt: prompt || undefined })}
            placeholder={t.library.editor.fields.prompt}
            maxLength={1000}
          />
        }
      >
        {/* What the voice will say — the one thing the student never reads. */}
        <div className="on-glow mb-3 rounded-2xl px-4 py-3">
          <InlineTextarea
            value={draft.text ?? ''}
            onChange={(text) => onChange({ text })}
            placeholder={t.library.editor.fields.dictationText}
            maxLength={500}
            className="text-[1.0625rem] font-medium leading-relaxed"
          />
        </div>

        <VoiceNote
          id={draft.id}
          speaking={speaking}
          disabled={!voice.supported || !draft.text}
          onPlay={() =>
            speaking
              ? hush()
              : say({ key: draft.id, text: draft.text ?? '', rate: draft.rate ?? 0.9 })
          }
          t={t}
        >
          <span className="text-sm tabular-nums">
            {draft.plays
              ? `${draft.plays} ${t.library.blocks.listensLeft}`
              : t.library.editor.fields.unlimited}
          </span>
        </VoiceNote>

        <Textarea
          disabled
          placeholder={t.library.blocks.dictationPlaceholder}
          className={cn(WRITING, 'min-h-[7.1rem] resize-none')}
        />
      </ExerciseShell>
    </div>
  )
}

export function SpeedRoundEditor({ draft, onChange, t }: EditorProps<'speed_round'>) {
  const items = draft.items ?? []
  // Raw text per item, for the same reason the gap-fill keeps it: the half-typed marker.
  const [raw, setRaw] = useState<Record<string, string>>(() =>
    Object.fromEntries(items.map((item) => [item.id, segmentsToText(item.segments)])),
  )

  return (
    <div>
      <Settings>
        <SettingNumber
          label={t.library.editor.fields.secondsPerItem}
          value={draft.secondsPerItem ?? 10}
          min={5}
          max={60}
          onChange={(seconds) => onChange({ secondsPerItem: seconds ?? 10 })}
        />
        <SettingToggle
          label={t.library.editor.fields.caseSensitive}
          checked={draft.caseSensitive ?? false}
          onChange={(caseSensitive) => onChange({ caseSensitive })}
        />
      </Settings>

      <ExerciseShell
        type="speed_round"
        label={t.library.blocks.speedRound}
        prompt={
          <InlineText
            value={draft.prompt ?? ''}
            onChange={(prompt) => onChange({ prompt: prompt || undefined })}
            placeholder={t.library.editor.fields.prompt}
            maxLength={1000}
          />
        }
      >
        <ol className="flex flex-col gap-2.5">
          {items.map((item, index) => (
            <li
              key={item.id}
              className={cn(
                tileClass(undefined),
                // Paper lies on the dark here, so what is written on it is ink again.
                'flex items-start gap-2.5 px-4 py-3 [--s-ink:var(--w-ink)] [--s-muted:var(--w-muted)]',
              )}
            >
              <span className="text-(--s-muted) mt-2.5 w-4 shrink-0 text-[13px] tabular-nums">
                {index + 1}
              </span>
              <div className="min-w-0 flex-1">
                <GapText
                  value={raw[item.id] ?? ''}
                  onChange={(next) => {
                    setRaw({ ...raw, [item.id]: next })
                    onChange({
                      items: items.map((i) =>
                        i.id === item.id ? { ...i, segments: textToSegments(next) } : i,
                      ),
                    })
                  }}
                  placeholder={t.library.editor.fields.gapText}
                  t={t}
                />
              </div>
              <RemoveRow
                label={t.library.editor.fields.remove}
                disabled={items.length <= 1}
                onClick={() => onChange({ items: items.filter((i) => i.id !== item.id) })}
              />
            </li>
          ))}
        </ol>

        {items.length < 20 ? (
          <AddRow
            className="mt-2"
            onClick={() => onChange({ items: [...items, { id: newId(), segments: [] }] })}
          >
            {t.library.editor.fields.addItem}
          </AddRow>
        ) : null}
      </ExerciseShell>
    </div>
  )
}
