// Gemeinsame Grundlagen der Queen-Tours-Werkzeuge: Sprache, Kopfzeile, Meldungen, Fenster, Dateien.
// Alles läuft im Browser. Es gibt keinen Server, an den etwas geschickt wird.

import texte from "./texte.js";

export const WURZEL = new URL("../", import.meta.url);

/* ---------- kleine Helfer ---------- */
export const $ = (wahl, wo = document) => wo.querySelector(wahl);
export const $$ = (wahl, wo = document) => [...wo.querySelectorAll(wahl)];

// Baut ein Element: h("button.knopf.haupt", { onclick }, "Text")
export function h(kurz, eigenschaften, ...kinder) {
  const [name, ...klassen] = kurz.split(".");
  const el = document.createElement(name || "div");
  if (klassen.length) el.className = klassen.join(" ");
  for (const [k, v] of Object.entries(eigenschaften || {})) {
    if (v === undefined || v === null || v === false) continue;
    if (k.startsWith("on") && typeof v === "function") el.addEventListener(k.slice(2), v);
    else if (k === "style" && typeof v === "object") Object.assign(el.style, v);
    else if (k === "dataset") Object.assign(el.dataset, v);
    else if (k.includes("-") || ["role", "for", "list", "form", "colspan", "inputmode", "enterkeyhint"].includes(k)) el.setAttribute(k, v === true ? "" : v);
    else el[k] = v;
  }
  el.append(...kinder.flat(Infinity).filter((x) => x !== undefined && x !== null && x !== false));
  return el;
}

// Tauscht den Inhalt aus. Wer mit der Tastatur auf einem Knopf mit Kennung stand, steht danach wieder dort.
export function tausche(ziel, ...kinder) {
  const wo = ziel.contains(document.activeElement) ? document.activeElement.id : "";
  ziel.replaceChildren(...kinder.flat(Infinity).filter((x) => x !== undefined && x !== null && x !== false));
  const da = wo && document.getElementById(wo); if (da && !da.disabled) da.focus({ preventScroll: true });
}
export function verzoegert(fn, ms) {
  let uhr = null;
  const f = (...a) => { clearTimeout(uhr); uhr = setTimeout(() => { uhr = null; fn(...a); }, ms); };
  f.sofort = (...a) => { if (uhr) { clearTimeout(uhr); uhr = null; } return fn(...a); };
  f.weg = () => { clearTimeout(uhr); uhr = null; };
  f.offen = () => uhr !== null;
  return f;
}

