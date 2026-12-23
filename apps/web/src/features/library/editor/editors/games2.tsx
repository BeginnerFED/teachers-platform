'use client'

import { useState } from 'react'
import { ShuffleIcon } from 'lucide-react'
import { cn } from '@/lib/utils'
import { ExerciseShell } from '../../blocks/shell'
import { boardOf, tileClass } from '../../blocks/types'
import { Balloons, WordBoxes } from '../../stage/balloons'
import { newId, splitWords, type EditorProps } from '../block-defaults'
import { generateCrossword } from '../crossword'
import { AddRow, RemoveRow } from '../fields'
import { InlineText, InlineTextarea, SettingNumber, Settings } from '../inline'
import { WordPicker } from '../word-picker'
import { normaliseWord } from '../word-search'

/** The second set of games, as the author writes them. */

export function HangmanEditor({ draft, onChange, t }: EditorProps<'hangman'>) {
  const word = draft.word ?? ''
  const maxMisses = draft.maxMisses ?? 6

  return (
    <div>
      <Settings>
        <SettingNumber
          label={t.library.editor.fields.maxMisses}
          value={maxMisses}
          min={3}
          max={10}
          onChange={(next) => onChange({ maxMisses: next ?? 6 })}
        />
      </Settings>

      <ExerciseShell
        type="hangman"
        label={t.library.blocks.hangman}
        prompt={
          <InlineText
            value={draft.prompt ?? ''}
            onChange={(prompt) => onChange({ prompt: prompt || undefined })}
            placeholder={t.library.editor.fields.prompt}
            maxLength={1000}
          />
        }
        hint={
          <InlineText
            value={draft.hint ?? ''}
            onChange={(hint) => onChange({ hint: hint || undefined })}
            placeholder={t.library.editor.fields.hint}
            maxLength={120}
          />
        }
      >
        <Balloons
          total={Math.min(10, Math.max(3, maxMisses))}
          popped={0}
          state="flying"
          label={`${t.library.editor.fields.maxMisses}: ${maxMisses}`}
        />

        {/* The word as its boxes, filled in for the author. */}
        <WordBoxes length={word.length || 1} aria-hidden>
          {[...(word || '\u00a0')].map((letter, index) => (
            <span key={index} className="stage-letter-box" data-shown>
              {letter}
            </span>
          ))}
        </WordBoxes>

        <InlineText
          value={word}
          onChange={(next) => onChange({ word: normaliseWord(next) })}
          placeholder={t.library.editor.fields.word}
          maxLength={15}
          className="mx-auto max-w-64 text-center text-lg font-semibold uppercase tracking-widest"
        />
      </ExerciseShell>
    </div>
  )
}

