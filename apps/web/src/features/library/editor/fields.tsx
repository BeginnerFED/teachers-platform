'use client'

import type { ReactNode } from 'react'
import { PlusIcon, XIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

/**
 * The two controls a list of rows needs: one more, and this one gone. They take their
 * colours from what they lie on, which may be white and may be the dark of a game.
 */

export function AddRow({
  children,
  onClick,
  className,
}: {
  children: ReactNode
  onClick: () => void
  className?: string
}) {
  return (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      onClick={onClick}
      className={cn(
        'text-(--s-muted) hover:bg-current/8 hover:text-(--s-ink) h-8 w-fit gap-1.5 px-2.5 text-[13px]',
        className,
      )}
    >
      <PlusIcon className="size-3.5" />
      {children}
    </Button>
  )
}

export function RemoveRow({
  label,
  onClick,
  disabled,
  className,
}: {
  label: string
  onClick: () => void
  disabled?: boolean
  className?: string
}) {
  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className={cn(
        'text-current/60 hover:bg-current/10 size-6 shrink-0 hover:text-current',
        className,
      )}
    >
      <XIcon className="size-3.5" />
    </Button>
  )
}
