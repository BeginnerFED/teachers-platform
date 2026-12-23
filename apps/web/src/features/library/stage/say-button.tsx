'use client'

import { Volume2Icon } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { Messages } from '@/messages'
import { isEnglish, spoken } from './script'
import { say, useVoice, type Speaker } from './voice'

/**
 * Hear this line. The loudspeaker is this browser's own — some have no voice and draw no
 * button — so a live lesson must not count it among the block's controls.
 */
export function SayButton({
  id,
  text,
  speaker,
  rate,
  className,
  t,
}: {
  /** Names the line, so the button of the line being read can show it. */
  id: string
  text: string
  speaker?: Speaker
  rate?: number
  className?: string
  t: Messages
}) {
  const voice = useVoice()
  if (!voice.supported || !isEnglish(text)) return null

  const speaking = voice.key === id

  return (
    <button
      type="button"
      data-live-skip
      aria-label={speaking ? t.library.stage.stop : t.library.stage.say}
      aria-pressed={speaking}
      onClick={(event) => {
        event.stopPropagation()
        say({ key: id, text: spoken(text), speaker, rate })
      }}
      className={cn('stage-say', className)}
    >
      {speaking ? (
        <span className="stage-wave" aria-hidden>
          <i />
          <i />
          <i />
        </span>
      ) : (
        <Volume2Icon className="size-4" />
      )}
    </button>
  )
}
