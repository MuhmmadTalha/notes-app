import type { CSSProperties } from "react"

export const NOTE_COLORS = ["paper", "butter", "peach", "blush", "lavender", "sky", "sage"] as const
export type NoteColor = (typeof NOTE_COLORS)[number]

export function noteColor(value: string | null | undefined): NoteColor {
  return (NOTE_COLORS as readonly string[]).includes(value ?? "") ? (value as NoteColor) : "paper"
}

/** Inline style that tints an `.index-card` with the note's color. */
export function noteStyle(value: string | null | undefined) {
  return { "--note-bg": `var(--note-${noteColor(value)})` } as CSSProperties
}
