// Ausstellen: prüfen, PDF erzeugen, festschreiben, herunterladen
import { h, t, symbol, meldeFehler, warten, fenster, ladeHerunter, kannTeilen, teile } from "../gemeinsam/basis.js";
import { rechnungen } from "../gemeinsam/daten.js";
import { fehlendeZeichen } from "../gemeinsam/pdfwerk.js";
import { gleicheNummer, pruefe, nurVolle, summen, zahlungenVon, setzeZahlungen } from "./logik.js";
import { z, mitNummer, jahrVon, jetzt, gehe, einreihen, kundeVon, rechnungenVon, vorschlag } from "./zustand.js";
import { alsDatei } from "./vorschau.js";

export const betreff = (r) => `${r.sprache === "de" ? "Rechnung" : "Invoice"} ${r.nummer}, ${(r.absender?.firma || z.firma).name}`;          // für die E-Mail beim Senden

// beheben(was): zeigt im Formular die Stelle, die noch fehlt
let laeuft = false;
export async function ausstellen(r, beheben = () => {}) {
  if (laeuft) return;          // zweimal gedrückt
  laeuft = true; warten(true);
  let neu, datei;
  try {
    z.rechnungen = (await rechnungen.alle()).map((x) => (x.id === r.id ? r : x));          // auch Rechnungen aus einem zweiten Fenster berücksichtigen
    const funde = await suche(r);
    if (funde.length) { warten(false); if (!(await zeigeFunde(funde))) { beheben(funde[0].was); return; } warten(true); }
    [neu, datei] = await festschreiben(r);
  } finally { laeuft = false; warten(false); }
  z.jahr = jahrVon(neu);
  ladeHerunter(datei, datei.name);
  history.replaceState(null, "", "#r=" + neu.id); gehe("r=" + neu.id);          // der Entwurf ist weg, „Zurück“ soll nicht mehr dorthin führen
  await zeigeFertig(neu, datei);
}

/* ---------- Vor dem Ausstellen ---------- */
async function suche(r) {
  const andere = z.rechnungen.filter((x) => x.id !== r.id && x.id !== r.berichtigt), k = kundeVon(r), erstmals = r.art !== "storno" && !(r.fassung > 1);
  if (k && !r.nummerFest && !(r.fassung > 1) && andere.some((x) => x.status !== "entwurf" && gleicheNummer(x.nummer, r.nummer))) {          // in einem anderen Fenster inzwischen vergeben
    r.nummer = vorschlag(k, r.datum, r.id); const f = document.querySelector("#f-nummer"); if (f) f.value = r.nummer;
  }
  const funde = pruefe(r, andere).filter((f) => r.art !== "storno" || f.art === "fehler").map((f) => ({ ...f, text: t("p_" + f.was) }));
  if (k && erstmals && !rechnungenVon(k).length) funde.push({ art: "hinweis", was: "erste", text: mitNummer("p_erste", r.nummer) });
  const fehlt = await fehlendeZeichen([r.kunde.name, r.kunde.adresse, r.gruppe, r.bemerkung, ...r.positionen.map((p) => p.text)].join(" ")).catch(() => []);
  if (fehlt.length) funde.push({ art: "hinweis", was: "zeichen", text: t("schriftzeichen", { z: fehlt.join(" ") }) });
  return funde.sort((a, b) => (a.art === "hinweis") - (b.art === "hinweis"));
}
function zeigeFunde(funde) {
  const schwer = funde.some((f) => f.art === "fehler");
  return fenster((zu) => [h("h2", {}, t("pruefen_titel")),
    h("ul.pruefliste", {}, funde.map((f) => h("li." + f.art, {}, f.text))),
    h("div.reihe.ende", {}, h("button.knopf" + (schwer ? ".haupt" : ""), { type: "button", id: "zurueckaendern", autofocus: true, onclick: () => zu(false) }, t("zurueck")),
      schwer ? null : h("button.knopf.haupt", { type: "button", id: "trotzdem", onclick: () => zu(true) }, t("trotzdem")))]);
}

/* ---------- Festschreiben ---------- */
// Zuerst entsteht das PDF. Scheitert es, bleibt der Entwurf unverändert.
async function festschreiben(r) {
  const { nummerFest, datumFest, faelligFest, beruehrt, berichtigt, ...inhalt } = structuredClone(r);
  const neu = { ...inhalt, positionen: nurVolle(inhalt).map(({ datumOffen, ...p }) => p), status: "ausgestellt", ausgestelltAm: jetzt(), geaendert: jetzt(), absender: structuredClone({ firma: z.firma, bank: z.bank || {} }) };
  if (neu.art === "storno") delete neu.faellig;
  const datei = await alsDatei(neu), alt = berichtigt && z.rechnungen.find((x) => x.id === berichtigt);
  if (alt) {          // an die Stelle der früheren Fassung setzen, eingegangene Zahlungen gelten weiter
    const { frueher = [], ...fassung } = alt;
    neu.id = alt.id; neu.frueher = [...frueher, fassung];
    setzeZahlungen(neu, zahlungenVon(alt), !!alt.bezahltAm && summen(neu).brutto <= summen(alt).brutto);
  }
  await rechnungen.setze(neu); einreihen(z.rechnungen, neu);
  if (alt) { await rechnungen.loesche(r.id); z.rechnungen = z.rechnungen.filter((x) => x.id !== r.id); }
  const u = neu.storniert && z.rechnungen.find((x) => x.id === neu.storniert);
  if (u) { Object.assign(u, { status: "storniert", stornoNummer: neu.nummer, geaendert: jetzt() }); await rechnungen.setze(u); }
  return [neu, datei];
}

function zeigeFertig(r, datei) {
  const senden = kannTeilen(datei);
  return fenster((zu) => h("div.erledigt", {}, h("h2", {}, mitNummer("fertig_titel", r.nummer)), h("p.leise", {}, t("fertig_text")),
    h("div.stapelknoepfe", {},
      senden ? h("button.knopf.haupt.breit", { type: "button", onclick: async () => { try { if (await teile(datei, betreff(r))) zu(); } catch (e) { meldeFehler(e); } } }, symbol("senden"), t("senden")) : null,
      h("a.knopf.breit" + (senden ? "" : ".haupt"), { href: "#liste", id: "zurliste", onclick: () => zu() }, t("zur_liste")),
      h("button.knopf.breit.rahmenlos", { type: "button", onclick: () => zu() }, t("schliessen")))));
}
