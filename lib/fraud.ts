import { createHmac } from "node:crypto";
import type { State, Project, Vote } from "./model";
import { date } from "./model";

const minute = 60000,
  hour = 60 * minute,
  day = 24 * hour;
export const limits = { perMinute: 15, perHour: 100, pending: 5, reports: 10 };

// Adres IP przechowujemy wyłącznie jako skrót z kluczem serwera.
export function fingerprint(ip: string | null | undefined) {
  const key = process.env.AUTH_SECRET;
  const first = ip?.split(",")[0].trim();
  if (!key || !first) return undefined;
  return createHmac("sha256", key).update(first).digest("hex").slice(0, 16);
}

/** Wywoływane po dodaniu głosu. Rzuca błąd, więc zapis zostaje wycofany. */
export function guardVote(s: State, user: string, t: number) {
  const mine = s.votes.filter((v) => v.user === user);
  if (mine.filter((v) => t - v.t < minute).length > limits.perMinute)
    throw Error("Za dużo głosów naraz. Odczekaj minutę.");
  if (mine.filter((v) => t - v.t < hour).length > limits.perHour)
    throw Error("Limit głosów na godzinę został wykorzystany.");
}

export type Suspect = { user: string; reasons: string[]; votes: number };

/** Wskazówki dla moderatora. Żaden głos nie jest usuwany automatycznie. */
export function suspects(s: State): Suspect[] {
  const found = new Map<string, Set<string>>();
  const flag = (user: string, reason: string) =>
    (found.get(user) ?? found.set(user, new Set()).get(user)!).add(reason);
  const byUser = new Map<string, Vote[]>(),
    byProject = new Map<string, Vote[]>();
  for (const v of s.votes) {
    (byUser.get(v.user) ?? byUser.set(v.user, []).get(v.user)!).push(v);
    (byProject.get(v.p) ?? byProject.set(v.p, []).get(v.p)!).push(v);
  }
  const created = new Map(s.users.map((u) => [u.id, u.created]));
  const author = new Map(s.projects.map((p) => [p.id, p.user]));
  for (const [user, list] of byUser) {
    const times = list.map((v) => v.t).sort((a, b) => a - b);
    // Dziesięć głosów w ciągu minuty.
    if (times.some((t, i) => i >= 9 && t - times[i - 9] < minute))
      flag(user, "Szybka seria głosów");
    const born = created.get(user);
    const targets = new Set(list.map((v) => v.p));
    if (
      born &&
      targets.size >= 3 &&
      new Set([...targets].map((p) => author.get(p))).size === 1 &&
      times[0] - born < day
    )
      flag(user, "Nowe konto głosuje na jednego autora");
  }
  for (const list of byProject.values()) {
    const fresh = list
      .filter((v) => {
        const born = created.get(v.user);
        return born && v.t - born < day;
      })
      .sort((a, b) => a.t - b.t);
    for (let i = 0; i < fresh.length; i++) {
      const group = fresh.filter(
        (v) => v.t >= fresh[i].t && v.t - fresh[i].t < hour,
      );
      const users = new Set(group.map((v) => v.user));
      if (users.size >= 3)
        for (const u of users) flag(u, "Fala nowych kont na jeden projekt");
    }
    const ips = new Map<string, Set<string>>();
    for (const v of list)
      if (v.ip)
        (ips.get(v.ip) ?? ips.set(v.ip, new Set()).get(v.ip)!).add(v.user);
    for (const users of ips.values())
      if (users.size >= 3)
        for (const u of users) flag(u, "Kilka kont z jednego adresu");
  }
  return [...found]
    .map(([user, reasons]) => ({
      user,
      reasons: [...reasons],
      votes: byUser.get(user)!.length,
    }))
    .sort((a, b) => b.reasons.length - a.reasons.length || b.votes - a.votes);
}

export function normalizeUrl(url: string) {
  try {
    const u = new URL(url);
    return (
      u.hostname.replace(/^www\./, "") +
      u.pathname.replace(/\/+$/, "") +
      u.search
    ).toLowerCase();
  } catch {
    return url.toLowerCase();
  }
}

const words =
  /\b(casino|kasyno|viagra|cialis|bukmacher|chwilówk\w*|pożyczk\w*|porn\w*|xxx|forex|airdrop|zarabiaj)/i;

export function spamFlags(p: Project, all: Project[]) {
  const text = [p.name, p.desc, p.info, p.story].join(" ");
  const out: string[] = [];
  if (words.test(text + " " + p.url)) out.push("Słowa typowe dla spamu");
  if ((text.match(/https?:\/\//g)?.length || 0) >= 3)
    out.push("Wiele linków w opisie");
  if (/(.)\1{7,}/u.test(text)) out.push("Powtarzające się znaki");
  if (
    p.name.length > 7 &&
    p.name === p.name.toUpperCase() &&
    /\p{L}/u.test(p.name)
  )
    out.push("Nazwa wielkimi literami");
  const url = normalizeUrl(p.url);
  if (all.some((x) => x.id !== p.id && normalizeUrl(x.url) === url))
    out.push("Ten sam adres co inny projekt");
  if (
    all.filter((x) => x.user === p.user && date(x.created) === date(p.created))
      .length > 3 &&
    p.user !== "studio"
  )
    out.push("Wiele zgłoszeń jednego dnia");
  return out;
}
