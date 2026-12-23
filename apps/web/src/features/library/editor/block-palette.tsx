'use client'

import { PlusIcon } from 'lucide-react'
import { EXERCISE_BLOCK_TYPES, PRESENTATION_BLOCK_TYPES, type BlockType } from '@tp/shared'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { cn } from '@/lib/utils'
import type { Messages } from '@/messages'
import { BLOCK_ICON, GAMES } from '../blocks/look'

/** What is played rather than answered has a place of its own: it is what people look for. */
const PLAYED = EXERCISE_BLOCK_TYPES.filter((type) => GAMES.has(type))
const ANSWERED = EXERCISE_BLOCK_TYPES.filter((type) => !GAMES.has(type))

/** Each kind on the colour it has on the page, so that the menu is a small picture of it. */
const TILE = {
  presentation: 'bg-muted text-foreground',
  exercise: 'bg-[#fff0c9] text-[#2b1d00]',
  game: 'bg-[#113c3f] text-[#ffcf5c]',
}

/**
 * Every block type, all in sight at once and one tap away. A palette that stays open at the
 * side of the canvas is the other option; it costs a column on every screen for something
 * used a few times per lesson.
 */
export function BlockPalette({ onPick, t }: { onPick: (type: BlockType) => void; t: Messages }) {
  const { groups } = t.library.editor

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button type="button" variant="outline">
          <PlusIcon />
          {t.library.editor.addBlock}
        </Button>
      </DropdownMenuTrigger>

      <DropdownMenuContent
        align="start"
        collisionPadding={12}
        className="grid w-[min(47rem,calc(100vw-1.5rem))] grid-cols-2 gap-x-1 gap-y-2 p-2 sm:grid-cols-[10rem_1fr_1fr_11rem]"
      >
        <PaletteGroup
          label={groups.presentation}
          types={PRESENTATION_BLOCK_TYPES}
          tile={TILE.presentation}
          className="grid-cols-2 max-sm:col-span-2 sm:grid-cols-1"
          onPick={onPick}
          t={t}
        />
        <PaletteGroup
          label={groups.exercise}
          types={ANSWERED}
          tile={TILE.exercise}
          className="col-span-2 grid-cols-2"
          onPick={onPick}
          t={t}
        />
        <PaletteGroup
          label={groups.game}
          types={PLAYED}
          tile={TILE.game}
          className="grid-cols-2 max-sm:col-span-2 sm:grid-cols-1"
          onPick={onPick}
          t={t}
        />
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

/** Module-level on purpose: a component defined inside another's render is remade on every pass. */
function PaletteGroup({
  label,
  types,
  tile,
  className,
  onPick,
  t,
}: {
  label: string
  types: readonly BlockType[]
  tile: string
  className?: string
  onPick: (type: BlockType) => void
  t: Messages
}) {
  return (
    <DropdownMenuGroup className={cn('grid content-start gap-x-1', className)}>
      <DropdownMenuLabel className="text-muted-foreground col-span-full text-xs font-medium">
        {label}
      </DropdownMenuLabel>

      {types.map((type) => {
        const Icon = BLOCK_ICON[type]

        return (
          <DropdownMenuItem
            key={type}
            onSelect={() => onPick(type)}
            className="gap-2.5 rounded-lg px-1.5 py-1"
          >
            <span className={cn('grid size-7 shrink-0 place-items-center rounded-lg', tile)}>
              <Icon className="size-4 text-current" />
            </span>
            <span className="min-w-0 truncate">{t.library.editor.blocks[type]}</span>
          </DropdownMenuItem>
        )
      })}
    </DropdownMenuGroup>
  )
}
