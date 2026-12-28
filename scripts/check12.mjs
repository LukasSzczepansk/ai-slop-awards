import { chromium } from "playwright-core";
import assert from "node:assert/strict";
import sharp from "sharp";
const b = await chromium.launch({
  executablePath: process.env.CHROME || "/usr/bin/chromium",
  args: ["--no-sandbox"],
});
try {
  const p = await b.newPage({
    baseURL: "http://127.0.0.1:3000",
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
  });
  p.setDefaultTimeout(40000);
  p.on("pageerror", (e) => console.log("Error", e.message.slice(0, 200)));
  await p.goto("/projekt/demo-0");
  await p.getByText("Udostępnij", { exact: true }).click();
  const result = p.waitForEvent("download");
  await p.locator("a[download]").click();
  const file = await (await result).path();
  const meta = await sharp(file).metadata();
  assert.equal(meta.width, 1080);
  assert.equal(meta.height, 1920);
  console.log("PNG OK");
  for (const slug of [
    "pdf-kwadrat",
    "ziemniak-pro",
    "czy-pada",
    "jutro",
    "human-gpt",
    "kalkulator-premium",
    "czekaj",
    "kursor-fitness",
    "wymowka",
    "startup-generator",
  ]) {
    const r = await p.goto("/apka/" + slug);
    assert.equal(r.status(), 200);
    await p.locator(".desk").waitFor();
    if (
      await p.evaluate(() => document.documentElement.scrollWidth > innerWidth)
    )
      throw Error("overflow " + slug);
    if (slug === "pdf-kwadrat") {
      await p
        .locator("input")
        .setInputFiles({
          name: "a.pdf",
          mimeType: "application/pdf",
          buffer: Buffer.from("%PDF-1.6"),
        });
      await p.locator(".desk button").click();
      await p.locator(".desk a").waitFor();
    } else if (slug === "kursor-fitness") {
      await p.locator(".track").hover();
      await p.mouse.move(150, 410, { steps: 10 });
    } else {
      if (["jutro", "human-gpt"].includes(slug))
        await p.locator(".desk input").first().fill("Test");
      await p.locator(".desk button").first().click();
    }
    console.log(slug);
  }
} finally {
  await b.close();
}
