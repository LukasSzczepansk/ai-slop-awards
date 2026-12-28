import { state } from "../lib/db";
import { base } from "../lib/seo";
export const dynamic = "force-dynamic";
export default async function sitemap() {
  const s = await state(),
    list = s.projects.filter((x) => x.status === "ok");
  return [
    ...new Set([
      "/",
      "/ranking",
      "/galeria-slaw",
      "/wyzwania",
      ...list.flatMap((x) => [
        "/projekt/" + x.id,
        "/autor/" + x.user,
        ...(x.url.startsWith("/apka/") ? [x.url] : []),
      ]),
      ...s.challenges.map((c) => "/wyzwania/" + c.id),
    ]),
  ].map((path) => ({ url: base + path }));
}
