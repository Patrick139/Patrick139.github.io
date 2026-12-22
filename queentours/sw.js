// Hält die Werkzeuge auf dem Gerät, damit sie auch ohne Internet laufen, und nimmt geteilte PDFs entgegen.
// WICHTIG: Nach jeder Änderung an einer Datei „node tests/fassung.mjs“ ausführen. Das trägt eine neue FASSUNG ein; ohne sie sehen die Geräte weiter den alten Stand.
const FASSUNG = "2026-12-22-5c9c1d541b";
const LAGER = "queentours-" + FASSUNG, NEBEN = "queentours-neben", EINGANG = "queentours-eingang";

const KERN = [
  "./", "start.js", "start.css", "texte.js", "manifest.webmanifest",
  "unterschreiben/", "unterschreiben/unterschreiben.js", "unterschreiben/unterschreiben.css", "unterschreiben/texte.js", "unterschreiben/stellen.js", "unterschreiben/ausgabe.js", "unterschreiben/hand.js",
  "rechnung/", "rechnung/rechnung.js", "rechnung/rechnung.css", "rechnung/texte.js", "rechnung/logik.js", "rechnung/zustand.js", "rechnung/liste.js", "rechnung/kunden.js", "rechnung/formular.js", "rechnung/ausstellen.js", "rechnung/beleg.js", "rechnung/vorschau.js", "rechnung/rechnung-pdf.js",
  "einstellungen/", "einstellungen/einstellungen.js", "einstellungen/einstellungen.css", "einstellungen/texte.js",
  "gemeinsam/stil.css", "gemeinsam/texte.js", "gemeinsam/basis.js", "gemeinsam/daten.js", "gemeinsam/beispiel.js", "gemeinsam/bilder.js", "gemeinsam/pdfwerk.js", "gemeinsam/excel.js",
  "gemeinsam/schrift/QTSans-Regular.woff2", "gemeinsam/schrift/QTSans-SemiBold.woff2", "gemeinsam/schrift/QTSans-Regular.ttf.gz", "gemeinsam/schrift/QTSans-SemiBold.ttf.gz",
  "gemeinsam/bibliotheken/pdf-lib.min.js", "gemeinsam/bibliotheken/fontkit.min.js", "gemeinsam/bibliotheken/pdfjs/pdf.min.js", "gemeinsam/bibliotheken/pdfjs/pdf.worker.min.js",
  "gemeinsam/bibliotheken/pdfjs/wasm/openjpeg.wasm", "gemeinsam/bibliotheken/pdfjs/wasm/jbig2.wasm",
  "symbole/siegel.svg", "symbole/symbol-192.png", "symbole/symbol-512.png"
];

self.addEventListener("install", (e) => e.waitUntil(caches.open(LAGER).then((c) => c.addAll(KERN.map((u) => new Request(u, { cache: "reload" }))))));
self.addEventListener("activate", (e) => e.waitUntil((async () => {
  for (const n of await caches.keys()) if (n.startsWith("queentours-") && ![LAGER, NEBEN, EINGANG].includes(n)) await caches.delete(n);
  await self.clients.claim();
})()));
self.addEventListener("message", (e) => { if (e.data === "uebernehmen") self.skipWaiting(); });

self.addEventListener("fetch", (e) => {
  const u = new URL(e.request.url), hier = new URL(self.registration.scope);
  if (u.origin !== hier.origin || !u.pathname.startsWith(hier.pathname)) return;
  // Aus einer anderen App geteilte Datei: kurz zwischenlagern und das Werkzeug öffnen
  if (e.request.method === "POST" && u.pathname.endsWith("/unterschreiben/empfangen")) { e.respondWith(empfangen(e.request, hier)); return; }
  if (e.request.method !== "GET") return;
  e.respondWith((async () => {
    const lager = await caches.open(LAGER), da = await lager.match(e.request, { ignoreSearch: true });
    if (da) return da;
    if (e.request.mode === "navigate") { const s = await lager.match(u.pathname.endsWith("/") ? u.pathname : u.pathname + "/", { ignoreSearch: true }); if (s) return s; }
    const neben = await caches.open(NEBEN), auch = await neben.match(e.request); if (auch) return auch;
    const antwort = await fetch(e.request);
    if (antwort.ok && /\/bibliotheken\//.test(u.pathname)) neben.put(e.request, antwort.clone());        // selten gebrauchte Zusätze (Zeichentabellen) nach dem ersten Mal behalten
    return antwort;
  })());
});
async function empfangen(anfrage, hier) {
  try {
    const f = await anfrage.formData(), lager = await caches.open(EINGANG); let n = 0;
    for (const k of await lager.keys()) await lager.delete(k);
    for (const d of f.getAll("dateien")) if (d && d.size) await lager.put(new URL("eingang/" + n++, hier), new Response(d, { headers: { "content-type": d.type || "application/pdf", "x-name": encodeURIComponent(d.name || "Dokument.pdf") } }));
  } catch (e) { console.error(e); }
  return Response.redirect(new URL("unterschreiben/?eingang=1", hier).href, 303);
}