/* ---------- Zeichen ---------- */
const FORMEN = {
  zurueck: '<path d="M15 5l-7 7 7 7"/>',
  vor: '<path d="M9 5l7 7-7 7"/>',
  zahnrad: '<circle cx="12" cy="12" r="3.1"/><path d="M12 2.8v2.7M12 18.5v2.7M2.8 12h2.7M18.5 12h2.7M5.5 5.5l1.9 1.9M16.6 16.6l1.9 1.9M5.5 18.5l1.9-1.9M16.6 7.4l1.9-1.9"/><circle cx="12" cy="12" r="6.6"/>',
  rueck: '<path d="M8.5 5L4 9.5 8.5 14"/><path d="M4.4 9.5H14a5.5 5.5 0 010 11h-3"/>',
  wieder: '<path d="M15.5 5L20 9.5 15.5 14"/><path d="M19.6 9.5H10a5.5 5.5 0 000 11h3"/>',
  sichern: '<path d="M12 3.5v11.2"/><path d="M7.4 10.6L12 15l4.6-4.4"/><path d="M4.5 16.5v3.2h15v-3.2"/>',
  senden: '<path d="M20.5 3.5L10.6 13.4"/><path d="M20.5 3.5l-6 17-3.9-7.1-7.1-3.9z"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  minus: '<path d="M5 12h14"/>',
  weg: '<path d="M6 6l12 12M18 6L6 18"/>',
  korb: '<path d="M4.5 7h15M9.5 7V4.5h5V7M6.5 7l.9 12.5h9.2L17.5 7M10.3 10.5v5.7M13.7 10.5v5.7"/>',
  kopie: '<rect x="8.5" y="8.5" width="11" height="11.5" rx="1.6"/><path d="M15.5 5.6V5.2A1.7 1.7 0 0013.8 3.5H6.2A1.7 1.7 0 004.5 5.2v8.6a1.7 1.7 0 001.7 1.7h.4"/>',
  seiten: '<rect x="4" y="6.5" width="9.5" height="13.5" rx="1.2"/><path d="M7.5 4h9.3A1.2 1.2 0 0118 5.2v11.3M20.6 7v9"/>',
  text: '<path d="M5 7V5h14v2M12 5v14M9 19h6"/>',
  kalender: '<rect x="4" y="5.5" width="16" height="14.5" rx="1.6"/><path d="M4 10h16M8.5 3.5v4M15.5 3.5v4"/>',
  hakerl: '<path d="M4.5 12.8l5 5L19.5 6.5"/>',
  stift: '<path d="M4 20l1.2-4.6L16.4 4.2a1.7 1.7 0 012.4 0l1 1a1.7 1.7 0 010 2.4L8.6 18.8z"/><path d="M14.3 6.3l3.4 3.4"/>',
  farbe: '<path d="M12 3.5s6 6.4 6 10.5a6 6 0 01-12 0c0-4.1 6-10.5 6-10.5z"/>',
  lupe: '<circle cx="10.8" cy="10.8" r="6.3"/><path d="M15.5 15.5L20.5 20.5"/>',
  auge: '<path d="M2.8 12S6.2 5.8 12 5.8 21.2 12 21.2 12 17.8 18.2 12 18.2 2.8 12 2.8 12z"/><circle cx="12" cy="12" r="2.8"/>',
  liste: '<path d="M4.5 6.5h15M4.5 12h15M4.5 17.5h15"/>',
  personen: '<circle cx="9" cy="8.5" r="3.3"/><path d="M3 19.5c0-3.5 2.6-5.7 6-5.7s6 2.2 6 5.7"/><path d="M15.3 5.5a3.2 3.2 0 010 6M17.3 14.3c2.3.7 3.7 2.6 3.7 5.2"/>',
  tabelle: '<rect x="3.8" y="5" width="16.4" height="14" rx="1.5"/><path d="M3.8 9.7h16.4M3.8 14.3h16.4M9.5 9.7V19"/>',
  datei: '<path d="M6 3.5h8l4.5 4.5v12.5H6z"/><path d="M14 3.5V8h4.5"/>',
  punkte: '<circle cx="5.5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="18.5" cy="12" r="1"/>',
  loesen: '<path d="M9.8 14.2l-2 2a3.3 3.3 0 01-4.6-4.7l2.7-2.7M14.2 9.8l2-2a3.3 3.3 0 014.6 4.7l-2.7 2.7M8.5 4.5v2.2M4.5 8.5h2.2M15.5 19.5v-2.2M19.5 15.5h-2.2"/>',
  format: '<path d="M4 8h13l-3-3M20 16H7l3 3"/>'
};
export function symbol(name) {
  const s = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  s.setAttribute("viewBox", "0 0 24 24"); s.setAttribute("class", "symbol"); s.setAttribute("aria-hidden", "true");
  s.innerHTML = FORMEN[name] || "";
  return s;
}
export function siegel() {
  const s = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  s.setAttribute("viewBox", "0 0 48 48"); s.setAttribute("class", "siegel"); s.setAttribute("aria-hidden", "true");
  s.innerHTML = '<path fill="#c2101f" d="M7.2 4.3c8-1 26-.8 33.6.2 2.4.3 3.3 1.7 3.5 4.2.8 10.6.5 21.4-.2 31.3-.2 2.7-1.6 4-4.3 4.2-10.7.8-21.5.6-31.5-.2-2.8-.2-4-1.6-4.2-4.4-.7-10.3-.6-21.2.1-31 .2-2.6 1-4 3-4.3z"/>'
    + '<path fill="#f2b233" d="M12.3 30.8l-2-12.6c-.1-.8.7-1.3 1.4-.8l6.3 4.7 5-9.3c.4-.8 1.6-.8 2 0l5 9.3 6.3-4.7c.7-.5 1.5 0 1.4.8l-2 12.6c-.1.6-.5.9-1.1.9H13.4c-.6 0-1-.3-1.1-.9z"/>'
    + '<path fill="#f2b233" d="M13.4 34.2h21.2c.6 0 1 .4 1 1v1.3c0 .6-.4 1-1 1H13.4c-.6 0-1-.4-1-1v-1.3c0-.6.4-1 1-1z"/>';
  return s;
}

