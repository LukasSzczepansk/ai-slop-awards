import fs from "node:fs";
const labels = [
  "PDF²",
  "PotatoOS",
  "Czy pada?",
  "Jutro.",
  "HumanGPT",
  "4 + 2 = 6",
  "99%",
  "12 048 px",
  "AntyGoogle",
  "§ REGULAMIN",
  "••••••••••",
  "nic.",
  "To nie ja!",
  "08:00",
  "Startup™",
];
const colors = [
  "#fa553e",
  "#d2f887",
  "#9ccaff",
  "#322562",
  "#f0efea",
  "#15151b",
  "#1426de",
  "#e3ff52",
  "#ffbee0",
  "#44271d",
  "#100e24",
  "#dfddd6",
  "#ffc531",
  "#2c175c",
  "#3823ad",
];
const txt = (x, y, s, size = 76, c = "white", extra = "") =>
  `<text x="${x}" y="${y}" text-anchor="middle" fill="${c}" font-family="Arial,sans-serif" font-weight="bold" font-size="${size}" ${extra}>${s}</text>`;
const box = (x, y, w, h, c, r = 12) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`;
const dot = (x, y, r, c) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
const a = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join("");
labels.forEach((s, i) => {
  const ink = [1, 2, 4, 7, 8, 11, 12].includes(i) ? "#15151b" : "white";
  const art = [
    a(
      2,
      (j) =>
        `<g transform="translate(${j ? 570 : 230} 220) rotate(${j ? 11 : -11})"><path d="M-89 -110h125l53 53v170h-178Z" fill="#9e2219" transform="translate(0 10)"/><path d="M-89 -110h125l53 53v170h-178Z" fill="#fff"/><path d="M36 -110v53h53" fill="#ffb5a9"/>${txt(0, 22, j ? "PDF²" : "PDF", 48, "#ec3928") + box(-53, 46, 106, 7, "#ffd3c9") + box(-53, 64, 78, 7, "#ffd3c9")}</g>`,
    ) + txt(404, 242, "→", 75),
    a(14, (j) => box(j * 62, 0, 1, 450, "#b3dc6d", 0)) +
      a(8, (j) => box(0, j * 62, 800, 1, "#b3dc6d", 0)) +
      box(160, 77, 480, 300, "#213819", 24) +
      box(154, 68, 480, 300, "#fcffe9", 24) +
      txt(300, 142, "PotatoOS", 40, ink) +
      txt(275, 219, "1 szt.", 47, ink) +
      box(210, 257, 148, 34, "#1d3614", 17) +
      txt(284, 280, "W FORMIE", 16, "#d7ff83") +
      '<g transform="rotate(26 493 216)"><ellipse cx="493" cy="216" rx="88" ry="115" fill="url(#pot)"/>' +
      a(11, (j) => dot(440 + ((j * 47) % 114), 148 + j * 13, 5, "#ad632b")) +
      dot(466, 210, 7, ink) +
      dot(526, 210, 7, ink) +
      '<path d="M480 228q13 20 26 0" fill="none" stroke="#351923" stroke-width="5"/></g>',
    dot(535, 151, 82, "#ffe071") +
      a(
        3,
        (j) =>
          '<g transform="translate(' +
          [40, 495, 225][j] +
          " " +
          [140, 240, 100][j] +
          ')">' +
          box(0, 30, 225, 47, "white", 23) +
          dot(80, 24, 44, "white") +
          dot(128, 12, 54, "white") +
          dot(170, 38, 33, "white") +
          "</g>",
      ) +
      txt(400, 294, s, 94, "#143b79") +
      a(17, (j) => box(28 + j * 47, 349 + (j % 3) * 22, 6, 25, "#537ce4")),
    a(4, (j) => box(260 + j * 4, 80 + j * 9, 260, 240, "#c198fc")) +
      box(260, 80, 260, 240, "#faf8ed") +
      box(260, 80, 260, 55, "#ff815e") +
      txt(390, 251, s, 71, ink === "white" ? "#422579" : ink),
    dot(404, 218, 162, "#b9ebd9") +
      box(120, 100, 370, 104, "#212623", 45) +
      txt(305, 166, "Cześć, człowieku!", 32) +
      box(311, 223, 370, 104, "#008866", 45) +
      txt(496, 289, "Cześć, ja!", 36),
    box(218, 32, 364, 387, "#32323c", 28) +
      txt(400, 126, s, 54) +
      a(
        12,
        (j) =>
          box(
            251 + (j % 4) * 77,
            163 + Math.floor(j / 4) * 75,
            61,
            57,
            j % 4 === 3 ? "orange" : "#555563",
            24,
          ) +
          txt(
            281 + (j % 4) * 77,
            202 + Math.floor(j / 4) * 75,
            ["7", "8", "9", "+", "4", "5", "6", "−", "1", "2", "3", "="][j],
            25,
          ),
      ),
    txt(400, 234, s, 120) +
      box(153, 287, 493, 13, "white") +
      txt(400, 339, "Jeszcze tylko chwilka…", 20),
    a(
      7,
      (j) =>
        '<path transform="translate(' +
        (j * 57 + 168) +
        " " +
        (j * 18 + 62) +
        ')" d="M0 0v103l22-22 20 40 17-9-18-39h32Z" fill="#161616" opacity="' +
        (j + 1) / 7 +
        '"/>',
    ) + txt(400, 363, s, 64, ink),
    txt(400, 218, s, 80, ink) +
      box(151, 252, 498, 61, "white", 32) +
      txt(400, 291, "Czego nie szukasz?", 23, ink),
    box(167, 45, 466, 360, "#f1d29e") +
      txt(400, 138, s, 39, "#46220b") +
      a(10, (j) => box(222, 167 + j * 18, j % 3 ? 353 : 260, 5, "#a6844f")),
    a(24, (j) => dot(400, 213, 181 - j * 7, j % 2 ? "#100e24" : "#624dc0")) +
      box(160, 167, 480, 100, "#d0bcff", 50) +
      txt(400, 241, s, 68, "#271d45"),
    txt(400, 257, s, 108, ink),
    dot(400, 216, 185, "#fa5629") +
      txt(400, 241, s, 82, ink, 'transform="rotate(-10 400 225)"'),
    dot(400, 214, 166, "#eea375") +
      dot(435, 176, 168, "#2c175c") +
      txt(420, 266, s, 84),
    a(7, (j) => box(120 + j * 83, 335 - j * 37, 62, 310, "#7762ec")) +
      txt(400, 216, s, 85) +
      txt(400, 277, "Twoja kolejna wielka porażka", 24),
  ][i];
  fs.writeFileSync(
    "public/art/" + i + ".svg",
    '<svg xmlns="http://www.w3.org/2000/svg" width="800" height="450" viewBox="0 0 800 450"><defs><radialGradient id="pot" cx=".35" cy=".2" r=".8"><stop stop-color="#ffe2a0"/><stop offset="1" stop-color="#c78039"/></radialGradient></defs>' +
      box(0, 0, 800, 450, colors[i], 0) +
      art +
      "</svg>",
  );
});
