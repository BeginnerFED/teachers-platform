import type { LessonShape } from '@tp/shared'
import { chaos } from './chaos'
import { day } from './day'
import { interview } from './interview'
import { mystery } from './mystery'
import { shift } from './shift'
import { show } from './show'
import type { Story } from './story'

export type { Story } from './story'

export const STORIES: Record<LessonShape, Story> = { shift, mystery, show, interview, chaos, day }
