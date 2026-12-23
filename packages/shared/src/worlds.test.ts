import { describe, expect, it } from 'vitest'
import { worldFor, WORLDS } from './worlds'

const world = (title: string, description = '', steps: string[] = [], id = 'lesson') =>
  worldFor({ id, title, description, steps: steps.map((step) => ({ title: step })) })

describe('where a lesson happens', () => {
  it('is what its title says, in either language', () => {
    expect(world('Night shift at the Hotel Aurora')).toBe('hotel')
    expect(world('У перукарні')).toBe('salon')
    expect(world('Who ate the wedding cake?')).toBe('cafe')
    expect(world('Live on TV: who feeds the sharks?')).toBe('studio')
    expect(world('One day with the island postman')).toBe('sea')
    expect(world('The wrong station')).toBe('train')
    expect(world('Співбесіда')).toBe('office')
    expect(world('My family and other neighbours')).toBe('home')
  })

  it('listens to the title before the description, and to that before the steps', () => {
    expect(world('At the hairdresser’s', 'A hotel with a restaurant and a beach.')).toBe('salon')
    expect(world('Unit 7', 'An evening at a restaurant.', ['Hotel', 'Lobby'].slice(0, 1))).toBe(
      'cafe',
    )
    expect(world('Unit 7', '', ['Check-in', 'A guest with a goose'])).toBe('hotel')
  })

  it('happens somewhere even when no word says where, and always in the same place', () => {
    const places = Array.from({ length: 40 }, (_, at) => world('Unit 7', '', [], `lesson-${at}`))

    expect(new Set(places)).toEqual(new Set(['train', 'home']))
    expect(world('Unit 7', '', [], 'lesson-3')).toBe(places[3])
    expect(places.every((place) => WORLDS.includes(place))).toBe(true)
  })
})
