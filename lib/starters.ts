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
  return s;
}
