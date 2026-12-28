"use client";
import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, MousePointerClick, ArrowUp } from "lucide-react";
import { stamp } from "../lib/model";
import type { Data } from "../lib/service";
import type { Summary } from "../lib/stats";
import { act } from "./actions";

export function Notes({ d }: { d: Data }) {
  const router = useRouter(),
    unread = d.notes.some((n) => !n.read);
  // Krótka zwłoka, żeby było widać, które są nowe.
  useEffect(() => {
    if (!unread) return;
    const t = setTimeout(async () => {
      if (!(await act("seen"))) router.refresh();
    }, 1500);
    return () => clearTimeout(t);
  }, [unread, router]);
  if (!d.notes.length)
    return <p>Cisza. Komisja jeszcze nie ma Ci nic do powiedzenia.</p>;
  return (
    <>
      {d.notes.map((n) => (
        <div className={"note " + (n.read ? "" : "unread")} key={n.id}>
          <span>
            {n.text}
            <small className="block">{stamp(n.at)}</small>
          </span>
          {d.projects.some((p) => p.id === n.project) && (
            <Link href={"/projekt/" + n.project}>Zobacz →</Link>
          )}
        </div>
      ))}
    </>
  );
}

export function Stats({ d, stats }: { d: Data; stats: Summary }) {
  const list = d.projects.filter((x) => x.user === d.me!.id);
  if (!list.length)
    return <p>Statystyki pojawią się po dodaniu pierwszego projektu.</p>;
  const votes = (id: string) =>
    (d.scores[id]?.counts[3] || 0) + (d.scores[id]?.challengeCount || 0);
  const sum = (f: (id: string) => number) =>
    list.reduce((n, x) => n + f(x.id), 0);
  const tiles = (v: number, c: number, g: number) => (
    <div className="tiles">
      <div>
        <Eye />
        <b>{v}</b>
        <small>Wyświetlenia</small>
      </div>
      <div>
        <MousePointerClick />
        <b>{c}</b>
        <small>
          Kliknięcia „Wypróbuj”
          {v > 0 && " · " + Math.round((c / v) * 100) + "%"}
        </small>
      </div>
      <div>
        <ArrowUp />
        <b>{g}</b>
        <small>Głosy łącznie</small>
      </div>
    </div>
  );
  return (
    <>
      {tiles(
        sum((id) => stats[id]?.views || 0),
        sum((id) => stats[id]?.clicks || 0),
        sum(votes),
      )}
      {list.map((x) => {
        const s = stats[x.id];
        const top = Math.max(1, ...(s?.days.map((v) => v.views) || []));
        return (
          <section className="panel" key={x.id}>
            <h3>
              <Link href={"/projekt/" + x.id}>{x.name}</Link>
            </h3>
            {tiles(s?.views || 0, s?.clicks || 0, votes(x.id))}
            <div
              className="spark"
              role="img"
              aria-label={
                "Wyświetlenia z 14 dni: " +
                (s?.days.map((v) => v.views).join(", ") || "brak")
              }
            >
              {s?.days.map((v) => (
                <i
                  key={v.day}
                  title={v.day + " · " + v.views}
                  style={{ height: Math.max(3, (v.views / top) * 100) + "%" }}
                />
              ))}
            </div>
            <small>Wyświetlenia z ostatnich 14 dni</small>
          </section>
        );
      })}
      <p>
        Liczymy jedno wejście na kartę przeglądarki i pomijamy Twoje własne. To
        przybliżenie, a nie audyt.
      </p>
    </>
  );
}
