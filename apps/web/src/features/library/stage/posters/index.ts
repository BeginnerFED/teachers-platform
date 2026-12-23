import type { StaticImageData } from 'next/image'
import type { World } from '@tp/shared'
import cafe1 from './cafe-1.webp'
import cafe2 from './cafe-2.webp'
import cafe3 from './cafe-3.webp'
import cafe4 from './cafe-4.webp'
import home1 from './home-1.webp'
import home2 from './home-2.webp'
import home3 from './home-3.webp'
import home4 from './home-4.webp'
import home5 from './home-5.webp'
import home6 from './home-6.webp'
import hotel1 from './hotel-1.webp'
import hotel2 from './hotel-2.webp'
import hotel3 from './hotel-3.webp'
import hotel4 from './hotel-4.webp'
import office1 from './office-1.webp'
import office2 from './office-2.webp'
import office3 from './office-3.webp'
import office4 from './office-4.webp'
import salon1 from './salon-1.webp'
import salon2 from './salon-2.webp'
import salon3 from './salon-3.webp'
import salon4 from './salon-4.webp'
import sea1 from './sea-1.webp'
import sea2 from './sea-2.webp'
import sea3 from './sea-3.webp'
import sea4 from './sea-4.webp'
import studio1 from './studio-1.webp'
import studio2 from './studio-2.webp'
import studio3 from './studio-3.webp'
import studio4 from './studio-4.webp'
import train1 from './train-1.webp'
import train2 from './train-2.webp'
import train3 from './train-3.webp'
import train4 from './train-4.webp'
import train5 from './train-5.webp'
import train6 from './train-6.webp'

/**
 * Photographs of the places, each two wide and one high. First the way in, framed exactly as
 * the living scene frames it (see `stage-poster`), then looks through the windows. The train
 * and the street have more of them: that is where a lesson goes whose words name no place.
 */
export const POSTERS: Record<World, readonly StaticImageData[]> = {
  hotel: [hotel1, hotel2, hotel3, hotel4],
  salon: [salon1, salon2, salon3, salon4],
  cafe: [cafe1, cafe2, cafe3, cafe4],
  studio: [studio1, studio2, studio3, studio4],
  sea: [sea1, sea2, sea3, sea4],
  train: [train1, train2, train3, train4, train5, train6],
  office: [office1, office2, office3, office4],
  home: [home1, home2, home3, home4, home5, home6],
}
