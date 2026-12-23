import { hashString } from './hash'

/**
 * Where a lesson happens. A lesson about a hotel desk is worked through one floor of a
 * hotel at a time; a lesson about nothing in particular still happens somewhere. The place
 * is what makes two lessons look like two lessons.
 *
 * Nothing about it is stored: it is read off the lesson's own words, so every lesson that
 * already exists has one, and a teacher who renames "Unit 7" to "At the hairdresser's"
 * finds the salon waiting.
 */
export const WORLDS = [
  'hotel',
  'salon',
  'cafe',
  'studio',
  'sea',
  'train',
  'office',
  'home',
] as const
export type World = (typeof WORLDS)[number]

/** Places a lesson may land in when its words name none. The rest would be a wrong guess. */
const ANYWHERE: World[] = ['train', 'home']

/**
 * Whole words, or the start of one. English and Ukrainian, because the title is often in
 * one language and the description in the other.
 */
const CLUES: Record<World, RegExp> = {
  hotel:
    /\b(hotel|hostel|reception(?:ist)?|check-?(?:in|out)|guests?|booking a room|room service|concierge|lobby)\b|готел|рецепці|заселен/giu,
  salon:
    /\b(hair(?:dresser|cut|style)?s?|salon|barber|beauty|make-?up|manicure|stylist|fringe|highlights)\b|перукар|салон|зачіск|манікюр|стиліст/giu,
  cafe: /\b(caf[eé]s?|coffee|restaurants?|menu|waiters?|waitress|food|eat(?:ing)?|dinner|lunch|breakfast|order(?:ing)?|cook(?:ing)?|cakes?|bak(?:e|ery|ing)|kitchen|bar|bill)\b|кав['’]?яр|кафе|ресторан|їж[аі]|торт|пекар|меню|офіціант/giu,
  studio:
    /\b(tv|television|shows?|quiz(?:zes)?|studio|films?|movies?|cinema|news|media|music|songs?|concerts?|theat(?:re|er)|famous|celebrit(?:y|ies)|actors?|actress)\b|телебач|телевіз|шоу|фільм|кіно|музик|пісн|новин|вікторин|театр/giu,
  sea: /\b(sea(?:side)?|beach(?:es)?|ocean|lighthouse|harbou?r|islands?|ships?|boats?|sail(?:ing|ors?)?|weather|swim(?:ming)?|fishing|animals?|nature|summer)\b|мор[еяі]|пляж|океан|маяк|остр[іо]в|корабл|човн|погод|тварин|природ|літо/giu,
  train:
    /\b(travel(?:ling)?|trips?|train|airport|flights?|plane|journey|holiday|station|tickets?|directions|clauses?|tenses?|grammar|perfect|past simple|phrasal)\b|подорож|потяг|аеропорт|літак|вокзал|граматик/giu,
  office:
    /\b(jobs?|interview|office|business|meetings?|work(?:place)?|career|cv|presentation|negotiat\w*|emails?|colleagues?|manager|company)\b|робот[аі]|співбесід|офіс|бізнес|нарад/giu,
  home: /\b(home|house|famil(?:y|ies)|routines?|daily|morning|neighbou?rs?|flat|apartment|furniture|weekend|present simple|chores)\b|дім|будин|сім['’]?|родин|щоденн|ранок/giu,
}

const count = (text: string, clue: RegExp) => text.match(clue)?.length ?? 0

export type WorldSource = {
  id: string
  title: string
  description?: string | null
  steps?: { title?: string | null }[]
}

/** The title says it loudest, the description next, the steps between them last. */
export function worldFor(lesson: WorldSource): World {
  const steps = (lesson.steps ?? []).map((step) => step.title ?? '').join(' · ')
  let best: World | null = null
  let score = 0

  for (const world of WORLDS) {
    const clue = CLUES[world]
    const points =
      count(lesson.title, clue) * 6 + count(lesson.description ?? '', clue) * 2 + count(steps, clue)

    if (points > score) {
      best = world
      score = points
    }
  }

  return best ?? ANYWHERE[hashString(lesson.id) % ANYWHERE.length] ?? 'train'
}
