'use client'

import { useState } from 'react'
import { cn } from '@/lib/utils'
import { ExerciseShell } from '../../blocks/shell'
import { tileClass } from '../../blocks/types'
import { basketHue, hue } from '../../stage/palette'
import { newId, splitWords, type EditorProps } from '../block-defaults'
import { AddRow, RemoveRow } from '../fields'
import { InlineText } from '../inline'

/** The blocks answered by putting things in order or in groups, drawn as the player draws them. */

export function MatchingEditor({ draft, onChange, t }: EditorProps<'matching'>) {
  const pairs = draft.pairs ?? []

  const set = (id: string, patch: Partial<(typeof pairs)[number]>) =>
    onChange({ pairs: pairs.map((p) => (p.id === id ? { ...p, ...patch } : p)) })

  return (
    <ExerciseShell
      type="matching"
      label={t.library.blocks.matchPairs}
      prompt={
        <InlineText
          value={draft.prompt ?? ''}
          onChange={(prompt) => onChange({ prompt: prompt || undefined })}
          placeholder={t.library.editor.fields.prompt}
          maxLength={1000}
        />
      }
      hint={t.library.blocks.matchHint}
    >
      {/* The two columns the student gets, pair by pair, with every wire already in place —
          which is the one thing the student never sees. */}
      <ul className="flex flex-col gap-2.5">
        {pairs.map((pair, at) => (
          <li key={pair.id} style={hue(at)} className="flex items-center gap-1">
            <div className="grid min-w-0 flex-1 grid-cols-[minmax(0,5fr)_1.75rem_minmax(0,6fr)] items-center">
              <div
                data-side="right"
                data-joined
                className={cn(
                  tileClass(undefined),
                  'stage-end min-h-13 flex items-center px-3.5 py-2.5 text-base font-semibold leading-snug',
                )}
              >
                <InlineText
                  value={pair.left}
                  onChange={(left) => set(pair.id, { left })}
                  placeholder={t.library.editor.fields.left}
                  maxLength={200}
                />
              </div>

              <span className="stage-link" aria-hidden />

              <div
                data-side="left"
                data-joined
                className={cn(
                  tileClass(undefined),
                  'stage-end min-h-13 flex items-center px-3.5 py-2.5 text-[15px] leading-snug',
                )}
              >
                <InlineText
                  value={pair.right}
                  onChange={(right) => set(pair.id, { right })}
                  placeholder={t.library.editor.fields.right}
                  maxLength={200}
                />
              </div>
            </div>

            <RemoveRow
              label={t.library.editor.fields.remove}
              disabled={pairs.length <= 2}
              onClick={() => onChange({ pairs: pairs.filter((p) => p.id !== pair.id) })}
            />
          </li>
        ))}
      </ul>

      {pairs.length < 10 ? (
        <AddRow
          className="mt-2"
          onClick={() => onChange({ pairs: [...pairs, { id: newId(), left: '', right: '' }] })}
        >
          {t.library.editor.fields.addPair}
        </AddRow>
      ) : null}
    </ExerciseShell>
  )
}

export function CategorizeEditor({ draft, onChange, t }: EditorProps<'categorize'>) {
  const categories = draft.categories ?? []
  const items = draft.items ?? []

  return (
    <ExerciseShell
      type="categorize"
      label={t.library.blocks.categorise}
      prompt={
        <InlineText
          value={draft.prompt ?? ''}
          onChange={(prompt) => onChange({ prompt: prompt || undefined })}
          placeholder={t.library.editor.fields.prompt}
          maxLength={1000}
        />
      }
      hint={t.library.blocks.categoriseHint}
    >
      {/* The baskets the student sorts into, each already holding what belongs in it. An
          item is added inside its basket, which is how it gets its category — no dropdown. */}
      <div
        className={cn(
          '@lg:grid-cols-2 grid gap-3',
          categories.length % 3 === 0 && '@2xl:grid-cols-3',
        )}
      >
        {categories.map((category, at) => {
          const inside = items.filter((item) => item.categoryId === category.id)

          return (
            <div key={category.id} style={basketHue(at)} className="stage-basket">
              <div className="stage-basket-lid gap-1 after:hidden">
                <InlineText
                  value={category.label}
                  onChange={(label) =>
                    onChange({
                      categories: categories.map((c) =>
                        c.id === category.id ? { ...c, label } : c,
                      ),
                    })
                  }
                  placeholder={t.library.editor.fields.category}
                  maxLength={80}
                />
                <RemoveRow
                  label={t.library.editor.fields.remove}
                  disabled={categories.length <= 2}
                  onClick={() =>
                    onChange({
                      categories: categories.filter((c) => c.id !== category.id),
                      items: items.filter((i) => i.categoryId !== category.id),
                    })
                  }
                />
              </div>

              <ul className="flex flex-wrap content-start items-center gap-2 p-3">
                {inside.map((item) => (
                  <li
                    key={item.id}
                    className="stage-piece flex max-w-full items-center gap-0.5 py-1.5 pl-3 pr-1.5 text-[15px] font-medium"
                  >
                    <InlineText
                      value={item.text}
                      onChange={(text) =>
                        onChange({
                          items: items.map((i) => (i.id === item.id ? { ...i, text } : i)),
                        })
                      }
                      placeholder={t.library.editor.fields.items}
                      maxLength={200}
                      className="w-auto min-w-[3ch] max-w-full"
                    />
                    <RemoveRow
                      label={t.library.editor.fields.remove}
                      className="size-5"
                      onClick={() => onChange({ items: items.filter((i) => i.id !== item.id) })}
                    />
                  </li>
                ))}

                {items.length < 20 ? (
                  <li>
                    <AddRow
                      className="text-(--w-ink)"
                      onClick={() =>
                        onChange({
                          items: [...items, { id: newId(), text: '', categoryId: category.id }],
                        })
                      }
                    >
                      {t.library.editor.fields.addItem}
                    </AddRow>
                  </li>
                ) : null}
              </ul>
            </div>
          )
        })}
      </div>

      {categories.length < 5 ? (
        <AddRow
          className="mt-2"
          onClick={() => onChange({ categories: [...categories, { id: newId(), label: '' }] })}
        >
          {t.library.editor.fields.addCategory}
        </AddRow>
      ) : null}
    </ExerciseShell>
  )
}

