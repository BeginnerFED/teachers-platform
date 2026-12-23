'use client'

import { useState } from 'react'
import { VideoIcon } from 'lucide-react'
import { CALLOUT_TONES } from '@tp/shared'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { cn } from '@/lib/utils'
import {
  CALLOUT_STYLE,
  dealtFrom,
  DividerBlock,
  HEADING_CLASS,
  Passage,
} from '../../blocks/presentation'
import { Prose } from '../../stage/prose'
import { extractYouTubeId, type EditorProps } from '../block-defaults'
import { InlineText, InlineTextarea, SettingNumber, SettingToggle, Settings } from '../inline'
import { MediaField } from '../media/media-field'
import { Written } from '../written'

/**
 * The blocks that say something, drawn exactly as the player draws them, with the words
 * typed straight into place. Compare each with its twin in blocks/presentation.tsx: the
 * pieces are the same pieces.
 */

export function HeadingEditor({ draft, onChange, t }: EditorProps<'heading'>) {
  const level = draft.level ?? 2

  return (
    <div>
      <Settings>
        <span>{t.library.editor.fields.headingLevel}</span>
        <Select
          value={String(level)}
          onValueChange={(value) => onChange({ level: value === '3' ? 3 : 2 })}
        >
          <SelectTrigger className="h-6 w-16 px-2 text-xs">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="2">H2</SelectItem>
            <SelectItem value="3">H3</SelectItem>
          </SelectContent>
        </Select>
      </Settings>

      <InlineText
        value={draft.text ?? ''}
        onChange={(text) => onChange({ text })}
        placeholder={t.library.editor.blocks.heading}
        maxLength={200}
        className={HEADING_CLASS[level]}
      />
    </div>
  )
}

export function TextEditor({ draft, onChange, t }: EditorProps<'text'>) {
  return (
    <Written
      value={draft.text ?? ''}
      onChange={(text) => onChange({ text, format: 'plain' })}
      placeholder={t.library.editor.fields.text}
      maxLength={5000}
      className="text-[1.0625rem] leading-relaxed"
    >
      <Prose id={draft.id} text={draft.text ?? ''} t={t} />
    </Written>
  )
}