/* ---------- Beispiel ansehen ---------- */
// Mit „?beispiel“ in der Adresse (auch „?beispiel=ko“ oder „=de“) zeigt alles erfundene Daten, ganz ohne Einrichten.
// Das gilt nur für diesen Reiter. Die Daten liegen in einer eigenen Ablage; echte Daten bleiben unberührt.
const reiterMerker = {
  hole(k) { try { return sessionStorage.getItem(k); } catch { return null; } },
  setze(k, v) { try { if (v === null) sessionStorage.removeItem(k); else sessionStorage.setItem(k, v); } catch { /* Speicher gesperrt */ } }
};
export const BEISPIEL_ABLAGE = "queentours-beispiel";
const beispielWunsch = new URLSearchParams(location.search).get("beispiel");
if (beispielWunsch !== null) reiterMerker.setze("qt_beispiel", beispielWunsch || "ja");
export const istBeispiel = beispielWunsch !== null || reiterMerker.hole("qt_beispiel") !== null;
export function beispielBeenden(ziel = WURZEL.href) {
  reiterMerker.setze("qt_beispiel", null);
  const weiter = () => location.replace(ziel);
  try { const r = indexedDB.deleteDatabase(BEISPIEL_ABLAGE); r.onsuccess = r.onerror = r.onblocked = weiter; } catch { weiter(); }
}

/* ---------- Sprache ---------- */
const lokal = {
  hole(k) { try { return localStorage.getItem(k); } catch { return null; } },
  setze(k, v) { try { localStorage.setItem(k, v); } catch { /* Speicher gesperrt */ } }
};
function ersteSprache() {
  const b = reiterMerker.hole("qt_beispiel"); if (b === "ko" || b === "de") return b;
  const g = lokal.hole("qt_lang");
  if (g === "ko" || g === "de") return g;
  if (lokal.hole("qt_stamp")) return "ko";          // die erste Fassung begann immer auf Koreanisch
  const l = (navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || "ko"]).map((x) => String(x).toLowerCase());
  if (l.some((x) => x.startsWith("ko"))) return "ko";
  return l[0].startsWith("de") ? "de" : "ko";
}
let aktuelleSprache = ersteSprache();
export const sprache = () => aktuelleSprache;
const buch = { ko: {}, de: {} };
export function woerter(neu) { for (const [k, [ko, de]] of Object.entries(neu)) { buch.ko[k] = ko; buch.de[k] = de; } }
woerter(texte);
export function t(schluessel, werte) {
  let s = buch[aktuelleSprache][schluessel] ?? buch.ko[schluessel] ?? schluessel;
  if (werte) s = s.replace(/\{(\w+)\}/g, (_, n) => (werte[n] ?? ""));
  return s;
}
export function uebersetze(wo = document) {
  document.documentElement.lang = aktuelleSprache;
  for (const el of $$("[data-t]", wo)) el.textContent = t(el.dataset.t);
  for (const el of $$("[data-t-titel]", wo)) { el.title = t(el.dataset.tTitel); el.setAttribute("aria-label", t(el.dataset.tTitel)); }
  for (const el of $$("[data-t-platz]", wo)) el.placeholder = t(el.dataset.tPlatz);
}
const spracheHoerer = new Set();
export function beiSprachwechsel(fn) { spracheHoerer.add(fn); }
export function setzeSprache(s) {
  aktuelleSprache = s === "de" ? "de" : "ko";
  lokal.setze("qt_lang", aktuelleSprache);
  if (istBeispiel) reiterMerker.setze("qt_beispiel", aktuelleSprache);
  uebersetze();
  for (const fn of spracheHoerer) fn();
}

