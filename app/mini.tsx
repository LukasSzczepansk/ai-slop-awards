"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Project, date } from "../lib/model";
import { collection } from "../lib/starters";
import {
  ArrowLeft,
  ArrowRight,
  Download,
  RotateCcw,
  Check,
  Plus,
} from "lucide-react";
const shades = [
  "#ff765c",
  "#c4f884",
  "#95cffa",
  "#d5a5ff",
  "#74e4bc",
  "#ffb055",
  "#8eaeff",
  "#ebff60",
  "#ffc93e",
  "#bfa9ff",
];
function useSaved<T>(key: string, initial: T) {
  const [value, set] = useState(initial);
  useEffect(() => {
    try {
      const v = localStorage.getItem("slop:" + key);
      if (v) set(JSON.parse(v));
    } catch {}
  }, [key]);
  return [
    value,
    (v: T) => {
      set(v);
      try {
        localStorage.setItem("slop:" + key, JSON.stringify(v));
      } catch {}
    },
  ] as const;
}
function Pdf() {
  const [file, F] = useState<File>(),
    [error, E] = useState(""),
    [link, L] = useState("");
  useEffect(
    () => () => {
      if (link) URL.revokeObjectURL(link);
    },
    [link],
  );
  async function pick(f?: File) {
    E("");
    F(undefined);
    L("");
    if (!f) return;
    if (!(await f.slice(0, 5).text()).startsWith("%PDF-"))
      return E("Wybierz prawdziwy dokument PDF.");
    F(f);
  }
  return (
    <>
      <label
        className="drop"
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          pick(e.dataTransfer.files[0]);
        }}
      >
        <strong>PDF → PDF²</strong>
        {file
          ? file.name + " · " + file.size.toLocaleString("pl") + " B"
          : "Upuść dokument lub kliknij, aby go wybrać"}
        <input
          type="file"
          accept=".pdf"
          onChange={(e) => pick(e.target.files?.[0])}
        />
      </label>
      <small>
        Plik pozostaje na Twoim urządzeniu. Zmienimy wyłącznie jego nazwę.
      </small>
      {error}
      {file && !link && (
        <button onClick={() => L(URL.createObjectURL(file))}>
          Konwertuj bez zmian
        </button>
      )}
      {file && link && (
        <>
          <b>Zaoszczędzono dokładnie 0 bajtów.</b>
          <a
            className="btn"
            href={link}
            download={file.name.replace(/\.pdf$/i, "") + "-kwadrat.pdf"}
          >
            <Download />
            Pobierz wynik
          </a>
        </>
      )}
    </>
  );
}
function Potato() {
  const [spud, S] = useSaved("bulwa", {
      name: "Stefan",
      water: 30,
      love: 40,
      age: 1,
    }),
    [msg, M] = useState("Powołano zarząd ziemniaka.");
  function step(water: number, love: number, t: string) {
    S({
      ...spud,
      age: spud.age + 1,
      water: Math.max(0, Math.min(100, spud.water + water)),
      love: Math.max(0, Math.min(100, spud.love + love)),
    });
    M(t);
  }
  return (
    <>
      <div className="spud">
        <div className="tuber">{spud.love < 30 ? "·︵·" : "•ᴗ•"}</div>
        <div>
          <h2>{spud.name}</h2>Dzień {spud.age} ·{" "}
          {spud.water > 85
            ? "Ryzyko puree"
            : spud.water < 20
              ? "Frytka"
              : spud.love >= 75
                ? "Ziemniak miesiąca"
                : "Stabilny"}
        </div>
      </div>
      Nawodnienie {spud.water}%<progress max={100} value={spud.water} /> Morale{" "}
      {spud.love}%<progress max={100} value={spud.love} />
      <div className="line wrap">
        <button
          onClick={() => step(23, -5, "Podlano. Bez konsultacji z zarządem.")}
        >
          Podlej
        </button>
        <button
          onClick={() =>
            step(
              -10,
              22,
              "Stefan otrzymał pochwałę.".replace("Stefan", spud.name),
            )
          }
        >
          Pochwal
        </button>
        <button
          onClick={() => step(-20, -8, "Dzień na słońcu minął bez incydentów.")}
        >
          Opalaj
        </button>
      </div>
      <small>{msg}</small>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const n = String(new FormData(e.currentTarget).get("name")).trim();
          if (n) S({ ...spud, name: n });
        }}
      >
        <input
          name="name"
          placeholder="Nowe imię bulwy"
          maxLength={24}
          required
        />
        <button>Zmień imię</button>
      </form>
    </>
  );
}
function Weather() {
  const [log, S] = useSaved<{ t: string; v: string; city: string }[]>(
      "pogoda",
      [],
    ),
    [city, C] = useState("");
  return (
    <>
      <div className="weather">
        <span>☁</span>
        {log[0] ? log[0].city + " · " + log[0].v : "Brak danych z okna"}
      </div>
      <input
        value={city}
        placeholder="Miejscowość lub nazwa okna"
        maxLength={30}
        onChange={(e) => C(e.target.value)}
      />
      Wyjrzyj przez okno. Co widzisz?
      <div className="line wrap">
        {["Pada", "Nie pada", "Nie mam okna"].map((v) => (
          <button
            key={v}
            onClick={() =>
              S(
                [
                  {
                    v,
                    t: new Date().toLocaleString("pl-PL"),
                    city: city.trim() || "Tu",
                  },
                  ...log,
                ].slice(0, 10),
              )
            }
          >
            {v}
          </button>
        ))}
      </div>
      {log.length > 0 && (
        <>
          <b>
            Historia pomiarów · {log.filter((r) => r.v === "Pada").length} z
            deszczem
          </b>
          {log.map((r, i) => (
            <small key={i}>
              {r.t} · {r.city} · {r.v}
            </small>
          ))}
          <button onClick={() => S([])}>Wyczyść pomiary</button>
        </>
      )}
    </>
  );
}
function Tomorrow() {
  const [list, S] = useSaved<{ name: string; id: string; done: boolean }[]>(
      "jutro",
      [],
    ),
    [v, V] = useState(""),
    [t, T] = useState(0);
  useEffect(() => {
    T(Date.now());
    const i = setInterval(() => T(Date.now()), 30000);
    return () => clearInterval(i);
  }, []);
  const dt = new Date(t);
  dt.setDate(dt.getDate() + 1);
  return (
    <>
      <strong>{t ? date(+dt) : "Jutro"}</strong>
      <small>
        O północy termin przesuwa się sam. Zrobiono{" "}
        {list.filter((x) => x.done).length} z {list.length}.
      </small>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (v.trim()) {
            S([
              ...list,
              { name: v.trim(), id: crypto.randomUUID(), done: false },
            ]);
            V("");
          }
        }}
      >
        <input
          value={v}
          onChange={(e) => V(e.target.value)}
          required
          maxLength={120}
          placeholder="Co odkładamy?"
        />
        <button>
          <Plus />
          Dodaj na jutro
        </button>
      </form>
      {list.map((x) => (
        <div key={x.id} className="row">
          <label>
            <input
              type="checkbox"
              checked={x.done}
              onChange={() =>
                S(
                  list.map((y) =>
                    y.id === x.id ? { ...y, done: !y.done } : y,
                  ),
                )
              }
            />{" "}
            {x.done ? <s>{x.name}</s> : x.name}
          </label>
          <button
            className="push"
            onClick={() => S(list.filter((y) => y !== x))}
          >
            Usuń
          </button>
        </div>
      ))}
    </>
  );
}
function Human() {
  const [lines, S] = useSaved<string[]>("human", []),
    [v, V] = useState("");
  return (
    <>
      <div className="bubbles">
        {lines.length
          ? lines.map((l, i) => (
              <p key={i}>
                <small>{i % 2 ? "Ty jako AI" : "Ty"}</small>
                <br />
                {l}
              </p>
            ))
          : "Zapytaj o cokolwiek. Potem odpowiedz sobie jako AI."}
      </div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (v.trim()) {
            S([...lines, v.trim()].slice(lines.length >= 40 ? 2 : 0));
            V("");
          }
        }}
      >
        <input
          placeholder={
            lines.length % 2 ? "Teraz napisz odpowiedź…" : "Twoje pytanie…"
          }
          value={v}
          onChange={(e) => V(e.target.value)}
          maxLength={400}
        />
        <button>{lines.length % 2 ? "Odpowiedz jako AI" : "Zapytaj"}</button>
      </form>
      {lines.length > 0 && (
        <div className="line wrap">
          <a
            className="btn"
            href={
              "data:text/plain;charset=utf-8," +
              encodeURIComponent(
                lines
                  .map((l, i) => (i % 2 ? "Ja jako AI — " : "Ja — ") + l)
                  .join("\n"),
              )
            }
            download="rozmowa.txt"
          >
            Eksportuj
          </a>
          <button onClick={() => S([])}>Wyczyść</button>
        </div>
      )}
    </>
  );
}
function Calc() {
  const [v, V] = useState("0"),
    [base, B] = useState<number | null>(null),
    [op, O] = useState(""),
    [premium, P] = useState(false),
    [lock, L] = useState(false),
    [reset, R] = useState(false);
  function key(k: string) {
    if (k === "C") {
      V("0");
      B(null);
      O("");
      R(false);
      L(false);
      return;
    }
    if (/[0-9,]/.test(k)) {
      const x = reset ? "0" : v;
      R(false);
      if (k === "," && x.includes(",")) return;
      if (x.length < 14) V(x === "0" && k !== "," ? k : x + k);
      return;
    }
    if (k !== "+" && k !== "=" && !premium) {
      L(true);
      return;
    }
    const b = Number(v.replace(",", ".")),
      a = base ?? b;
    if (op === "÷" && b === 0) {
      key("C");
      V("Błąd");
      R(true);
      return;
    }
    const total =
      op === "+"
        ? a + b
        : op === "−"
          ? a - b
          : op === "×"
            ? a * b
            : op === "÷"
              ? a / b
              : b;
    V(String(+total.toPrecision(12)).replace(".", ","));
    B(k === "=" ? null : total);
    O(k === "=" ? "" : k);
    R(true);
  }
  return (
    <>
      <small>
        {premium
          ? "Plan platynowy · opłacono uśmiechem"
          : "Plan darmowy · tylko dodawanie"}
      </small>
      <strong>
        {v} {op}
      </strong>
      <div className="keys">
        {"789÷456×123−0,C+=".split("").map((k) => (
          <button key={k} onClick={() => key(k)}>
            {k}
          </button>
        ))}
      </div>
      {lock && (
        <>
          <b>Odblokuj odejmowanie, mnożenie i dzielenie.</b>
          <button
            onClick={() => {
              P(true);
              L(false);
            }}
          >
            Uśmiecham się · aktywuj za 0 zł
          </button>
        </>
      )}
    </>
  );
}
function Wait() {
  const [t, T] = useState(0),
    [run, R] = useState(true),
    [boost, B] = useState(1);
  useEffect(() => {
    if (!run) return;
    const i = setInterval(() => T((x) => x + 1), 1000);
    return () => clearInterval(i);
  }, [run]);
  const value = Math.min(99, Math.floor(t * boost * 11));
  return (
    <>
      <strong>{value}%</strong>
      <progress value={value} max={100} />
      <b>
        {value === 99
          ? [
              "Szukanie ostatniego procenta…",
              "Czekanie na zgodę działu czekania…",
              "Przeliczanie cierpliwości…",
            ][Math.floor(t / 3) % 3]
          : "Przygotowanie do oczekiwania…"}
      </b>
      <small>
        Zmarnowano {t} s · tempo ×{boost}
      </small>
      <div className="line wrap">
        <button onClick={() => R(!run)}>{run ? "Pauza" : "Wznów"}</button>
        <button onClick={() => B(boost === 16 ? 1 : boost * 2)}>
          Przyspiesz
        </button>
        <button
          onClick={() => {
            T(0);
            B(1);
            R(true);
          }}
        >
          <RotateCcw />
          Od nowa
        </button>
      </div>
    </>
  );
}
function Fitness() {
  const [dist, D] = useState(0),
    last = useRef<number[] | null>(null),
    c = useRef<HTMLCanvasElement>(null);
  return (
    <>
      <strong>{Math.floor(dist).toLocaleString("pl")} px</strong>
      <small>
        Przesuwaj palcem lub myszką w polu. Okrążenia po 5000 pikseli ·{" "}
        {Math.floor(dist / 5000)}
      </small>
      <progress value={dist % 5000} max={5000} />
      <canvas
        className="track"
        ref={c}
        width="900"
        height="420"
        onPointerLeave={() => (last.current = null)}
        onPointerUp={() => (last.current = null)}
        onPointerDown={() => (last.current = null)}
        onPointerMove={(e) => {
          const el = e.currentTarget,
            r = el.getBoundingClientRect(),
            x = e.clientX - r.left,
            y = e.clientY - r.top;
          if (last.current) {
            const [a, b] = last.current,
              n = Math.hypot(x - a, y - b);
            D((v) => v + n);
            const g = el.getContext("2d")!;
            g.strokeStyle = "#e3ff52";
            g.lineWidth = 4;
            g.beginPath();
            g.moveTo((a * 900) / r.width, (b * 420) / r.height);
            g.lineTo((x * 900) / r.width, (y * 420) / r.height);
            g.stroke();
          }
          last.current = [x, y];
        }}
      />
      <button
        onClick={() => {
          D(0);
          c.current?.getContext("2d")?.clearRect(0, 0, 900, 420);
        }}
      >
        Nowy trening
      </button>
    </>
  );
}
function Generator({ pitch }: { pitch: boolean }) {
  const [v, V] = useState(""),
    [out, O] = useState(""),
    [copied, C] = useState(false);
  function pick(a: string[]) {
    return a[Math.floor(Math.random() * a.length)];
  }
  return (
    <>
      <label>
        {pitch ? "Co chcesz sprzedawać?" : "Czego nie udało Ci się zrobić?"}
        <input
          maxLength={70}
          value={v}
          onChange={(e) => V(e.target.value)}
          placeholder={pitch ? "np. pierogi" : "np. oddać projektu"}
        />
      </label>
      <button
        onClick={() => {
          C(false);
          O(
            pitch
              ? pick([
                  "Pierwsza polska platforma",
                  "Aplikacja premium",
                  "Usługa na żądanie",
                ]) +
                  " dla " +
                  pick([
                    "introwertyków",
                    "milionerów",
                    "fanów Excela",
                    "właścicieli papug",
                  ]) +
                  ". Dostarczamy " +
                  (v.trim() || "ziemniaki") +
                  " " +
                  pick([
                    "wyłącznie w środy",
                    "prosto do paczkomatu",
                    "na raty",
                    "w metawersum",
                  ]) +
                  ". Abonament od " +
                  pick(["79", "299", "999"]) +
                  " zł za minutę."
              : "Nie udało mi się " +
                  (v.trim() || "dotrzeć na czas") +
                  ", bo " +
                  pick([
                    "mój laptop",
                    "mój budzik",
                    "mój czajnik",
                    "mój router",
                  ]) +
                  " " +
                  pick([
                    "ogłosił strajk",
                    "przeszedł na tryb urlopowy",
                    "zażądał podwyżki",
                    "odmówił współpracy",
                  ]) +
                  " " +
                  pick([
                    "po aktualizacji",
                    "z przyczyn ideologicznych",
                    "w ramach protestu przeciwko AI",
                  ]) +
                  ".",
          );
        }}
      >
        {out ? "Losuj ponownie" : pitch ? "Zbuduj startup" : "Znajdź wymówkę"}{" "}
        <ArrowRight />
      </button>
      {out && (
        <>
          <blockquote>{out}</blockquote>
          <button
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(out);
                C(true);
              } catch {
                window.prompt("Skopiuj tekst", out);
              }
            }}
          >
            {copied ? (
              <>
                <Check />
                Skopiowano
              </>
            ) : (
              "Kopiuj tekst"
            )}
          </button>
        </>
      )}
      <small>
        Generator losowy. Działa lokalnie, bez wysyłania treści do AI.
      </small>
    </>
  );
}
export function Mini({ p }: { p: Project }) {
  const i = collection.findIndex(([slug]) => p.url === "/apka/" + slug);
  return (
    <section
      className="mini"
      style={{ "--accent": shades[i] } as React.CSSProperties}
    >
      <Link href={"/projekt/" + p.id}>
        <ArrowLeft /> Projekt i głosowanie
      </Link>
      <div className="lab">
        <div className="labTop">
          <span>AI SLOP STUDIO</span> {String(i + 1).padStart(2, "0")} / 10
        </div>
        <h1>{p.name}</h1>
        <p>{p.desc}</p>
        <div className="desk">
          {
            [
              <Pdf key="pdf" />,
              <Potato key="pot" />,
              <Weather key="w" />,
              <Tomorrow key="t" />,
              <Human key="h" />,
              <Calc key="c" />,
              <Wait key="wait" />,
              <Fitness key="f" />,
              <Generator key="exc" pitch={false} />,
              <Generator key="startup" pitch />,
            ][i]
          }
        </div>
      </div>
      <small>Dane pozostają w tej przeglądarce.</small>
    </section>
  );
}
