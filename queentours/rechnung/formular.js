// Das Formular für eine Rechnung, die noch nicht ausgestellt ist. Jede Eingabe wird kurz darauf gespeichert.
import { $, $$, h, t, symbol, melde, meldeFehler, frage, verzoegert, textfelderAnpassen } from "../gemeinsam/basis.js";
import { rechnungen, kenn } from "../gemeinsam/daten.js";
import { heute, plusTage, zahl, menge, zeilenSumme, summen, nurVolle, ausTabelle } from "./logik.js";
import { VORLAGEN } from "./texte.js";
import { z, ort, kopf, feld, auswahl, geld, tagText, jetzt, gehe, schreibweise, ausgestellt, kundeVon, rechnungenVon, vorschlag, person } from "./zustand.js";
import { kundeBearbeiten, kundenBild } from "./kunden.js";
import { macheVorschau } from "./vorschau.js";
import { ausstellen } from "./ausstellen.js";

const leererPosten = (text = "") => ({ text, von: "", bis: "", pax: 1, stay: 1, preis: null });
// Vorschläge für Positionen: was in dieser Sprache schon öfter auf Rechnungen stand, dahinter die festen
function haeufige(sp) {
  const zaehler = new Map();
  for (const r of ausgestellt()) if (r.sprache === sp && r.art !== "storno") for (const p of r.positionen) {
    const s = (p.text || "").replace(/\b\d{6}\S*/g, "").replace(/\s+/g, " ").trim();          // ohne Gruppencode
    if (s && s.length <= 70) zaehler.set(s, (zaehler.get(s) || 0) + 1);
  }
  const eigene = [...zaehler].filter(([, n]) => n > 1).sort((a, b) => b[1] - a[1]).slice(0, 4).map(([s]) => s);
  return [...new Set([...eigene, ...VORLAGEN[sp]])].slice(0, 7);
}
// Wo sich ein Hinweis aus „Vor dem Ausstellen“ beheben lässt
const STELLEN = {
  kunde_fehlt: "#kundeaendern", adresse_fehlt: "#kundeaendern", uid_fehlt: "#kundeaendern", nummer_fehlt: "#f-nummer", nummer_doppelt: "#f-nummer", erste: "#f-nummer", datum_fehlt: "#f-datum",
  faellig_vor_datum: "#f-faellig", zeitraum_fehlt: "#f-von", zeitraum_verkehrt: "#f-bis", steuer_offen: "#f-steuer", positionen_fehlen: "#p0-text", summe_null: "#p0-preis"
};
let zuletzt = null;          // zuletzt gezeigter Entwurf; beim Sprachwechsel bleibt offen, was aufgeklappt war

