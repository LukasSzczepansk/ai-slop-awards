"use client";
import { useState } from "react";
import Link from "next/link";
import { TZDate } from "@date-fns/tz";
import { stamp, prizes, Challenge } from "../lib/model";
import type { Data } from "../lib/service";
import type { Run } from "./site";
import { field, Picture, statusName } from "./forms";
import { Changes } from "./changes";

const zone = "Europe/Warsaw";
function ChallengeForm({ c, run }: { c?: Challenge; run: Run }) {
  const [image, I] = useState(c?.image || "");
  return (
    <details className="panel">
      <summary>{c?.name || "Nowe wyzwanie"}</summary>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (!image) return alert("Zapisz grafikę.");
          const f = Object.fromEntries(new FormData(e.currentTarget));
          const ts = (v: string) =>
            +new TZDate(
              ...(v
                .split(/[-T:]/)
                .map(Number)
                .map((x, i) => (i === 1 ? x - 1 : x)) as [
                number,
                number,
                number,
                number,
                number,
              ]),
              zone,
            );
          run("challenge", c?.id, {
            ...f,
            image,
            limit: Number(f.limit),
            from: ts(String(f.from)),
            until: ts(String(f.until)),
            end: ts(String(f.end)),
          });
        }}
      >
        {field("name", "Nazwa", c?.name, 80, true)}
        {field("desc", "Opis", c?.desc, 500, true)}
        {field("rules", "Zasady", c?.rules, 2000, true)}
        {field(
          "limit",
          "Limit na osobę",
          String(c?.limit || 1),
          3,
          true,
          "number",
        )}
        {(["from", "until", "end"] as const).map((k, i) => (
          <div key={k}>
            {field(
              k,
              ["Start", "Koniec zgłoszeń", "Koniec głosowania"][i] +
                " (Warszawa)",
              c ? new TZDate(c[k], zone).toISOString().slice(0, 16) : "",
              30,
              true,
              "datetime-local",
            )}
          </div>
        ))}
        <Picture value={image} on={I} />
        <button>Zapisz wyzwanie</button>
      </form>
    </details>
  );
}

const tabs = [
  "Pulpit",
  "Moderacja",
  "Użytkownicy",
  "Wyzwania",
  "Nagrody",
  "Naruszenia",
  "Głosy",
  "Dziennik",
];
const statuses = [
  ["pending", "Oczekujące"],
  ["edits", "Zmiany"],
  ["flagged", "Podejrzane"],
  ["ok", "Opublikowane"],
  ["rejected", "Odrzucone"],
  ["hidden", "Ukryte"],
  ["", "Wszystkie"],
] as const;

