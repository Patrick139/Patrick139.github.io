// Rechnungsprogramm: Einstieg und Wege. Alles bleibt im Browser.
//   zustand.js     geladene Daten und gemeinsame Helfer      kunden.js    Kundenwahl und Kundenliste
//   liste.js       alle Rechnungen, Excel, Sicherung         formular.js  Rechnung schreiben
//   ausstellen.js  prüfen und festschreiben                  beleg.js     ausgestellte Rechnung, Zahlungen, Storno
//   vorschau.js    PDF am Bildschirm                         rechnung-pdf.js  das PDF selbst        logik.js  Rechenregeln
import { $$, h, t, woerter, beiSprachwechsel, beiRueckkehr, meldeFehler, dienstStarten, uebersetze, WURZEL } from "../gemeinsam/basis.js";
import { rechnungen, vorbereiten, dauerhaftBehalten } from "../gemeinsam/daten.js";
import texte from "./texte.js";
import { z, ort, kopf, laden } from "./zustand.js";
import { zeigeListe, pdfsEinlesen } from "./liste.js";
import { zeigeKundenwahl, zeigeKunden } from "./kunden.js";
import { zeigeFormular } from "./formular.js";
import { zeigeBeleg } from "./beleg.js";

woerter(texte);

// Zeigt die Ansicht, die in der Adresse steht: #liste, #neu, #kunden, #r=Kennung
async function weg() {
  const w = location.hash.slice(1), r = w.startsWith("r=") ? z.rechnungen.find((x) => x.id === w.slice(2)) : null, vorher = z.ansicht, oben = scrollY;
  if (vorher === "liste") z.oben = oben;
  z.sichern?.(); z.beimVerlassen?.(); z.sichern = z.beimVerlassen = null;
  for (const d of $$("dialog[open]")) d.close();
  document.body.className = ""; if (w !== "neu") z.vorlage = null;
  z.ansicht = r ? "rechnung" : w === "neu" || w === "kunden" ? w : "liste";
  if (!z.firma?.name) zeigeOhneFirma();
  else if (r) { if (r.status === "entwurf") zeigeFormular(r); else zeigeBeleg(r); }
  else if (w === "neu") zeigeKundenwahl();
  else if (w === "kunden") zeigeKunden();
  else { await leereEntwuerfeWeg(); zeigeListe(); }
  scrollTo(0, z.ansicht === vorher && !r ? oben : z.ansicht === "liste" && vorher === "rechnung" ? z.oben : 0);          // zurück zur Liste: wieder dort, wo man war
}
// Ein Entwurf, in dem nichts steht, wird nicht aufgehoben
async function leereEntwuerfeWeg() {
  for (const r of z.rechnungen.filter((x) => x.status === "entwurf" && !(x.fassung > 1) && !x.beruehrt)) { await rechnungen.loesche(r.id); z.rechnungen = z.rechnungen.filter((x) => x !== r); }
}
function zeigeOhneFirma() {
  kopf();
  ort.replaceChildren(h("div.seite.schmal", {}, h("section.karte.hinweis", {}, h("h2", {}, t("firma_fehlt")), h("p", {}, t("firma_fehlt_text")),
    h("div.reihe", { style: { marginTop: "12px" } }, h("a.knopf.haupt", { href: new URL("einstellungen/?von=rechnung/", WURZEL).href }, t("zu_einstellungen")), h("a.knopf", { href: "?beispiel", id: "beispielansehen" }, t("beispiel_ansehen"))))));
}

const nachsehen = () => laden().then(weg);
addEventListener("hashchange", () => weg().catch(meldeFehler));
addEventListener("visibilitychange", () => {          // beim Verlassen die letzte Eingabe sichern; beim Zurückkommen nachsehen, was ein anderes Fenster geändert hat
  if (document.hidden) z.sichern?.();
  else if (!location.hash.startsWith("#r=") && !$$("dialog[open]").length) nachsehen().catch(meldeFehler);
});
addEventListener("dragover", (e) => { if ([...e.dataTransfer.types].includes("Files")) e.preventDefault(); });
addEventListener("drop", (e) => { if (!e.dataTransfer.files.length) return; e.preventDefault(); if (z.ansicht === "liste" && z.firma?.name && !$$("dialog[open]").length) pdfsEinlesen([...e.dataTransfer.files]).catch(meldeFehler); });
beiRueckkehr(nachsehen);
beiSprachwechsel(() => weg().catch(meldeFehler));
(async () => {
  await vorbereiten(); await laden(); uebersetze(); await weg();
  document.body.dataset.bereit = "1"; dienstStarten(); dauerhaftBehalten();
})().catch(meldeFehler);
window.__rechnung = { z, laden };          // Zugang für die automatische Prüfung (tests/)
