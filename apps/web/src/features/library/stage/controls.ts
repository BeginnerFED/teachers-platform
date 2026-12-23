/**
 * The product's own buttons at the size a lesson needs them: pressed by a thumb, or read
 * off a shared screen from the other end of a sofa. Everything else about them — the pill,
 * the colour, the brackets on hover — is the button's own.
 */
export const STAGE_BUTTON = 'corner-brackets h-11 gap-2 px-5 text-[15px]'

/** On the bar, whose colour changes under it. */
export const STAGE_QUIET =
  'h-11 gap-1.5 px-4 text-[15px] text-inherit hover:bg-black/[0.06] hover:text-inherit'

/** Over the picture, where nothing can be known about what is behind it. */
export const STAGE_TOOL =
  'size-9 bg-[rgb(8_28_30/0.45)] text-white hover:bg-[rgb(8_28_30/0.7)] hover:text-white'

/** The one that starts it all. */
export const STAGE_GO = 'stage-type corner-brackets h-14 gap-2.5 px-7 text-base font-semibold'

/** "Hear all of it", on whatever surface the text lies on. */
export const STAGE_LISTEN =
  'corner-brackets h-9 gap-2 bg-(--s-soft) px-4 text-sm text-(--s-ink) hover:bg-(--w-glow) hover:text-(--w-on-glow)'
