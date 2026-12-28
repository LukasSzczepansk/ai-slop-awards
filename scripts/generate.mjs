import fs from "node:fs";
fs.writeFileSync(
  "schema.sql",
  ["users", "projects", "challenges", "votes", "reports", "awards", "logs"]
    .map(
      (n) =>
        "CREATE TABLE IF NOT EXISTS " +
        n +
        " (id text PRIMARY KEY, data jsonb NOT NULL);",
    )
    .join("\n") +
    `
CREATE UNIQUE INDEX IF NOT EXISTS once_per_round ON votes ((data->>'user'),(data->>'p'),(data->>'round'));
CREATE INDEX IF NOT EXISTS project_owner ON projects ((data->>'user'));
CREATE INDEX IF NOT EXISTS votes_project ON votes ((data->>'p'));
CREATE INDEX IF NOT EXISTS project_status ON projects ((data->>'status'));
CREATE TABLE IF NOT EXISTS limits (id text PRIMARY KEY, window_start bigint, hits integer);
CREATE TABLE IF NOT EXISTS notes (id text PRIMARY KEY, data jsonb NOT NULL);
CREATE TABLE IF NOT EXISTS stats (p text NOT NULL, day text NOT NULL, views integer NOT NULL DEFAULT 0, clicks integer NOT NULL DEFAULT 0, PRIMARY KEY (p, day));
CREATE TABLE IF NOT EXISTS meta (id text PRIMARY KEY, version bigint NOT NULL);
`,
);
