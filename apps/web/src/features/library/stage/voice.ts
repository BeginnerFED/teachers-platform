'use client'

import { useSyncExternalStore } from 'react'

/**
 * The browser reading aloud, one line at a time and one speaker at once. Every phrase in a
 * lesson can be heard this way without a file being recorded for it, and two people in a
 * dialogue get two voices.
 *
 * It belongs to this browser: a room shares the words, never somebody's loudspeaker.
 */

export type Speaker = { female?: boolean; pitch?: number }

type State = { key: string | null; supported: boolean }

let state: State = { key: null, supported: false }
const SILENT: State = { key: null, supported: false }
const listeners = new Set<() => void>()

const publish = (next: Partial<State>) => {
  state = { ...state, ...next }
  for (const listener of listeners) listener()
}

const subscribe = (listener: () => void) => {
  listeners.add(listener)
  const supported = 'speechSynthesis' in window
  if (state.supported !== supported) queueMicrotask(() => publish({ supported }))

  return () => {
    listeners.delete(listener)
    // The last thing that could show or stop a voice has gone: so has the voice.
    if (listeners.size === 0) hush()
  }
}

/** Which line is being spoken, if any, and whether this browser can speak at all. */
export function useVoice(): State {
  return useSyncExternalStore(
    subscribe,
    () => state,
    () => SILENT,
  )
}

const FEMALE =
  /female|woman|zira|jenny|aria|libby|sonia|susan|hazel|samantha|karen|moira|tessa|emma|ava|michelle/i
const MALE =
  /\bmale|\bman\b|david|mark|george|ryan|guy|daniel|alex|fred|brian|andrew|christopher|eric/i
/** Voices worth preferring where there is a choice: recorded people rather than machines. */
const NATURAL = /natural|neural|google|premium|enhanced|siri/i

function voiceFor({ female = true }: Speaker): SpeechSynthesisVoice | null {
  const english = window.speechSynthesis.getVoices().filter((v) => /^en[-_]/i.test(v.lang))
  if (english.length === 0) return null

  const score = (voice: SpeechSynthesisVoice) =>
    (NATURAL.test(voice.name) ? 2 : 0) +
    (/en[-_]GB/i.test(voice.lang) ? 1 : 0) +
    ((female ? FEMALE : MALE).test(voice.name) ? 4 : 0) -
    ((female ? MALE : FEMALE).test(voice.name) ? 4 : 0)

  return [...english].sort((a, b) => score(b) - score(a))[0] ?? null
}

let run = 0

/** Stops whatever is being read. */
export function hush() {
  run += 1
  if (typeof window !== 'undefined') window.speechSynthesis?.cancel()
  if (state.key !== null) publish({ key: null })
}

export type Line = { key: string; text: string; speaker?: Speaker; rate?: number }

/**
 * Reads the lines out, one after another, telling whoever is watching which one it is on.
 * Asking for the line already being read stops it, which is what a second tap means.
 */
export function say(lines: Line | Line[], onEnd?: () => void) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return
  const queue = Array.isArray(lines) ? lines : [lines]
  const again = queue.length === 1 && state.key === queue[0]?.key

  hush()
  if (again) return

  const mine = ++run
  const next = (at: number) => {
    if (mine !== run) return
    const line = queue[at]
    if (!line) {
      publish({ key: null })
      onEnd?.()
      return
    }

    const utterance = new SpeechSynthesisUtterance(line.text)
    const voice = voiceFor(line.speaker ?? {})
    if (voice) utterance.voice = voice
    utterance.lang = voice?.lang ?? 'en-GB'
    utterance.rate = line.rate ?? 0.92
    utterance.pitch = line.speaker?.pitch ?? 1
    utterance.onend = () => next(at + 1)
    utterance.onerror = () => {
      if (mine === run) publish({ key: null })
    }

    publish({ key: line.key })
    window.speechSynthesis.speak(utterance)
  }

  next(0)
}
