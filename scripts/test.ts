import test from "node:test";
import assert from "node:assert/strict";
import { demo } from "../lib/demo";
import { date, phase, start, vote } from "../lib/model";
test("Północ w Warszawie", () => {
  const t = Date.parse("2026-12-31T23:10:00Z");
  assert.equal(date(t), "2027-01-01");
  assert.equal(start(t, 0), "2026-12-28");
});
test("Wycofanie głosu i blokada własnego projektu", () => {
  const s = demo(),
    p = s.projects[0],
    n = s.votes.length;
  vote(s, "demo0", p, "", Date.now());
  assert.equal(s.votes.length, n + 1);
  vote(s, "demo0", p, "", Date.now());
  assert.equal(s.votes.length, n);
  assert.throws(() => vote(s, p.user, p, "", Date.now()));
});
test("Głosowanie w wyzwaniu", () => {
  const s = demo(),
    w = s.challenges[1],
    p = s.projects[1];
  assert.equal(phase(w, w.until), "Głosowanie");
  vote(s, "demo0", p, w.id, w.until);
  assert.throws(() => vote(s, "demo0", p, w.id, w.end));
  assert.throws(() => vote(s, "demo0", s.projects[5], w.id, w.until));
});
test("Nowa edycja i moderacja", () => {
  const s = demo(),
    p = s.projects[0];
  for (const m of ["01", "02"])
    vote(s, "demo0", p, "", Date.parse("2025-" + m + "-12"));
  assert.equal(s.votes.filter((v) => v.user === "demo0").length, 2);
  p.status = "hidden";
  assert.throws(() => vote(s, "demo0", p, "", Date.now()));
});
import { returnPath } from "../lib/return-path";
test("Powrót do projektu i formularza wyzwania", () => {
  for (const path of [
    "/dodaj-projekt?wyzwanie=w0",
    "/projekt/demo-0",
    "/wyzwania/w1",
    "/ranking",
    "/konto/2",
  ])
    assert.equal(returnPath(path), path);
  for (const path of [
    "//example.org",
    "https://example.org",
    "/admin",
    "/dodaj-projekt?wyzwanie=//foo",
  ])
    assert.equal(returnPath(path), "/");
});
import { edition } from "../lib/edition";
import { prepare, collection } from "../lib/starters";
import { empty } from "../lib/model";
test("Zmiana roku i czasu w Warszawie", () => {
  for (const [a, b] of [
    ["2026-12-31T22:59Z", "2026-12-31T23:00Z"],
    ["2026-03-01T10:00Z", "2026-03-31T22:00Z"],
    ["2026-10-12T10:00Z", "2026-10-31T23:00Z"],
  ])
    assert.equal(edition(Date.parse(a)).end, Date.parse(b));
});
test("Dziesięć projektów bez głosów w nowej bazie", () => {
  const s = prepare(empty(), false);
  prepare(s, false);
  assert.equal(s.projects.length, 10);
  assert.equal(s.votes.length, 0);
  assert.equal(s.awards.length, 0);
  assert.equal(new Set(collection.map((x) => x[0])).size, 10);
});
test("Wyzwania startowe dodają się raz", () => {
  const s = prepare(empty(), false);
  const now = Date.parse("2026-12-30T12:00:00+01:00");
  assert.deepEqual(
    s.challenges.map((c) => phase(c, now)),
    ["Głosowanie", "Przyjmowanie zgłoszeń", "Nadchodzące", "Nadchodzące"],
  );
  assert.equal(s.projects.filter((p) => p.challenge).length, 4);
  s.challenges[0].name = "Zmienione w panelu";
  prepare(s, false);
  assert.equal(s.challenges.length, 4);
  assert.equal(s.challenges[0].name, "Zmienione w panelu");
});
import {
  guardVote,
  suspects,
  spamFlags,
  normalizeUrl,
  fingerprint,
  limits,
} from "../lib/fraud";
import { notify, perUser } from "../lib/notes";
import { summarize } from "../lib/stats";

