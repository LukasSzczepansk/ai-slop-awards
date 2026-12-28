import { tmpdir } from "node:os";
import { chromium } from "playwright-core";
const b = await chromium.launch({
  executablePath: process.env.CHROME || "/usr/bin/chromium",
  args: ["--no-sandbox"],
});
try {
  const p = await b.newPage({ baseURL: "http://127.0.0.1:3000" });
  p.on("pageerror", (e) => console.log(e.message.slice(0, 200)));
  p.on("console", (e) => {
    if (e.type() === "error") console.log(e.text().slice(0, 160));
  });
  p.setDefaultTimeout(45000);
  for (const route of [
    "/",
    "/ranking",
    "/galeria-slaw",
    "/wyzwania",
    "/projekt/demo-0",
    "/dodaj-projekt",
    "/autor/demo1",
    "/konto/0",
    "/demo/1",
  ]) {
    const res = await p.goto(route);
    console.log(route, res.status());
    await p.waitForTimeout(500);
    for (const width of [1440, 390, 375, 430, 768, 1024, 1920]) {
      await p.setViewportSize({ width, height: 900 });
      if (
        await p.evaluate(
          () => document.documentElement.scrollWidth > innerWidth,
        )
      )
        console.log("overflow", route, width);
      if (route === "/" && [1440, 390].includes(width))
        await p.screenshot({ path: tmpdir() + "/slop-" + width + ".jpg" });
    }
  }
} finally {
  await b.close();
}
