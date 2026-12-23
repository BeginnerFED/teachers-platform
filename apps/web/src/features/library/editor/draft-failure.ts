import type { AiLimitDetails } from '@tp/shared'
import { aiLimitMessage } from '@/features/ai/components/ai-usage-meter'
import type { Messages } from '@/messages'

/** Why a draft did not come, or could not be put in the lesson, in words to act on. */
export function draftFailure({
  code,
  limit,
  locale,
  t,
}: {
  code: string
  limit?: AiLimitDetails | null
  locale: string
  t: Messages
}): string {
  if (limit) return aiLimitMessage({ details: limit, feature: 'lessonDraft', locale, t })
  if (code === 'unsaved_changes') return t.library.editor.ai.unsavedChanges
  // A live lesson is teaching this one: not "the data changed", but "after the lesson".
  if (code === 'live_locked') return t.library.toast.liveLocked
  if (code in t.errors) return t.errors[code as keyof typeof t.errors]

  return t.library.editor.ai.failed
}
