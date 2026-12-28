import { empty, types, cats, tools, day, date } from "./model";
export const examples = [
  ["PDF²", "Konwertuj pliki PDF na identyczne pliki PDF. Bez utraty jakości."],
  [
    "Ziemniak Pro",
    "Centrum dowodzenia jednym ziemniakiem. Z analityką klasy korporacyjnej.",
  ],
  [
    "Czy pada?",
    "Hiperlokalna prognoza pogody zasilana widokiem z Twojego okna.",
  ],
  ["Jutro", "Lista zadań, która sama przekłada wszystko na następny dzień."],
  ["HumanGPT", "Pierwszy chatbot, w którym sam odpowiadasz na własne pytania."],
  [
    "Kalkulator Premium",
    "Dodawaj za darmo. Odejmowanie dostępne w planie Platynowym.",
  ],
  ["Czekaj", "Poczuj dreszcz emocji przy 99 procentach ładowania."],
  [
    "Kursor Fitness",
    "Każdy piksel się liczy. Sprawdź dystans pokonany przez kursor.",
  ],
  ["AntyGoogle", "Wyszukaj wszystko oprócz tego, czego szukasz."],
  ["Regulamin RPG", "Awansuj na kolejny poziom, czytając drobny druk."],
  ["Hasło Idealne", "Nikt go nie pozna. Nawet Ty."],
  ["Nic", "Profesjonalne środowisko do nierobienia absolutnie niczego."],
  ["Wymówka AI", "Znajdź powód, dla którego jeszcze nie zacząłeś pracy."],
  ["Budzik Bez Stresu", "Nigdy nie dzwoni, żeby nie przerywać Ci snu."],
  [
    "Startup Generator",
    "Znajdź problem do rozwiązania, które już sprzedajesz.",
  ],
];
export function demo() {
  const s = empty(),
    now = Date.now();
  for (let i = 0; i < 36; i++)
    s.users.push({
      id: "demo" + i,
      name:
        ["Ty (demo)", "pixelowy", "ania.exe", "deszczowy", "kodzik"][i] ||
        "Tester " + i,
      bio: "",
      avatar: "",
      role: i ? "user" : "admin",
    });
  [
    "Najgorszy kalkulator świata",
    "AI tam, gdzie go nie potrzeba",
    "Startup za milion dolarów",
    "Jedyny przycisk",
    "Subskrypcja wszystkiego",
  ].forEach((name, i) => {
    const from = now + [-2, -8, 6, 16, -24][i] * day;
    s.challenges.push({
      id: "w" + i,
      name,
      desc: [
        "Utrudnij światu proste obliczenia.",
        "Dodaj AI do czynności, która świetnie sobie bez niego radzi.",
        "Sprzedaj rozwiązanie nieistniejącego problemu.",
        "Zmieść całą aplikację w jednym przycisku.",
        "Wymyśl najbardziej absurdalny fikcyjny abonament.",
      ][i],
      rules:
        "Jeden autorski projekt na osobę. Dołącz działające demo i opisz wykorzystanie AI.",
      from,
      until: from + 7 * day,
      end: from + 10 * day,
      closed: i === 4,
      limit: 1,
      image: "/art/" + [5, 4, 14, 11, 0][i] + ".svg",
    });
  });
  examples.forEach(([name, desc], i) => {
    const id = "demo-" + i,
      challenge = i === 5 ? "w0" : i === 0 ? "w4" : i < 5 ? "w1" : "";
    s.projects.push({
      name,
      desc,
      id,
      user: "demo" + (1 + (i % 4)),
      ai: [tools[[2, 1, 4, 0, 5][i % 5]]],
      images: [],
      url: "/demo/" + i,
      cover: "/art/" + i + ".svg",
      type: types[i === 9 ? 3 : i % 2],
      cat: cats[i % 7],
      status: "ok",
      created: now - (i === 0 ? 20 : i + 1) * day,
      featured: false,
      challenge,
      reason: "",
      info: "",
      story: "",
      github: "",
      time: 12 + i * 7 + " min",
      cost: "",
      prompt: "Stwórz aplikację „" + name + "”. " + desc,
    });
    for (let j = 0; j < 30 - i * 2; j++) {
      const v = { user: "demo" + (j + 5), p: id, c: "", t: now - 60000 };
      s.votes.push(v);
      if (challenge === "w1") s.votes.push({ ...v, c: challenge });
    }
  });
  s.awards.push({
    id: "trofeum",
    p: "demo-0",
    author: "pixelowy",
    name: "PDF²",
    cover: "/art/0.svg",
    title: "Złoty Slop",
    reason: "Za bezstratną konwersję bez jakiejkolwiek zmiany.",
    month: date(now - 14 * day).slice(0, 7),
    t: now - 14 * day,
    c: "w4",
  });
  return s;
}
