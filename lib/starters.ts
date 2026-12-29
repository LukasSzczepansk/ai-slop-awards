import { examples } from "./demo";
import { cats, State } from "./model";
export const collection = [
  ["pdf-kwadrat", 0, 0],
  ["ziemniak-pro", 1, 5],
  ["czy-pada", 2, 3],
  ["jutro", 3, 5],
  ["human-gpt", 4, 2],
  ["kalkulator-premium", 5, 1],
  ["czekaj", 6, 1],
  ["kursor-fitness", 7, 5],
  ["wymowka", 12, 0],
  ["startup-generator", 14, 6],
] as const;
// Pierwsze wyzwania sezonu. Dodawane raz; potem można je edytować w panelu.
const challenges = [
  {
    id: "rozgrzewka",
    name: "Rozgrzewka: AI tam, gdzie go nie potrzeba",
    desc: "Projekty studyjne na start. Wybierz ten, którego świat potrzebował najmniej.",
    rules:
      "Zgłoszenia przygotowało AI Slop Studio. Głosować może każdy zalogowany.",
    image: "/art/4.svg",
    from: Date.parse("2026-12-20T00:00:00+01:00"),
    until: Date.parse("2026-12-29T00:00:00+01:00"),
    end: Date.parse("2027-01-12T00:00:00+01:00"),
    limit: 1,
    closed: false,
  },
  {
    id: "najgorszy-kalkulator",
    name: "Najgorszy kalkulator świata",
    desc: "Utrudnij światu proste obliczenia. Im dłuższa droga do 2 + 2, tym lepiej.",
    rules:
      "Jeden autorski projekt na osobę. Dołącz działające demo i opisz wykorzystanie AI.",
    image: "/art/5.svg",
    from: Date.parse("2026-12-29T00:00:00+01:00"),
    until: Date.parse("2027-01-19T00:00:00+01:00"),
    end: Date.parse("2027-01-31T00:00:00+01:00"),
    limit: 1,
    closed: false,
  },
  {
    id: "jedyny-przycisk",
    name: "Jedyny przycisk",
    desc: "Zmieść całą aplikację w jednym przycisku. Drugi przycisk to już korporacja.",
    rules:
      "Jeden autorski projekt na osobę. Dołącz działające demo i opisz wykorzystanie AI.",
    image: "/art/11.svg",
    from: Date.parse("2027-02-01T00:00:00+01:00"),
    until: Date.parse("2027-02-15T00:00:00+01:00"),
    end: Date.parse("2027-02-22T00:00:00+01:00"),
    limit: 1,
    closed: false,
  },
  {
    id: "subskrypcja-wszystkiego",
    name: "Subskrypcja wszystkiego",
    desc: "Wymyśl najbardziej absurdalny fikcyjny abonament. Bez prawdziwych płatności.",
    rules: "Jeden autorski projekt na osobę. Płatności mogą być tylko udawane.",
    image: "/art/0.svg",
    from: Date.parse("2027-03-01T00:00:00+01:00"),
    until: Date.parse("2027-03-15T00:00:00+01:00"),
    end: Date.parse("2027-03-22T00:00:00+01:00"),
    limit: 1,
    closed: false,
  },
];
const warmup = ["ziemniak-pro", "czy-pada", "human-gpt", "kursor-fitness"];
export function prepare(s: State, local: boolean) {
  s.notes ??= []; // starsze pliki .demo.json
  if (!local && !s.users.some((u) => u.id === "studio"))
    s.users.push({
      id: "studio",
      name: "AI Slop Studio",
      avatar: "",
      role: "user",
      bio: "",
    });
  collection.forEach(([slug, index, cat], i) => {
    const [name, desc] = examples[index],
      url = "/apka/" + slug;
    if (local) {
      const p = s.projects.find((x) => x.id === "demo-" + index);
      if (p) p.url = url;
      return;
    }
    if (!s.projects.some((p) => p.id === slug))
      s.projects.push({
        name,
        desc,
        id: slug,
        url,
        user: "studio",
        cover: "/art/" + index + ".svg",
        ai: ["Codex"],
        images: [],
        type: "Aplikacja webowa",
        cat: cats[cat],
        status: "ok",
        created: Date.UTC(2026, 11, 28) + i,
        featured: false,
        challenge: "",
        reason: "",
        info: "",
        story: "",
        github: "",
        time: "",
        cost: "",
        prompt: "",
      });
  });
  if (!local && !s.challenges.some((c) => c.id === "rozgrzewka")) {
    for (const c of challenges)
      if (!s.challenges.some((x) => x.id === c.id)) s.challenges.push({ ...c });
    for (const p of s.projects) {
      if (warmup.includes(p.id) && !p.challenge) p.challenge = "rozgrzewka";
    }
    const pick = s.projects.find((p) => p.id === "kalkulator-premium");
    if (pick && !s.projects.some((p) => p.featured)) pick.featured = true;
  }
  return s;
}