/* ---------- Kopfzeile ---------- */
// titel: Schlüssel aus dem Wörterbuch; mitte/aktionen: fertige Elemente
export function kopfzeile({ titel, zurueck = WURZEL.href, mitte = [], aktionen = [], ohneEinstellungen = false } = {}) {
  const kopf = $(".kopf") || document.body.insertBefore(h("header.kopf"), document.body.firstChild);
  kopf.replaceChildren(...[
    h("a.heim", { href: zurueck, dataset: { tTitel: "start" } }, siegel()), titel ? h("h1.titel", { dataset: { t: titel } }) : null,
    ...mitte,
    h("span.luft"),
    ...aktionen,
    h("button.knopf.rahmenlos.eng", { type: "button", id: "sprachknopf", dataset: { t: "sprache_wechseln" }, onclick: () => setzeSprache(aktuelleSprache === "ko" ? "de" : "ko") }),
    ohneEinstellungen || istBeispiel ? null : h("a.knopf.rahmenlos.quadrat", { href: new URL("einstellungen/?von=" + encodeURIComponent(location.pathname.replace(WURZEL.pathname, "") + location.hash), WURZEL).href, id: "einstellungsknopf", dataset: { tTitel: "einstellungen" } }, symbol("zahnrad"))
  ].filter(Boolean));
  uebersetze(kopf);
  if (istBeispiel && !$(".beispiel")) {
    kopf.after(h("aside.beispiel", {}, h("p", {}, h("strong", { dataset: { t: "beispiel_titel" } }), " ", h("span", { dataset: { t: "beispiel_text" } })), h("button.knopf.eng", { type: "button", id: "beispielende", dataset: { t: "beispiel_ende" }, onclick: () => beispielBeenden() })));
    uebersetze($(".beispiel"));
  }
  return kopf;
}

/* ---------- Meldungen und Fenster ---------- */
export function melde(text, { fehler = false, aktion = null, dauer = 5000 } = {}) {
  let ort = $("#meldungen");
  if (!ort) document.body.append(ort = h("div", { id: "meldungen", role: "status", "aria-live": "polite" }));
  const zu = () => m.remove();
  const m = h("div.meldung" + (fehler ? ".fehler" : ""), {}, h("span", {}, text), aktion ? h("button", { type: "button", onclick: () => { zu(); aktion.tun(); } }, aktion.name) : null);
  for (const x of [...ort.children]) if (!x.classList.contains("fehler") || x.textContent === m.textContent) x.remove();          // Neues ersetzt Altes, nur Fehler bleiben ihre Zeit stehen
  ort.append(m);
  if (dauer) setTimeout(zu, dauer);
  return zu;
}
// Fehler mit eigenem Text in beiden Sprachen: throw new Hinweis("bild_leer") zeigt den Eintrag „f_bild_leer“
export class Hinweis extends Error { constructor(kennwort, werte) { super(kennwort); this.kennwort = kennwort; this.werte = werte; } }
export function meldeFehler(e) {
  if (e instanceof Hinweis) { melde(t("f_" + e.kennwort, e.werte), { fehler: true, dauer: 9000 }); return; }
  console.error(e); melde(t("fehler", { text: (e && e.message) || String(e) }), { fehler: true, dauer: 9000 });
}

export function warten(an) {
  let w = $("#warten");
  if (!an) { if (w) w.remove(); return; }
  if (!w) document.body.append(w = h("div", { id: "warten", role: "status" }));
  w.textContent = typeof an === "string" ? an : t("moment");
}

// Öffnet ein Fenster; bauen(zu) liefert den Inhalt, zu(wert) schließt es. Ergebnis: Promise mit dem Wert (Esc: undefined)
export function fenster(bauen) {
  return new Promise((fertig) => {
    let wert;
    const d = h("dialog"), zu = (w) => { wert = w; d.close(); };
    d.append(h("div.inhalt", {}, bauen(zu, d)));
    d.addEventListener("close", () => { d.remove(); fertig(wert); });
    if (!$("input, textarea, canvas", d)) {          // Ein Druck neben das Fenster schließt es, außer es steht schon etwas darin, das verloren ginge
      d.addEventListener("pointerdown", (e) => { d._aussen = e.target === d; });
      d.addEventListener("click", (e) => { if (e.target === d && d._aussen) zu(undefined); });
    }
    document.body.append(d);
    d.showModal();
  });
}
export async function frage(text, { ja, nein, titel = null } = {}) {
  return (await fenster((zu) => [
    titel ? h("h2", {}, titel) : null,
    h("p", {}, text),
    h("div.reihe.ende", {},
      h("button.knopf", { type: "button", onclick: () => zu(false) }, nein || t("abbrechen")),
      h("button.knopf.haupt", { type: "button", autofocus: true, onclick: () => zu(true) }, ja || t("ja")))
  ])) === true;
}

