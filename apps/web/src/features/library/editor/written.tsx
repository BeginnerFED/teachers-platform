'use client'

import { useRef, useState, type MouseEvent, type ReactNode } from 'react'
import { cn } from '@/lib/utils'
import { InlineTextarea } from './inline'

/** Where in `raw` a click on the drawn text landed, as near as the drawing can tell. */
function caretAt(event: MouseEvent, raw: string): number {
  const at = document.caretRangeFromPoint?.(event.clientX, event.clientY)
  const line = at?.startContainer.textContent ?? ''
  const start = line ? raw.indexOf(line) : -1

  return at && start !== -1 ? start + at.startOffset : raw.length
}

/**
 * Text as the student will see it until somebody writes in it, and then the text itself.
 *
 * The player reads a list of phrases, a conversation, a word beside its meaning off the way
 * they are typed. An author who never saw that happen would never know it can, so the page
 * shows it, and a click on any word puts the cursor on that word.
 *
 * The field is there all along, only out of sight, so the keyboard and a screen reader find
 * an ordinary text field where there is one.
 */
export function Written({
  value,
  onChange,
  placeholder,
  maxLength,
  rows,
  className,
  children,
}: {
  value: string
  onChange: (value: string) => void
  placeholder?: string
  maxLength?: number
  rows?: number
  /** The letters it is typed in: the ones it is drawn in. */
  className?: string
  /** The text, drawn. */
  children: ReactNode
}) {
  const [writing, setWriting] = useState(false)
  const field = useRef<HTMLTextAreaElement>(null)
  const open = writing || !value.trim()

  const begin = (event: MouseEvent) => {
    // A listen button inside the drawing is still a listen button.
    if (event.button !== 0 || (event.target as Element).closest('button, a')) return
    event.preventDefault()
    const caret = caretAt(event, value)
    field.current?.focus({ preventScroll: true })
    field.current?.setSelectionRange(caret, caret)
  }

  return (
    <div className="relative min-w-0">
      <InlineTextarea
        ref={field}
        value={value}
        onChange={onChange}
        onFocus={() => setWriting(true)}
        onBlur={() => setWriting(false)}
        placeholder={placeholder}
        maxLength={maxLength}
        rows={rows}
        className={cn(className, !open && 'sr-only')}
      />

      {open ? null : (
        <div
          onMouseDown={begin}
          className="hover:bg-current/4 -mx-1.5 cursor-text rounded-lg px-1.5 transition-colors duration-150"
        >
          {children}
        </div>
      )}
    </div>
  )
}
