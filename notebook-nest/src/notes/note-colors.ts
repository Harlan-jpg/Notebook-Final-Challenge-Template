/**
 * The five supported note colours (Step #4). The apps use the same names and
 * hex values:
 *   yellow #FCEDB0  blue #CDE1FA  green #CFF0DC  pink #FAD3E1  gray #E4E5E9
 */
export const NOTE_COLORS = ['yellow', 'blue', 'green', 'pink', 'gray'] as const;

export type NoteColor = (typeof NOTE_COLORS)[number];

/** Colour of a new note when none is chosen, and of Step #3 notes saved without one. */
export const DEFAULT_NOTE_COLOR: NoteColor = 'gray';
