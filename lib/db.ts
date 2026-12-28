import { prepare } from "./starters";
import { drizzle } from "drizzle-orm/postgres-js";
import { sql, eq } from "drizzle-orm";
import { pgTable, text, jsonb } from "drizzle-orm/pg-core";
import postgres from "postgres";
import fs from "node:fs";
import { empty, date, State } from "./model";
import { demo } from "./demo";
export const local =
  process.env.NODE_ENV === "development" &&
  !process.env.VERCEL &&
  !process.env.DATABASE_URL;
const connect = () =>
  drizzle(postgres(process.env.DATABASE_URL!, { prepare: false, max: 3 }));
let db: ReturnType<typeof connect> | undefined;
export function conn() {
  if (!process.env.DATABASE_URL)
    throw Error("Skonfiguruj DATABASE_URL lub uruchom npm run dev");
  return (db ??= connect());
}
const table = (name: string) =>
  pgTable(name, { id: text().primaryKey(), data: jsonb().notNull() });
export const schema = {
  users: table("users"),
  projects: table("projects"),
  votes: table("votes"),
  challenges: table("challenges"),
  logs: table("logs"),
  awards: table("awards"),
  reports: table("reports"),
  notes: table("notes"),
};
const names = Object.keys(schema) as (keyof State)[];
// Odczyty korzystają z kopii w pamięci, dopóki numer wersji w bazie się nie
// zmieni. Działa to także przy wielu instancjach serwera. Wiek kopii jest
// ograniczony, żeby ręczne poprawki w bazie też były widoczne.
let cached: { version: string; at: number; s: State } | undefined;
const maxAge = 60000;
export async function state(edit?: (s: State) => void) {
  if (local) {
    const file = ".demo.json",
      has = fs.existsSync(file);
    const s: State = has ? JSON.parse(fs.readFileSync(file, "utf8")) : demo();
    prepare(s, true);
    edit?.(s);
    if (edit || !has) {
      fs.writeFileSync(file + ".tmp", JSON.stringify(s));
      fs.renameSync(file + ".tmp", file);
    }
    return s;
  }
  return conn().transaction(
    async (tx) => {
      if (edit) await tx.execute(sql`SELECT pg_advisory_xact_lock(487920)`);
      const [meta] = await tx.execute(
        sql`select version from meta where id='state'`,
      );
      const version = String(meta?.version ?? 0);
      if (
        !edit &&
        cached?.version === version &&
        Date.now() - cached.at < maxAge
      )
        return cached.s;
      const before = new Map<string, string>();
      const s = empty();
      for (const n of names) {
        const rows = await tx.select().from(schema[n]);
        for (const row of rows) {
          before.set(n + ":" + row.id, JSON.stringify(row.data));
          (s[n] as unknown[]).push(row.data);
        }
      }
      prepare(s, false);
      if (edit) {
        edit(s);
        let changed = false;
        for (const n of names) {
          const tab = schema[n];
          for (const r of s[n]) {
            const round =
              "t" in r && "p" in r && "user" in r
                ? r.c || date(r.t).slice(0, 7)
                : "";
            const id =
              "id" in r
                ? r.id
                : round
                  ? JSON.stringify([r.user, "p" in r ? r.p : "", round])
                  : JSON.stringify(r);
            const data = round ? { ...r, round } : r;
            const key = n + ":" + id;
            if (before.get(key) !== JSON.stringify(data)) {
              changed = true;
              await tx
                .insert(tab)
                .values({ id, data })
                .onConflictDoUpdate({ target: tab.id, set: { data } });
            }
            before.delete(key);
          }
        }
        for (const key of before.keys()) {
          const i = key.indexOf(":"),
            tab = schema[key.slice(0, i) as keyof State];
          await tx.delete(tab).where(eq(tab.id, key.slice(i + 1)));
        }
        if (changed || before.size)
          await tx.execute(
            sql`insert into meta values ('state',1) on conflict(id) do update set version=meta.version+1`,
          );
      } else cached = { version, at: Date.now(), s };
      return s;
    },
    edit
      ? undefined
      : { isolationLevel: "repeatable read", accessMode: "read only" },
  );
}
export async function limit(id: string) {
  if (local) return;
  const now = Date.now();
  const [row] = await conn().execute(
    sql`insert into limits values (${id},${now},1) on conflict(id) do update set hits=case when excluded.window_start-limits.window_start>60000 then 1 else limits.hits+1 end,window_start=case when excluded.window_start-limits.window_start>60000 then excluded.window_start else limits.window_start end returning hits`,
  );
  if (Number(row.hits) > 40) throw Error("Odczekaj minutę.");
}
