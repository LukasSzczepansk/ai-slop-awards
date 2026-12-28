import postgres from "postgres";
import fs from "node:fs";
if (!process.env.DATABASE_URL) throw Error("Brak DATABASE_URL");
const db = postgres(process.env.DATABASE_URL, { prepare: false });
try {
  await db.unsafe(fs.readFileSync("schema.sql", "utf8"));
  console.log("Migracja OK");
} finally {
  await db.end();
}