export function AnagramEditor({ draft, onChange, t }: EditorProps<'anagram'>) {
  const items = draft.items ?? []

  const set = (id: string, patch: Partial<(typeof items)[number]>) =>
    onChange({ items: items.map((i) => (i.id === id ? { ...i, ...patch } : i)) })

  return (
    <ExerciseShell
      type="anagram"
      label={t.library.blocks.anagram}
      prompt={
        <InlineText
          value={draft.prompt ?? ''}
          onChange={(prompt) => onChange({ prompt: prompt || undefined })}
          placeholder={t.library.editor.fields.prompt}
          maxLength={1000}
        />
      }
      hint={t.library.blocks.anagramHint}
    >
      <ul className="flex flex-col gap-6">
        {items.map((item) => (
          <li key={item.id}>
            <div className="mb-2.5 flex items-center gap-2">
              <InlineText
                value={item.hint ?? ''}
                onChange={(hint) => set(item.id, { hint: hint || undefined })}
                placeholder={t.library.editor.fields.hint}
                maxLength={120}
                className="text-[1.0625rem] font-medium"
              />
              <RemoveRow
                label={t.library.editor.fields.remove}
                disabled={items.length <= 1}
                onClick={() => onChange({ items: items.filter((i) => i.id !== item.id) })}
              />
            </div>

            {/* The word's letters as the tiles the student will be dealt — in order here,
                since the server does the shuffling. */}
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
              {item.word ? (
                <div
                  className="stage-tiles"
                  style={{ '--n': item.word.length } as React.CSSProperties}
                  aria-hidden
                >
                  {[...item.word].map((letter, index) => (
                    <span key={index} className="stage-piece">
                      {letter}
                    </span>
                  ))}
                </div>
              ) : null}
              <InlineText
                value={item.word}
                onChange={(word) => set(item.id, { word: word.replace(/[^A-Za-z'-]/g, '') })}
                placeholder={t.library.editor.fields.word}
                maxLength={20}
                className="text-(--s-muted) w-auto min-w-[12ch]"
              />
            </div>
          </li>
        ))}
      </ul>

      {items.length < 12 ? (
        <AddRow
          className="mt-2"
          onClick={() => onChange({ items: [...items, { id: newId(), word: '' }] })}
        >
          {t.library.editor.fields.addWord}
        </AddRow>
      ) : null}
    </ExerciseShell>
  )
}

export function SpotMistakeEditor({ draft, onChange, t }: EditorProps<'spot_mistake'>) {
  const items = draft.items ?? []
  // The sentence as typed, per item: the words are what is saved, the trailing space is
  // what is being typed.
  const [raw, setRaw] = useState<Record<string, string>>(() =>
    Object.fromEntries(items.map((item) => [item.id, item.words.join(' ')])),
  )

  const set = (id: string, patch: Partial<(typeof items)[number]>) =>
    onChange({ items: items.map((i) => (i.id === id ? { ...i, ...patch } : i)) })

  return (
    <ExerciseShell
      type="spot_mistake"
      label={t.library.blocks.spotMistake}
      prompt={
        <InlineText
          value={draft.prompt ?? ''}
          onChange={(prompt) => onChange({ prompt: prompt || undefined })}
          placeholder={t.library.editor.fields.prompt}
          maxLength={1000}
        />
      }
      hint={t.library.editor.fields.clickWrong}
    >
      <ul className="flex flex-col gap-2.5">
        {items.map((item) => (
          <li key={item.id} className={cn(tileClass(undefined), 'px-4 py-3')}>
            <div className="flex items-start gap-2">
              <div className="min-w-0 flex-1">
                <InlineText
                  value={raw[item.id] ?? ''}
                  onChange={(next) => {
                    setRaw({ ...raw, [item.id]: next })
                    const words = splitWords(next)
                    set(item.id, {
                      words,
                      wrongIndex: item.wrongIndex < words.length ? item.wrongIndex : -1,
                    })
                  }}
                  placeholder={t.library.editor.fields.sentence}
                  maxLength={400}
                  className="text-(--s-muted) text-[15px]"
                />

                {item.words.length > 0 ? (
                  <WordPicker
                    words={item.words}
                    selected={item.wrongIndex >= 0 ? [item.wrongIndex] : []}
                    onToggle={(index) =>
                      set(item.id, { wrongIndex: item.wrongIndex === index ? -1 : index })
                    }
                    mark="circle"
                    className="mt-1"
                  />
                ) : null}

                <div className="mt-1.5 flex items-baseline gap-2 text-[15px]">
                  <span className="text-(--s-muted) shrink-0">
                    {t.library.editor.fields.correction}:
                  </span>
                  <InlineText
                    value={item.correction}
                    onChange={(correction) => set(item.id, { correction })}
                    placeholder={item.words[item.wrongIndex] ?? '…'}
                    maxLength={60}
                    className="text-(--w-right) w-auto min-w-[8ch] font-semibold"
                  />
                </div>
              </div>

              <RemoveRow
                label={t.library.editor.fields.remove}
                disabled={items.length <= 1}
                onClick={() => onChange({ items: items.filter((i) => i.id !== item.id) })}
              />
            </div>
          </li>
        ))}
      </ul>

      {items.length < 10 ? (
        <AddRow
          className="mt-2"
          onClick={() =>
            onChange({
              items: [...items, { id: newId(), words: [], wrongIndex: -1, correction: '' }],
            })
          }
        >
          {t.library.editor.fields.addItem}
        </AddRow>
      ) : null}
    </ExerciseShell>
  )
}

export function HighlightWordsEditor({ draft, onChange, t }: EditorProps<'highlight_words'>) {
  const [raw, setRaw] = useState(() => (draft.words ?? []).join(' '))
  const words = draft.words ?? []
  const targets = draft.targets ?? []

  return (
    <ExerciseShell
      type="highlight_words"
      label={t.library.blocks.highlight}
      prompt={
        <InlineText
          value={draft.prompt ?? ''}
          onChange={(prompt) => onChange({ prompt })}
          placeholder={t.library.editor.fields.prompt}
          maxLength={1000}
        />
      }
      hint={t.library.editor.fields.clickTargets}
    >
      <InlineTextarea
        value={raw}
        onChange={(next) => {
          setRaw(next)
          const nextWords = splitWords(next)
          onChange({ words: nextWords, targets: targets.filter((i) => i < nextWords.length) })
        }}
        placeholder={t.library.editor.fields.passage}
        maxLength={4000}
        rows={2}
        className="text-(--s-muted) mb-3 text-[15px] leading-relaxed"
      />

      {words.length > 0 ? (
        <WordPicker
          words={words}
          mark="marker"
          selected={targets}
          onToggle={(index) =>
            onChange({
              targets: targets.includes(index)
                ? targets.filter((i) => i !== index)
                : [...targets, index].sort((a, b) => a - b),
            })
          }
        />
      ) : null}
    </ExerciseShell>
  )
}

export function CrosswordEditor({ draft, onChange, t }: EditorProps<'crossword'>) {
  const entries = draft.entries ?? []
  const placements = draft.placements ?? []

  const rebuild = (nextEntries: typeof entries) => {
    const built = generateCrossword(nextEntries.filter((e) => e.answer.length >= 2))
    onChange({
      entries: nextEntries,
      size: built?.size ?? 5,
      placements: built?.placements ?? [],
    })
  }

  const set = (id: string, patch: Partial<(typeof entries)[number]>) =>
    rebuild(entries.map((e) => (e.id === id ? { ...e, ...patch } : e)))

  // The board, with letters, for the author.
  const letters = new Map<string, string>()
  for (const p of placements) {
    const entry = entries.find((e) => e.id === p.id)
    if (!entry) continue
    ;[...entry.answer].forEach((letter, i) => {
      letters.set(
        `${p.dir === 'down' ? p.r + i : p.r},${p.dir === 'across' ? p.c + i : p.c}`,
        letter,
      )
    })
  }

  const { rows, cols } = boardOf(letters.keys())

  const ready = entries.filter((e) => e.answer.length >= 2).length
  const failed = ready >= 2 && placements.length === 0

  return (
    <div>
      <Settings>
        <button
          type="button"
          onClick={() => rebuild(entries)}
          className="hover:text-foreground flex items-center gap-1"
        >
          <ShuffleIcon className="size-3" />
          {t.library.editor.fields.regenerate}
        </button>
      </Settings>

      <ExerciseShell
        type="crossword"
        label={t.library.blocks.crossword}
        prompt={
          <InlineText
            value={draft.prompt ?? ''}
            onChange={(prompt) => onChange({ prompt: prompt || undefined })}
            placeholder={t.library.editor.fields.prompt}
            maxLength={1000}
          />
        }
      >
        <div className="@2xl:flex-row @2xl:items-start flex flex-col gap-7">
          {placements.length > 0 ? (
            <div
              className="stage-cells @2xl:max-w-[58%] shrink-0"
              style={{ '--n': cols } as React.CSSProperties}
              aria-hidden
            >
              {Array.from({ length: rows * cols }, (_, index) => {
                const key = `${Math.floor(index / cols)},${index % cols}`
                const letter = letters.get(key)

                return letter ? (
                  <span key={key} className="stage-cell cursor-default">
                    {letter}
                  </span>
                ) : (
                  <span key={key} />
                )
              })}
            </div>
          ) : (
            <div className="bg-(--s-soft) text-(--s-muted) flex min-h-40 flex-1 items-center justify-center rounded-[20px] p-5 text-center text-[15px]">
              {failed ? t.library.editor.fields.crosswordTooTight : t.library.editor.fields.words}
            </div>
          )}

          <ul className="flex min-w-0 flex-1 flex-col gap-2">
            {entries.map((entry) => (
              <li key={entry.id} className="flex items-start gap-2 text-[15px]">
                <InlineText
                  value={entry.answer}
                  onChange={(answer) => set(entry.id, { answer: normaliseWord(answer) })}
                  placeholder={t.library.editor.fields.answer}
                  maxLength={15}
                  className="w-[13ch] shrink-0 font-semibold uppercase tracking-wide"
                />
                <InlineText
                  value={entry.clue}
                  onChange={(clue) => set(entry.id, { clue })}
                  placeholder={t.library.editor.fields.clue}
                  maxLength={200}
                />
                <RemoveRow
                  label={t.library.editor.fields.remove}
                  disabled={entries.length <= 2}
                  onClick={() => rebuild(entries.filter((e) => e.id !== entry.id))}
                />
              </li>
            ))}

            {entries.length < 15 ? (
              <li>
                <AddRow
                  onClick={() => rebuild([...entries, { id: newId(), answer: '', clue: '' }])}
                >
                  {t.library.editor.fields.addWord}
                </AddRow>
              </li>
            ) : null}
          </ul>
        </div>
      </ExerciseShell>
    </div>
  )
}
