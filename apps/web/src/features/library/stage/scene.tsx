import dynamic from 'next/dynamic'
import { memo, Suspense, type ComponentType } from 'react'
import { hashString, type World } from '@tp/shared'
import type { SceneProps } from './scenes/camera'

/** Each place is a page of drawing, so a lesson only fetches the one it happens in. */
const SCENES: Record<World, ComponentType<SceneProps>> = {
  hotel: dynamic(() => import('./scenes/tower').then((place) => place.HotelScene)),
  train: dynamic(() => import('./scenes/train').then((place) => place.TrainScene)),
  salon: dynamic(() => import('./scenes/salon').then((place) => place.SalonScene)),
  cafe: dynamic(() => import('./scenes/cafe').then((place) => place.CafeScene)),
  office: dynamic(() => import('./scenes/office').then((place) => place.OfficeScene)),
  home: dynamic(() => import('./scenes/street').then((place) => place.StreetScene)),
  studio: dynamic(() => import('./scenes/studio').then((place) => place.StudioScene)),
  sea: dynamic(() => import('./scenes/lighthouse').then((place) => place.LighthouseScene)),
}

/** No two lessons in the same place find the same people in it. */
export const seedFor = (lessonId: string) => hashString(lessonId) % 9973

/**
 * The picture a lesson happens in. Decoration in the strict sense — everything it says is
 * said in words elsewhere — so it is hidden from a screen reader and never takes a tap. It
 * is drawn again when the lesson moves, and never because somebody typed a letter.
 */
export const Scene = memo(function Scene({ world, ...view }: SceneProps & { world: World }) {
  const Place = SCENES[world]

  return (
    <div
      className="stage-scene"
      data-world={world}
      data-phase={view.phase}
      data-door={(view.phase === 'step' && view.index === 0) || undefined}
      aria-hidden
    >
      {/* The drawing of a place may still be on its way: on a first look at it, or when a new
          title moves the lesson somewhere else. Only the picture waits for it. Without this
          the whole page around it would, and whatever was being typed or pressed is lost. */}
      <Suspense fallback={null}>
        <Place {...view} />
      </Suspense>
    </div>
  )
})
