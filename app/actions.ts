"use server";
import { signIn, signOut } from "../auth";
import { local, state, limit } from "../lib/db";
import { identity } from "../lib/service";
import { vote, types, cats, tools, prizes, phase } from "../lib/model";
import { fingerprint, guardVote, limits, normalizeUrl } from "../lib/fraud";
import { notify } from "../lib/notes";
import { propose, publish } from "../lib/edits";
import { z } from "zod";
import { isIP } from "node:net";
import { revalidatePath } from "next/cache";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { returnPath } from "../lib/return-path";
export async function login(p: string, back = "/") {
  const target = returnPath(back);
  if (local) {
    if (p !== "demo") return;
    (await cookies()).set("slop-local", "demo", {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
    });
    redirect(target);
  }
  if (p === "github" || p === "google") await signIn(p, { redirectTo: target });
}
export async function logout() {
  if (local) {
    (await cookies()).delete("slop-local");
    redirect("/");
  }
  await signOut({ redirectTo: "/" });
}
const check = (x: unknown, msg = "Brak uprawnień lub nieprawidłowe dane.") => {
  if (!x) throw Error(msg);
};
const link = z
  .string()
  .max(800)
  .refine((v) => {
    try {
      const u = new URL(v);
      return (
        ["http:", "https:"].includes(u.protocol) &&
        !u.username &&
        !u.password &&
        !isIP(u.hostname) &&
        /^[a-z0-9.-]+\.[a-z]{2,}$/.test(u.hostname) &&
        !/(localhost|\.local|\.internal|\.test)$/.test(u.hostname)
      );
    } catch {
      return false;
    }
  });
const image = z
  .string()
  .max(500)
  .refine(
    (v) =>
      (local && /^\/(art|uploads)\/[\w.-]+$/.test(v)) ||
      (!!process.env.R2_PUBLIC_URL &&
        v.startsWith(process.env.R2_PUBLIC_URL + "/") &&
        /^[a-f0-9-]+\.webp$/.test(
          v.slice(process.env.R2_PUBLIC_URL.length + 1),
        )),
  );
