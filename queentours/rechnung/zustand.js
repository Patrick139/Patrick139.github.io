// Was das Rechnungsprogramm gerade geladen hat, und kleine Helfer, die mehrere Ansichten brauchen
import { h, t, sprache, kopfzeile, symbol } from "../gemeinsam/basis.js";
import { werte, kunden, rechnungen } from "../gemeinsam/daten.js";
import { betrag, datumText, heute, naechsteNummer, stand } from "./logik.js";

const VORGABEN = { sprache: "en", ziel: 7, steuer: { art: "", satz: 20, text: "" }, spesen: false, stempel: true };
export const z = {
  firma: null, bank: null, logo: null, stempel: null, personen: [], person: null, vorgaben: VORGABEN, kunden: [], rechnungen: [],
  ansicht: "", oben: 0,          // gerade gezeigte Ansicht und wie weit die Liste gerollt war
  jahr: null, suche: "",         // Auswahl in der Liste
  vorlage: null,                 // Rechnung, deren Inhalt eine neue übernehmen soll
  beimVerlassen: null            // räumt die gezeigte Ansicht auf (letzte Eingabe sichern, Vorschau beenden)
};
export const ort = document.querySelector("#ansicht");

export async function laden() {
  const v = await Promise.all(["firma", "bank", "logo", "stempel", "personen", "person", "vorgaben"].map((k) => werte.hole(k)));
  [z.firma, z.bank, z.logo, z.stempel] = v;
  z.personen = v[4] || []; z.person = v[5]; z.vorgaben = { ...VORGABEN, ...(v[6] || {}) };
  z.kunden = await kunden.alle(); z.rechnungen = await rechnungen.alle();
}
// Wechselt die Ansicht. Der Weg steht in der Adresse hinter „#“, damit „Zurück“ funktioniert.
export function gehe(weg) { if (location.hash === "#" + weg) dispatchEvent(new Event("hashchange")); else location.hash = weg; }

/* ---------- Bausteine der Ansichten ---------- */
export function kopf(unter) {
  kopfzeile(unter ? { mitte: [h("a.knopf.rahmenlos.eng", { href: "#liste", id: "zurueck" }, symbol("zurueck"), t("zur_liste"))] } : { titel: "titel" });
  document.title = "Queen Tours – " + t("titel");
}
export const reiter = (aktiv) => h("nav.reiter", {}, ["rechnungen", "kunden"].map((n) => h("a", { href: n === "kunden" ? "#kunden" : "#liste", "aria-current": n === aktiv ? "page" : null }, t("reiter_" + n))));
export const feld = (name, eingabe, hilfe) => h("label.feld", {}, h("span", {}, name), eingabe, hilfe ? h("small", {}, hilfe) : null);
export const auswahl = (paare, wert, bei, art = {}) => h("select", { ...art, onchange: (e) => bei(e.target.value) }, paare.map(([w, n]) => h("option", { value: w, selected: w === (wert ?? "") }, n)));
// Text, in dem die Rechnungsnummer nicht am Bindestrich umbricht
export const mitNummer = (name, nr) => t(name, { nr: "\u0001" }).split("\u0001").flatMap((x, i) => (i ? [h("span.ganz", {}, nr), x] : [x]));
export const schreibweise = () => (sprache() === "de" ? "de" : "en");          // Zahlen am Bildschirm: 1.234,50 oder 1,234.50
export const geld = (n) => betrag(n, schreibweise());
export const tagText = (iso) => datumText(iso, "de");
export const jetzt = () => new Date().toISOString();

/* ---------- Rechnungen und Kunden ---------- */
export const jahrVon = (r) => (r.datum || "").slice(0, 4);
export const ausgestellt = () => z.rechnungen.filter((r) => r.status !== "entwurf");
export const istOffen = (r) => ["offen", "ueberfaellig"].includes(stand(r));
export const kundeVon = (r) => z.kunden.find((k) => k.id === r.kundeId);
export const einreihen = (liste, neu) => { const i = liste.findIndex((x) => x.id === neu.id); if (i < 0) liste.push(neu); else liste[i] = neu; };
export const nachDatum = (a, b) => a.datum.localeCompare(b.datum) || a.nummer.localeCompare(b.nummer, undefined, { numeric: true });
export const rechnungenVon = (k) => ausgestellt().filter((r) => r.kundeId === k.id).sort(nachDatum);
export function vorschlag(k, datum, ausser) {          // nächste freie Nummer nach dem Muster des Kunden
  return naechsteNummer(k.muster || "{JJJJ}-{NN}", datum || heute(), ausgestellt().filter((r) => r.id !== ausser).map((r) => r.nummer), k.zuletzt);
}
export function person(id) {          // Ansprechperson auf der Rechnung
  const p = z.personen.find((x) => x.id === id) || z.personen.find((x) => x.id === z.person) || z.personen[0];
  return p ? { id: p.id, name: p.name, tel: p.tel, email: p.email } : {};
}