/* ---------- Dateien ---------- */
export function ladeHerunter(blob, name) {
  const a = h("a", { href: URL.createObjectURL(blob), download: name });
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 60000);
}
export function kannTeilen(datei) {
  // Am PC führt „Teilen“ nicht zu Gmail; dort ist Herunterladen der kürzere Weg.
  try { return matchMedia("(pointer: coarse)").matches && !!navigator.canShare && navigator.canShare({ files: [datei] }); } catch { return false; }
}
export async function teile(datei, betreff = datei.name.replace(/\.pdf$/i, "")) {      // Gmail übernimmt den Titel als Betreff
  try { await navigator.share({ files: [datei], title: betreff }); return true; }
  catch (e) { if (e && e.name === "AbortError") return false; throw e; }
}
export function waehleDateien({ accept, mehrere = false }) {
  return new Promise((fertig) => {
    const f = h("input", { type: "file", accept, multiple: mehrere });
    f.addEventListener("change", () => { fertig([...f.files]); f.remove(); });
    f.addEventListener("cancel", () => { fertig([]); f.remove(); });
    document.body.append(f); f.click();
  });
}
export const dateiName = (s) => String(s).replace(/[\\/:*?"<>|\u0000-\u001f]+/g, "-").replace(/\s+/g, " ").trim().slice(0, 120) || "Dokument";

/* ---------- Eigenheiten der Browser ---------- */
// Textfelder wachsen mit dem Text (stil.css, field-sizing). Firefox kann das noch nicht, dort hilft die Seite nach.
const wachse = (a) => { a.style.height = "auto"; a.style.height = a.scrollHeight + 2 + "px"; };
const waechstVonSelbst = CSS.supports("field-sizing", "content");
export const textfelderAnpassen = (wo = document) => { if (!waechstVonSelbst) $$("textarea", wo).forEach(wachse); };
if (!waechstVonSelbst) addEventListener("input", (e) => { if (e.target.tagName === "TEXTAREA") wachse(e.target); });
// Die Zurück-Taste holt eine Seite oft so zurück, wie sie verlassen wurde. Dann neu nachsehen, was inzwischen gespeichert ist.
export const beiRueckkehr = (fn) => addEventListener("pageshow", (e) => { if (e.persisted) Promise.resolve(fn()).catch(meldeFehler); });

/* ---------- ohne Internet und neue Fassungen ---------- */
export async function dienstStarten() {
  if (!("serviceWorker" in navigator) || !/^https?:$/.test(location.protocol)) return;
  try {
    let gewollt = false;
    const anbieten = (dienst) => melde(t("neue_fassung"), { dauer: 0, aktion: { name: t("neu_laden"), tun: () => { gewollt = true; dienst.postMessage("uebernehmen"); } } });
    navigator.serviceWorker.addEventListener("controllerchange", () => { if (gewollt) location.reload(); });
    const reg = await navigator.serviceWorker.register(new URL("sw.js", WURZEL), { scope: WURZEL.pathname, updateViaCache: "none" });
    if (reg.waiting && navigator.serviceWorker.controller) anbieten(reg.waiting);
    reg.addEventListener("updatefound", () => {
      const neu = reg.installing;
      neu && neu.addEventListener("statechange", () => { if (neu.state === "installed" && navigator.serviceWorker.controller) anbieten(neu); });
    });
  } catch (e) { console.warn("Ohne-Internet-Betrieb nicht verfügbar:", e); }
}

addEventListener("unhandledrejection", (e) => { if (e.reason && e.reason.name !== "AbortError") meldeFehler(e.reason); });
