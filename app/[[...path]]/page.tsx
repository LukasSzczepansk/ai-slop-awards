import { base, canIndex } from "../../lib/seo";
import { cache } from "react";
import { read, view } from "../../lib/service";
import { statsFor } from "../../lib/stats";
import Site from "../site";
import { notFound } from "next/navigation";
export const dynamic = "force-dynamic";
type Props = { params: Promise<{ path?: string[] }> };
const data = cache(read);
const titles: Record<string, string> = {
  "": "Odkrywaj",
  ranking: "Ranking",
  "galeria-slaw": "Galeria sław",
  wyzwania: "Wyzwania",
  "dodaj-projekt": "Dodaj projekt",
  projekt: "Projekt",
  autor: "Autor",
  konto: "Moje konto",
  admin: "Panel administratora",
  regulamin: "Regulamin",
  prywatnosc: "Prywatność",
  kontakt: "Kontakt",
  demo: "Demo",
  apka: "Aplikacja",
};
export async function generateMetadata({ params }: Props) {
  const [route = "", id] = (await params).path || [];
  const { s } = await data();
  const p = s.projects.find(
    (x) =>
      x.status === "ok" &&
      (route === "projekt"
        ? x.id === id
        : route === "apka" && x.url === "/apka/" + id),
  );
  const w =
    route === "wyzwania" && id
      ? s.challenges.find((x) => x.id === id)
      : undefined;
  const by =
    route === "autor" &&
    s.projects.some((x) => x.user === id && x.status === "ok")
      ? s.users.find((x) => x.id === id)
      : undefined;
  const desc: Record<string, string> = {
    "": "Odkrywaj absurdalne aplikacje stworzone z AI. Wypróbuj projekty, zagłosuj na faworyta i zgłoś własny pomysł.",
    ranking:
      "Zobacz, które polskie aplikacje AI zdobyły najwięcej głosów w tym miesiącu.",
    wyzwania:
      "Poznaj zasady wyzwań dla twórców aplikacji AI i sprawdź terminy zgłoszeń.",
    "galeria-slaw":
      "Laureaci AI Slop Awards i najciekawsze projekty nagrodzone w poprzednich edycjach.",
  };
  const title =
    (route === "apka" ? "Wypróbuj " : "") +
    (p?.name || w?.name || by?.name || titles[route] || "404") +
    " • AI Slop Awards";
  const description = p?.desc || w?.desc || desc[route] || title;
  const path = "/" + ((await params).path || []).join("/");
  const images = p
    ? [{ url: "/og/" + p.id, width: 1200, height: 630, alt: p.name }]
    : [
        {
          url: "/og.jpg",
          width: 1200,
          height: 630,
          alt: "AI Slop Awards: Nikt o to nie prosił. Ktoś to stworzył.",
        },
      ];
  const shared =
    path === "/" ? "AI Slop Awards: głosuj na najgorszy AI slop" : title;
  const index =
    canIndex && !!(p || w || by || (!id && Object.hasOwn(desc, route)));
  return {
    metadataBase: new URL(base),
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      title: shared,
      description,
      images,
      url: path,
      type: "website",
      siteName: "AI Slop Awards",
      locale: "pl_PL",
    },
    twitter: {
      card: "summary_large_image",
      title: shared,
      description,
      images,
    },
    robots: { index, follow: true },
  };
}
export default async function Page({ params }: Props) {
  const path = (await params).path || [],
    [route = "", id] = path,
    { s, me } = await data(),
    d = view(s, me, route, id);
  const stats =
    route === "konto" && id === "4" && me
      ? await statsFor(
          s.projects.filter((x) => x.user === me.id).map((x) => x.id),
        )
      : undefined;
  if (
    !Object.hasOwn(titles, route) ||
    path.length > 2 ||
    (id &&
      ![
        "apka",
        "projekt",
        "autor",
        "wyzwania",
        "demo",
        "konto",
        "dodaj-projekt",
      ].includes(route)) ||
    (route === "apka" &&
      !s.projects.some((x) => x.status === "ok" && x.url === "/apka/" + id)) ||
    (route === "dodaj-projekt" &&
      id &&
      !d.projects.some(
        (x) =>
          x.id === id && x.user !== "studio" && (x.user === me?.id || d.admin),
      )) ||
    (route === "admin" && !d.admin) ||
    (route === "projekt" && !d.projects.some((p) => p.id === id)) ||
    (route === "autor" && !d.users.some((u) => u.id === id)) ||
    (route === "wyzwania" && id && !d.challenges.some((c) => c.id === id)) ||
    (route === "demo" &&
      (!d.local || !s.projects.some((x) => x.url === "/demo/" + id)))
  )
    notFound();
  const p = d.projects.find(
    (x) =>
      x.status === "ok" &&
      (route === "apka" ? x.url === "/apka/" + id : x.id === id),
  );
  return (
    <>
      {route === "" && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "WebSite",
              name: "AI Slop Awards",
              url: base,
              inLanguage: "pl-PL",
            }),
          }}
        />
      )}
      {(route === "apka" || route === "projekt") && p && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "CreativeWork",
              name: p.name,
              description: p.desc,
              url: base + "/" + route + "/" + id,
              image: base + "/og/" + p.id,
              inLanguage: "pl-PL",
            }).replaceAll("<", "\\u003c"),
          }}
        />
      )}
      <Site key={path.join("/")} d={d} route={route} id={id} stats={stats} />
    </>
  );
}