export function Admin({ d, run }: { d: Data; run: Run }) {
  const m = d.moderation!;
  const [tab, T] = useState(0),
    [status, S] = useState<string>("pending"),
    [find, F] = useState(""),
    [picked, K] = useState<string[]>([]),
    [q, Q] = useState(""),
    [user, U] = useState(""),
    [w, W] = useState(""),
    [month, M] = useState(d.today.slice(0, 7));
  const name = (id: string) => d.users.find((x) => x.id === id)?.name || id;
  const project = (id: string) => d.projects.find((x) => x.id === id);
  const all = [...d.projects].sort((a, b) => b.created - a.created);
  const inStatus = (s: string) =>
    all.filter((x) =>
      s === "flagged"
        ? !!m.flags[x.id]
        : s === "edits"
          ? !!x.draft
          : !s || x.status === s,
    );
  const list = inStatus(status).filter(
    (x) =>
      (!user || x.user === user) &&
      (x.name + " " + x.url + " " + name(x.user))
        .toLowerCase()
        .includes(find.toLowerCase()),
  );
  // Zaznaczenie obejmuje tylko to, co widać po filtrowaniu.
  const chosen = picked.filter((id) => list.some((x) => x.id === id));
  const score = (id: string) =>
    m.tally
      .filter((v) => v.p === id && v.c === w && (!!w || v.month === month))
      .reduce((n, v) => n + v.n, 0);
  const open = (to: number, filter?: string) => {
    T(to);
    U("");
    K([]);
    if (filter !== undefined) S(filter);
  };
  async function bulk(to: string) {
    const reason =
      to === "rejected" ? prompt("Powód odrzucenia zaznaczonych") : "";
    if (reason === null || (to === "rejected" && !reason)) return;
    if (!reason && !confirm("Projektów: " + chosen.length + ". Kontynuować?"))
      return;
    if (await run("bulk", to, { ids: chosen, reason })) K([]);
  }
  const top = Math.max(1, ...m.daily.map((x) => x.votes));
  const tiles = [
    ["Do moderacji", inStatus("pending").length, 1, "pending"],
    ["Zmiany do akceptacji", inStatus("edits").length, 1, "edits"],
    ["Zgłoszenia naruszeń", d.reports.length, 5, undefined],
    ["Podejrzane konta", m.suspects.length, 6, undefined],
    ["Podejrzane projekty", inStatus("flagged").length, 1, "flagged"],
    ["Projekty", all.length, 1, ""],
    ["Konta", d.users.length, 2, undefined],
    ["Głosy", m.total, 6, undefined],
    [
      "Aktywne wyzwania",
      d.challenges.filter((x) => x.from <= d.now && x.end > d.now).length,
      3,
      undefined,
    ],
  ] as const;
  return (
    <>
      <h1>
        Panel <i>administratora</i>
      </h1>
      <div className="line wrap">
        {tabs.map((x, i) => (
          <button
            className={tab === i ? "primary" : ""}
            key={i}
            onClick={() => open(i)}
          >
            {x}
            {i === 1 &&
              inStatus("pending").length + inStatus("edits").length > 0 && (
                <b className="count">
                  {inStatus("pending").length + inStatus("edits").length}
                </b>
              )}
            {i === 5 && d.reports.length > 0 && (
              <b className="count">{d.reports.length}</b>
            )}
          </button>
        ))}
      </div>
      {tab === 0 && (
        <>
          <div className="tiles">
            {tiles.map(([label, value, to, filter]) => (
              <button key={label} onClick={() => open(to, filter)}>
                <b>{value}</b>
                <small>{label}</small>
              </button>
            ))}
          </div>
          <h2>Ostatnie 7 dni</h2>
          {m.daily.map((x) => (
            <div className="meter" key={x.day}>
              <small>{x.day}</small>
              <span>
                <i style={{ width: (x.votes / top) * 100 + "%" }} />
              </span>
              <small>
                Głosy {x.votes} · Projekty {x.projects}
              </small>
            </div>
          ))}
        </>
      )}
      {tab === 1 && (
        <>
          <div className="line wrap">
            {statuses.map(([v, label]) => (
              <button
                key={v}
                className={status === v ? "primary" : ""}
                onClick={() => {
                  S(v);
                  K([]);
                }}
              >
                {label} · {inStatus(v).length}
              </button>
            ))}
          </div>
          <input
            aria-label="Szukaj projektu"
            placeholder="Szukaj po nazwie, adresie lub autorze"
            value={find}
            onChange={(e) => F(e.target.value)}
          />
          {user && <button onClick={() => U("")}>Autor: {name(user)} ✕</button>}
          {list.length > 0 && (
            <div className="line wrap">
              <label className="chip">
                <input
                  type="checkbox"
                  checked={chosen.length === list.length}
                  onChange={(e) =>
                    K(
                      e.target.checked
                        ? list.slice(0, 100).map((x) => x.id)
                        : [],
                    )
                  }
                />
                Zaznacz wszystkie
              </label>
              {chosen.length > 0 && (
                <>
                  <button onClick={() => bulk("ok")}>
                    Akceptuj ({chosen.length})
                  </button>
                  <button onClick={() => bulk("rejected")}>Odrzuć</button>
                  <button onClick={() => bulk("hidden")}>Ukryj</button>
                </>
              )}
            </div>
          )}
          {list.map((x) => (
            <div className="row wrap" key={x.id}>
              <input
                type="checkbox"
                aria-label={"Zaznacz " + x.name}
                checked={chosen.includes(x.id)}
                onChange={(e) =>
                  K(
                    e.target.checked
                      ? [...chosen, x.id]
                      : chosen.filter((id) => id !== x.id),
                  )
                }
              />
              <img src={x.cover} alt="" />
              <div className="grow">
                <Link href={"/projekt/" + x.id}>{x.name} ↗</Link>
                <small className="block">
                  {name(x.user)} · {x.url}
                </small>
                <small className="block">{x.desc}</small>
                {m.flags[x.id]?.map((f) => (
                  <span className="flag" key={f}>
                    {f}
                  </span>
                ))}
              </div>
              <span className={"state " + x.status}>
                {statusName(x.status)}
              </span>
              {x.status !== "ok" && (
                <button onClick={() => run("ok", x.id)}>Akceptuj</button>
              )}
              <button
                onClick={() => {
                  const s = prompt("Powód odrzucenia");
                  if (s) run("rejected", x.id, s);
                }}
              >
                Odrzuć
              </button>
              {x.status !== "hidden" && (
                <button onClick={() => run("hidden", x.id)}>Ukryj</button>
              )}
              {x.status === "ok" && (
                <button onClick={() => run("feature", x.id)}>
                  {x.featured ? "Cofnij wyróżnienie" : "Wyróżnij"}
                </button>
              )}
              {x.user !== "studio" && (
                <>
                  <Link href={"/dodaj-projekt/" + x.id}>Edytuj</Link>
                  <button
                    onClick={() => confirm("Usunąć?") && run("delete", x.id)}
                  >
                    Usuń
                  </button>
                </>
              )}
              {x.draft && (
                <>
                  <Changes p={x} />
                  <button
                    className="primary"
                    onClick={() =>
                      run("accept-edit", x.id, String(x.draft!.at))
                    }
                  >
                    Zatwierdź zmiany
                  </button>
                  <button
                    onClick={() => {
                      const s = prompt("Powód odrzucenia zmian");
                      if (s) run("reject-edit", x.id, s);
                    }}
                  >
                    Odrzuć zmiany
                  </button>
                </>
              )}
            </div>
          ))}
          {!list.length && <p className="blank">Nic tu nie czeka.</p>}
        </>
      )}
      {tab === 2 && (
        <>
          <input
            placeholder="Szukaj użytkownika"
            value={q}
            onChange={(e) => Q(e.target.value)}
          />
          {d.users
            .filter((x) => x.name.toLowerCase().includes(q.toLowerCase()))
            .map((x) => (
              <div className="row wrap" key={x.id}>
                <span className="grow">{x.name}</span>
                <button
                  onClick={() => {
                    U(x.id);
                    S("");
                    F("");
                    T(1);
                  }}
                >
                  Projekty · {all.filter((p) => p.user === x.id).length}
                </button>
                <select
                  aria-label={"Rola: " + x.name}
                  value={x.role}
                  disabled={x.id === d.me?.id}
                  onChange={(e) => run("role", x.id, e.target.value)}
                >
                  <option value="user">Użytkownik</option>
                  <option value="admin">Administrator</option>
                  <option value="blocked">Blokada</option>
                </select>
              </div>
            ))}
        </>
      )}
      {tab === 3 && (
        <>
          <ChallengeForm run={run} />
          {d.challenges.map((c) => (
            <ChallengeForm key={c.id} c={c} run={run} />
          ))}
        </>
      )}
      {tab === 4 && (
        <form
          className="panel"
          onSubmit={(e) => {
            e.preventDefault();
            const f = new FormData(e.currentTarget);
            if (confirm("Opublikować wynik na stałe?"))
              run("award", String(f.get("p")), {
                month,
                c: w,
                title: f.get("title"),
                reason: f.get("reason"),
              });
          }}
        >
          <input
            type="month"
            required
            value={month}
            onChange={(e) => M(e.target.value)}
          />
          <select value={w} onChange={(e) => W(e.target.value)}>
            <option value="">Nagroda miesiąca / specjalna</option>
            {d.challenges
              .filter((x) => !x.closed && x.end <= d.now)
              .map((c) => (
                <option value={c.id} key={c.id}>
                  {c.name}
                </option>
              ))}
          </select>
          <select name="title">
            {prizes.map((x) => (
              <option key={x}>{x}</option>
            ))}
          </select>
          <select name="p" required>
            {all
              .filter((x) => x.status === "ok" && (!w || x.challenge === w))
              .sort((a, b) => score(b.id) - score(a.id))
              .map((x) => (
                <option key={x.id} value={x.id}>
                  {x.name} · {score(x.id)} gł.
                </option>
              ))}
          </select>
          {field("reason", "Uzasadnienie", "", 600, true)}
          <button>Przyznaj i opublikuj</button>
        </form>
      )}
      {tab === 5 &&
        (d.reports.length ? (
          d.reports.map((r) => (
            <div key={r.id} className="row wrap">
              <div className="grow">
                <Link href={"/projekt/" + r.p}>
                  {project(r.p)?.name || "Projekt"} ↗
                </Link>
                <small className="block">
                  {name(r.user)}: {r.reason}
                </small>
              </div>
              <button
                onClick={async () => {
                  if (await run("hidden", r.p)) await run("resolve", r.id);
                }}
              >
                Ukryj i zamknij
              </button>
              <button onClick={() => run("resolve", r.id)}>Zamknij</button>
            </div>
          ))
        ) : (
          <p>Brak zgłoszeń.</p>
        ))}
      {tab === 6 && (
        <>
          <h2>Podejrzane konta</h2>
          <p>
            To tylko wskazówki. Jeden adres może należeć do szkoły lub biura.
          </p>
          {m.suspects.map((s) => (
            <div className="row wrap" key={s.user}>
              <div className="grow">
                {name(s.user)}
                <small className="block">Głosy: {s.votes}</small>
                {s.reasons.map((r) => (
                  <span className="flag" key={r}>
                    {r}
                  </span>
                ))}
              </div>
              {s.user !== d.me?.id && (
                <>
                  <button
                    onClick={() =>
                      confirm("Usunąć wszystkie głosy tego konta?") &&
                      run("purge", s.user)
                    }
                  >
                    Usuń głosy
                  </button>
                  <button
                    onClick={() =>
                      confirm("Zablokować konto?") &&
                      run("role", s.user, "blocked")
                    }
                  >
                    Zablokuj
                  </button>
                </>
              )}
            </div>
          ))}
          {!m.suspects.length && <p>Nic podejrzanego.</p>}
          <h2>Ostatnie głosy</h2>
          {m.recent.map((v) => (
            <div className="row wrap" key={v.user + v.p + v.c + v.t}>
              <span className="grow">
                {stamp(v.t)} · {name(v.user)} · {project(v.p)?.name}
              </span>
              <button
                onClick={() =>
                  confirm(
                    "Usunąć wszystkie głosy tego konta na ten projekt?",
                  ) && run("invalidate", v.user, v.p)
                }
              >
                Unieważnij
              </button>
            </div>
          ))}
        </>
      )}
      {tab === 7 &&
        d.logs.map((x, i) => (
          <p key={i}>
            {stamp(x.t)} · {name(x.user)} · {x.action}
          </p>
        ))}
    </>
  );
}
