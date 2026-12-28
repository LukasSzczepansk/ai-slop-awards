import { identity } from "../../../lib/service";
import { state, limit } from "../../../lib/db";
import { fingerprint } from "../../../lib/fraud";
import { track } from "../../../lib/stats";

export async function POST(req: Request) {
  try {
    if (
      new URL(req.headers.get("origin") || "").host !==
        req.headers.get("host") ||
      Number(req.headers.get("content-length")) > 200
    )
      throw Error();
    const { p, kind } = await req.json();
    if (typeof p !== "string" || (kind !== "view" && kind !== "click"))
      throw Error();
    await limit(
      "track:" +
        (fingerprint(
          req.headers.get("x-real-ip") || req.headers.get("x-forwarded-for"),
        ) || "anon:" + p.slice(0, 60)),
    );
    const project = (await state()).projects.find(
      (x) => x.id === p && x.status === "ok",
    );
    // Własne wejścia autora nie zawyżają statystyk.
    if (project && (await identity())?.id !== project.user)
      await track(project.id, kind);
    return new Response(null, { status: 204 });
  } catch {
    return new Response(null, { status: 400 });
  }
}
