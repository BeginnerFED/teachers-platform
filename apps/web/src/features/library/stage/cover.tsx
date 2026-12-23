'use client'

import type { ReactNode } from 'react'
import { PlayIcon } from 'lucide-react'
import type { StudentMaterial } from '@tp/shared'
import { Button } from '@/components/ui/button'
import { unbroken } from '@/lib/format'
import { cn } from '@/lib/utils'
import type { Messages } from '@/messages'
import { castFor, Portrait } from './cast'
import { Cat } from './cat'
import { STAGE_GO } from './controls'
import { creatureIn } from './creatures'

/** How many faces fit in a row before it stops being a cast and becomes a crowd. */
const FACES = 5

/** The first page of a lesson: what it is, who is in it, and the way in. */
export function Cover({
  lesson,
  people,
  onStart,
  t,
}: {
  lesson: StudentMaterial
  people: string[]
  onStart: () => void
  t: Messages
}) {
  const s = t.library.stage
  const facts = [
    lesson.durationMinutes ? `${s.about} ${lesson.durationMinutes} ${s.minutes}` : null,
    `${s.steps}: ${lesson.steps.length}`,
  ].filter((fact): fact is string => fact !== null)

  return (
    <div className="@2xl:grid @2xl:grid-cols-[minmax(0,1fr)_auto] @2xl:items-end flex flex-col gap-x-10 gap-y-5">
      <h1 className="stage-title stage-in @2xl:col-span-2 @2xl:text-[2.5rem] text-[1.75rem] leading-[1.12]">
        {unbroken(lesson.title)}
      </h1>

      <div className="stage-in flex min-w-0 flex-col gap-3" style={{ animationDelay: '45ms' }}>
        {lesson.description ? (
          <p className="text-(--w-muted) line-clamp-4 max-w-[56ch] text-[1.0625rem] leading-relaxed [@media(max-height:720px)]:line-clamp-3">
            {lesson.description}
          </p>
        ) : null}
        <ul className="flex flex-wrap items-center gap-2 pt-1 text-sm font-medium">
          <li className="on-glow rounded-full px-3 py-1 font-semibold">{lesson.level}</li>
          {facts.map((fact) => (
            <li key={fact} className="bg-(--w-soft) rounded-full px-3 py-1 tabular-nums">
              {fact}
            </li>
          ))}
        </ul>
      </div>

      <div className="@2xl:flex @2xl:shrink-0 @2xl:flex-col @2xl:items-end @2xl:gap-4 contents">
        <Faces names={people} />
        <div className="stage-way-in stage-in" style={{ animationDelay: '90ms' }}>
          <Button type="button" onClick={onStart} className={cn(STAGE_GO, '@max-2xl:w-full')}>
            <PlayIcon className="fill-current" />
            {s.start}
          </Button>
        </div>
      </div>
    </div>
  )
}

/** The people in the lesson, leaning in one after another; whoever has feathers goes first. */
export function Faces({ names, happy = false }: { names: string[]; happy?: boolean }) {
  if (names.length === 0) return null
  const first = [...names].sort((a, b) => Number(!creatureIn(a)) - Number(!creatureIn(b)))

  return (
    <ul className="flex -space-x-3">
      {first.slice(0, FACES).map((name, at) => (
        <li
          key={name}
          title={name}
          className="stage-pop"
          style={{ animationDelay: `${180 + at * 70}ms` }}
        >
          <Portrait
            who={castFor(name)}
            mood={happy ? 'happy' : 'calm'}
            className="ring-(--w-paper) size-14 rounded-[20px] ring-4"
          />
          <span className="sr-only">{name}</span>
        </li>
      ))}
    </ul>
  )
}

/** The last page: every light on, and whatever there is to do next. */
export function Finale({
  title,
  body,
  people,
  children,
}: {
  title: string
  body: string
  people: string[]
  children: ReactNode
}) {
  return (
    <div className="flex flex-col items-center gap-5 pb-4 text-center">
      {/* On the edge of the sheet, with its back to the view. */}
      <div className="absolute inset-x-0 bottom-full -mb-1 flex justify-center">
        <Cat mood="pleased" className="stage-pop h-20 w-auto origin-bottom" />
      </div>
      <div
        className="stage-in flex flex-col items-center gap-2"
        style={{ animationDelay: '120ms' }}
      >
        <h2 className="stage-title @2xl:text-[2.5rem] text-[1.75rem] leading-tight">{title}</h2>
        <p className="text-(--w-muted) max-w-[46ch] text-balance text-[1.0625rem] leading-relaxed">
          {body}
        </p>
      </div>
      <Faces names={people} happy />
      <div
        className="stage-in flex flex-wrap justify-center gap-3 pt-1"
        style={{ animationDelay: '240ms' }}
      >
        {children}
      </div>
    </div>
  )
}