export function CalloutEditor({ draft, onChange, t }: EditorProps<'callout'>) {
  const tone = draft.tone ?? 'info'
  const { icon: Icon, className } = CALLOUT_STYLE[tone]
  const dealt = dealtFrom(draft.title)

  const title = (
    <InlineText
      value={draft.title ?? ''}
      onChange={(next) => onChange({ title: next || undefined })}
      placeholder={t.library.editor.fields.title}
      maxLength={120}
    />
  )
  const text = (
    <Written
      value={draft.text ?? ''}
      onChange={(next) => onChange({ text: next })}
      placeholder={t.library.editor.fields.text}
      maxLength={2000}
      className={dealt ? 'text-[15px] leading-relaxed' : 'text-[1.0625rem] leading-relaxed'}
    >
      {dealt ? (
        <p className="whitespace-pre-line text-[15px] leading-relaxed">{draft.text}</p>
      ) : (
        <Prose id={draft.id} text={draft.text ?? ''} phrases={tone !== 'warning'} t={t} />
      )}
    </Written>
  )

  return (
    <div>
      <Settings>
        <span>{t.library.editor.fields.tone}</span>
        <Select
          value={tone}
          onValueChange={(next) => onChange({ tone: next as (typeof CALLOUT_TONES)[number] })}
        >
          <SelectTrigger className="h-6 w-32 px-2 text-xs">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {CALLOUT_TONES.map((option) => (
              <SelectItem key={option} value={option}>
                {t.library.editor.fields.tones[option]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </Settings>

      {/* The box the student sees, with the cursor inside it. A title that numbers a card
          deals it as one, here as there. */}
      {dealt ? (
        <aside className="stage-dealt">
          <span className="stage-dealt-number" aria-hidden>
            {dealt.number}
          </span>
          <div className="stage-type text-base font-semibold leading-snug">{title}</div>
          <div className="mt-2">{text}</div>
        </aside>
      ) : (
        <aside className={cn('stage-card', className)}>
          <div className="stage-type mb-3 flex items-start gap-3 text-lg font-semibold leading-snug">
            <Icon className="mt-0.5 size-5 shrink-0" />
            {title}
          </div>
          {text}
        </aside>
      )}
    </div>
  )
}

/**
 * The picture itself, once there is one — the same element the student gets, at the same
 * width. Empty, the frame is the control you drop a file onto. The description underneath
 * is not decoration: without it the picture is nothing at all to some students, which is
 * why the schema insists on it.
 */
export function ImageEditor({ draft, materialId, onChange, t }: EditorProps<'image'>) {
  return (
    <div className="grid gap-1.5">
      <MediaField
        kind="image"
        materialId={materialId}
        assetId={draft.assetId}
        alt={draft.alt}
        onAsset={(assetId) => onChange({ assetId })}
        onClear={() => onChange({ assetId: undefined })}
        t={t}
      />

      <InlineText
        value={draft.caption ?? ''}
        onChange={(caption) => onChange({ caption: caption || undefined })}
        placeholder={t.library.editor.fields.caption}
        maxLength={300}
        className="text-(--w-muted) text-sm"
      />

      <InlineText
        value={draft.alt ?? ''}
        onChange={(alt) => onChange({ alt })}
        placeholder={t.library.editor.fields.alt}
        maxLength={300}
        className="text-(--w-muted) text-sm"
      />
    </div>
  )
}

export function AudioEditor({ draft, materialId, onChange, t }: EditorProps<'audio'>) {
  return (
    <div className="stage-card on-card grid gap-3">
      <MediaField
        kind="audio"
        materialId={materialId}
        assetId={draft.assetId}
        onAsset={(assetId) => onChange({ assetId })}
        onClear={() => onChange({ assetId: undefined })}
        t={t}
      />

      <InlineText
        value={draft.caption ?? ''}
        onChange={(caption) => onChange({ caption: caption || undefined })}
        placeholder={t.library.editor.fields.caption}
        maxLength={300}
        className="text-(--w-muted) text-sm"
      />

      <InlineTextarea
        value={draft.transcript ?? ''}
        onChange={(transcript) => onChange({ transcript: transcript || undefined })}
        placeholder={t.library.editor.fields.transcript}
        maxLength={5000}
        className="text-[15px] leading-relaxed"
      />
    </div>
  )
}

export function VideoEditor({ draft, onChange, t }: EditorProps<'video'>) {
  const videoId = draft.videoId ?? ''
  const playable = /^[\w-]{11}$/.test(videoId)

  return (
    <div>
      <Settings>
        <SettingNumber
          label={t.library.editor.fields.start}
          value={draft.start}
          min={0}
          onChange={(start) => onChange({ start })}
        />
        <SettingNumber
          label={t.library.editor.fields.end}
          value={draft.end}
          min={0}
          onChange={(end) => onChange({ end })}
        />
      </Settings>

      <figure className="space-y-2">
        {playable ? (
          <div className="bg-(--w-deep) aspect-video overflow-hidden rounded-[24px]">
            <iframe
              src={`https://www.youtube-nocookie.com/embed/${videoId}?rel=0`}
              title={draft.caption ?? 'Video'}
              allow="accelerometer; clipboard-write; encrypted-media; picture-in-picture"
              allowFullScreen
              className="size-full"
            />
          </div>
        ) : (
          <div className="on-deep flex aspect-video flex-col items-center justify-center gap-3 rounded-[24px] p-6">
            <VideoIcon className="text-(--w-glow) size-7" />
            <InlineText
              value={videoId}
              // A pasted link is the common case; the id is what is stored.
              onChange={(value) =>
                onChange({ provider: 'youtube', videoId: extractYouTubeId(value) })
              }
              placeholder={t.library.editor.fields.videoId}
              className="max-w-sm text-center"
            />
          </div>
        )}

        <InlineText
          value={draft.caption ?? ''}
          onChange={(caption) => onChange({ caption: caption || undefined })}
          placeholder={t.library.editor.fields.caption}
          maxLength={300}
          className="text-(--w-muted) text-sm"
        />
      </figure>

      {playable ? (
        <InlineText
          value={videoId}
          onChange={(value) => onChange({ provider: 'youtube', videoId: extractYouTubeId(value) })}
          label={t.library.editor.fields.videoId}
          className="text-(--w-muted) mt-1 font-mono text-[13px]"
        />
      ) : null}
    </div>
  )
}

export function DividerEditor() {
  return <DividerBlock />
}

export function ReadingEditor({ draft, materialId, onChange, t }: EditorProps<'reading'>) {
  // Wanting read-along audio is a state of the editor, not of the block. Writing a
  // placeholder into the draft to mean "a recording is coming" would make the passage
  // itself invalid, and an unfinished block is one a student is not shown at all — so
  // switching this on would silently take the whole reading out of the lesson.
  const [readAlong, setReadAlong] = useState(draft.audioAssetId !== undefined)

  return (
    <article className="stage-card on-card flex flex-col gap-4">
      <InlineText
        value={draft.title ?? ''}
        onChange={(title) => onChange({ title: title || undefined })}
        placeholder={t.library.editor.fields.title}
        maxLength={200}
        className="stage-title text-xl leading-snug"
      />

      {/* A passage with a recording of it is a different exercise from a passage, and both
          are worth having — so it is offered, not assumed. */}
      <Settings>
        <SettingToggle
          label={t.library.editor.fields.readAlong}
          checked={readAlong}
          onChange={(on) => {
            setReadAlong(on)
            if (!on) onChange({ audioAssetId: undefined })
          }}
        />
      </Settings>

      {readAlong ? (
        <MediaField
          kind="audio"
          materialId={materialId}
          assetId={draft.audioAssetId}
          onAsset={(audioAssetId) => onChange({ audioAssetId })}
          onClear={() => onChange({ audioAssetId: undefined })}
          t={t}
        />
      ) : null}

      <Written
        value={draft.passage ?? ''}
        onChange={(passage) => onChange({ passage })}
        placeholder={t.library.editor.fields.passage}
        maxLength={20000}
        rows={3}
        className="text-[1.0625rem] leading-[1.8]"
      >
        <Passage id={draft.id} text={draft.passage ?? ''} t={t} />
      </Written>
    </article>
  )
}
