import type { State, Note } from "./model";

export const perUser = 50;

export function notify(
  s: State,
  note: Omit<Note, "id" | "read" | "at">,
  at: number,
) {
  if (!s.users.some((u) => u.id === note.to) || note.to === "studio") return;
  s.notes.unshift({ ...note, id: crypto.randomUUID(), at, read: false });
  let kept = 0;
  s.notes = s.notes.filter((n) => n.to !== note.to || ++kept <= perUser);
}
