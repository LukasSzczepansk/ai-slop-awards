import { ImageResponse } from "next/og";
import { state } from "../../../lib/db";
import fs from "node:fs/promises";
import sharp from "sharp";
async function load(src: string) {
  try {
    if (/^\/(art\/\d+\.svg|uploads\/[\da-f-]+\.webp)$/.test(src))
      return await fs.readFile(process.cwd() + "/public" + src);
    const origin = process.env.R2_PUBLIC_URL;
    if (
      origin &&
      src.startsWith(origin + "/") &&
      /^[a-f\d-]+\.webp$/.test(src.slice(origin.length + 1))
    ) {
      const r = await fetch(src, {
        redirect: "error",
        signal: AbortSignal.timeout(6000),
      });
      if (r.ok) return Buffer.from(await r.arrayBuffer());
    }
  } catch {}
  return fs.readFile(process.cwd() + "/public/prize.webp");
}
export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params,
    s = await state(),
    p = s.projects.find((x) => x.id === id && x.status === "ok");
  if (!p) return new Response(null, { status: 404 });
  const story = new URL(req.url).searchParams.get("story") === "1";
  const width = story ? 1080 : 1200,
    height = story ? 1920 : 630;
  const img =
    "data:image/png;base64," +
    (
      await sharp(await load(p.cover))
        .resize(1120, 630)
        .png()
        .toBuffer()
    ).toString("base64");
  const gold = "#efc47b",
    host = new URL(process.env.AUTH_URL || "http://localhost:3000").hostname;
  const creator =
    s.users.find((u) => u.id === p.user)?.name || "AI Slop Awards";
  const title = p.name.length > 42 ? 58 : p.name.length > 23 ? 72 : 94;
  return new ImageResponse(
    <div
      style={{
        display: "flex",
        flexDirection: story ? "column" : "row",
        alignItems: story ? "flex-start" : "center",
        justifyContent: "center",
        width,
        height,
        padding: story ? 82 : 54,
        background: "linear-gradient(145deg,#362817,#100f11 47%,#191617)",
        color: "#fffcf4",
      }}
    >
      {story && (
        <div
          style={{
            display: "flex",
            fontSize: 42,
            color: gold,
            marginBottom: 58,
          }}
        >
          AI SLOP / AWARDS
        </div>
      )}
      <img
        src={img}
        width={story ? 916 : 570}
        height={story ? 515 : 321}
        style={{ borderRadius: 32 }}
      />
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          width: story ? 910 : 460,
          marginTop: story ? 60 : 0,
          marginLeft: story ? 0 : 50,
        }}
      >
        <div
          style={{ display: "flex", color: gold, fontSize: story ? 32 : 25 }}
        >
          {story ? p.cat : "AI SLOP AWARDS"}
        </div>
        <div
          style={{
            display: "flex",
            fontSize: story ? title : Math.min(60, title - 24),
            fontWeight: 700,
            lineHeight: 1.04,
            letterSpacing: -1,
            wordBreak: "break-word",
            marginTop: 24,
          }}
        >
          {p.name}
        </div>
        <div
          style={{
            display: "flex",
            fontSize: story ? 40 : 23,
            marginTop: 28,
            lineHeight: 1.3,
            color: "#ddd7cc",
            wordBreak: "break-word",
          }}
        >
          {p.desc}
        </div>
        {story && (
          <div
            style={{
              display: "flex",
              fontSize: 31,
              marginTop: 30,
              color: "#c0b9ad",
            }}
          >
            @{creator.slice(0, 34)}
          </div>
        )}
      </div>
      {story && (
        <div
          style={{
            display: "flex",
            fontSize: 36,
            color: gold,
            marginTop: 78,
            borderTop: "2px solid #695641",
            paddingTop: 30,
            width: 910,
          }}
        >
          {host === "localhost" || host === "127.0.0.1"
            ? "Odkryj więcej w AI Slop Awards"
            : host.slice(0, 42)}
        </div>
      )}
    </div>,
    {
      width,
      height,
      headers: {
        "Cache-Control": "public, max-age=120",
        "Content-Disposition": 'inline; filename="slop.png"',
      },
    },
  );
}
