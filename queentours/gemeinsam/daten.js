// Ablage auf dem Gerät (IndexedDB). Nichts davon verlässt den Browser.
//   werte       einzelne Einstellungen und Bilder (Firma, Bank, Stempel, Unterschrift, Logo, Vorgaben, Sitzung)
//   kunden      ein Eintrag je Kunde
//   rechnungen  ein Eintrag je Rechnung (auch Entwürfe)

import { Hinweis, istBeispiel, melde, t, BEISPIEL_ABLAGE } from "./basis.js";

const NAME = istBeispiel ? BEISPIEL_ABLAGE : "queentours", STAND = 1;
let verbindung = null;
let ersatz = null;                       // nur im Arbeitsspeicher, falls der Browser nichts speichern darf

export const kenn = () => (crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2, 10));

function oeffnen() {
  return verbindung ??= new Promise((ja, nein) => {
    let r;
    try { r = indexedDB.open(NAME, STAND); } catch (e) { nein(e); return; }
    r.onupgradeneeded = () => {
      const d = r.result;
      if (!d.objectStoreNames.contains("werte")) d.createObjectStore("werte");
      if (!d.objectStoreNames.contains("kunden")) d.createObjectStore("kunden", { keyPath: "id" });
      if (!d.objectStoreNames.contains("rechnungen")) d.createObjectStore("rechnungen", { keyPath: "id" });
    };
    r.onsuccess = () => { r.result.onversionchange = () => { r.result.close(); verbindung = null; }; ja(r.result); };
    r.onerror = () => nein(r.error);
  }).catch((e) => { console.warn("Speicher gesperrt, arbeite nur im Arbeitsspeicher:", e); ersatz ??= { werte: new Map(), kunden: new Map(), rechnungen: new Map() }; return null; });
}

async function lauf(laden, art, fn) {
  const d = await oeffnen();
  if (!d) return fn(null);
  return new Promise((ja, nein) => {
    const tx = d.transaction(laden, art);
    let erg;
    tx.oncomplete = () => ja(erg);
    tx.onabort = tx.onerror = () => nein(tx.error || new Error("Speichern abgebrochen"));
    const r = fn(tx.objectStore(laden));
    if (r) r.onsuccess = () => { erg = r.result; };
  });
}

export const werte = {
  hole: (k, vorgabe = null) => lauf("werte", "readonly", (s) => (s ? s.get(k) : ersatz.werte.get(k))).then((v) => (v === undefined || v === null ? vorgabe : v)),
  setze: (k, v) => lauf("werte", "readwrite", (s) => { if (s) s.put(v, k); else ersatz.werte.set(k, v); }),
  loesche: (k) => lauf("werte", "readwrite", (s) => { if (s) s.delete(k); else ersatz.werte.delete(k); })
};
function sammlung(name) {
  return {
    alle: () => lauf(name, "readonly", (s) => (s ? s.getAll() : [...ersatz[name].values()])),
    hole: (id) => lauf(name, "readonly", (s) => (s ? s.get(id) : ersatz[name].get(id))),
    setze: (o) => lauf(name, "readwrite", (s) => { if (s) s.put(o); else ersatz[name].set(o.id, structuredClone(o)); }).then(() => o),
    loesche: (id) => lauf(name, "readwrite", (s) => { if (s) s.delete(id); else ersatz[name].delete(id); })
  };
}
export const kunden = sammlung("kunden");
export const rechnungen = sammlung("rechnungen");

// Bittet den Browser, die Daten nicht von selbst zu löschen, wenn der Platz knapp wird.
export async function dauerhaftBehalten() {
  try { if (navigator.storage && navigator.storage.persist && !(await navigator.storage.persisted())) await navigator.storage.persist(); } catch { /* nicht wichtig */ }
}

// Erster Schritt jeder Seite: im Beispiel erfundene Daten anlegen, sonst Daten der ersten Fassung übernehmen
export async function vorbereiten() {
  await oeffnen(); if (ersatz) melde(t("speicher_fehlt"), { fehler: true, dauer: 0 });
  return istBeispiel ? (await import("./beispiel.js")).anlegen() : altdatenUebernehmen();
}

// Übernimmt Stempel, Unterschrift und Ort aus der ersten Fassung des Unterschreiben-Werkzeugs (November 2026).
async function altdatenUebernehmen() {
  try {
    if (await werte.hole("altdaten_uebernommen")) return;
    for (const [alt, neu] of [["qt_stamp", "stempel"], ["qt_sig", "unterschrift"], ["qt_place", "ort"]]) {
      const v = localStorage.getItem(alt);
      if (v && !(await werte.hole(neu))) await werte.setze(neu, v);
    }
    await werte.setze("altdaten_uebernommen", true);
  } catch { /* localStorage gesperrt: nichts zu übernehmen */ }
}

/* ---------- Sicherung und Einrichtungsdatei (gleiches Format) ---------- */
export const SICHERBARE_WERTE = ["firma", "bank", "logo", "stempel", "unterschrift", "ort", "personen", "person", "vorgaben", "bausteine", "groessen"];
const ART = "queentours-sicherung";

export async function sicherungErstellen() {
  const w = {};
  for (const k of SICHERBARE_WERTE) { const v = await werte.hole(k); if (v !== null) w[k] = v; }
  return { art: ART, fassung: 1, erstellt: new Date().toISOString(), werte: w, kunden: await kunden.alle(), rechnungen: await rechnungen.alle() };
}

export function sicherungPruefen(d) {
  if (!d || d.art !== ART || typeof d.werte !== "object") throw new Hinweis("keine_sicherung");
  if (d.fassung > 1) throw new Hinweis("sicherung_neuer");
  return d;
}

// Mischt eine Sicherung ein. Vorhandene Einträge bleiben, neuere Fassungen gewinnen, nichts wird gelöscht.
export async function sicherungEinspielen(d) {
  sicherungPruefen(d);
  const erg = { werte: 0, kundenNeu: 0, kundenGeaendert: 0, rechnungenNeu: 0, rechnungenGeaendert: 0 };
  for (const k of SICHERBARE_WERTE) if (d.werte[k] !== undefined && d.werte[k] !== null) { await werte.setze(k, d.werte[k]); erg.werte++; }
  for (const k of d.kunden || []) {
    const da = await kunden.hole(k.id);
    if (!da) { await kunden.setze(k); erg.kundenNeu++; }
    else if ((k.geaendert || "") > (da.geaendert || "")) { await kunden.setze(k); erg.kundenGeaendert++; }
  }
  const vorhanden = await rechnungen.alle();
  for (const r of d.rechnungen || []) {
    // gleiche Rechnung: gleiche Kennung oder, bei ausgestellten, gleiche Nummer
    const da = vorhanden.find((x) => x.id === r.id) || (r.nummer && r.status !== "entwurf" ? vorhanden.find((x) => x.status !== "entwurf" && x.nummer === r.nummer) : null);
    if (!da) { await rechnungen.setze(r); vorhanden.push(r); erg.rechnungenNeu++; }
    else if ((r.geaendert || "") > (da.geaendert || "")) { await rechnungen.setze({ ...r, id: da.id }); erg.rechnungenGeaendert++; }
  }
  return erg;
}
