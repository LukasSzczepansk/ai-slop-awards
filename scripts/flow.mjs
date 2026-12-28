import { chromium } from "playwright-core";
const b = await chromium.launch({
  executablePath: process.env.CHROME || "/usr/bin/chromium",
  args: ["--no-sandbox"],
});
try {
  const p = await b.newPage({ baseURL: "http://127.0.0.1:3000" });
  p.setDefaultTimeout(20000);
  p.on("pageerror", (e) => console.log(e.message.slice(0, 200)));
  p.on("response", (r) => {
    if (r.status() >= 400) console.log(r.status(), r.url());
  });
  const go = async (path) => {
    await p.goto(path);
    await p.waitForTimeout(1000);
  };
  await go("/");
  const vote = p.locator(".vote").first();
  await vote.click();
  await p.getByText("Wejdź na konto demo").click();
  await p.waitForURL("**/projekt/demo-0");
  if (await p.locator(".vote.active").count())
    throw Error("Oddano głos bez potwierdzenia");
  await vote.click();
  await p.locator(".vote.active").first().waitFor();
  console.log("vote");
  await go("/konto/2");
  if (await p.locator("[name=bio]").count()) throw Error("Bio");
  await p.locator(".menu summary").click();
  await p.getByText("Wyloguj się").click();
  await p.waitForURL("http://127.0.0.1:3000/");
  await go("/dodaj-projekt?wyzwanie=w0");
  await p.getByText("Wejdź na konto demo").click();
  await p.locator("[name=challenge]").waitFor();
  if ((await p.locator("[name=challenge]").inputValue()) !== "w0")
    throw Error("Brak wyzwania");
  console.log("challenge OK");
  await go("/dodaj-projekt");
  await p.locator("form input").first().fill("Testowy projekt");
  await p.locator("textarea").first().fill("To jest test");
  await p.locator("[name=url]").fill("https://example.org");
  await p.locator("[name=ai]").first().check();
  await p.locator("[name=rights]").check();
  await p.getByText("Prześlij do moderacji").click();
  await p.getByText("Katastrofa zgłoszona.").waitFor();
  console.log("submission");
  await go("/admin");
  await p.getByText("Moderacja", { exact: true }).click();
  const row = p.locator(".row").filter({ hasText: "Testowy projekt" }).first();
  await row.getByText("Akceptuj").click();
  await row.getByText("Wyróżnij").waitFor();
  console.log("accepted");
  await go("/admin");
  await p.getByText("Nagrody", { exact: true }).click();
  await p.selectOption("[name=p]", { label: "Testowy projekt · 0 gł." });
  await p.locator("[name=reason]").fill("Test");
  p.on("dialog", (d) => d.accept());
  await p.getByText("Przyznaj i opublikuj").click();
  await p.locator(".toast").waitFor();
  console.log(await p.locator(".toast").innerText());
  await go("/galeria-slaw");
  await p.getByText("Testowy projekt").waitFor();
  console.log("prize OK");
} finally {
  await b.close();
}
