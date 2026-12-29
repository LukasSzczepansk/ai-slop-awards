"use client";
import Script from "next/script";
import { useSyncExternalStore } from "react";

// Wstawiane przy budowaniu. Bez identyfikatora nie ma banera ani Analytics.
const id = process.env.NEXT_PUBLIC_GA_ID;
const key = "slop-ga",
  event = "slop-ga";
const subscribe = (change: () => void) => {
  addEventListener(event, change);
  return () => removeEventListener(event, change);
};
let memory = "";
function read() {
  try {
    return localStorage.getItem(key) || memory;
  } catch {
    return memory;
  }
}
function save(value: string) {
  memory = value;
  try {
    localStorage.setItem(key, value);
  } catch {}
  dispatchEvent(new Event(event));
}
function withdraw() {
  // Bez tego gtag zapisuje ciasteczko ponownie przy zamykaniu strony.
  Object.assign(window, { ["ga-disable-" + id]: true });
  save("");
  for (const cookie of document.cookie.split("; ")) {
    const name = cookie.split("=")[0];
    if (!name.startsWith("_ga")) continue;
    const parts = location.hostname.split(".");
    for (const domain of ["", ...parts.map((_, i) => parts.slice(i).join("."))])
      document.cookie =
        name + "=; Max-Age=0; path=/" + (domain && "; domain=" + domain);
  }
  // Załadowany skrypt Google znika dopiero po odświeżeniu.
  if ("gtag" in window) location.reload();
}

export function CookieSettings() {
  if (!id) return null;
  return (
    <button type="button" className="cookies" onClick={withdraw}>
      Ustawienia cookies
    </button>
  );
}

export function Analytics() {
  // Na serwerze "server", żeby baner nie mignął przed odczytaniem wyboru.
  const choice = useSyncExternalStore(subscribe, read, () => "server");
  if (!id) return null;
  if (choice === "yes")
    return (
      <>
        <Script
          id="ga-init"
          strategy="afterInteractive"
        >{`window.dataLayer=window.dataLayer||[];window.gtag=function(){dataLayer.push(arguments)};gtag("js",new Date());gtag("config",${JSON.stringify(id)});`}</Script>
        <Script
          src={"https://www.googletagmanager.com/gtag/js?id=" + id}
          strategy="afterInteractive"
        />
      </>
    );
  if (choice) return null;
  return (
    <aside className="consent" aria-label="Zgoda na statystyki">
      <p>
        Chcemy liczyć odwiedziny przez Google Analytics. Włączymy je tylko za
        Twoją zgodą. <a href="/prywatnosc">Prywatność</a>
      </p>
      <div>
        <button type="button" onClick={() => save("no")}>
          Odrzuć
        </button>
        <button type="button" onClick={() => save("yes")}>
          Zgadzam się
        </button>
      </div>
    </aside>
  );
}
