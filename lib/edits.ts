import type { Draft, Project } from "./model";

// Pola, które autor może zmienić. Reszta (status, autor, wyróżnienie) zostaje.
export const editable = {
  name: "Nazwa",
  desc: "Krótki opis",
  url: "Adres",
  cover: "Okładka",
  images: "Grafiki",
  type: "Typ",
  cat: "Kategoria",
  ai: "Narzędzia AI",
  challenge: "Wyzwanie",
  info: "Pełny opis",
  github: "GitHub",
  time: "Czas tworzenia",
  cost: "Koszt",
  story: "Historia",
  prompt: "Prompt",
} as const;
type Field = keyof typeof editable;
const fields = Object.keys(editable) as Field[];

const pick = (data: Omit<Draft, "at">) =>
  Object.fromEntries(fields.map((k) => [k, data[k]])) as Omit<Draft, "at">;

export function changes(p: Project) {
  const d = p.draft;
  if (!d) return [];
  return fields
    .filter((k) => JSON.stringify(p[k]) !== JSON.stringify(d[k]))
    .map((k) => ({
      key: k,
      label: editable[k],
      before: p[k],
      after: d[k],
    }));
}

/** Opublikowana wersja zostaje bez zmian, propozycja czeka obok. */
export function propose(p: Project, data: Omit<Draft, "at">, at: number) {
  p.draft = { ...pick(data), at };
  if (!changes(p).length) delete p.draft;
}

export function publish(p: Project, data: Omit<Draft, "at">) {
  Object.assign(p, pick(data));
  delete p.draft;
}
