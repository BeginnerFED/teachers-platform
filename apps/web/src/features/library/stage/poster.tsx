import Image from 'next/image'
import { hashString, type World } from '@tp/shared'
import { cn } from '@/lib/utils'
import { POSTERS } from './posters'

/**
 * Where a lesson happens, as a finished picture. The living scene is a page of drawing on
 * half a dozen moving sheets: right for the one lesson somebody is in, and far too much for
 * a shelf of thirty. A lesson always has the same picture; without one it is the way in.
 */
export function Poster({
  world,
  lessonId,
  className,
}: {
  world: World
  lessonId?: string
  className?: string
}) {
  const pictures = POSTERS[world]
  const picture = pictures[lessonId ? hashString(lessonId) % pictures.length : 0]
  if (!picture) return null

  return (
    <Image
      src={picture}
      alt=""
      // Already as small as it gets: nothing for an optimiser to do.
      unoptimized
      className={cn('aspect-[2/1] w-full object-cover', className)}
    />
  )
}
