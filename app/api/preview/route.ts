import sharp from "sharp";
import { isIP } from "node:net";
import { identity } from "../../../lib/service";
import { state, limit } from "../../../lib/db";
export async function POST(req: Request) {
  try {
    if (
      new URL(req.headers.get("origin") || "").host !==
        req.headers.get("host") ||
      Number(req.headers.get("content-length")) > 4096
    )
      throw Error();
    const a = await identity();
    if (
      !a ||
      !(await state()).users.some((u) => u.id === a.id && u.role !== "blocked")
    )
      throw Error();
    await limit("preview:" + a.id);
    const u = new URL(await req.text());
    if (
      !["https:", "http:"].includes(u.protocol) ||
      u.username ||
      u.password ||
      u.port ||
      isIP(u.hostname) ||
      !/^[a-z0-9.-]+\.[a-z]{2,}$/.test(u.hostname) ||
      /\.(local|internal|test|localhost)$/.test(u.hostname) ||
      u.pathname.length > 800
    )
      throw Error();
    // Do not fetch a submitted URL on the application server. Exclude query and hash.
    const target = u.origin + u.pathname;
    const r = await fetch(
      "https://image.thum.io/get/width/1200/crop/675/noanimate/" + target,
      {
        signal: AbortSignal.timeout(10500),
        redirect: "error",
        cache: "no-store",
      },
    );
    if (
      !r.ok ||
      !r.body ||
      !/^image\/(png|jpeg|webp)/.test(r.headers.get("content-type") || "")
    )
      throw Error();
    const chunks: Buffer[] = [];
    let size = 0;
    const reader = r.body.getReader();
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.length;
      if (size > 6500000) {
        await reader.cancel();
        throw Error();
      }
      chunks.push(Buffer.from(value));
    }
    const raw = Buffer.concat(chunks);
    const pic = sharp(raw, { limitInputPixels: 8000000 }),
      meta = await pic.metadata();
    if (
      !["jpeg", "png", "webp"].includes(meta.format || "") ||
      !meta.width ||
      meta.width < 450
    )
      throw Error();
    const bytes = await pic
      .resize(1200, 675, { position: "top" })
      .webp({ quality: 90 })
      .toBuffer();
    return new Response(new Uint8Array(bytes), {
      headers: {
        "Content-Type": "image/webp",
        "Cache-Control": "private, no-store",
      },
    });
  } catch {
    return new Response("Brak podglądu", { status: 422 });
  }
}
