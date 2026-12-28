export const tools = [
  "ChatGPT",
  "Codex",
  "Claude",
  "Claude Code",
  "Gemini",
  "Cursor",
  "Lovable",
  "Bolt",
  "v0",
  "Replit",
  "Copilot",
  "Windsurf",
  "Inne",
];
export const types = [
  "Strona internetowa",
  "Aplikacja webowa",
  "Aplikacja mobilna",
  "Gra",
  "Rozszerzenie",
  "Narzędzie AI",
  "Inne",
];
export const prizes = [
  "Złoty Slop",
  "Po co to komu?",
  "Koszmar użytkownika",
  "Zmarnowane tokeny",
  "Problem, który nie istnieje",
  "Przerost formy nad treścią",
  "Przypadkiem przydatne",
  "Startup bez przyszłości",
  "Slop Roku",
];
export const cats = prizes.slice(1, -1);
export const periods = [
  "Ten tydzień",
  "Ten miesiąc",
  "Ten rok",
  "Wszystkie czasy",
];
export const day = 86400000;
export function date(t: number) {
  return new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Warsaw" }).format(
    t,
  );
}
export function stamp(t: number) {
  return new Intl.DateTimeFormat("pl-PL", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Europe/Warsaw",
  }).format(t);
}
export function start(t: number, i: number) {
  const d = date(t),
    x = new Date(d);
  return [
    new Date(+x - ((x.getUTCDay() + 6) % 7) * day).toISOString().slice(0, 10),
    d.slice(0, 7),
    d.slice(0, 4),
    "",
  ][i];
}
export type User = {
  id: string;
  name: string;
  bio: string;
  avatar: string;
  role: string;
  created?: number;
};
export type Project = {
  id: string;
  name: string;
  desc: string;
  url: string;
  cover: string;
  images: string[];
  type: string;
  ai: string[];
  cat: string;
  info: string;
  github: string;
  cost: string;
  time: string;
  prompt: string;
  story: string;
  challenge: string;
  user: string;
  status: string;
  reason: string;
  created: number;
  featured: boolean;
  draft?: Draft;
};
export type Draft = Pick<
  Project,
  | "name"
  | "desc"
  | "url"
  | "cover"
  | "images"
  | "type"
  | "cat"
  | "ai"
  | "challenge"
  | "info"
  | "github"
  | "time"
  | "cost"
  | "story"
  | "prompt"
> & { at: number };
export type Challenge = {
  id: string;
  name: string;
  desc: string;
  rules: string;
  image: string;
  from: number;
  until: number;
  end: number;
  limit: number;
  closed: boolean;
};
export type Vote = {
  user: string;
  p: string;
  c: string;
  t: number;
  ip?: string;
};
export type Note = {
  id: string;
  to: string;
  kind: "ok" | "rejected" | "hidden" | "award" | "feature";
  text: string;
  project: string;
  at: number;
  read: boolean;
};
export type Award = {
  id: string;
  p: string;
  c: string;
  title: string;
  reason: string;
  month: string;
  t: number;
  name: string;
  cover: string;
  author: string;
};
export type State = {
  users: User[];
  projects: Project[];
  challenges: Challenge[];
  votes: Vote[];
  awards: Award[];
  reports: { id: string; p: string; reason: string; user: string }[];
  logs: { t: number; user: string; action: string }[];
  notes: Note[];
};
export const empty = (): State => ({
  users: [],
  projects: [],
  challenges: [],
  votes: [],
  awards: [],
  reports: [],
  logs: [],
  notes: [],
});
export function phase(c: Challenge, t: number) {
  return t < c.from
    ? "Nadchodzące"
    : t < c.until
      ? "Przyjmowanie zgłoszeń"
      : t < c.end
        ? "Głosowanie"
        : c.closed
          ? "Zakończone"
          : "Oczekiwanie na wyniki";
}
export function vote(
  s: State,
  u: string,
  p: Project,
  c: string,
  t: number,
  ip?: string,
) {
  if (p.user === u || p.status !== "ok")
    throw Error("Nie możesz zagłosować na ten projekt.");
  if (
    c &&
    (!s.challenges.some((x) => x.id === c && phase(x, t) === "Głosowanie") ||
      p.challenge !== c)
  )
    throw Error("Głosowanie jest zamknięte.");
  const i = s.votes.findIndex(
    (v) =>
      v.p === p.id &&
      v.user === u &&
      v.c === c &&
      (c || date(v.t).slice(0, 7) === date(t).slice(0, 7)),
  );
  if (i < 0) s.votes.push({ p: p.id, user: u, t, c, ...(ip && { ip }) });
  else s.votes.splice(i, 1);
  return i < 0;
}
