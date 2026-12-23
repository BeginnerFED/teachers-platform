'use client'

import { useCallback, useContext, useEffect, useRef, useState, useSyncExternalStore } from 'react'
import {
  LightbulbIcon,
  MessageCircleIcon,
  PlayIcon,
  SparklesIcon,
  TriangleAlertIcon,
} from 'lucide-react'
import { MEDIA_DRIFT_S, type LiveMedia, type StudentBlock } from '@tp/shared'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import type { Messages } from '@/messages'
import { useMediaSrc } from '../media'
import { Dialogue, Prose, ReadAlong } from '../stage/prose'
import { passagesOf } from '../stage/script'
import { CROSSED_MS, expectedTime, MediaSyncContext, speaksOver, useMediaSync } from './media-sync'
import { isBoolean, shape, useBlockState, type StudentBlockOf } from './types'
import { loadYouTube, YT_STATE, type YTPlayer, type YTPlayerEvent } from './youtube'

/** Blocks that say something rather than ask something. Nothing here takes an answer. */

export function HeadingBlock({ block }: { block: StudentBlockOf<'heading'> }) {
  const Tag = block.level === 2 ? 'h2' : 'h3'

  return <Tag className={HEADING_CLASS[block.level]}>{block.text}</Tag>
}

/** Exported for the editor, whose heading is typed in the same letters. */
export const HEADING_CLASS = {
  2: 'stage-title pt-3 text-[1.375rem] leading-tight @2xl:text-[1.625rem]',
  3: 'stage-title pt-2 text-lg leading-snug',
} as const

export function TextBlock({ block, t }: { block: StudentBlockOf<'text'>; t: Messages }) {
  return <Prose id={block.id} text={block.text} t={t} />
}

/** Exported for the editor, which draws the same box around the text being typed into it. */
export const CALLOUT_STYLE = {
  info: { icon: MessageCircleIcon, className: 'on-soft' },
  tip: { icon: LightbulbIcon, className: 'on-glow' },
  warning: { icon: TriangleAlertIcon, className: 'on-alarm' },
  grammar: { icon: SparklesIcon, className: 'on-deep' },
} as const

const DEALT = /^(?:card|role|situation|картка|роль|ситуація)\s*(\d+)\s*[—–:.-]*\s*(.*)$/i

/** "Card 3 — A phone booking": a situation to act out, dealt rather than listed. */
export function dealtFrom(title: string | undefined): { number: string; name: string } | null {
  const found = title?.match(DEALT)

  return found?.[1] ? { number: found[1], name: found[2] ?? '' } : null
}

export const isDealt = (block: StudentBlock) =>
  block.type === 'callout' && dealtFrom(block.title) !== null

export function CalloutBlock({ block, t }: { block: StudentBlockOf<'callout'>; t: Messages }) {
  const { icon: Icon, className } = CALLOUT_STYLE[block.tone]
  const dealt = dealtFrom(block.title)

  if (dealt) {
    return (
      <aside className="stage-dealt">
        <span className="stage-dealt-number" aria-hidden>
          {dealt.number}
        </span>
        <p className="stage-type text-base font-semibold leading-snug">
          {dealt.name || block.title}
        </p>
        <p className="mt-2 whitespace-pre-line text-[15px] leading-relaxed">{block.text}</p>
      </aside>
    )
  }

  return (
    <aside className={cn('stage-card', className)}>
      {block.title ? (
        <p className="stage-type mb-4 flex items-start gap-3 text-lg font-semibold leading-snug">
          <Icon className="mt-0.5 size-5 shrink-0" />
          {block.title}
        </p>
      ) : null}

      <div className={cn(!block.title && 'flex items-start gap-3')}>
        {block.title ? null : <Icon className="mt-1 size-5 shrink-0" />}
        <Prose
          id={block.id}
          text={block.text}
          phrases={block.tone !== 'warning'}
          className="min-w-0 flex-1"
          t={t}
        />
      </div>
    </aside>
  )
}

