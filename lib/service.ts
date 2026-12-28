import { cookies } from "next/headers";
import { auth } from "../auth";
import { local, state } from "./db";
import { date, day, start, State, User } from "./model";
import { spamFlags, suspects } from "./fraud";
import { operator } from "../app/legal";
export async function identity() {
  if (local) {
    if ((await cookies()).get("slop-local")?.value !== "demo") return;
    return { id: "demo0", name: "Ty (demo)", root: true };
  }
  const a = await auth();
  if (!a?.user?.id) return;
  return {
    id: a.user.id,
    name: (a.user.name || "Twórca").slice(0, 40),
    root: "root" in a && a.root === true,
  };
}
export async function read() {
  const a = await identity();
  let s = await state();
  if (a && !s.users.some((u) => u.id === a.id))
    s = await state((s) => {
      if (!s.users.some((u) => u.id === a.id))
        s.users.push({
          id: a.id,
          name: a.name,
          role: a.root ? "admin" : "user",
          avatar: "",
          bio: "",
          created: Date.now(),
        });
    });
  return { s, me: s.users.find((u) => u.id === a?.id) };
}
function moderation(s: State, now: number) {
  const flags: Record<string, string[]> = {};
  for (const p of s.projects) {
    const f = spamFlags({ ...p, ...p.draft }, s.projects);
    if (f.length) flags[p.id] = f;
  }
  // Panel dostaje zliczenia i ostatnie głosy, a nie całą historię ani skróty IP.
  const tally = new Map<
    string,
    { p: string; c: string; month: string; n: number }
  >();
  const daily = Array.from({ length: 7 }, (_, i) => ({
    day: date(now - i * day),
    votes: 0,
    projects: 0,
  }));
  for (const v of s.votes) {
    const month = date(v.t).slice(0, 7),
      key = v.p + "|" + v.c + "|" + month;
    const row =
      tally.get(key) ??
      tally.set(key, { p: v.p, c: v.c, month, n: 0 }).get(key)!;
    row.n++;
    const d = daily.find((x) => x.day === date(v.t));
    if (d) d.votes++;
  }
  for (const p of s.projects) {
    const d = daily.find((x) => x.day === date(p.created));
    if (d) d.projects++;
  }
  return {
    flags,
    daily,
    tally: [...tally.values()],
    total: s.votes.length,
    suspects: suspects(s),
    recent: [...s.votes]
      .sort((a, b) => b.t - a.t)
      .slice(0, 100)
      .map(({ user, p, c, t }) => ({ user, p, c, t })),
  };
}
export function view(s: State, me?: User, route = "", id = "") {
  const admin = me?.role === "admin",
    now = Date.now();
  // Długie pola trafiają do przeglądarki tylko dla otwartego projektu.
  const projects = s.projects
    .filter((p) => admin || p.status === "ok" || p.user === me?.id)
    .map((p) => {
      // Niezatwierdzone zmiany widzą tylko autor i administrator.
      const mine = admin || p.user === me?.id;
      const full = p.id === id || (admin && route === "admin" && !!p.draft);
      const out = full
        ? { ...p }
        : { ...p, info: "", prompt: "", story: "", github: "", images: [] };
      if (!mine) delete out.draft;
      return out;
    });
  const scores: Record<
    string,
    {
      counts: number[];
      mine: boolean;
      challengeCount: number;
      challengeMine: boolean;
    }
  > = {};
  const cutoffs = [0, 1, 2, 3].map((i) => start(now, i));
  const visible = new Set(projects.map((p) => p.id));
  for (const v of s.votes) {
    if (!visible.has(v.p)) continue;
    const item = (scores[v.p] ??= {
      counts: [0, 0, 0, 0],
      mine: false,
      challengeCount: 0,
      challengeMine: false,
    });
    if (v.c) {
      item.challengeCount++;
      if (v.user === me?.id) item.challengeMine = true;
    } else {
      const when = date(v.t);
      cutoffs.forEach((cut, i) => {
        if (when >= cut) item.counts[i]++;
      });
      if (v.user === me?.id && when >= cutoffs[1]) item.mine = true;
    }
  }
  const authors = new Set(projects.map((p) => p.user));
  return {
    now,
    today: date(now),
    local,
    me: me ? { ...me, bio: "" } : undefined,
    admin,
    scores,
    projects,
    users: s.users
      .filter((u) => admin || authors.has(u.id) || me?.id === u.id)
      .map((u) => ({
        id: u.id,
        name: u.name,
        avatar: u.avatar,
        role: admin ? u.role : "user",
      })),
    awards: s.awards,
    challenges: s.challenges,
    reports: admin ? s.reports : [],
    logs: admin && route === "admin" ? s.logs.slice(0, 300) : [],
    moderation: admin && route === "admin" ? moderation(s, now) : undefined,
    notes: me ? s.notes.filter((n) => n.to === me.id) : [],
    contact: process.env.CONTACT_EMAIL || operator.email,
  };
}
export type Data = ReturnType<typeof view>;
