"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useEffect, useRef } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { motion } from "motion/react";
import {
  Trophy,
  ArrowUpRight,
  ArrowUp,
  Flag,
  Plus,
  Search,
  SlidersHorizontal,
  Shuffle,
  Compass,
  Medal,
  ChartNoAxesColumn,
  Share2,
  X,
  Check,
  ChevronDown,
  Star,
  Crown,
  Diamond,
  Gem,
  Shell,
  Flame,
  Brain,
  Orbit,
  Bell,
} from "lucide-react";
import type { Data } from "../lib/service";
import {
  types,
  cats,
  tools,
  periods,
  date,
  stamp,
  prizes,
  phase,
  Project,
  Challenge,
} from "../lib/model";
import { act, login, logout } from "./actions";
import { Countdown, Share } from "./visuals";
import { Mini } from "./mini";
import { Editor, Account, Play } from "./forms";
import dynamic from "next/dynamic";
import { hit } from "./track";
import { Legal } from "./legal";
import { CookieSettings } from "./analytics";
import { Providers } from "./providers";
import type { Summary } from "../lib/stats";
// Panel pobieramy tylko wtedy, gdy ktoś faktycznie go otwiera.
const Admin = dynamic(() => import("./admin").then((m) => m.Admin), {
  loading: () => <p>Otwieram panel…</p>,
});
export type Run = (
  op: string,
  id?: string,
  arg?: unknown,
  msg?: string,
) => Promise<boolean>;
const nav = [
  ["", "Odkrywaj", Compass],
  ["ranking", "Ranking", ChartNoAxesColumn],
  ["galeria-slaw", "Galeria sław", Medal],
  ["wyzwania", "Wyzwania", Flag],
  ["dodaj-projekt", "Dodaj projekt", Plus],
] as const;
export function Pick({
  values,
  label,
  on,
  value,
}: {
  values: string[];
  label: string;
  on: (v: string) => void;
  value: string;
}) {
  return (
    <select
      aria-label={label}
      value={value}
      onChange={(e) => on(e.target.value)}
    >
      <option value="">{label}</option>
      {values.map((v) => (
        <option key={v}>{v}</option>
      ))}
    </select>
  );
}
function Clock({ c, now }: { c: Challenge; now: number }) {
  const [t, set] = useState(now);
  useEffect(() => {
    const i = setInterval(() => set(Date.now()), 1000);
    return () => clearInterval(i);
  }, []);
  const sec = Math.max(
    0,
    Math.floor(
      ((t < c.from ? c.from : t < c.until ? c.until : c.end) - t) / 1000,
    ),
  );
  return (
    <b className="gold">
      {phase(c, t)}{" "}
      {sec > 0 &&
        " · " +
          Math.floor(sec / 86400) +
          " dni " +
          new Date((sec % 86400) * 1000).toISOString().slice(11, 19)}
    </b>
  );
}
export default function Site({
  d,
  route,
  id,
  stats,
}: {
  d: Data;
  route: string;
  id: string;
  stats?: Summary;
}) {
  const { me, admin, now, projects, users, challenges, awards } = d,
    router = useRouter();
  const [target, setTarget] = useState("");
  const [modal, show] = useState(""),
    [msg, tell] = useState(""),
    [busy, wait] = useState(false),
    [tab, setTab] = useState(route === "ranking" ? 1 : 0),
    [filter, toggle] = useState(false),
    [type, T] = useState(""),
    [cat, C] = useState(""),
    [ai, A] = useState(""),
    [q, Q] = useState(""),
    [n, N] = useState(12),
    [order, O] = useState<string[]>([]),
    [year, Y] = useState(""),
    [month, M] = useState(""),
    [prize, P] = useState(""),
    [img, I] = useState("");
  const lock = useRef(false);
  const viewed =
    route === "projekt" || route === "apka"
      ? projects.find(
          (x) =>
            x.status === "ok" &&
            (route === "apka" ? x.url === "/apka/" + id : x.id === id),
        )?.id
      : undefined;
  useEffect(() => {
    if (viewed) hit(viewed, "view");
  }, [viewed]);
  const unread = d.notes.filter((x) => !x.read).length;
  const clicks = (pid: string) => ({
    onClick: () => hit(pid, "click"),
    onAuxClick: () => hit(pid, "click"),
  });
  useEffect(() => {
    if (me && ["login", "vote", "challenge", "flag"].includes(modal)) show("");
  }, [me, modal]);
  useEffect(() => {
    if (msg) {
      const t = setTimeout(() => tell(""), 3600);
      return () => clearTimeout(t);
    }
  }, [msg]);
  const run: Run = async (op, key, arg, ok = "Zapisano") => {
    if (!me) {
      setTarget(key || "");
      show(op === "vote" ? (arg ? "challenge" : "vote") : "login");
      return false;
    }
    if (lock.current) return false;
    lock.current = true;
    wait(true);
    try {
      const error = await act(op, key, arg);
      tell(error || ok);
      if (!error) {
        router.refresh();
        return true;
      }
    } catch {
      tell("Błąd połączenia. Spróbuj ponownie.");
    } finally {
      lock.current = false;
      wait(false);
    }
    return false;
  };
  const publicList = projects.filter((x) => x.status === "ok"),
    rank = route === "ranking",
    p = projects.find((x) => x.id === id)!,
    ch = challenges.find((x) => x.id === id),
    author = (uid: string) => users.find((u) => u.id === uid);
  const count = (x: Project, c = "", i = rank ? tab : 1) =>
    (c ? d.scores[x.id]?.challengeCount : d.scores[x.id]?.counts[i]) || 0;
  function button(x: Project, c = "") {
    const active = c ? d.scores[x.id]?.challengeMine : d.scores[x.id]?.mine;
    const own = me?.id === x.user;
    return (
      <button
        className={"vote " + (active ? "active" : "")}
        aria-pressed={!!active}
        aria-label={"Głosuj na " + x.name}
        title={own ? "To Twój projekt" : active ? "Cofnij głos" : "Oddaj głos"}
        disabled={own || busy}
        onClick={() =>
          run(
            "vote",
            x.id,
            c,
            active ? "Cofnięto głos" : "Doceniamy Twój wątpliwy gust.",
          )
        }
      >
        {active ? <Check /> : <ArrowUp />}
        {count(x, c) || "Głosuj"}
      </button>
    );
  }
  function card(x: Project, c = "") {
    const a = awards.find((a) => a.p === x.id);
    const by = author(x.user);
    return (
      <article className="card" key={x.id}>
        <Link className="cover" onClick={remember} href={"/projekt/" + x.id}>
          <img
            loading="lazy"
            decoding="async"
            width={1280}
            height={720}
            src={x.cover}
            alt={x.name}
          />
          {a ? (
            <small className="tag">
              <Trophy />
              {a.title}
            </small>
          ) : (
            now - x.created < 7 * 86400000 && (
              <small className="tag">Nowość</small>
            )
          )}
          <span className="reveal">
            Zobacz projekt <ArrowUpRight />
          </span>
        </Link>
        <div className="body">
          <small className="kicker">{x.cat}</small>
          <Link onClick={remember} href={"/projekt/" + x.id}>
            <h3>{x.name}</h3>
          </Link>
          <p className="clip">{x.desc}</p>
          <div className="chips">
            {x.ai.slice(0, 3).map((v) => (
              <span key={v}>{v}</span>
            ))}
            {x.ai.length > 3 && <span>+{x.ai.length - 3}</span>}
          </div>
          <div className="foot">
            <Link className="who" href={"/autor/" + x.user}>
              {by?.avatar ? (
                <img src={by.avatar} alt="" loading="lazy" />
              ) : (
                <b>{by?.name.slice(0, 1)}</b>
              )}
              <span>{by?.name}</span>
            </Link>
            <a
              className="push out"
              href={x.url}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={"Otwórz " + x.name + " w nowej karcie"}
              {...clicks(x.id)}
            >
              <ArrowUpRight />
            </a>
            {c && phase(ch!, now) !== "Głosowanie" ? (
              <span>{count(x, c)} gł.</span>
            ) : (
              button(x, c)
            )}
          </div>
        </div>
      </article>
    );
  }
  const grid = (list: Project[], c = "") =>
    list.length ? (
      <div className="grid3">{list.map((x) => card(x, c))}</div>
    ) : (
      <p className="blank">Brak projektów do wyświetlenia.</p>
    );
  const list = publicList
    .filter(
      (x) =>
        (!rank || count(x) > 0) &&
        (!type || x.type === type) &&
        (!cat || x.cat === cat) &&
        (!ai || x.ai.includes(ai)) &&
        [x.name, x.desc].join(" ").toLowerCase().includes(q.toLowerCase()),
    )
    .sort((a, b) =>
      !rank && tab === 2
        ? order.indexOf(a.id) - order.indexOf(b.id)
        : !rank && tab === 1
          ? b.created - a.created
          : count(b) - count(a) ||
            a.created - b.created ||
            a.id.localeCompare(b.id),
    );
  useEffect(() => {
    if (route !== "") return;
    if (
      performance.getEntriesByType("navigation").length &&
      sessionStorage.getItem("gallery-return") === "yes"
    ) {
      const saved = JSON.parse(
        sessionStorage.getItem("gallery-state") || "null",
      );
      if (saved) {
        N(saved.n);
        setTab(saved.tab);
        T(saved.type);
        C(saved.cat);
        A(saved.ai);
        O(saved.order);
        Q(saved.q);
        toggle(saved.filter);
        setTimeout(() => window.scrollTo(0, saved.y), 80);
      }
      sessionStorage.removeItem("gallery-return");
    }
  }, [route]);
  function remember() {
    if (route === "") {
      sessionStorage.setItem(
        "gallery-state",
        JSON.stringify({
          n,
          tab,
          type,
          cat,
          ai,
          order,
          q,
          filter,
          y: window.scrollY,
        }),
      );
      sessionStorage.setItem("gallery-return", "yes");
    }
  }
  const random = () => {
    if (list.length)
      router.push(
        "/projekt/" + list[Math.floor(Math.random() * list.length)].id,
      );
  };
  const toolbar = (
    <>
      <div className="bar">
        <div className="tabs">
          {(rank ? periods : ["Popularne", "Najnowsze", "Losowe"]).map(
            (v, i) => (
              <button
                key={i}
                className={tab === i ? "sel" : ""}
                onClick={() => {
                  setTab(i);
                  N(12);
                  if (i === 2)
                    O(
                      publicList
                        .map((x) => x.id)
                        .sort(() => Math.random() - 0.5),
                    );
                }}
              >
                {v}
              </button>
            ),
          )}
        </div>
        <div className="line">
          <button onClick={() => toggle(!filter)}>
            <SlidersHorizontal />
            Filtry{(ai || type || cat) && " •"}
          </button>
          {!rank && (
            <button disabled={!list.length} onClick={random}>
              <Shuffle />
              Zaskocz mnie
            </button>
          )}
        </div>
      </div>
      {filter && (
        <div className="line wrap">
          <Pick label="Typ projektu" values={types} value={type} on={T} />
          <Pick label="Kategoria" values={cats} value={cat} on={C} />
          <Pick label="Narzędzie AI" values={tools} value={ai} on={A} />
          <button
            onClick={() => {
              A("");
              C("");
              T("");
              Q("");
            }}
          >
            Wyczyść
          </button>
        </div>
      )}
    </>
  );
  const featured = publicList.find((x) => x.featured),
    profile = author(id);
  const trophy = (title: string) => {
    const Icon =
      [Trophy, Shell, Flame, Brain, Orbit, Diamond, Gem, Star, Crown][
        prizes.indexOf(title)
      ] || Trophy;
    return (
      <span className="tag">
        <Icon />
        {title}
      </span>
    );
  };
  const hall = awards.filter(
    (a) =>
      (!year || a.month.startsWith(year)) &&
      (!month || a.month.endsWith(month)) &&
      (!prize || prize === a.title),
  );
  const go = (x: Project) => (
    <a
      className="btn primary"
      target="_blank"
      rel="noopener noreferrer"
      href={x.url}
      {...clicks(x.id)}
    >
      Wypróbuj <ArrowUpRight />
    </a>
  );
  const join = (c: Challenge) =>
    phase(c, now) === "Przyjmowanie zgłoszeń" && (
      <Link className="btn primary" href={"/dodaj-projekt?wyzwanie=" + c.id}>
        Weź udział
      </Link>
    );
  const voting = modal === "vote" || modal === "challenge";
  const actionTitle = voting
    ? "Zaloguj się, żeby zagłosować"
    : modal === "flag"
      ? "Zaloguj się, żeby wysłać zgłoszenie"
      : route === "dodaj-projekt"
        ? "Zgłoś projekt"
        : "Zaloguj się";
  function connect(provider: string) {
    const back =
      modal === "vote"
        ? "/projekt/" + target
        : window.location.pathname + window.location.search;
    return login(provider, back);
  }
  const sign = (
    <section className="signin">
      {!modal && <h2>{actionTitle}</h2>}
      <p>
        {voting
          ? "Po zalogowaniu kliknij głos przy projekcie „" +
            projects.find((x) => x.id === target)?.name +
            "”. Możesz oddać jeden głos na projekt w tej edycji."
          : route === "dodaj-projekt"
            ? "Zaloguj się, aby dodać projekt i sprawdzić wynik moderacji."
            : "Projekty, rankingi i wyzwania możesz przeglądać bez konta."}
      </p>
      {d.local ? (
        <>
          <button className="primary" onClick={() => connect("demo")}>
            Wejdź na konto demo
          </button>
          <small>Lokalny podgląd z dostępem do panelu administratora.</small>
        </>
      ) : (
        <>
          <Providers connect={connect} />
          <small>
            Przy pierwszym logowaniu utworzymy konto. Używaj tego samego
            dostawcy przy kolejnych wizytach.
          </small>
        </>
      )}
      {modal ? (
        <button className="icon" onClick={() => show("")}>
          Wróć do przeglądania
        </button>
      ) : (
        <Link href="/">Odkrywaj bez konta →</Link>
      )}
    </section>
  );
  return (
    <>
      <header>
        <div className="nav">
          <Link href="/" className="logo">
            <Trophy />
            AI Slop <i>Awards</i>
          </Link>
          <nav>
            {nav.map(([r, v, Icon]) => (
              <Link
                className={
                  r === "dodaj-projekt"
                    ? "btn primary"
                    : route === r
                      ? "current"
                      : ""
                }
                href={"/" + r}
                key={r}
              >
                <Icon />
                {v}
              </Link>
            ))}
          </nav>
          <button
            aria-label="Szukaj"
            className="icon"
            onClick={() => show("search")}
          >
            <Search />
          </button>
          {me && (
            <Link
              className="bell"
              href="/konto/3"
              aria-label={"Powiadomienia, nieprzeczytane: " + unread}
            >
              <Bell />
              {unread > 0 && <b className="count">{unread}</b>}
            </Link>
          )}
          {me ? (
            <details className="menu">
              <summary>
                {me.avatar ? (
                  <img src={me.avatar} alt="Konto" />
                ) : d.local ? (
                  "Demo"
                ) : (
                  me.name.slice(0, 2)
                )}
                <ChevronDown />
              </summary>
              <aside>
                {[
                  "Moje projekty",
                  "Moje nagrody",
                  "Ustawienia",
                  "Powiadomienia",
                  "Statystyki",
                ].map((l, i) => (
                  <Link key={l} href={"/konto/" + i}>
                    {l}
                  </Link>
                ))}
                {admin && <Link href="/admin">Panel administratora</Link>}
                <button onClick={() => logout()}>Wyloguj się</button>
              </aside>
            </details>
          ) : (
            <button className="icon" onClick={() => show("login")}>
              Zaloguj się
            </button>
          )}
          <Link href="/dodaj-projekt" className="btn primary desktop">
            <Plus />
            Dodaj projekt
          </Link>
        </div>
      </header>
      <main
        onClick={() => document.querySelector(".menu")?.removeAttribute("open")}
      >
        {route === "" && (
          <>
            <section className="hero">
              <img
                className="prize"
                src="/prize.webp"
                alt="Złota statuetka Slop"
              />
              <div className="eyebrow">
                <span />
                Polski konkurs projektów AI
              </div>
              <h1>
                Najgorsze projekty.
                <br />
                <i>Najlepsza zabawa.</i>
              </h1>
              <p>Nikt o to nie prosił. Ktoś to stworzył.</p>
              <Countdown now={now} />{" "}
            </section>
            {featured && (
              <div className="split panel">
                <img src={featured.cover} alt="" />
                <div>
                  {trophy("Projekt tygodnia")}
                  <h2>
                    <Link href={"/projekt/" + featured.id}>
                      {featured.name}
                    </Link>
                  </h2>
                  <p>{featured.desc}</p>
                  <small>
                    @{author(featured.user)?.name} · {featured.ai.join(", ")}
                  </small>
                  <div className="line">
                    {go(featured)}
                    {button(featured)}
                  </div>
                </div>
              </div>
            )}
            <div id="projekty">{toolbar}</div>
            {q && (
              <button onClick={() => Q("")}>
                {q} <X />
              </button>
            )}
            {grid(list.slice(0, n))}
            {n < list.length && (
              <button className="more" onClick={() => N(n + 12)}>
                Pokaż więcej
              </button>
            )}
          </>
        )}
        {rank && (
          <>
            <h1>
              Ranking <i>najgorszych</i>
            </h1>
            <p>
              Im gorzej, tym lepiej. Przy remisie pierwszeństwo ma wcześniejsze
              zgłoszenie.
            </p>
            <Countdown now={now} />
            {toolbar}
            <section className="grid3 podium">
              {list.slice(0, 3).map((x, i) => (
                <div key={x.id}>
                  <h2>
                    <Trophy /> {i + 1}. miejsce · {count(x)} gł.
                  </h2>
                  {card(x)}
                </div>
              ))}
            </section>
            {!list.length && (
              <p className="blank">
                Brak głosów w tym zestawieniu.{" "}
                <Link className="gold" href="/">
                  Odkrywaj projekty →
                </Link>
              </p>
            )}
            {list.slice(3).map((x, i) => (
              <div className="row" key={x.id}>
                <b>{i + 4}.</b>
                <img src={x.cover} alt="" />
                <Link href={"/projekt/" + x.id}>
                  {x.name}
                  <small className="block">
                    {author(x.user)?.name} · {x.ai.join(", ")}
                  </small>
                  <small className="desktop">{x.desc}</small>
                </Link>
                <div className="push">{button(x)}</div>
              </div>
            ))}
          </>
        )}
        {route === "galeria-slaw" && (
          <>
            <h1>
              Galeria <i>sław</i>
            </h1>
            <p>
              Projekty, których internet nigdy nie zapomni. Choć bardzo by
              chciał.
            </p>
            <div className="line wrap">
              <Pick
                label="Rok"
                on={Y}
                value={year}
                values={[...new Set(awards.map((x) => x.month.slice(0, 4)))]}
              />
              <Pick
                label="Miesiąc"
                on={M}
                value={month}
                values={Array.from({ length: 12 }, (_, i) =>
                  String(i + 1).padStart(2, "0"),
                )}
              />
              <Pick label="Nagroda" on={P} value={prize} values={prizes} />
            </div>
            <div className="grid3">
              {hall.map((a) => (
                <div key={a.id} className="panel goldpanel">
                  {trophy(a.title)}
                  <img src={a.cover} alt="" />
                  <h2>{a.name}</h2>
                  <small>
                    {a.author} · {a.month} · {date(a.t)}
                  </small>
                  <p>{a.reason}</p>
                  {publicList.some((x) => x.id === a.p) && (
                    <Link href={"/projekt/" + a.p}>Zobacz projekt →</Link>
                  )}
                </div>
              ))}
            </div>
            {!hall.length && (
              <div className="blank">
                <Trophy /> Statuetki czekają na zwycięzców.
              </div>
            )}
          </>
        )}
        {route === "wyzwania" && (
          <>
            <h1>
              Wyzwania<i>.</i>
            </h1>
            <p>Dajemy Ci pomysł. Ty odpowiadasz za konsekwencje.</p>
            {(ch
              ? [ch]
              : [...challenges].sort(
                  (a, b) =>
                    Number(a.end < now) - Number(b.end < now) ||
                    a.from - b.from,
                )
            ).map((c) => (
              <div className="panel split" key={c.id}>
                <img src={c.image} alt="" />
                <div>
                  <Clock c={c} now={now} />
                  <h2>{c.name}</h2>
                  <p>{c.desc}</p>
                  <small>
                    Zgłoszenia od {stamp(c.from)} do {stamp(c.until)}
                    <br />
                    Głosowanie do {stamp(c.end)} · Zgłoszeń{" "}
                    {publicList.filter((x) => x.challenge === c.id).length}
                  </small>
                  <p>{c.rules}</p>
                  <div className="line wrap">
                    {join(c)}
                    {!ch && (
                      <Link className="btn" href={"/wyzwania/" + c.id}>
                        Projekty i wyniki
                      </Link>
                    )}
                  </div>
                  {awards
                    .filter((a) => a.c === c.id)
                    .map((a) => (
                      <p key={a.id} className="gold">
                        Wygrywa {a.name} · {a.author}
                      </p>
                    ))}
                </div>
              </div>
            ))}
            {!challenges.length && <p>Komisja obmyśla pierwsze wyzwanie.</p>}
            {ch &&
              grid(
                publicList
                  .filter((x) => x.challenge === id)
                  .sort((a, b) => count(b, id) - count(a, id)),
                id,
              )}
          </>
        )}
        {route === "projekt" && p && (
          <>
            <div className="split detail">
              <div>
                <img src={img || p.cover} alt={p.name} />
                <div className="line wrap">
                  {p.images.length > 0 &&
                    [p.cover, ...p.images].map((x) => (
                      <button key={x} onClick={() => I(x)}>
                        <img width={65} src={x} alt="Podgląd" />
                      </button>
                    ))}
                </div>
              </div>
              <div>
                <small>
                  {p.type} · {p.cat}
                </small>
                <h1>{p.name}</h1>
                <Link href={"/autor/" + p.user}>@{author(p.user)?.name}</Link>
                <p>{p.desc}</p>
                <p>{p.info}</p>
                <div className="line wrap">
                  {go(p)}
                  {p.user !== "studio" && (me?.id === p.user || admin) && (
                    <Link className="btn" href={"/dodaj-projekt/" + p.id}>
                      Edytuj
                    </Link>
                  )}
                  {p.status === "ok" && button(p)}
                  {p.status === "ok" && (
                    <button onClick={() => show("share")}>
                      <Share2 />
                      Udostępnij
                    </button>
                  )}{" "}
                </div>
                {p.github && <a href={p.github}>GitHub ↗</a>}{" "}
                {p.challenge && (
                  <Link href={"/wyzwania/" + p.challenge}>
                    Zobacz wyzwanie →
                  </Link>
                )}
                {awards
                  .filter((a) => a.p === id)
                  .map((a) => (
                    <div key={a.id}>{trophy(a.title)}</div>
                  ))}
                {p.draft && (
                  <p className="gold">
                    Proponowane zmiany czekają na zatwierdzenie. Widoczna jest
                    poprzednia wersja.
                  </p>
                )}
                <h3>Kulisy katastrofy</h3>
                <p>
                  {[p.ai.join(", "), p.time, p.cost]
                    .filter(Boolean)
                    .join(" · ")}
                </p>
                {p.story}
                {p.prompt && (
                  <details>
                    <summary>Oryginalny prompt</summary>
                    <p>{p.prompt}</p>
                    <button
                      onClick={() =>
                        navigator.clipboard
                          .writeText(p.prompt)
                          .then(() => tell("Skopiowano"))
                      }
                    >
                      Kopiuj
                    </button>
                  </details>
                )}
                <button
                  className="icon"
                  onClick={() => show(me ? "report" : "flag")}
                >
                  <Flag /> Zgłoś naruszenie
                </button>
              </div>
            </div>
            <h2>Podobne katastrofy</h2>
            {grid(
              publicList
                .filter((x) => x.id !== id)
                .sort(
                  (a, b) => Number(b.cat === p.cat) - Number(a.cat === p.cat),
                )
                .slice(0, 3),
            )}
          </>
        )}
        {route === "autor" && profile && (
          <>
            <div className="authorBadge">
              {profile.avatar ? (
                <img alt="" src={profile.avatar} />
              ) : (
                <b>{profile.name.slice(0, 2)}</b>
              )}
              <h1>{profile.name}</h1>
            </div>
            {awards
              .filter((a) =>
                publicList.some((x) => x.user === id && x.id === a.p),
              )
              .map((a) => (
                <div key={a.id}>{trophy(a.title)}</div>
              ))}
            {grid(publicList.filter((x) => x.user === id))}
          </>
        )}
        {route === "dodaj-projekt" &&
          (me ? (
            <Editor d={d} run={run} p={p?.draft ? { ...p, ...p.draft } : p} />
          ) : (
            sign
          ))}
        {route === "konto" &&
          (me ? <Account d={d} run={run} id={id} stats={stats} /> : sign)}
        {route === "admin" && admin && <Admin d={d} run={run} />}
        {route === "apka" && (
          <Mini p={publicList.find((x) => x.url === "/apka/" + id)!} />
        )}
        {route === "demo" && <Play i={Number(id)} />}
        {(route === "regulamin" || route === "prywatnosc") && (
          <Legal kind={route} />
        )}
        {route === "kontakt" && (
          <>
            <h1>Kontakt</h1>
            {d.contact ? (
              <a href={"mailto:" + d.contact}>{d.contact}</a>
            ) : (
              <p>Naruszenia zgłosisz na stronie projektu.</p>
            )}
          </>
        )}
      </main>
      <footer>
        <small>
          AI Slop Awards{" "}
          {d.local ? " · Tryb demonstracyjny · Dane fikcyjne" : ""}
        </small>
        <Link href="/regulamin">Regulamin</Link>
        <Link href="/prywatnosc">Prywatność</Link>
        <Link href="/kontakt">Kontakt</Link>
        <CookieSettings />
      </footer>
      <Dialog.Root open={!!modal} onOpenChange={(v) => !v && show("")}>
        <Dialog.Portal>
          <Dialog.Overlay className="overlay" />
          <Dialog.Content className="dialog" aria-describedby={undefined}>
            <Dialog.Title>
              {modal === "share"
                ? "Relacja 9:16"
                : modal === "search"
                  ? "Szukaj projektów"
                  : modal === "report"
                    ? "Zgłoś naruszenie"
                    : actionTitle}
            </Dialog.Title>
            <Dialog.Close className="close" aria-label="Zamknij">
              <X />
            </Dialog.Close>
            {modal === "share" && p ? (
              <Share p={p} />
            ) : modal === "search" ? (
              <>
                <input
                  placeholder="Nazwa lub opis"
                  value={q}
                  onChange={(e) => Q(e.target.value)}
                />
                {!publicList.some((x) =>
                  (x.name + " " + x.desc)
                    .toLowerCase()
                    .includes(q.toLowerCase()),
                ) && (
                  <p>Nawet sztuczna inteligencja niczego tu nie znalazła.</p>
                )}
                {publicList
                  .filter((x) =>
                    (x.name + " " + x.desc)
                      .toLowerCase()
                      .includes(q.toLowerCase()),
                  )
                  .slice(0, 10)
                  .map((x) => (
                    <Link
                      key={x.id}
                      className="row"
                      onClick={() => show("")}
                      href={"/projekt/" + x.id}
                    >
                      {x.name} ↗
                    </Link>
                  ))}
              </>
            ) : modal === "report" ? (
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  if (
                    await run(
                      "report",
                      id,
                      new FormData(e.currentTarget).get("reason"),
                      "Zgłoszenie przyjęte",
                    )
                  )
                    show("");
                }}
              >
                <textarea
                  name="reason"
                  placeholder="Opisz problem"
                  required
                  maxLength={500}
                />
                <button>Wyślij</button>
              </form>
            ) : (
              sign
            )}
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
      {msg && (
        <motion.div
          role="status"
          className="toast"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
        >
          {msg}
        </motion.div>
      )}
    </>
  );
}
