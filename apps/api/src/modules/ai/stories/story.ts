import type { Level } from '@tp/shared'
import type { LessonPage, PageKind } from '../lesson-pages'

/** A kind of story a lesson can be told as, and one of that kind, already told. */
export type Story = {
  /** What happens in it, whatever it is about. For whoever writes the next one. */
  brief: string
  /** Its pages in their order. The ones that are `core` are enough for a short lesson. */
  plan: { kind: PageKind; about: string; core?: true }[]
  /** One of ours: a lesson to start from, and the measure for a written one. */
  example: {
    title: string
    description: string
    level: Level
    tags: string[]
    pages: LessonPage[]
  }
}