export function zeigeFormular(r) {
  const berichtigung = r.fassung > 1, kunde = () => kundeVon(r), ziel = () => kunde()?.ziel ?? z.vorgaben.ziel;
  const nochDa = zuletzt === r.id && $("#rechnungsdaten", ort), offene = new Set($$("details[open]", ort).map((d) => d.id)), auf = (id, vorgabe) => (nochDa ? offene.has(id) : vorgabe);
  kopf(true); document.body.className = "formular-offen";

  /* ---------- Was seit dem letzten Mal anders ist ---------- */
  if (!r.steuer.art && z.vorgaben.steuer.art) r.steuer = structuredClone(z.vorgaben.steuer);          // inzwischen in den Einstellungen festgelegt
  if (!r.datumFest && r.datum !== heute()) { r.datum = heute(); if (!r.faelligFest) r.faellig = plusTage(r.datum, ziel()); }          // ein liegen gebliebener Entwurf bekommt das heutige Datum
  if (!r.nummerFest && !berichtigung && kunde()) r.nummer = vorschlag(kunde(), r.datum, r.id);

  /* ---------- Speichern, Summe, Vorschau ---------- */
  const speichereBald = verzoegert(() => { r.geaendert = jetzt(); rechnungen.setze(r).catch(meldeFehler); }, 350), vorschau = macheVorschau();
  z.sichern = () => { if (speichereBald.offen()) speichereBald.sofort(); };
  z.beimVerlassen = () => vorschau.zu();
  const gesamt = h("b.zahl"), kurzNummer = h("strong"), kurzRest = h("span.leise.klein");
  const zeigeStand = () => {
    gesamt.textContent = "EUR " + geld(summen(r).brutto); kurzNummer.textContent = r.nummer || t("ohne_nummer");
    kurzRest.textContent = [r.datum && tagText(r.datum), r.faellig && t("kurz_faellig", { datum: tagText(r.faellig) }), r.sprache === "de" ? "Deutsch" : "English"].filter(Boolean).join(", ");
  };
  const geaendert = () => { r.beruehrt = true; speichereBald(); zeigeStand(); vorschau.bald(r); };

  /* ---------- Rechnung und Reise ---------- */
  const nummer = h("input", { id: "f-nummer", value: r.nummer, spellcheck: false, autocapitalize: "off", disabled: berichtigung, oninput: (e) => { r.nummer = e.target.value.trim(); r.nummerFest = true; geaendert(); } });
  const neueNummer = () => { if (!r.nummerFest && !berichtigung && kunde()) { r.nummer = vorschlag(kunde(), r.datum, r.id); nummer.value = r.nummer; } };
  const datumsfeld = (name, danach, art = {}) => h("input", { type: "date", id: "f-" + name, value: r[name] || "", ...art, onchange: (e) => { r[name] = e.target.value; danach?.(); geaendert(); } });
  const faellig = datumsfeld("faellig", () => { r.faelligFest = true; }, { min: r.datum || "" });
  const datum = datumsfeld("datum", () => { r.datumFest = true; neueNummer(); faellig.min = r.datum; if (r.datum && !r.faelligFest) { r.faellig = plusTage(r.datum, ziel()); faellig.value = r.faellig; } });
  const bis = datumsfeld("bis", null, { min: r.von || "" });
  const von = datumsfeld("von", () => { bis.min = r.von; if (r.von && (!r.bis || r.bis < r.von)) { r.bis = r.von; bis.value = r.bis; } });
  const sprachwahl = h("div.segment", {}, [["en", "English"], ["de", "Deutsch"]].map(([w, n]) => h("button", { type: "button", "aria-pressed": String(r.sprache === w), onclick: (e) => {
    const andere = VORLAGEN[r.sprache]; r.sprache = w;
    for (const b of $$("button", e.target.parentNode)) b.setAttribute("aria-pressed", String(b === e.target));
    for (const p of r.positionen) { const i = andere.indexOf(p.text); if (i >= 0) p.text = VORLAGEN[w][i]; }          // feste Vorschläge mit übersetzen
    zeichnePosten(); zeigeVorlagen(); geaendert();
  } }, n)));

  /* ---------- Positionen ---------- */
  const posten = h("div"), mitDatum = new WeakSet();
  function zahlenfeld(p, name, id, summe) {
    const zeig = () => (p[name] === null || p[name] === undefined ? "" : name === "preis" ? geld(p[name]) : menge(p[name], schreibweise()));
    return h("input.zahl", { inputmode: "decimal", enterkeyhint: "next", id, value: zeig(), "aria-label": name === "preis" ? t("preis") : name === "pax" ? "Pax" : "Stay",
      onfocus: (e) => { e.target.value = p[name] === null || p[name] === undefined ? "" : String(p[name]).replace(".", schreibweise() === "de" ? "," : "."); e.target.select(); },
      oninput: (e) => { p[name] = zahl(e.target.value); e.target.setCustomValidity(p[name] === null && e.target.value.trim() ? t("ungueltig") : ""); summe(); geaendert(); },
      onblur: (e) => { if (p[name] === null && name !== "preis") p[name] = 1; if (e.target.validity.valid) e.target.value = zeig(); else e.target.reportValidity(); summe(); zeigeStand(); vorschau.bald(r); },
      onkeydown: (e) => {          // Eingabetaste: ins nächste Feld, nach dem letzten Preis eine neue Position
        if (e.key !== "Enter" || e.isComposing) return; e.preventDefault();
        const alle = $$("textarea, input.zahl", posten), naechstes = alle[alle.indexOf(e.target) + 1]; if (naechstes) naechstes.focus(); else dazu();
      } });
  }
  function zeile(p, i) {
    const betragsfeld = h("span.zahl"), summe = () => { betragsfeld.textContent = geld(zeilenSumme(p)); }; summe();
    const ausExcel = (e) => {
      const l = ausTabelle(e.clipboardData.getData("text/plain")); if (!l) return; e.preventDefault();
      const ersetzt = !(p.text || "").trim() || p.preis === null; r.positionen.splice(ersetzt ? i : i + 1, ersetzt ? 1 : 0, ...l.map((q) => ({ von: "", bis: "", ...q })));
      zeichnePosten(); geaendert(); melde(t("eingefuegt", { n: l.length }));
    };
    const ende = h("input", { type: "date", id: `p${i}-bis`, value: p.bis || "", min: p.von || "", "aria-label": t("bis"), onchange: (e) => { p.bis = e.target.value; geaendert(); } });
    const anfang = h("input", { type: "date", id: `p${i}-von`, value: p.von || "", "aria-label": t("von"), onchange: (e) => { p.von = ende.min = e.target.value; if (p.von && (!p.bis || p.bis < p.von)) { p.bis = p.von; ende.value = p.bis; } geaendert(); } });
    return h("div.posten", {},
      h("div.was", {}, h("textarea", { rows: 1, value: p.text || "", id: `p${i}-text`, "aria-label": t("was"), oninput: (e) => { p.text = e.target.value; geaendert(); }, onpaste: ausExcel })),
      h("div", {}, h("span.beschriftung", {}, "Pax"), zahlenfeld(p, "pax", `p${i}-pax`, summe)), h("div", {}, h("span.beschriftung", {}, "Stay"), zahlenfeld(p, "stay", `p${i}-stay`, summe)), h("div", {}, h("span.beschriftung", {}, t("preis")), zahlenfeld(p, "preis", `p${i}-preis`, summe)),
      h("button.weg", { type: "button", "aria-label": t("posten_weg"), title: t("posten_weg"), onclick: () => entferne(i) }, symbol("weg")),
      h("div.datumszeile", {}, p.von || p.bis || mitDatum.has(p) ? [anfang, "–", ende] : h("button.marke", { type: "button", onclick: () => { mitDatum.add(p); zeichnePosten(); $(`#p${i}-von`).focus(); } }, t("mit_datum"))),
      h("div.zwischensumme", {}, betragsfeld));
  }
  function zeichnePosten(fokus = -1) {
    posten.replaceChildren(...r.positionen.map(zeile)); textfelderAnpassen(posten);
    if (fokus >= 0) { const f = $(`#p${fokus}-text`); f.focus(); f.select(); }
  }
  function dazu(text = "") {
    const l = r.positionen[r.positionen.length - 1];
    if (text && l && !(l.text || "").trim() && l.preis === null) l.text = text; else r.positionen.push(leererPosten(text));
    zeichnePosten(text ? -1 : r.positionen.length - 1); geaendert();
    if (text) $(`#p${r.positionen.length - 1}-pax`).focus();
  }
  function entferne(i) {
    const [p] = r.positionen.splice(i, 1); if (!r.positionen.length) r.positionen.push(leererPosten());
    zeichnePosten(); geaendert();
    if (!(p.text || "").trim() && !p.preis) return;
    melde(t("posten_geloescht"), { aktion: { name: t("rueckgaengig"), tun: () => { if (!nurVolle(r).length) r.positionen = []; r.positionen.splice(i, 0, p); zeichnePosten(); geaendert(); } } });
  }
  const vorlagen = h("div.marken", { id: "vorlagen" }), zeigeVorlagen = () => vorlagen.replaceChildren(...haeufige(r.sprache).map((v) => h("button.marke", { type: "button", onclick: () => dazu(v) }, v)));

  /* ---------- Weitere Angaben ---------- */
  const haken = (name, text, vorgabe) => h("label.haken", {}, h("input", { type: "checkbox", id: "f-" + name, checked: r[name] ?? vorgabe, onchange: (e) => { r[name] = e.target.checked; geaendert(); } }), text);
  const steuerMehr = h("div"), steuerFelder = () => steuerMehr.replaceChildren(...(
    r.steuer.art === "satz" ? [feld(t("satz"), h("input", { type: "number", id: "f-satz", min: 0, max: 30, step: "0.1", value: r.steuer.satz ?? 20, oninput: (e) => { r.steuer.satz = Number(e.target.value) || 0; geaendert(); } }))]
      : r.steuer.art === "text" ? [feld(t("steuer_text"), h("textarea", { value: r.steuer.text || "", oninput: (e) => { r.steuer.text = e.target.value; geaendert(); } }))] : []));
  const bemerkung = h("textarea", { rows: 2, id: "f-bemerkung", value: r.bemerkung || "", placeholder: t("bemerkung_platz"), oninput: (e) => { r.bemerkung = e.target.value; geaendert(); } });
  const frueher = kunde() && rechnungenVon(kunde()).filter((x) => (x.bemerkung || "").trim()).pop()?.bemerkung.trim();
  const wieZuletzt = frueher && !(r.bemerkung || "").trim() ? h("button.marke", { type: "button", id: "wiezuletzt", title: frueher, onclick: () => { r.bemerkung = bemerkung.value = frueher; wieZuletzt.remove(); textfelderAnpassen(ort); geaendert(); } }, `${t("wie_zuletzt")}: ${frueher.replace(/\s+/g, " ")}`) : null;

  /* ---------- Seite ---------- */
  const aendereKunde = async () => {
    const n = await kundeBearbeiten(kunde() || { id: r.kundeId || kenn(), ...r.kunde, muster: "{JJJJ}-{NN}", zuletzt: "", sprache: r.sprache, ziel: 7 }); if (!n?.id) return;
    r.kundeId = n.id; r.kunde = kundenBild(n); r.beruehrt = true; await rechnungen.setze(r); gehe("r=" + r.id);
  };
  const loescheEntwurf = async () => {
    if (!(await frage(t("entwurf_weg_frage"), { ja: t("wirklich_loeschen") }))) return;
    speichereBald.weg(); await rechnungen.loesche(r.id); z.rechnungen = z.rechnungen.filter((x) => x.id !== r.id); gehe(r.berichtigt ? "r=" + r.berichtigt : "liste");
  };
  const umschalter = h("button.knopf.nurklein", { type: "button", id: "umschalten", onclick: () => zeigeTeil(document.body.className !== "vorschau-offen") });
  const zeigeTeil = (pdf) => {          // am Handy: entweder das Formular oder das PDF
    document.body.className = pdf ? "vorschau-offen" : "formular-offen"; umschalter.replaceChildren(symbol(pdf ? "stift" : "auge"), h("span", {}, t(pdf ? "formular" : "vorschau")));
  };
  const beheben = (was) => {
    const ohne = r.positionen.findIndex((p) => (was === "text_fehlt" ? p.preis && !(p.text || "").trim() : (p.text || "").trim() && (p.preis === null || p.preis === undefined)));
    const e = $(was === "text_fehlt" ? `#p${ohne}-text` : was === "preis_fehlt" ? `#p${ohne}-preis` : STELLEN[was]); if (!e) return;
    zeigeTeil(false); const zu = e.closest("details"); if (zu) zu.open = true;
    e.scrollIntoView({ block: "center" }); e.focus({ preventScroll: true });
  };
  zeigeTeil(false);
  ort.replaceChildren(
    h("h1.unsichtbar", {}, t("neu")),
    h("div.zweispalter", {},
      h("div.formular", {},
        berichtigung ? h("section.karte.hinweis", {}, h("h2", {}, `${t("berichtigen")}: ${r.nummer}`), h("p", {}, t("berichtigen_text"))) : null,
        h("section.karte", {},
          h("div.kopfzeilchen", {}, h("h2", {}, t("kunde")), h("button.knopf.eng.rahmenlos", { type: "button", id: "kundeaendern", onclick: aendereKunde }, t("aendern"))),
          h("strong", {}, r.kunde.name), h("p.anschrift.leise", {}, [r.kunde.adresse, r.kunde.tel, r.kunde.uid].filter(Boolean).join("\n"))),
        // Nummer und Datum stehen schon richtig da. Nur bei der ersten Rechnung an einen Kunden soll man sie gleich prüfen.
        h("details.karte.mehr", { id: "rechnungsdaten", open: auf("rechnungsdaten", !berichtigung && !!kunde() && !rechnungenVon(kunde()).length) }, h("summary", {}, h("h2", {}, t("rechnungsdaten")), kurzNummer, kurzRest),
          h("div.raster.dicht", {}, feld(t("nummer"), nummer), feld(t("datum"), datum), feld(t("faellig"), faellig), h("div.feld", {}, h("span", {}, t("rsprache")), sprachwahl),
            z.personen.length > 1 ? feld(t("aussteller"), auswahl(z.personen.map((p) => [p.id, p.name]), r.aussteller.id, (w) => { r.aussteller = person(w); geaendert(); }, { id: "f-aussteller" })) : null)),
        h("section.karte.felder", {}, h("h2", {}, t("reise")),
          feld(t("gruppe"), h("textarea", { rows: 1, id: "f-gruppe", value: r.gruppe, placeholder: t("gruppe_platz"), oninput: (e) => { r.gruppe = e.target.value; geaendert(); } })),
          h("div.raster.dicht", {}, feld(t("von"), von), feld(t("bis"), bis))),
        h("section.karte", {}, h("h2", { style: { marginBottom: "10px" } }, t("posten")),
          h("div.postenkopf", { "aria-hidden": "true" }, h("span", {}, t("was")), h("span", {}, "Pax"), h("span", {}, "Stay"), h("span", {}, t("preis")), h("span", {}, "")), posten,
          h("button.knopf.eng", { type: "button", id: "postendazu", style: { marginTop: "4px" }, onclick: () => dazu() }, symbol("plus"), t("posten_dazu")),
          h("p.leise.klein", { style: { margin: "14px 0 6px" } }, t("haeufig")), vorlagen, h("p.leise.klein.nurmaus", { style: { marginTop: "10px" } }, t("excel_tipp"))),
        h("details.karte.mehr", { id: "weiteres", open: auf("weiteres", !!(r.bemerkung || "").trim()) }, h("summary", {}, h("h2", {}, t("weiteres")), h("span.leise.klein", {}, t("weiteres_text"))),
          h("div.felder", {},
            feld(t("steuer"), auswahl(["", "marge", "reverse", "satz", "text"].map((a) => [a, t("steuer_" + (a || "offen"))]), r.steuer.art, (w) => { r.steuer.art = w; steuerFelder(); geaendert(); }, { id: "f-steuer" }), t("steuer_hilfe")), steuerMehr,
            feld(t("bemerkung"), bemerkung), wieZuletzt,
            h("div", {}, haken("stempel", t("mit_stempel"), true), haken("spesen", t("mit_spesen"), false)))),
        h("div.reihe", {}, h("button.knopf.rahmenlos.gefahr.eng", { type: "button", id: "entwurfweg", onclick: loescheEntwurf }, symbol("korb"), t("entwurf_weg")), h("span.leise.klein", {}, t("entwurf_gespeichert")))),
      vorschau.feld),
    h("div.fussleiste", {}, h("div.gesamt", {}, h("small", {}, t("gesamt")), gesamt), umschalter,
      h("button.knopf.haupt", { type: "button", id: "ausstellen", onclick: () => { speichereBald.sofort(); ausstellen(r, beheben).catch(meldeFehler); } }, h("span.langform", {}, t("ausstellen")), h("span.kurzform", {}, t("ausstellen_kurz")))));
  zuletzt = r.id;
  zeigeVorlagen(); zeichnePosten(); steuerFelder(); zeigeStand(); textfelderAnpassen(ort); vorschau.zeichne(r);
}
