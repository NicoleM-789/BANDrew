export const CATEGORIES = ["General", "Guitar", "Keyboard", "Flute", "Vocals", "Drums", "Custom"];

export type Note = { id: string; category: string; custom?: string; title: string; content: string };

export const validNotes = (notes: unknown) =>
  notes === undefined ||
  (Array.isArray(notes) && notes.every((n) =>
    ["id", "category", "title", "content"].every((f) => typeof n?.[f] === "string") &&
    (n.custom === undefined || typeof n.custom === "string")));

/** True when every incoming note is already on the existing song. */
export const hasNotes = (have: Note[] = [], incoming: Note[] = []) =>
  incoming.every((n) => have.some((h) =>
    h.category === n.category && h.custom === n.custom && h.title === n.title && h.content === n.content));