test("Limit tempa głosowania", () => {
  const s = empty(),
    t = Date.now();
  for (let i = 0; i < limits.perMinute; i++)
    s.votes.push({ user: "a", p: "p" + i, c: "", t });
  assert.doesNotThrow(() => guardVote(s, "a", t));
  s.votes.push({ user: "a", p: "x", c: "", t });
  assert.throws(() => guardVote(s, "a", t), /Za dużo/);
  assert.doesNotThrow(() => guardVote(s, "a", t + 61000));
});
test("Wykrywanie kont z jednego adresu i nowych kont", () => {
  const s = empty(),
    t = Date.now();
  for (const id of ["a", "b", "c"]) {
    s.users.push({
      id,
      name: id,
      bio: "",
      avatar: "",
      role: "user",
      created: t,
    });
    s.votes.push({ user: id, p: "p", c: "", t: t + 1000, ip: "same" });
  }
  const found = suspects(s);
  assert.equal(found.length, 3);
  assert.ok(found[0].reasons.includes("Kilka kont z jednego adresu"));
  assert.ok(found[0].reasons.includes("Fala nowych kont na jeden projekt"));
  assert.equal(suspects(empty()).length, 0);
});
test("Adresy projektów i flagi spamu", () => {
  assert.equal(
    normalizeUrl("https://www.Example.org/a/"),
    normalizeUrl("http://example.org/a"),
  );
  const s = demo(),
    p = { ...s.projects[1], id: "n", name: "NAJLEPSZE KASYNO" };
  const flags = spamFlags(p, [...s.projects, p]);
  assert.ok(flags.includes("Słowa typowe dla spamu"));
  assert.ok(flags.includes("Ten sam adres co inny projekt"));
  assert.equal(spamFlags(s.projects[2], s.projects).length, 0);
});
test("Skrót adresu IP wymaga sekretu", () => {
  const before = process.env.AUTH_SECRET;
  delete process.env.AUTH_SECRET;
  assert.equal(fingerprint("1.2.3.4"), undefined);
  process.env.AUTH_SECRET = "test";
  assert.equal(fingerprint("1.2.3.4, 10.0.0.1"), fingerprint("1.2.3.4"));
  assert.ok(!fingerprint("1.2.3.4")!.includes("1.2.3"));
  if (before === undefined) delete process.env.AUTH_SECRET;
  else process.env.AUTH_SECRET = before;
});
test("Limit powiadomień na osobę", () => {
  const s = demo();
  for (let i = 0; i < perUser + 3; i++)
    notify(s, { to: "demo1", kind: "ok", text: "" + i, project: "x" }, i);
  notify(s, { to: "demo2", kind: "ok", text: "a", project: "x" }, 1);
  assert.equal(s.notes.filter((n) => n.to === "demo1").length, perUser);
  assert.equal(s.notes.filter((n) => n.to === "demo2").length, 1);
});
test("Sumowanie statystyk", () => {
  const now = Date.parse("2026-12-28T12:00Z");
  const s = summarize(
    [
      { p: "a", day: "2026-12-28", views: 3, clicks: 1 },
      { p: "a", day: "2026-01-01", views: 2, clicks: 0 },
    ],
    ["a", "b"],
    now,
  );
  assert.equal(s.a.views, 5);
  assert.equal(s.a.days.length, 14);
  assert.equal(s.a.days[13].views, 3);
  assert.equal(s.b.views, 0);
});
import { propose, publish, changes } from "../lib/edits";

test("Zmiany czekają obok opublikowanej wersji", () => {
  const p = demo().projects[1],
    name = p.name;
  propose(p, { ...p, name: "Nowa nazwa" }, 5);
  assert.equal(p.name, name);
  assert.equal(p.status, "ok");
  assert.deepEqual(
    changes(p).map((c) => c.key),
    ["name"],
  );
  publish(p, p.draft!);
  assert.equal(p.name, "Nowa nazwa");
  assert.equal(p.draft, undefined);
  propose(p, { ...p }, 6);
  assert.equal(p.draft, undefined);
});
