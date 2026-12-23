'use client'

import { useState } from 'react'
import { Textarea } from '@/components/ui/textarea'
import { cn } from '@/lib/utils'
import { ExerciseShell } from '../../blocks/shell'
import { WordMeter, WRITING } from '../../blocks/writing'
import { segmentsToText, textToSegments, type EditorProps } from '../block-defaults'
import { GapText } from '../gap-text'
import { InlineText, InlineTextarea, SettingNumber, SettingToggle, Settings } from '../inline'

/** The blocks answered by typing, drawn as the player draws them. */

export function GapFillEditor({ draft, onChange, t }: EditorProps<'gap_fill'>) {
  // The raw text is kept here rather than re-derived from the segments on every render:
  // `[[colour|` is not a gap until it is closed, and rebuilding the string from a parse
  // that dropped the half-typed marker would pull the characters out from under the
  // cursor. The segments are what gets saved; this is only what is being typed.
  const [text, setText] = useState(() => segmentsToText(draft.segments))

  return (
    <div>
      <Settings>
        <SettingToggle
          label={t.library.editor.fields.caseSensitive}
          checked={draft.caseSensitive ?? false}
          onChange={(caseSensitive) => onChange({ caseSensitive })}
        />
      </Settings>

      <ExerciseShell
        type="gap_fill"
        label={t.library.blocks.fillGaps}
        prompt={
          <InlineText
            value={draft.prompt ?? ''}
            onChange={(prompt) => onChange({ prompt: prompt || undefined })}
            placeholder={t.library.editor.fields.prompt}
            maxLength={1000}
          />
        }
      >
        <GapText
          value={text}
          onChange={(next) => {
            setText(next)
            onChange({ segments: textToSegments(next) })
          }}
          placeholder={t.library.editor.fields.gapText}
          t={t}
        />
      </ExerciseShell>
    </div>
  )
}

export function FreeWritingEditor({ draft, onChange, t }: EditorProps<'free_writing'>) {
  const { minWords, maxWords } = draft

  return (
    <div>
      <Settings>
        <SettingNumber
          label={t.library.editor.fields.minWords}
          value={minWords}
          min={1}
          onChange={(next) => onChange({ minWords: next })}
        />
        <SettingNumber
          label={t.library.editor.fields.maxWords}
          value={maxWords}
          min={1}
          onChange={(next) => onChange({ maxWords: next })}
        />
      </Settings>

      <ExerciseShell
        type="free_writing"
        label={t.library.blocks.writing}
        prompt={
          <InlineTextarea
            value={draft.prompt ?? ''}
            onChange={(prompt) => onChange({ prompt })}
            placeholder={t.library.editor.fields.prompt}
            maxLength={1000}
          />
        }
        hint={
          <InlineText
            value={draft.rubric ?? ''}
            onChange={(rubric) => onChange({ rubric: rubric || undefined })}
            placeholder={t.library.editor.fields.rubric}
            maxLength={1000}
          />
        }
      >
        {/* The sheet the student writes on, shown as they will find it. */}
        <Textarea
          disabled
          placeholder={t.library.blocks.writingPlaceholder}
          className={cn(WRITING, 'min-h-[9.2rem] resize-none')}
        />

        <WordMeter words={0} full={minWords ?? maxWords} />

        <div className="text-(--s-muted) mt-2 flex flex-wrap justify-between gap-x-4 gap-y-1 text-sm tabular-nums">
          <span>0 {t.library.blocks.words}</span>
          <span>
            {[
              minWords !== undefined ? `${t.library.blocks.minWords} ${minWords}` : null,
              maxWords !== undefined ? `${t.library.blocks.maxWords} ${maxWords}` : null,
            ]
              .filter(Boolean)
              .join(', ')}
          </span>
        </div>
      </ExerciseShell>
    </div>
  )
}
