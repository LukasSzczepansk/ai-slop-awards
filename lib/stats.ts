import { sql } from "drizzle-orm";
import fs from "node:fs";
import { conn, local } from "./db";
import { date, day } from "./model";

export type Daily = { p: string; day: string; views: number; clicks: number };
export type Kind = "view" | "click";
const file = ".demo-stats.json";
const load = (): Daily[] =>
  fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, "utf8")) : [];

export async function track(p: string, kind: Kind, now = Date.now()) {
  const today = date(now),
    views = kind === "view" ? 1 : 0,
    clicks = kind === "click" ? 1 : 0;
  if (local) {
    const rows = load();
    let row = rows.find((r) => r.p === p && r.day === today);
    if (!row) rows.push((row = { p, day: today, views: 0, clicks: 0 }));
    row.views += views;
    row.clicks += clicks;
    fs.writeFileSync(file + ".tmp", JSON.stringify(rows));
    fs.renameSync(file + ".tmp", file);
    return;
  }
  // Osobna tabela: licznik nie blokuje głosowania ani nie unieważnia cache.
  await conn().execute(
    sql`insert into stats values (${p},${today},${views},${clicks}) on conflict (p,day) do update set views=stats.views+excluded.views, clicks=stats.clicks+excluded.clicks`,
  );
}

async function rows(ids: string[]): Promise<Daily[]> {
  if (!ids.length) return [];
  if (local) return load().filter((r) => ids.includes(r.p));
  const out = await conn().execute(
    sql`select p, day, views, clicks from stats where p in (${sql.join(
      ids.map((id) => sql`${id}`),
      sql`, `,
    )})`,
  );
  return out as unknown as Daily[];
}

export function summarize(list: Daily[], ids: string[], now = Date.now()) {
  const days = Array.from({ length: 14 }, (_, i) => date(now - (13 - i) * day));
  return Object.fromEntries(
    ids.map((id) => {
      const own = list.filter((r) => r.p === id);
      return [
        id,
        {
          views: own.reduce((n, r) => n + r.views, 0),
          clicks: own.reduce((n, r) => n + r.clicks, 0),
          days: days.map((d) => ({
            day: d,
            views: own.find((r) => r.day === d)?.views || 0,
          })),
        },
      ];
    }),
  );
}
export type Summary = ReturnType<typeof summarize>;

export async function statsFor(ids: string[]) {
  return summarize(await rows(ids), ids);
}
