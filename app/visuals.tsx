"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Download, Share2, Link2, Clock3 } from "lucide-react";
import { edition } from "../lib/edition";
import type { Project } from "../lib/model";
export function coverImage(
  name: string,
  url: string,
  color: string,
  symbol: string,
) {
  const el = document.createElement("canvas");
  el.width = 1280;
  el.height = 720;
  const g = el.getContext("2d")!;
  let host = "AI SLOP AWARDS";
  try {
    host = new URL(url).hostname;
  } catch {}
  const bg = g.createLinearGradient(0, 0, 1200, 700);
  bg.addColorStop(0, color);
  bg.addColorStop(1, "#11101b");
  g.fillStyle = bg;
  g.fillRect(0, 0, 1280, 720);
  g.strokeStyle = "#ffffff26";
  g.lineWidth = 2;
  for (let r = 120; r < 900; r += 50) {
    g.beginPath();
    g.arc(1040, 360, r, 0, Math.PI * 2);
    g.stroke();
  }
  g.fillStyle = "#ffffff20";
  g.font = "460px Arial";
  g.fillText(symbol, 710, 520, 490);
  g.fillStyle = "white";
  g.font = "bold 31px Arial";
  g.fillText(host, 78, 100, 1050);
  g.font = "bold 112px Arial";
  g.fillText(name || "Twój projekt", 72, 405, 1100);
  g.font = "30px Arial";
  g.fillText("AI SLOP   /   AWARDS", 78, 643);
  return el;
}
export function Countdown({ now }: { now: number }) {
  const [clock, set] = useState(now),
    router = useRouter();
  const { end, label } = edition(now);
  useEffect(() => {
    const t = performance.now();
    function tick() {
      const v = now + performance.now() - t;
      set(v);
      if (v >= end) {
        clearInterval(timer);
        router.refresh();
      }
    }
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, [end, router, now]);
  const s = Math.max(0, Math.ceil((end - clock) / 1000));
  return (
    <div className="edition">
      <Clock3 /> <span>{label}</span>{" "}
      <b>
        Do końca · {Math.floor(s / 86400)} dni{" "}
        {new Date((s % 86400) * 1000).toISOString().slice(11, 19)}
      </b>
    </div>
  );
}
export function Share({ p }: { p: Project }) {
  const [file, F] = useState<File>(),
    [err, E] = useState(""),
    [note, N] = useState(""),
    [retry, R] = useState(0),
    [src, S] = useState("");
  useEffect(() => {
    const ctrl = new AbortController();
    let tmp = "";
    fetch("/og/" + p.id + "?story=1", { signal: ctrl.signal })
      .then(async (r) => {
        if (!r.ok) throw Error();
        const f = new File([await r.blob()], "slop-" + p.id + ".png", {
          type: "image/png",
        });
        if (!ctrl.signal.aborted) {
          F(f);
          tmp = URL.createObjectURL(f);
          S(tmp);
        }
      })
      .catch(() => {
        if (!ctrl.signal.aborted) E("Nie udało się wygenerować grafiki.");
      });
    return () => {
      ctrl.abort();
      if (tmp) URL.revokeObjectURL(tmp);
    };
  }, [p.id, retry]);
  return (
    <div className="shareBox">
      {src ? (
        <img alt="Podgląd relacji 9:16" src={src} />
      ) : err ? (
        <button
          onClick={() => {
            E("");
            R(retry + 1);
          }}
        >
          {err} Ponów
        </button>
      ) : (
        <p>Tworzę grafikę…</p>
      )}
      {file && (
        <>
          <a className="btn primary" download={file.name} href={src}>
            <Download />
            Pobierz PNG · 1080 × 1920
          </a>
          {navigator.canShare?.({ files: [file] }) && (
            <button
              onClick={async () => {
                try {
                  await navigator.share({ files: [file] });
                } catch {
                  N("Grafikę możesz też pobrać.");
                }
              }}
            >
              <Share2 />
              Wyślij grafikę
            </button>
          )}
        </>
      )}
      <button
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(
              location.origin + "/projekt/" + p.id,
            );
            N("Skopiowano link");
          } catch {
            N(location.href);
          }
        }}
      >
        <Link2 />
        Kopiuj link do projektu
      </button>
      <small>{note}</small>
    </div>
  );
}
