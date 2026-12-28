"use client";
import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { coverImage } from "./visuals";
import { tools, cats, types, phase, date, Project } from "../lib/model";
import type { Data } from "../lib/service";
import type { Run } from "./site";
import { logout } from "./actions";
import { Notes, Stats } from "./account";
import type { Summary } from "../lib/stats";
type Props = { d: Data; run: Run };
export function field(
  name: string,
  title: string,
  value = "",
  max = 160,
  required = false,
  type = "text",
) {
  return (
    <label>
      {title}
      {required ? " *" : ""}
      {max > 260 ? (
        <textarea
          name={name}
          defaultValue={value}
          maxLength={max}
          required={required}
        />
      ) : (
        <input
          name={name}
          type={type}
          required={required}
          maxLength={max}
          defaultValue={value}
        />
      )}
    </label>
  );
}
async function upload(file: Blob) {
  const r = await fetch("/api/upload", { method: "POST", body: file });
  if (!r.ok) throw Error();
  return (await r.json()) as string;
}
export function Picture({
  value = "",
  on,
  title = "Okładka",
  avatar = false,
}: {
  value?: string;
  on: (src: string) => void;
  title?: string;
  avatar?: boolean;
}) {
  const [src, S] = useState(""),
    [x, X] = useState(50),
    [busy, B] = useState(false),
    [err, E] = useState("");
  const canvas = useRef<HTMLCanvasElement>(null);
  function pick(f?: File) {
    if (!f) return;
    if (
      f.size > 5242880 ||
      !["image/png", "image/jpeg", "image/webp"].includes(f.type)
    ) {
      E("Wybierz JPG, PNG lub WebP do 5 MB.");
      return;
    }
    E("");
    X(50);
    S(URL.createObjectURL(f));
  }
  useEffect(() => {
    if (!src) return;
    const a = new Image();
    a.onload = () => {
      const el = canvas.current;
      if (!el) return;
      const scale = Math.max(el.width / a.width, el.height / a.height);
      el.getContext("2d")!.drawImage(
        a,
        ((el.width - a.width * scale) * x) / 100,
        ((el.height - a.height * scale) * x) / 100,
        a.width * scale,
        a.height * scale,
      );
    };
    a.src = src;
    return () => {
      a.onload = null;
    };
  }, [src, x]);
  return (
    <div
      className="upload"
      onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => {
        e.preventDefault();
        pick(e.dataTransfer.files[0]);
      }}
    >
      {title} · upuść plik lub wybierz
      <input
        type="file"
        accept="image/jpeg,image/png,image/webp"
        onChange={(e) => pick(e.target.files?.[0])}
      />
      {src ? (
        <>
          <canvas
            ref={canvas}
            width={avatar ? 400 : 1280}
            height={avatar ? 400 : 720}
          />
          <input
            aria-label="Pozycja kadru"
            type="range"
            value={x}
            onChange={(e) => X(+e.target.value)}
          />
          <button
            type="button"
            disabled={busy}
            onClick={() =>
              canvas.current?.toBlob(
                async (b) => {
                  B(true);
                  try {
                    on(await upload(b!));
                    S("");
                  } catch {
                    E("Błąd zapisu obrazu.");
                  } finally {
                    B(false);
                  }
                },
                "image/webp",
                0.9,
              )
            }
          >
            Zapisz kadr
          </button>
        </>
      ) : (
        value && <img src={value} alt="Podgląd pliku" />
      )}
      {err}
    </div>
  );
}
export function Editor({ d, run, p }: Props & { p?: Project }) {
  const params = useSearchParams(),
    router = useRouter();
  const [name, N] = useState(p?.name || ""),
    [desc, D] = useState(p?.desc || ""),
    [cover, C] = useState(p?.cover || ""),
    [images, I] = useState(p?.images || []),
    [color, K] = useState("#6841b8"),
    [symbol, Z] = useState("✦"),
    [busy, B] = useState(false),
    [done, F] = useState(false);
  const [url, U] = useState(p?.url || ""),
    [auto, Auto] = useState(false),
    [shot, Shot] = useState<Blob>(),
    [preview, Preview] = useState(""),
    [status, Status] = useState(""),
    [loading, Loading] = useState(false);
  useEffect(() => {
    if (cover) return;
    if (shot) {
      const src = URL.createObjectURL(shot);
      Preview(src);
      return () => URL.revokeObjectURL(src);
    }
    const timer = setTimeout(
      () =>
        Preview(
          coverImage(name, url, color, symbol).toDataURL("image/jpeg", 0.85),
        ),
      180,
    );
    return () => clearTimeout(timer);
  }, [name, url, shot, cover, color, symbol]);
  useEffect(() => {
    Shot(undefined);
    Status("");
    Loading(false);
    if (!auto || cover || !/^https?:\/\/[^/]+\.[^/]+/.test(url)) return;
    const controller = new AbortController();
    Loading(true);
    Status("Pobieranie podglądu…");
    const timer = setTimeout(async () => {
      try {
        const r = await fetch("/api/preview", {
          method: "POST",
          body: url,
          signal: controller.signal,
        });
        if (!r.ok) throw Error();
        const blob = await r.blob();
        if (!controller.signal.aborted) {
          Shot(blob);
          Status("Podgląd gotowy. Sprawdź go przed wysłaniem.");
        }
      } catch {
        if (!controller.signal.aborted)
          Status("Podgląd niedostępny. Użyjemy okładki z nazwą i domeną.");
      } finally {
        if (!controller.signal.aborted) Loading(false);
      }
    }, 950);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [auto, url, cover]);
  async function generate() {
    if (shot) return upload(shot);
    const el = coverImage(name, url, color, symbol);
    return upload(
      await new Promise<Blob>((resolve) =>
        el.toBlob((v) => resolve(v!), "image/png"),
      ),
    );
  }
  if (done)
    return (
      <>
        <h1>
          {!p
            ? "Katastrofa zgłoszona."
            : d.admin && p.status === "ok"
              ? "Zmiany zapisane."
              : "Zmiany wysłane."}
        </h1>
        <p>
          {!p
            ? "Nasza komisja sprawdzi, czy jest wystarczająco bezsensowna."
            : p.status !== "ok"
              ? "Projekt wrócił do kolejki moderacji."
              : d.admin
                ? "Są już widoczne na stronie."
                : "Do czasu zatwierdzenia widoczna jest poprzednia wersja."}
        </p>
        <Link className="btn" href="/konto/0">
          Moje projekty
        </Link>
      </>
    );
  return (
    <>
      <h1>
        {p ? "Popraw" : "Pochwal się"} <i>{p ? "katastrofę" : "katastrofą"}</i>
      </h1>
      <p>
        Stworzyłeś coś, czego świat absolutnie nie potrzebował? Jesteś we
        właściwym miejscu.
      </p>
      <div className="split">
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            if (loading) return;
            const f = new FormData(e.currentTarget);
            if (!f.has("ai")) return alert("Wybierz narzędzie AI.");
            B(true);
            try {
              const data = {
                ...Object.fromEntries(f),
                ai: f.getAll("ai"),
                name,
                desc,
                cover: cover || (await generate()),
                images,
                rights: f.has("rights"),
              };
              if (await run("save", p?.id, data, "Zgłoszenie przyjęte")) {
                F(true);
                router.refresh();
                window.scrollTo(0, 0);
              }
            } catch {
              alert("Sprawdź konfigurację przesyłania obrazów.");
            } finally {
              B(false);
            }
          }}
        >
          <label>
            Nazwa projektu *
            <input
              required
              maxLength={60}
              value={name}
              onChange={(e) => N(e.target.value)}
            />
          </label>
          <label>
            Krótki opis *
            <textarea
              required
              maxLength={160}
              value={desc}
              onChange={(e) => D(e.target.value)}
            />
          </label>
          <label>
            Publiczny adres projektu *
            <input
              type="url"
              required
              name="url"
              maxLength={800}
              value={url}
              onChange={(e) => U(e.target.value)}
              placeholder="https://…"
            />
          </label>
          {!cover && (
            <>
              <label>
                <input
                  type="checkbox"
                  checked={auto}
                  onChange={(e) => Auto(e.target.checked)}
                />{" "}
                Automatyczny zrzut strony przez thum.io
              </label>
              <small>
                Usługa otrzyma publiczną domenę i ścieżkę bez parametrów. Nie
                wpisuj prywatnych linków.
              </small>
              <small role="status">{status}</small>
            </>
          )}
          <label>
            Typ projektu
            <select name="type" defaultValue={p?.type}>
              {types.map((v) => (
                <option key={v}>{v}</option>
              ))}
            </select>
          </label>
          <label>
            Kategoria
            <select name="cat" defaultValue={p?.cat}>
              {cats.map((v) => (
                <option key={v}>{v}</option>
              ))}
            </select>
          </label>
          <fieldset>
            Wykorzystane AI *
            <div className="line wrap">
              {tools.map((v) => (
                <label key={v} className="chip">
                  <input
                    type="checkbox"
                    name="ai"
                    defaultChecked={p?.ai.includes(v)}
                    value={v}
                  />
                  {v}
                </label>
              ))}
            </div>
          </fieldset>
          <label>
            Wyzwanie
            <select
              name="challenge"
              defaultValue={p?.challenge || params.get("wyzwanie") || ""}
            >
              <option value="">Bez wyzwania</option>
              {d.challenges
                .filter(
                  (c) =>
                    phase(c, d.now) === "Przyjmowanie zgłoszeń" ||
                    c.id === p?.challenge,
                )
                .map((c) => (
                  <option value={c.id} key={c.id}>
                    {c.name}
                  </option>
                ))}
            </select>
          </label>
          {cover ? (
            <button type="button" onClick={() => C("")}>
              Zmień okładkę na automatyczną
            </button>
          ) : (
            <img
              className="mobileCover"
              src={preview || undefined}
              alt="Automatyczna okładka"
            />
          )}
          <details>
            <summary>Personalizuj okładkę lub wgraj własną</summary>
            <Picture value={cover} on={C} />
            <div className="line">
              <input
                type="color"
                aria-label="Kolor"
                value={color}
                onChange={(e) => K(e.target.value)}
              />
              <select
                aria-label="Motyw"
                value={symbol}
                onChange={(e) => Z(e.target.value)}
              >
                {["✦", "☻", "☁", "★", "♛", "∞"].map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </div>
            <small>
              Kolor i symbol dotyczą okładki tekstowej. Po wybraniu pliku
              kliknij „Zapisz kadr”.
            </small>
          </details>{" "}
          <details>
            <summary>Kulisy katastrofy i dodatkowe grafiki</summary>
            {field("info", "Pełny opis", p?.info, 5000)}
            {field("github", "GitHub", p?.github, 800, false, "url")}
            {field("time", "Czas tworzenia", p?.time, 40)}
            {field("cost", "Koszt z walutą", p?.cost, 40)}
            {field("story", "Historia", p?.story, 3000)}
            {field("prompt", "Prompt", p?.prompt, 10000)}
            {images.map((v) => (
              <button
                type="button"
                key={v}
                onClick={() => I(images.filter((k) => k !== v))}
              >
                <img width="80" src={v} alt="" /> Usuń
              </button>
            ))}
            {images.length < 5 && (
              <Picture title="Dodaj grafikę" on={(v) => I([...images, v])} />
            )}
          </details>
          <label>
            <input type="checkbox" required name="rights" /> Mam prawa do
            publikacji i akceptuję{" "}
            <Link href="/regulamin" target="_blank">
              regulamin
            </Link>
            .
          </label>
          <button disabled={busy || loading} className="primary">
            {busy
              ? "Zapisywanie…"
              : !p
                ? "Prześlij do moderacji"
                : d.admin
                  ? "Zapisz zmiany"
                  : "Wyślij zmiany"}
          </button>
        </form>
        <article className="stickyCard">
          <small>Podgląd projektu</small>
          <img src={cover || preview || undefined} alt="Okładka" />{" "}
          <h3>{name || "Nazwa projektu"}</h3>
          <p>{desc || "Tu pojawi się opis"}</p>
        </article>
      </div>
    </>
  );
}
const accountTabs = [
  "Moje projekty",
  "Moje nagrody",
  "Ustawienia",
  "Powiadomienia",
  "Statystyki",
];
export function Account({
  d,
  run,
  id,
  stats,
}: Props & { id: string; stats?: Summary }) {
  const u = d.me!,
    list = d.projects.filter((x) => x.user === u.id),
    wins = d.awards.filter((a) => list.some((x) => x.id === a.p)),
    [avatar, A] = useState(u.avatar);
  return (
    <>
      <div className="authorBadge">
        {avatar ? <img alt="" src={avatar} /> : <b>{u.name.slice(0, 2)}</b>}
        <h1>{u.name}</h1>
      </div>
      <div className="accountTabs">
        {accountTabs.map((text, i) => (
          <Link
            key={text}
            href={"/konto/" + i}
            aria-current={String(i) === (id || "0") ? "page" : undefined}
          >
            {text}
          </Link>
        ))}
      </div>
      {id === "3" ? (
        <Notes d={d} />
      ) : id === "4" ? (
        <Stats d={d} stats={stats || {}} />
      ) : id === "2" ? (
        <form
          className="panel"
          onSubmit={(e) => {
            e.preventDefault();
            run("profile", "", {
              ...Object.fromEntries(new FormData(e.currentTarget)),
              avatar,
            });
          }}
        >
          {field("name", "Nazwa", u.name, 40, true)}

          <Picture title="Awatar" avatar value={avatar} on={A} />
          {avatar && (
            <button type="button" onClick={() => A("")}>
              Usuń awatar
            </button>
          )}
          <button>Zapisz</button>
          {!d.local && (
            <button
              type="button"
              onClick={async () => {
                if (
                  confirm("Usunąć konto i projekty?") &&
                  (await run("account"))
                )
                  await logout();
              }}
            >
              Usuń konto
            </button>
          )}
        </form>
      ) : id === "1" ? (
        wins.length ? (
          wins.map((a) => (
            <Link className="row" href={"/projekt/" + a.p} key={a.id}>
              <img alt="" src={a.cover} />
              <b className="gold">{a.title}</b>
              {a.name} · {a.month}
            </Link>
          ))
        ) : (
          <p>
            Tu pojawią się Twoje nagrody.{" "}
            <Link className="gold" href="/wyzwania">
              Zobacz wyzwania →
            </Link>
          </p>
        )
      ) : list.length ? (
        list.map((x) => (
          <div key={x.id} className="row wrap">
            <Link href={"/projekt/" + x.id}>{x.name}</Link>
            <span className={"state " + x.status}>
              {statusName(x.status)}
            </span>{" "}
            {x.draft && <span className="state pending">Zmiany czekają</span>}
            {x.reason}
            <Link href={"/dodaj-projekt/" + x.id}>Edytuj</Link>
            <button onClick={() => confirm("Usunąć?") && run("delete", x.id)}>
              Usuń
            </button>
          </div>
        ))
      ) : (
        <p>Jeszcze niczego nie zepsułeś. Czas to zmienić.</p>
      )}
    </>
  );
}
export function statusName(s: string) {
  return (
    {
      pending: "Oczekuje",
      ok: "Opublikowano",
      hidden: "Ukryty",
      rejected: "Odrzucony",
    } as Record<string, string>
  )[s];
}
export function Play({ i }: { i: number }) {
  const [v, V] = useState(""),
    [out, O] = useState(""),
    [k, K] = useState(0);
  const actions = [
    "Pobierz PDF",
    "Sprawdź stan",
    "Sprawdź pogodę",
    "Zaplanuj",
    "Wyślij",
    "Dodaj liczby",
    "Przyspiesz",
    "Trenuj",
    "Wyszukaj",
    "Przeczytano",
    "Generuj",
    "Zrób coś",
    "Wymyśl",
    "Nastaw",
    "Załóż firmę",
  ];
  const options = [
    "Ziemniak pozostaje ziemniakiem.",
    "Spójrz przez okno.",
    "Przełożono na jutro",
    "Odpowiedz sobie sam.",
    "Podaj dwie liczby",
    "99%",
    "Ruszaj kursorem",
    "Wyniki wykluczone",
    "§ 1. Czytaj dalej.",
    "Hasło ukryto.",
    "Nic.",
    "Pies zjadł mi Wi-Fi.",
    "Tryb drzemki",
    "Uber dla ziemniaków.",
  ];
  return (
    <div
      className="panel"
      onMouseMove={(e) => {
        if (i === 7)
          K((x) => x + Math.round(Math.hypot(e.movementX, e.movementY)));
      }}
    >
      <img style={{ maxWidth: 470 }} src={"/art/" + i + ".svg"} alt="Demo" />
      {i === 0 ? (
        <input
          type="file"
          accept=".pdf"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) O(URL.createObjectURL(f));
          }}
        />
      ) : (
        [3, 4, 5, 8, 13].includes(i) && (
          <input
            type={i === 13 ? "time" : "text"}
            placeholder={i === 5 ? "np. 2 + 3" : "Wpisz tekst"}
            value={v}
            onChange={(e) => V(e.target.value)}
          />
        )
      )}
      {i === 0 ? (
        out && (
          <a href={out} download="PDF2.pdf">
            Pobierz PDF
          </a>
        )
      ) : (
        <>
          <h2>{i === 7 ? k + " px" : out || options[i - 1]}</h2>
          <button
            onClick={() => {
              K(k + 1);
              O(
                [
                  "",
                  "Kontrola nr " + (k + 1) + " · 1 zdrowy ziemniak",
                  "Otwórz okno nr " + (k + 1),
                  v + " → " + date(Date.now() + 86400000),
                  v + " — " + (prompt("Jak sobie odpowiesz?") || "…"),
                  /^[0-9 ]+\+[0-9 ]+$/.test(v)
                    ? String(v.split("+").reduce((a, b) => a + Number(b), 0))
                    : "Pozostałe działania są płatne.",
                  "99." + "9".repeat((k % 30) + 1) + "%",
                  "",
                  "Zamiast „" +
                    v +
                    "” polecamy " +
                    ["kapustę", "rowery", "skarpety"][k % 3],
                  "§ " + (k + 2) + ". Jeszcze jeden paragraf i awansujesz.",
                  "Ukryto hasło nr " + (k + 1),
                  "Nadal nic. Próba " + (k + 1),
                  [
                    "Czekałem na aktualizację czajnika.",
                    "Mój laptop ma urlop.",
                    "Dysk przeszedł na dietę.",
                  ][k % 3],
                  v + " · drzemka nr " + (k + 1),
                  [
                    "Netflix dla chomików",
                    "Chmura dla gołębi",
                    "Abonament na ciszę",
                  ][k % 3],
                ][i],
              );
            }}
          >
            {actions[i]}
          </button>
        </>
      )}
    </div>
  );
}