export function ImageBlock({ block }: { block: StudentBlockOf<'image'> }) {
  const src = useMediaSrc(block.assetId)
  return (
    <figure className="space-y-2">
      {/* Not next/image: the source is a redirect this app guards, and what it points at is
          signed afresh every hour — the opposite of something to build a cache key from. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt={block.alt}
        loading="lazy"
        className="max-h-[34rem] w-full rounded-[24px] bg-white object-contain"
      />
      {block.caption ? (
        <figcaption className="text-(--w-muted) px-1 text-sm">{block.caption}</figcaption>
      ) : null}
    </figure>
  )
}

/* -------------------------------------------------------------------- sound --- */

/**
 * What the room believes a player is doing — the last thing it was told, by us or by
 * somebody else. A player that reports being exactly there has nothing to add; that is
 * how what the room told it to do is not told back to the room.
 */
type Known = Pick<LiveMedia, 'playing' | 'time' | 'rate' | 'at'>

/**
 * Whether a player is where the room believes it is — or merely behind it while playing,
 * which is a slow connection catching up and not a jump. Letting the slowest screen in the
 * room drag everyone back would be worse than the lag.
 */
function agrees(
  known: Known | null,
  playing: boolean,
  time: number,
  tolerance: number,
  lag: number,
) {
  if (known === null || known.playing !== playing) return false

  const ahead = time - expectedTime(known)
  if (Math.abs(ahead) <= tolerance) return true

  return playing && ahead < 0 && ahead > -lag
}

/** A playing audio this far behind the room is buffering, not somewhere else. */
const AUDIO_LAG_S = 3

/**
 * A browser's own `<audio>`, kept in step with the room's. What one person does to it —
 * play, pause, jump — is announced; what the room announces is done to it quietly, so the
 * doing is not announced back. Outside a live lesson this does nothing at all.
 */
function useSyncedAudio(blockId: string) {
  const sync = useContext(MediaSyncContext)
  const element = useRef<HTMLAudioElement>(null)
  const known = useRef<Known | null>(null)
  // When this browser last spoke, on its own clock — the only clock it can compare with.
  const spoke = useRef(0)
  const [needsTap, setNeedsTap] = useState(false)

  const apply = useCallback(
    (media: LiveMedia) => {
      const audio = element.current
      if (!audio) return
      // Their message was already on its way when ours left: the two crossed, and one of
      // them must give way on both screens or the room is left playing and paused at once.
      if (Date.now() - spoke.current < CROSSED_MS && !speaksOver(media.from, sync?.me ?? '')) {
        return
      }

      const target = expectedTime(media)
      known.current = media

      if (Math.abs(audio.currentTime - target) > MEDIA_DRIFT_S.audio) audio.currentTime = target
      if (media.rate && audio.playbackRate !== media.rate) audio.playbackRate = media.rate

      if (media.playing && audio.paused) {
        // A browser that has never been tapped may refuse to play on somebody else's
        // say-so.
        audio.play().then(
          () => setNeedsTap(false),
          () => setNeedsTap(true),
        )
      } else if (!media.playing && !audio.paused) {
        audio.pause()
      }
    },
    [sync],
  )

  /** Tells the room where this audio is, whatever it believed before. */
  const publish = useCallback(
    (audio: HTMLAudioElement, playing: boolean) => {
      const media: Known = {
        playing,
        time: audio.currentTime,
        rate: audio.playbackRate || 1,
        at: Date.now(),
      }
      known.current = media
      spoke.current = media.at
      sync?.publish({ blockId, kind: 'audio', ...media })
    },
    [sync, blockId],
  )

  // Somebody new is in: the browser that leads the room says where this audio is, so the
  // newcomer joins it here rather than starting it from the top for everyone. What it says
  // is the room's mind — its own player, if that player is there, or what it was last told.
  const announce = useCallback(() => {
    const audio = element.current
    const belief = known.current
    if (!sync?.leads || !audio || !belief) return

    if (agrees(belief, !audio.paused, audio.currentTime, MEDIA_DRIFT_S.audio, AUDIO_LAG_S)) {
      publish(audio, !audio.paused)
    } else {
      // A belief can be minutes old — the room played on while this browser sat waiting
      // for a tap — and every stamp on the wire is read as the moment it was sent. So say
      // where that belief puts the audio now, not where it put it when it was formed.
      sync.publish({
        blockId,
        kind: 'audio',
        ...belief,
        time: expectedTime(belief),
        at: Date.now(),
      })
    }
  }, [sync, blockId, publish])

  useMediaSync(blockId, apply, announce)

  const report = (playing: boolean) => {
    const audio = element.current
    if (!sync || !audio) return
    if (agrees(known.current, playing, audio.currentTime, MEDIA_DRIFT_S.audio, AUDIO_LAG_S)) return

    publish(audio, playing)
  }

  // The tap the browser wanted: join the room where it is now, not where it was refused.
  const tap = () => {
    const audio = element.current
    if (!audio) return
    setNeedsTap(false)

    const belief = known.current
    if (belief) apply({ ...belief, blockId, kind: 'audio', from: '' })
    else void audio.play().catch(() => setNeedsTap(true))
  }

  const handlers = sync
    ? {
        onPlay: () => report(true),
        onPause: () => report(false),
        onEnded: () => report(false),
        onSeeked: () => {
          const audio = element.current
          if (audio) report(!audio.paused)
        },
        onRateChange: () => {
          const audio = element.current
          if (audio && known.current && known.current.rate !== audio.playbackRate) {
            publish(audio, !audio.paused)
          }
        },
      }
    : {}

  return { element, handlers, needsTap: sync ? needsTap : false, tap }
}

/**
 * The "tap to join in" the browser sometimes needs before it will play on cue. Marked as
 * this browser's own: no other screen has it, so a live lesson must not count it among
 * the block's boxes or read its words.
 */
function TapToPlay({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      onClick={onClick}
      data-live-skip
      className="gap-2"
    >
      <PlayIcon className="size-3.5" />
      {label}
    </Button>
  )
}

export function AudioBlock({
  block,
  ui,
  onUi,
  t,
}: {
  block: StudentBlockOf<'audio'>
  ui?: unknown
  onUi?: (value: unknown) => void
  t: Messages
}) {
  // Whether the transcript is open: this browser's, or the room's when there is one.
  const [{ transcript }, setState] = useBlockState(
    ui,
    onUi,
    { transcript: false },
    shape<{ transcript: boolean }>({ transcript: isBoolean }),
  )
  const { element, handlers, needsTap, tap } = useSyncedAudio(block.id)
  const src = useMediaSrc(block.assetId)

  return (
    <div className="stage-card on-card space-y-3">
      {/* Controls and nothing else: a lesson is not the place to reinvent a play button,
          and the browser's own is the one a student already knows how to use. */}
      <audio ref={element} src={src} controls preload="metadata" className="w-full" {...handlers} />

      {needsTap ? <TapToPlay label={t.live.tapToListen} onClick={tap} /> : null}

      {block.caption ? <p className="text-(--w-muted) text-sm">{block.caption}</p> : null}

      {block.transcript ? (
        <div>
          {/* Hidden by default: a visible transcript turns listening practice into
              reading practice. */}
          <button
            type="button"
            onClick={() => setState({ transcript: !transcript })}
            className="text-(--w-muted) hover:text-(--w-ink) text-sm underline underline-offset-4"
          >
            {transcript ? t.library.blocks.hideTranscript : t.library.blocks.showTranscript}
          </button>

          {transcript ? (
            <div className="mt-4">
              <Prose id={block.id} text={block.transcript} t={t} />
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  )
}

/* -------------------------------------------------------------------- video --- */

const noSubscription = () => () => {}

export function VideoBlock({ block, t }: { block: StudentBlockOf<'video'>; t: Messages }) {
  const sync = useContext(MediaSyncContext)

  return sync ? <SyncedVideo block={block} t={t} /> : <PlainVideo block={block} />
}

function videoParams(block: StudentBlockOf<'video'>) {
  const params = new URLSearchParams({ rel: '0', modestbranding: '1' })
  if (block.start !== undefined) params.set('start', String(block.start))
  if (block.end !== undefined) params.set('end', String(block.end))

  return params
}

function VideoFigure({
  block,
  children,
}: {
  block: StudentBlockOf<'video'>
  children: React.ReactNode
}) {
  return (
    <figure className="space-y-2">
      <div className="bg-(--w-deep) relative aspect-video overflow-hidden rounded-[24px]">
        {children}
      </div>
      {block.caption ? (
        <figcaption className="text-(--w-muted) px-1 text-sm">{block.caption}</figcaption>
      ) : null}
    </figure>
  )
}

/** A video on its own: an embed, and nothing that talks to it. */
function PlainVideo({ block }: { block: StudentBlockOf<'video'> }) {
  return (
    <VideoFigure block={block}>
      {/* nocookie, because embedding a tracker into a lesson a child watches is not a
          decision this product gets to make on a teacher's behalf. */}
      <iframe
        src={`https://www.youtube-nocookie.com/embed/${block.videoId}?${videoParams(block)}`}
        title={block.caption ?? 'Video'}
        allow="accelerometer; clipboard-write; encrypted-media; picture-in-picture"
        allowFullScreen
        className="size-full"
      />
    </VideoFigure>
  )
}

/** How often a video is looked at for a jump the player did not announce. */
const SEEK_POLL_MS = 500
/** How far a video may be from where the room believes it is before that is a jump. */
const SEEK_JUMP_S = 2
/** A playing video this far behind the room is buffering, not somewhere else. */
const LAG_S = 6
/** How long to give a video told to play before deciding the browser refused. */
const AUTOPLAY_GRACE_MS = 1_500

/**
 * A video in a live lesson: the same embed, with YouTube's player API attached so that
 * play, pause and every jump made in one browser happen in all of them. Everyone may
 * drive it — a student who presses play is as much in the room as the teacher.
 *
 * The iframe is drawn only on the client, because the API wants to know the page's origin
 * and the server does not have one to give.
 */
function SyncedVideo({ block, t }: { block: StudentBlockOf<'video'>; t: Messages }) {
  const sync = useContext(MediaSyncContext)
  const origin = useSyncExternalStore(
    noSubscription,
    () => window.location.origin,
    () => null,
  )
  const frame = useRef<HTMLIFrameElement>(null)
  const player = useRef<YTPlayer | null>(null)
  const known = useRef<Known | null>(null)
  // When this browser last spoke, on its own clock — the only clock it can compare with.
  const spoke = useRef(0)
  // What the room said before this player was ready to hear it.
  const backlog = useRef<LiveMedia | null>(null)
  const autoplayTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const [needsTap, setNeedsTap] = useState(false)

  const apply = useCallback(
    (media: LiveMedia) => {
      const yt = player.current
      if (!yt) {
        backlog.current = media
        return
      }
      // Their message was already on its way when ours left: the two crossed, and one of
      // them must give way on both screens or the room is left playing and paused at once.
      if (Date.now() - spoke.current < CROSSED_MS && !speaksOver(media.from, sync?.me ?? '')) {
        return
      }

      const target = expectedTime(media)
      const state = yt.getPlayerState()
      const fresh = state === YT_STATE.UNSTARTED || state === YT_STATE.CUED
      known.current = media

      if (autoplayTimer.current) clearTimeout(autoplayTimer.current)
      if (media.rate && yt.getPlaybackRate() !== media.rate) yt.setPlaybackRate(media.rate)

      if (media.playing) {
        if (Math.abs(yt.getCurrentTime() - target) > MEDIA_DRIFT_S.video) yt.seekTo(target, true)
        if (state !== YT_STATE.PLAYING && state !== YT_STATE.BUFFERING) yt.playVideo()
        // A browser nobody has tapped may sit there; give it a moment, then ask for the
        // tap — unless the room has paused in the meantime, in which case sitting there
        // is exactly right.
        autoplayTimer.current = setTimeout(() => {
          const now = player.current?.getPlayerState()
          if (known.current?.playing && now !== YT_STATE.PLAYING && now !== YT_STATE.BUFFERING) {
            setNeedsTap(true)
          }
        }, AUTOPLAY_GRACE_MS)
      } else if (fresh) {
        // Seeking a player that has not started starts it. Cueing places it, silently.
        yt.cueVideoById({ videoId: block.videoId, startSeconds: Math.max(0, target) })
      } else {
        if (Math.abs(yt.getCurrentTime() - target) > MEDIA_DRIFT_S.video) yt.seekTo(target, true)
        // After the seek, whatever the player was doing before it: a seek can start one.
        yt.pauseVideo()
      }
    },
    [block.videoId, sync],
  )

  /** Tells the room where this video is, whatever it believed before. */
  const publish = useCallback(
    (yt: YTPlayer, playing: boolean) => {
      const media: Known = {
        playing,
        time: yt.getCurrentTime(),
        rate: yt.getPlaybackRate() || 1,
        at: Date.now(),
      }
      known.current = media
      spoke.current = media.at
      sync?.publish({ blockId: block.id, kind: 'video', ...media })
    },
    [sync, block.id],
  )

  /** Tells the room where this video is, unless the room already believes that. */
  const report = useCallback(
    (yt: YTPlayer, playing: boolean, tolerance: number) => {
      if (agrees(known.current, playing, yt.getCurrentTime(), tolerance, LAG_S)) return

      publish(yt, playing)
    },
    [publish],
  )

  // Somebody new is in: the browser that leads the room says where this video is — its
  // own player if that player is there, or what it was last told.
  const announce = useCallback(() => {
    const yt = player.current
    const belief = known.current
    if (!sync?.leads || !yt || !belief) return

    const state = yt.getPlayerState()
    const playing = state === YT_STATE.PLAYING || state === YT_STATE.BUFFERING
    if (agrees(belief, playing, yt.getCurrentTime(), MEDIA_DRIFT_S.video, LAG_S)) {
      publish(yt, playing)
    } else {
      // The belief may be minutes old; every stamp on the wire is read as the moment it
      // was sent. Say where it puts the video now rather than where it once did.
      sync.publish({
        blockId: block.id,
        kind: 'video',
        ...belief,
        time: expectedTime(belief),
        at: Date.now(),
      })
    }
  }, [sync, block.id, publish])

  useMediaSync(block.id, apply, announce)

  // Attach the API to the iframe once it exists, and let go of it when the block goes.
  useEffect(() => {
    const iframe = frame.current
    if (!iframe) return

    let disposed = false
    let created: YTPlayer | null = null

    void loadYouTube().then((YT) => {
      if (disposed) return

      created = new YT.Player(iframe, {
        events: {
          onReady: (event: YTPlayerEvent) => {
            if (disposed) return
            player.current = event.target
            const waiting = backlog.current
            backlog.current = null
            if (waiting) apply(waiting)
          },
          onStateChange: (event: YTPlayerEvent) => {
            if (disposed) return
            const yt = event.target
            const playing = event.data === YT_STATE.PLAYING
            const stopped = event.data === YT_STATE.PAUSED || event.data === YT_STATE.ENDED
            if (!playing && !stopped) return

            if (autoplayTimer.current) clearTimeout(autoplayTimer.current)
            if (playing) setNeedsTap(false)

            // A pause or a play the room did not know about. Doing what the room said is
            // not news, and `report` knows the difference.
            report(yt, playing, MEDIA_DRIFT_S.video)
          },
          onPlaybackRateChange: (event: YTPlayerEvent) => {
            if (disposed) return
            const yt = event.target
            const belief = known.current
            if (belief && belief.rate !== yt.getPlaybackRate()) {
              const state = yt.getPlayerState()
              publish(yt, state === YT_STATE.PLAYING || state === YT_STATE.BUFFERING)
            }
          },
        },
      })
    })

    return () => {
      disposed = true
      player.current = null
      if (autoplayTimer.current) clearTimeout(autoplayTimer.current)
      try {
        created?.destroy()
      } catch {
        // The iframe may already be gone; there is nothing left to destroy.
      }
    }
  }, [origin, apply, report, publish])

  // YouTube says nothing when somebody drags the scrubber, so look for the jump: a video
  // that is not where the room believes it is, playing or paused.
  useEffect(() => {
    const poll = setInterval(() => {
      const yt = player.current
      const belief = known.current
      if (!yt || !belief) return

      const state = yt.getPlayerState()
      const playing = state === YT_STATE.PLAYING
      // Only the position is looked at here. Whether it plays is the player's own report,
      // through its events — a browser that refused to autoplay must not pause the room.
      if ((state !== YT_STATE.PLAYING && state !== YT_STATE.PAUSED) || playing !== belief.playing) {
        return
      }

      report(yt, playing, SEEK_JUMP_S)
    }, SEEK_POLL_MS)

    return () => clearInterval(poll)
  }, [report])

  // The tap the browser wanted: join the room where it is now, not where it was refused.
  const tap = () => {
    setNeedsTap(false)
    const belief = known.current
    if (belief) apply({ ...belief, blockId: block.id, kind: 'video', from: '' })
    else player.current?.playVideo()
  }

  return (
    <VideoFigure block={block}>
      {origin ? (
        <iframe
          ref={frame}
          src={`https://www.youtube-nocookie.com/embed/${block.videoId}?${videoParams(block)}&enablejsapi=1&origin=${encodeURIComponent(origin)}`}
          title={block.caption ?? 'Video'}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; picture-in-picture"
          allowFullScreen
          className="size-full"
        />
      ) : (
        <div className="bg-muted size-full" />
      )}

      {needsTap ? (
        <div
          data-live-skip
          className="absolute inset-0 flex items-center justify-center bg-black/40"
        >
          <Button type="button" onClick={tap} className="gap-2 shadow-lg">
            <PlayIcon className="size-4" />
            {t.live.tapToPlay}
          </Button>
        </div>
      ) : null}
    </VideoFigure>
  )
}

/** Three windows with the light on, where a rule would only be a line. */
export function DividerBlock() {
  return (
    <div role="separator" className="flex justify-center gap-2.5 py-1">
      {[0, 1, 2].map((at) => (
        <span key={at} className="bg-(--w-glow) h-3.5 w-2.5 rounded-[3px]" />
      ))}
    </div>
  )
}

/**
 * A passage. Comprehension questions are separate blocks placed under it, so this one
 * carries no answer of its own — it is something to read before the questions start. A
 * passage that is people talking is set as people talking.
 */
export function ReadingBlock({ block, t }: { block: StudentBlockOf<'reading'>; t: Messages }) {
  const { element, handlers, needsTap, tap } = useSyncedAudio(block.id)
  const src = useMediaSrc(block.audioAssetId ?? '')

  return (
    <article className="stage-card on-card flex flex-col gap-4">
      {block.title ? <h3 className="stage-title text-xl leading-snug">{block.title}</h3> : null}

      {/* Read-along: above the passage, because it is meant to be started before reading. */}
      {block.audioAssetId ? (
        <>
          <audio
            ref={element}
            src={src}
            controls
            preload="metadata"
            className="h-10 w-full"
            {...handlers}
          />
          {needsTap ? <TapToPlay label={t.live.tapToListen} onClick={tap} /> : null}
        </>
      ) : null}

      <Passage id={block.id} text={block.passage} t={t} />
    </article>
  )
}

/** The words of a passage: a conversation, a text to follow while it is read, or a bit of each. */
export function Passage({ id, text, t }: { id: string; text: string; t: Messages }) {
  const passages = passagesOf(text)
  const only = passages.length === 1 ? passages[0] : undefined

  if (only?.kind === 'dialogue') return <Dialogue id={id} lines={only.lines} t={t} />

  return passages.every((passage) => passage.kind === 'prose') ? (
    <ReadAlong id={id} text={text} t={t} />
  ) : (
    <Prose id={id} text={text} t={t} />
  )
}
