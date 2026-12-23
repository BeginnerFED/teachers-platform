'use client'

import { useSyncExternalStore } from 'react'

/**
 * What a lesson sounds like. Every sound is made here, from oscillators, the moment it is
 * wanted: nothing to download, nothing to license, and a note can be a step higher each
 * time a word is put in its place, which no recording can do.
 *
 * Quiet, short and only ever in answer to something somebody did. One button turns all of
 * it off, and this browser remembers.
 */

const KEY = 'lesson-sound'
const listeners = new Set<() => void>()

const read = () => {
  try {
    return window.localStorage.getItem(KEY) !== 'off'
  } catch {
    return true
  }
}

const subscribe = (listener: () => void) => {
  listeners.add(listener)
  window.addEventListener('storage', listener)

  return () => {
    listeners.delete(listener)
    window.removeEventListener('storage', listener)
  }
}

/** Whether this browser wants to hear anything, asked at the moment there is something to hear. */
export const soundIsOn = () => typeof window !== 'undefined' && read()

/** Whether sounds are on, and the way to change it. */
export function useSoundSetting(): [boolean, () => void] {
  const on = useSyncExternalStore(subscribe, read, () => true)

  const toggle = () => {
    try {
      window.localStorage.setItem(KEY, on ? 'off' : 'on')
    } catch {
      // Storage may be disabled; there is nowhere to remember it, so it stays as it is.
    }
    for (const listener of listeners) listener()
    if (!on) play('right')
  }

  return [on, toggle]
}

let context: AudioContext | null = null
let master: GainNode | null = null

function desk(): { ctx: AudioContext; out: GainNode } | null {
  if (typeof window === 'undefined' || !('AudioContext' in window)) return null

  if (!context) {
    context = new AudioContext()
    master = context.createGain()
    master.gain.value = 0.5
    // Several notes at once must not crackle on a phone's speaker.
    const limiter = context.createDynamicsCompressor()
    master.connect(limiter).connect(context.destination)
  }
  // A browser starts the desk asleep until somebody has touched the page.
  if (context.state === 'suspended') void context.resume().catch(() => {})

  return master ? { ctx: context, out: master } : null
}

/** A struck wooden bar: a round note with a bright knock at the front of it. */
function bar(hz: number, after: number, loud = 0.3, long = 0.42) {
  const d = desk()
  if (!d) return
  const { ctx, out } = d
  const at = ctx.currentTime + after

  for (const [ratio, share, decay] of [
    [1, 1, long],
    [3.93, 0.28, long * 0.28],
    [9.2, 0.08, long * 0.1],
  ] as const) {
    const wave = ctx.createOscillator()
    const gain = ctx.createGain()
    wave.frequency.value = hz * ratio
    gain.gain.setValueAtTime(0, at)
    gain.gain.linearRampToValueAtTime(loud * share, at + 0.004)
    gain.gain.exponentialRampToValueAtTime(0.0001, at + decay)
    wave.connect(gain).connect(out)
    wave.start(at)
    wave.stop(at + decay + 0.05)
  }
}

/** A soft low note that bends down: "not quite", without a buzzer. */
function sigh(from: number, to: number, after: number, loud = 0.16) {
  const d = desk()
  if (!d) return
  const { ctx, out } = d
  const at = ctx.currentTime + after
  const wave = ctx.createOscillator()
  const gain = ctx.createGain()

  wave.type = 'triangle'
  wave.frequency.setValueAtTime(from, at)
  wave.frequency.exponentialRampToValueAtTime(to, at + 0.2)
  gain.gain.setValueAtTime(0, at)
  gain.gain.linearRampToValueAtTime(loud, at + 0.02)
  gain.gain.exponentialRampToValueAtTime(0.0001, at + 0.34)
  wave.connect(gain).connect(out)
  wave.start(at)
  wave.stop(at + 0.4)
}

/** Air: a page turning, a card flipping, a wheel ticking past a pin. */
function air(from: number, to: number, long: number, loud: number, after = 0) {
  const d = desk()
  if (!d) return
  const { ctx, out } = d
  const at = ctx.currentTime + after
  const noise = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * long), ctx.sampleRate)
  const samples = noise.getChannelData(0)
  for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1

  const source = ctx.createBufferSource()
  const filter = ctx.createBiquadFilter()
  const gain = ctx.createGain()
  source.buffer = noise
  filter.type = 'bandpass'
  filter.Q.value = 0.9
  filter.frequency.setValueAtTime(from, at)
  filter.frequency.exponentialRampToValueAtTime(to, at + long)
  gain.gain.setValueAtTime(0, at)
  gain.gain.linearRampToValueAtTime(loud, at + long * 0.3)
  gain.gain.linearRampToValueAtTime(0, at + long)
  source.connect(filter).connect(gain).connect(out)
  source.start(at)
}

/** Five notes that cannot clash, however many are played and in whatever order. */
const PENTATONIC = [523.25, 587.33, 659.25, 783.99, 880]
const step = (n: number) => (PENTATONIC[n % 5] ?? 523.25) * 2 ** Math.floor(n / 5)

export type Sound =
  | 'tap'
  | 'pick'
  | 'drop'
  | 'flip'
  | 'turn'
  | 'right'
  | 'wrong'
  | 'start'
  | 'finish'
  | 'tick'
  | 'pop'

/**
 * Plays a sound, if this browser wants any. `nth` raises a `pick`, so the words of a
 * sentence go up the scale as they are laid down.
 */
export function play(sound: Sound, nth = 0) {
  if (typeof window === 'undefined' || !read()) return

  try {
    switch (sound) {
      case 'tap':
        return bar(659.25, 0, 0.16, 0.16)
      case 'pick':
        return bar(step(Math.min(nth, 12)), 0, 0.22, 0.3)
      case 'drop':
        return bar(392, 0, 0.16, 0.2)
      case 'flip':
        return air(900, 3200, 0.14, 0.12)
      case 'turn':
        return air(380, 1700, 0.5, 0.1)
      case 'right':
        bar(659.25, 0, 0.26)
        bar(783.99, 0.09, 0.26)
        return bar(1046.5, 0.18, 0.3, 0.7)
      case 'wrong':
        sigh(329.63, 294, 0)
        return sigh(261.63, 233, 0.16)
      case 'start':
        // The bell on a reception desk, struck once.
        bar(2093, 0, 0.2, 1.1)
        return bar(3136, 0.01, 0.07, 0.8)
      case 'finish':
        for (const [i, hz] of [523.25, 659.25, 783.99, 1046.5, 1318.5].entries()) {
          bar(hz, i * 0.11, 0.26, 0.8)
        }
        bar(1046.5, 0.72, 0.24, 1.2)
        bar(1318.5, 0.72, 0.2, 1.2)
        return bar(1568, 0.72, 0.2, 1.4)
      case 'tick':
        return bar(1760, 0, 0.1, 0.05)
      case 'pop':
        return bar(196, 0, 0.34, 0.09)
    }
  } catch {
    // A lesson without a sound is still a lesson.
  }
}
