export function hit(p: string, kind: "view" | "click") {
  const key = "slop-" + kind + ":" + p;
  try {
    // Jedno zliczenie na kartę przeglądarki i projekt.
    if (sessionStorage.getItem(key)) return;
    sessionStorage.setItem(key, "1");
  } catch {}
  fetch("/api/track", {
    method: "POST",
    body: JSON.stringify({ p, kind }),
    keepalive: true,
  }).catch(() => {});
}
