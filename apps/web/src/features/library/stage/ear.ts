'use client'

import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { hush } from './voice'

/**
 * The other half of `voice.ts`: the browser listening. The student says one of the lines on
 * the screen and the line that was said is the one that counts, so a role play can be
 * played out loud.
 *
 * It is the browser's own recogniser, which most browsers run on their maker's servers. It
 * asks for the microphone itself, the first time, and only ever listens after somebody has
 * pressed the button for it. Where there is none, or the answer is no, the lines can still
 * be tapped. The lesson itself sees the words and keeps nothing.
 */

type Result = { isFinal: boolean; [at: number]: { transcript: string } | undefined }
type Heard = { results: { length: number; [at: number]: Result | undefined } }

type Recogniser = {
  lang: string
  interimResults: boolean
  onresult: ((event: Heard) => void) | null
  onerror: ((event: { error: string }) => void) | null
  onend: (() => void) | null
  start: () => void
  abort: () => void
}

type Host = {
  SpeechRecognition?: new () => Recogniser
  webkitSpeechRecognition?: new () => Recogniser
}

const recogniserOf = () => {
  if (typeof window === 'undefined') return undefined
  const host = window as unknown as Host
  return host.SpeechRecognition ?? host.webkitSpeechRecognition
}

const never = () => () => {}

const wordsOf = (text: string) =>
  text
    .toLowerCase()
    .replace(/[’']/g, '')
    .split(/[^\p{L}\p{N}]+/u)
    .filter(Boolean)

/** How alike two lines are, by the words they share: 0 for nothing, 1 for the same line. */
export function likeness(heard: string, line: string): number {
  const said = wordsOf(heard)
  const meant = wordsOf(line)
  if (said.length === 0 || meant.length === 0) return 0

  const left = [...meant]
  let shared = 0
  for (const word of said) {
    const at = left.indexOf(word)
    if (at === -1) continue
    left.splice(at, 1)
    shared += 1
  }

  return (2 * shared) / (said.length + meant.length)
}

/**
 * Which of the lines was said, or -1. Forgiving, because an accent and a cheap microphone
 * are not mistakes; but two lines that fit as well as each other are nobody's choice.
 */
export function closestLine(heard: string, lines: string[], enough = 0.55): number {
  const ranked = lines
    .map((line, at) => ({ at, score: likeness(heard, line) }))
    .sort((a, b) => b.score - a.score)
  const [first, second] = ranked

  if (!first || first.score < enough) return -1
  return second && first.score - second.score < 0.08 ? -1 : first.at
}

export type Ear = {
  /** Whether this browser can listen at all. */
  able: boolean
  state: 'idle' | 'listening' | 'missed' | 'refused'
  /** What has been made out so far. */
  heard: string
  /** Listens for one of the lines, and says which it was. */
  listen: (lines: string[], onLine: (at: number) => void) => void
  stop: () => void
}

export function useEar(): Ear {
  const able = useSyncExternalStore(
    never,
    () => recogniserOf() !== undefined,
    () => false,
  )
  const [state, setState] = useState<Ear['state']>('idle')
  const [heard, setHeard] = useState('')
  const current = useRef<Recogniser | null>(null)

  const stop = () => {
    const ear = current.current
    current.current = null
    ear?.abort()
    setState('idle')
    setHeard('')
  }

  // Leaving the page stops the microphone with it.
  useEffect(
    () => () => {
      current.current?.abort()
      current.current = null
    },
    [],
  )

  const listen = (lines: string[], onLine: (at: number) => void) => {
    const Recogniser = recogniserOf()
    if (!Recogniser) return

    // It must not hear the lesson talking.
    hush()
    current.current?.abort()

    const ear = new Recogniser()
    current.current = ear
    ear.lang = 'en-US'
    ear.interimResults = true

    const settle = (next: Ear['state']) => {
      if (current.current !== ear) return
      current.current = null
      setState(next)
    }

    ear.onresult = (event) => {
      if (current.current !== ear) return
      const parts = Array.from({ length: event.results.length }, (_, at) => event.results[at])
      const text = parts
        .map((part) => part?.[0]?.transcript ?? '')
        .join(' ')
        .trim()
      setHeard(text)

      // A line half said may already be the only one it can be, but only just.
      const done = parts.at(-1)?.isFinal ?? false
      const at = closestLine(text, lines, done ? 0.55 : 0.85)
      if (at === -1) return

      current.current = null
      ear.abort()
      setState('idle')
      setHeard('')
      onLine(at)
    }
    ear.onerror = ({ error }) => {
      if (error === 'aborted') return
      settle(error === 'no-speech' ? 'missed' : 'refused')
    }
    ear.onend = () => settle('missed')

    setHeard('')
    setState('listening')
    try {
      ear.start()
    } catch {
      settle('refused')
    }
  }

  return { able, state, heard, listen, stop }
}