const line = (n: number) => z.string().trim().min(1).max(n);
const project = z.object({
  name: line(60),
  desc: line(160),
  url: link,
  cover: image,
  images: z.array(image).max(5),
  ai: z.array(z.enum(tools)).min(1).max(13),
  cat: z.enum(cats),
  type: z.enum(types),
  info: z.string().max(5000),
  prompt: z.string().max(10000),
  github: z.union([
    z.literal(""),
    link.refine((x) => new URL(x).hostname === "github.com"),
  ]),
  time: z.string().max(40),
  cost: z.string().max(40),
  story: z.string().max(3000),
  challenge: z.string().max(60),
  rights: z.literal(true),
});
export async function act(op: string, id = "", payload: unknown = "") {
  try {
    const a = await identity();
    if (!a) throw Error("Zaloguj się.");
    await limit(a.id);
    const t = Date.now(),
      uid = a.id,
      uuid = crypto.randomUUID();
    const arg = typeof payload === "string" ? payload.slice(0, 500) : "";
    const head = await headers();
    const ip = fingerprint(
      head.get("x-real-ip") || head.get("x-forwarded-for"),
    );
    await state((s) => {
      const u = s.users.find((x) => x.id === uid);
      if (!u || (u.role === "blocked" && op !== "account"))
        throw Error("Konto niedostępne.");
      const admin = u.role === "admin",
        p = s.projects.find((x) => x.id === id)!,
        c = s.challenges.find((x) => x.id === id)!;
      function remove(pid: string) {
        s.projects = s.projects.filter((x) => x.id !== pid);
        s.reports = s.reports.filter((x) => x.p !== pid);
        s.votes = s.votes.filter((v) => v.p !== pid);
      }
      function moderate(
        x: (typeof s.projects)[number],
        status: string,
        reason = arg,
      ) {
        check(["ok", "hidden", "rejected"].includes(status));
        const changed = x.status !== status;
        x.status = status;
        x.reason = reason;
        x.featured = false;
        if (status !== "ok") delete x.draft;
        if (!changed) return;
        const text = {
          ok: "Projekt „" + x.name + "” został zaakceptowany.",
          rejected:
            "Projekt „" +
            x.name +
            "” został odrzucony." +
            (reason ? " Powód: " + reason : ""),
          hidden: "Projekt „" + x.name + "” został ukryty przez moderatora.",
        }[status as "ok"];
        notify(s, { to: x.user, kind: status as "ok", project: x.id, text }, t);
      }
      if (op === "seen") {
        for (const n of s.notes) if (n.to === uid) n.read = true;
        return;
      }
      if (op === "vote") {
        check(p);
        if (vote(s, uid, p, arg, t, ip)) guardVote(s, uid, t);
        return;
      }
      if (op === "report") {
        check(p?.status === "ok" && arg);
        if (!s.reports.some((r) => r.p === id && r.user === uid)) {
          check(
            s.reports.filter((r) => r.user === uid).length < limits.reports,
            "Masz już dużo otwartych zgłoszeń. Poczekaj na moderatora.",
          );
          s.reports.push({ id: uuid, p: id, user: uid, reason: arg });
        }
        return;
      }
      if (op === "profile") {
        Object.assign(
          u,
          z
            .object({
              name: line(40),
              bio: z.literal("").default(""),
              avatar: z.union([z.literal(""), image]),
            })
            .parse(payload),
        );
        return;
      }
      if (op === "account") {
        check(!local, "Konto demo jest stałe.");
        s.projects.filter((x) => x.user === uid).forEach((x) => remove(x.id));
        s.votes = s.votes.filter((v) => v.user !== uid);
        s.users = s.users.filter((x) => x !== u);
        s.reports = s.reports.filter((r) => r.user !== uid);
        s.notes = s.notes.filter((n) => n.to !== uid);
        return;
      }
      if (op === "save") {
        check(!id || (p && (p.user === uid || admin)));
        const data = project.parse(payload);
        const address = normalizeUrl(data.url);
        check(
          (p && normalizeUrl(p.url) === address) ||
            !s.projects.some(
              (x) =>
                x !== p &&
                x.status !== "rejected" &&
                [x.url, x.draft?.url].some(
                  (v) => v && normalizeUrl(v) === address,
                ),
            ),
          "Projekt pod tym adresem został już zgłoszony.",
        );
        check(
          admin ||
            s.projects.filter(
              (x) => x.user === uid && x !== p && x.status === "pending",
            ).length < limits.pending,
          "Masz już 5 projektów w kolejce. Poczekaj na moderację.",
        );
        // Poprawki projektu, który już bierze udział, nie wymagają otwartych zgłoszeń.
        if (data.challenge && data.challenge !== p?.challenge) {
          const w = s.challenges.find((x) => x.id === data.challenge);
          check(
            w &&
              phase(w, t) === "Przyjmowanie zgłoszeń" &&
              s.projects.filter(
                (x) =>
                  x.user === (p?.user || uid) &&
                  x.challenge === w.id &&
                  x !== p,
              ).length < w.limit,
            "Limit zgłoszeń lub zamknięte wyzwanie.",
          );
        }
        if (id) {
          check(
            !p.challenge || data.challenge === p.challenge,
            "Nie można zmienić wyzwania.",
          );
          if (p.status !== "ok") {
            publish(p, data);
            p.status = "pending";
            p.reason = "";
          } else if (admin) publish(p, data);
          else propose(p, data, t);
        } else
          s.projects.push({
            ...data,
            id: uuid,
            created: t,
            status: "pending",
            user: uid,
            reason: "",
            featured: false,
          });
        if (!admin) return;
      } else if (op === "delete") {
        check(p && (admin || p.user === uid));
        check(p.user !== "studio", "Wbudowaną aplikację możesz ukryć.");
        remove(id);
        if (!admin) return;
      } else {
        check(admin);
        switch (op) {
          case "ok":
          case "hidden":
          case "rejected":
            check(p);
            moderate(p, op);
            break;
          case "accept-edit": {
            // Zatwierdzamy dokładnie tę wersję, którą widział moderator.
            check(
              p?.draft && String(p.draft.at) === arg,
              "Autor zmienił propozycję. Odśwież panel.",
            );
            publish(p, p.draft!);
            notify(
              s,
              {
                to: p.user,
                kind: "ok",
                project: p.id,
                text:
                  "Zmiany w projekcie „" + p.name + "” zostały zatwierdzone.",
              },
              t,
            );
            break;
          }
          case "reject-edit":
            check(p?.draft);
            delete p.draft;
            notify(
              s,
              {
                to: p.user,
                kind: "rejected",
                project: p.id,
                text:
                  "Zmiany w projekcie „" +
                  p.name +
                  "” zostały odrzucone." +
                  (arg ? " Powód: " + arg : ""),
              },
              t,
            );
            break;
          case "bulk": {
            const b = z
              .object({
                ids: z.array(z.string().max(60)).min(1).max(100),
                reason: z.string().max(500).default(""),
              })
              .parse(payload);
            for (const x of s.projects)
              if (b.ids.includes(x.id)) moderate(x, id, b.reason);
            break;
          }
          case "purge":
            check(id !== uid && s.users.some((x) => x.id === id));
            s.votes = s.votes.filter((v) => v.user !== id);
            break;
          case "feature":
            check(p?.status === "ok");
            for (const x of s.projects) x.featured = x === p && !p.featured;
            if (p.featured)
              notify(
                s,
                {
                  to: p.user,
                  kind: "feature",
                  project: p.id,
                  text: "Projekt „" + p.name + "” został wyróżniony.",
                },
                t,
              );
            break;
          case "resolve":
            s.reports = s.reports.filter((r) => r.id !== id);
            break;
          case "role": {
            const target = s.users.find((x) => x.id === id);
            check(
              a.root &&
                target &&
                uid !== id &&
                ["admin", "user", "blocked"].includes(arg),
            );
            target!.role = arg;
            break;
          }
          case "invalidate":
            s.votes = s.votes.filter((v) => !(v.user === id && v.p === arg));
            break;
          case "challenge": {
            const d = z
              .object({
                name: line(80),
                desc: line(500),
                rules: line(2000),
                from: z.number(),
                until: z.number(),
                end: z.number(),
                limit: z.number().int().min(1).max(100),
                image,
              })
              .parse(payload);
            check(
              d.from < d.until && d.until < d.end && !c?.closed,
              "Sprawdź kolejność dat.",
            );
            if (c) Object.assign(c, d);
            else s.challenges.push({ ...d, id: uuid, closed: false });
            break;
          }
          case "award": {
            const d = z
              .object({
                title: z.enum(prizes),
                reason: line(600),
                month: z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/),
                c: z.string(),
              })
              .parse(payload);
            check(p?.status === "ok");
            const w = s.challenges.find((x) => x.id === d.c);
            if (d.c) {
              check(
                w && p.challenge === d.c && w.end <= t && !w.closed,
                "Poczekaj na zakończenie głosowania.",
              );
              w!.closed = true;
            }
            check(
              !s.awards.some(
                (x) =>
                  x.month === d.month && x.title === d.title && x.c === d.c,
              ),
              "Nagroda została już przyznana.",
            );
            s.awards.unshift({
              ...d,
              id: uuid,
              p: id,
              t,
              name: p.name,
              cover: p.cover,
              author: s.users.find((x) => x.id === p.user)!.name,
            });
            notify(
              s,
              {
                to: p.user,
                kind: "award",
                project: p.id,
                text:
                  "Nagroda „" + d.title + "” dla projektu „" + p.name + "”!",
              },
              t,
            );
            break;
          }
          default:
            throw Error("Nieznana operacja.");
        }
      }
      s.logs.unshift({ t, user: uid, action: op + " " + id + " " + arg });
    });
    revalidatePath("/", "layout");
    return "";
  } catch (e) {
    return e instanceof z.ZodError
      ? "Sprawdź pola formularza, adres URL oraz długość tekstów."
      : e instanceof Error &&
          e.message.length < 90 &&
          !/sql|query|password|token|params|postgres/i.test(e.message)
        ? e.message
        : "Nie udało się zapisać zmian.";
  }
}