export function SentenceBuilderEditor({ draft, onChange, t }: EditorProps<'sentence_builder'>) {
  // Raw text kept locally for the same reason as the gap-fill: the words are what is
  // saved, but a trailing space is what is being typed.
  const [sentence, setSentence] = useState(() => (draft.correct ?? []).join(' '))
  const [distractors, setDistractors] = useState(() => (draft.distractors ?? []).join(' '))

  const words = draft.correct ?? []
  const extras = draft.distractors ?? []

  return (
    <ExerciseShell
      type="sentence_builder"
      label={t.library.blocks.buildSentence}
      prompt={
        <InlineText
          value={draft.prompt ?? ''}
          onChange={(prompt) => onChange({ prompt: prompt || undefined })}
          placeholder={t.library.editor.fields.prompt}
          maxLength={1000}
        />
      }
      hint={t.library.blocks.buildHint}
    >
      {/* The sentence where the student will build it, and then the pieces they will be
          handed, with the extras drawn dashed so they can be told apart. */}
      <div className="stage-slot flex min-h-[4.5rem] items-center p-4">
        <InlineText
          value={sentence}
          onChange={(next) => {
            setSentence(next)
            onChange({ correct: splitWords(next) })
          }}
          placeholder={t.library.editor.fields.sentenceHint}
          className="text-[1.0625rem] font-medium"
        />
      </div>

      {words.length > 0 || extras.length > 0 ? (
        <ul className="mt-4 flex flex-wrap gap-2">
          {words.map((word, index) => (
            <li
              key={`${word}-${index}`}
              className="stage-piece px-3.5 py-2 text-[1.0625rem] font-medium"
            >
              {word}
            </li>
          ))}
          {extras.map((word, index) => (
            <li
              key={`x-${word}-${index}`}
              className="border-(--w-muted)/50 text-(--w-muted) rounded-[14px] border-[1.5px] border-dashed px-3.5 py-2 text-[1.0625rem] font-medium"
            >
              {word}
            </li>
          ))}
        </ul>
      ) : null}

      <InlineText
        value={distractors}
        onChange={(next) => {
          setDistractors(next)
          onChange({ distractors: splitWords(next) })
        }}
        placeholder={`${t.library.editor.fields.distractors}. ${t.library.editor.fields.distractorsHint}`}
        className="text-(--s-muted) mt-4 text-[15px]"
      />
    </ExerciseShell>
  )
}

export function FlashcardsEditor({ draft, onChange, t }: EditorProps<'flashcards'>) {
  const cards = draft.cards ?? []

  const set = (id: string, patch: Partial<(typeof cards)[number]>) =>
    onChange({ cards: cards.map((c) => (c.id === id ? { ...c, ...patch } : c)) })

  return (
    <ExerciseShell
      type="flashcards"
      label={t.library.blocks.flashcards}
      prompt={
        <InlineText
          value={draft.prompt ?? ''}
          onChange={(prompt) => onChange({ prompt: prompt || undefined })}
          placeholder={t.library.editor.fields.prompt}
          maxLength={1000}
        />
      }
    >
      {/* Every card with both faces up — the front as the student first sees it, the back
          as it flips to — since the author needs both at once. */}
      <ol className="flex flex-col gap-3">
        {cards.map((card, index) => (
          <li key={card.id} className="flex items-stretch gap-1.5">
            <div className="@lg:grid-cols-2 grid min-w-0 flex-1 gap-1.5">
              <div className="on-glow flex min-h-24 flex-col justify-center rounded-[20px] p-4">
                <InlineText
                  value={card.front}
                  onChange={(front) => set(card.id, { front })}
                  placeholder={t.library.editor.fields.front}
                  maxLength={200}
                  className="stage-type text-center text-lg font-semibold leading-snug"
                />
              </div>

              <div className="on-deep flex min-h-24 flex-col justify-center gap-1 rounded-[20px] p-4">
                <InlineText
                  value={card.back}
                  onChange={(back) => set(card.id, { back })}
                  placeholder={t.library.editor.fields.back}
                  maxLength={400}
                  className="stage-type text-center text-lg font-semibold leading-snug"
                />
                <InlineText
                  value={card.hint ?? ''}
                  onChange={(hint) => set(card.id, { hint: hint || undefined })}
                  placeholder={t.library.editor.fields.hint}
                  maxLength={200}
                  className="text-(--s-muted) text-center text-sm"
                />
              </div>
            </div>

            <div className="flex w-6 flex-col items-center justify-between py-2">
              <span className="text-(--s-muted) text-[13px] tabular-nums">{index + 1}</span>
              <RemoveRow
                label={t.library.editor.fields.remove}
                disabled={cards.length <= 1}
                onClick={() => onChange({ cards: cards.filter((c) => c.id !== card.id) })}
              />
            </div>
          </li>
        ))}
      </ol>

      {cards.length < 40 ? (
        <AddRow
          className="mt-2"
          onClick={() => onChange({ cards: [...cards, { id: newId(), front: '', back: '' }] })}
        >
          {t.library.editor.fields.addCard}
        </AddRow>
      ) : null}
    </ExerciseShell>
  )
}
