// Eine ausgestellte Rechnung: ansehen, senden, Zahlungen eintragen, berichtigen, stornieren, löschen
import { h, t, symbol, melde, meldeFehler, warten, fenster, frage, ladeHerunter, kannTeilen, teile } from "../gemeinsam/basis.js";
import { rechnungen, kenn } from "../gemeinsam/daten.js";
import { heute, plusTage, zahl, cent, zeitraum, zeitraumText, summen, stand, zahlungenVon, setzeZahlungen, rest } from "./logik.js";
import { z, ort, kopf, feld, geld, tagText, jetzt, gehe, istOffen, einreihen, kundeVon, vorschlag } from "./zustand.js";
import { neueRechnung } from "./kunden.js";
import { macheVorschau, alsDatei } from "./vorschau.js";
import { ausstellen, betreff } from "./ausstellen.js";

export const chip = (r) => { const s = stand(r); return h("span.stand." + s, {}, t("st_" + (s === "offen" && zahlungenVon(r).length ? "teil" : s))); };
const speichere = async (r) => { r.geaendert = jetzt(); await rechnungen.setze(r); einreihen(z.rechnungen, r); gehe("r=" + r.id); };

export function zeigeBeleg(r) {
  kopf(true);
  const vorschau = macheVorschau(); z.beimVerlassen = () => vorschau.zu();
  const s = summen(r), storno = r.art === "storno", gilt = r.status === "ausgestellt", bezahlt = zahlungenVon(r), offen = rest(r), zeile = (n, w) => (w ? [h("dt", {}, n), h("dd", {}, w)] : []);
  const mitPdf = (q, tun) => async () => { warten(true); try { const d = await alsDatei(q); warten(false); await tun(d); } catch (e) { meldeFehler(e); } finally { warten(false); } }, speicherePdf = (q) => mitPdf(q, (d) => ladeHerunter(d, d.name));
  const teilbar = kannTeilen(new File([new Uint8Array(4)], "x.pdf", { type: "application/pdf" }));
  const weg = (id, zeichen, tun, name = id) => h("button", { type: "button", id, onclick: () => tun(r).catch(meldeFehler) }, symbol(zeichen), h("span", {}, h("strong", {}, t(name)), h("small", {}, t(id + "_kurz"))));
  const alsVorlage = () => { const k = kundeVon(r); if (k) { neueRechnung(k, r).catch(meldeFehler); return; } z.vorlage = r; gehe("neu"); };          // Kunde inzwischen gelöscht: zuerst einen wählen
  const [von, bis] = zeitraum(r);
  ort.replaceChildren(h("div.zweispalter", {},
    h("div.formular", {},
      h("section.karte", {}, h("div.kopfzeilchen", {}, h("h1", {}, r.nummer), chip(r)),
        h("dl.angaben", {}, zeile(t("kunde"), r.kunde.name), zeile(t("gruppe"), r.gruppe), zeile(t("zeitraum"), zeitraumText(von, bis, "de")), zeile(t("datum"), tagText(r.datum)), storno ? [] : zeile(t("faellig"), tagText(r.faellig)),
          zeile(t("gesamt"), h("strong.zahl", {}, "EUR " + geld((storno ? -1 : 1) * s.brutto))),
          bezahlt.length ? zeile(t("eingegangen"), [bezahlt.map((q) => h("div.zahl", {}, `EUR ${geld(q.betrag)} (${tagText(q.tag)})`)),
            istOffen(r) && offen > 0 ? h("strong.zahl.dringend", {}, `${t("noch_offen")}: EUR ${geld(offen)}`) : r.bezahltAm && offen ? h("span.leise", {}, `${t("differenz")}: EUR ${geld(-offen)}`) : null]) : [],
          zeile(t("steuerhinweis"), r.steuer?.art === "text" ? r.steuer.text : t("steuer_" + (r.steuer?.art || "offen"))),
          r.stornoNummer ? zeile(t("st_storniert"), t("ersetzt_von", { nr: r.stornoNummer })) : [])),
      h("section.karte", {}, h("div.aktionen", {},
        teilbar ? h("button.knopf.haupt", { type: "button", id: "senden", onclick: mitPdf(r, (d) => teile(d, betreff(r))) }, symbol("senden"), t("senden")) : null,
        h("button.knopf" + (teilbar ? "" : ".haupt"), { type: "button", id: "pdf", onclick: speicherePdf(r) }, symbol("sichern"), t("pdf")),
        !storno && gilt ? h("button.knopf", { type: "button", id: "bezahlt", onclick: () => zahlung(r).catch(meldeFehler) }, symbol("hakerl"), t(r.bezahltAm ? "bezahlt_aendern" : bezahlt.length ? "bezahlt_weitere" : "bezahlt")) : null,
        storno ? null : h("button.knopf", { type: "button", id: "vorlage", onclick: alsVorlage }, symbol("kopie"), t("vorlage")))),
      gilt ? h("details.karte.mehr", { id: "korrigieren" }, h("summary", {}, h("h2", {}, t("falsch"))), h("div.wege", {},
        storno ? null : [weg("berichtigen", "stift", berichtigen), weg("stornieren", "weg", stornieren)],
        weg("loeschen", "korb", loeschen, r.frueher?.length ? "loeschen_fassung" : "loeschen"))) : null,
      r.frueher?.length ? h("section.karte.felder", {}, h("h2", {}, t("fruehere")), r.frueher.map((f) => h("div.reihe", {}, h("span", {}, `${t("fassung", { n: f.fassung || 1 })}, ${tagText(f.datum)}, EUR ${geld(summen(f).brutto)}`), h("button.knopf.eng.rahmenlos", { type: "button", onclick: speicherePdf(f) }, t("pdf"))))) : null),
    vorschau.feld));
  vorschau.zeichne(r);
}

/* ---------- Zahlungen ---------- */
// Ist die Rechnung schon bezahlt, lässt sich die letzte Zahlung ändern. Sonst kommt eine neue dazu.
async function zahlung(r) {
  const alle = zahlungenVon(r), bisher = r.bezahltAm ? alle.slice(0, -1) : alle, soll = cent(summen(r).brutto - bisher.reduce((s, q) => s + q.betrag, 0));
  const a = r.bezahltAm ? { ...alle[alle.length - 1] } : { tag: heute(), betrag: soll };
  let kommtNoch = false, gewaehlt = false, getippt = !r.bezahltAm;          // fehlt etwas: Bankspesen, oder kommt der Rest noch? Kleine Beträge sind meist Bankspesen.
  const erg = await fenster((zu) => {
    const unterschied = h("div.felder", { "aria-live": "polite" });
    const wahl = (wert, text) => h("label.haken", {}, h("input", { type: "radio", name: "rest", id: wert ? "z-rest" : "z-spesen", checked: kommtNoch === wert, onchange: () => { kommtNoch = wert; gewaehlt = true; } }), text);
    const zeig = () => {
      const n = a.betrag, fehlt = n === null ? 0 : cent(soll - n); if (getippt && !gewaehlt) kommtNoch = fehlt > Math.min(100, soll * .05);
      unterschied.replaceChildren(...(fehlt ? [h("p.leise", {}, `${t("differenz")}: EUR ${geld(-fehlt)}`), ...(fehlt > 0 ? [h("div", {}, wahl(false, t("rest_spesen")), wahl(true, t("rest_kommt")))] : [])] : []));
    };
    zeig();
    const betragsfeld = h("input.zahl", { id: "z-betrag", inputmode: "decimal", required: true, value: geld(a.betrag), oninput: (e) => { a.betrag = zahl(e.target.value) || null; getippt = true; e.target.setCustomValidity(a.betrag === null ? t("ungueltig") : ""); zeig(); } });
    return h("form.felder", { onsubmit: (e) => { e.preventDefault(); zu("ok"); } }, h("h2", {}, `${t("bezahlt")}: ${r.nummer}`),
      bisher.length ? h("p.leise", {}, `${t("bisher")}: `, bisher.map((q) => `EUR ${geld(q.betrag)} (${tagText(q.tag)})`).join(", ")) : null,
      h("div.raster", {}, feld(t("bezahlt_am"), h("input", { type: "date", id: "z-tag", required: true, value: a.tag, onchange: (e) => { a.tag = e.target.value; } })), feld(t("eingelangt"), betragsfeld)), unterschied,
      h("div.reihe.ende", {}, alle.length ? h("button.knopf.gefahr.rahmenlos", { type: "button", id: "z-weg", style: { marginRight: "auto" }, onclick: () => zu("weg") }, t("bezahlt_weg")) : null,
        h("button.knopf", { type: "button", onclick: () => zu(null) }, t("abbrechen")), h("button.knopf.haupt", { type: "submit", id: "z-ok" }, t("speichern"))));
  });
  if (!erg) return;
  if (erg === "ok") { setzeZahlungen(r, [...bisher, a], !kommtNoch); await speichere(r); return; }
  const fertig = !!r.bezahltAm; setzeZahlungen(r, [], false); await speichere(r);
  melde(t("bezahlt_geloescht"), { aktion: { name: t("rueckgaengig"), tun: () => { setzeZahlungen(r, alle, fertig); speichere(r).catch(meldeFehler); } } });
}

/* ---------- Berichtigen, stornieren, löschen ---------- */
// Die Berichtigung ist zunächst ein eigener Entwurf. Erst beim Ausstellen ersetzt sie die frühere Fassung.
async function berichtigen(r) {
  const offen = z.rechnungen.find((x) => x.berichtigt === r.id); if (offen) { gehe("r=" + offen.id); return; }
  if (!(await frage(t("berichtigen_text"), { ja: t("berichtigen"), titel: `${t("berichtigen")}: ${r.nummer}` }))) return;
  const { frueher, zahlungen, eingang, bezahltAm, absender, ausgestelltAm, ...inhalt } = structuredClone(r);
  const neu = { ...inhalt, id: kenn(), berichtigt: r.id, status: "entwurf", fassung: (r.fassung || 1) + 1, bezug: { nummer: r.nummer, datum: r.datum }, datum: heute(), frueher: [], bezahltAm: null, beruehrt: true, nummerFest: true, faelligFest: true, geaendert: jetzt() };
  if (neu.faellig < neu.datum) neu.faellig = plusTage(neu.datum, 7);
  await rechnungen.setze(neu); z.rechnungen.push(neu); gehe("r=" + neu.id);
}
async function stornieren(r) {
  if (!(await frage(t("stornieren_text"), { ja: t("stornieren"), nein: t("schliessen"), titel: `${t("stornieren")}: ${r.nummer}` }))) return;
  const { frueher, zahlungen, eingang, bezahltAm, stornoNummer, absender, ...inhalt } = structuredClone(r), tag = heute();
  const n = { ...inhalt, id: kenn(), art: "storno", status: "entwurf", fassung: 1, datum: tag, faellig: "", bezug: { nummer: r.nummer, datum: r.datum }, storniert: r.id, frueher: [], bezahltAm: null, bemerkung: "", erstellt: jetzt(), geaendert: jetzt() };
  n.nummer = vorschlag(kundeVon(r) || { muster: "{JJJJ}-{NN}" }, tag, n.id);
  await ausstellen(n);
}
// Nur für Versuche und Irrtümer: Eine Rechnung, die schon verschickt ist, wird berichtigt oder storniert.
async function loeschen(r) {
  const alt = r.frueher?.[r.frueher.length - 1];
  if (!(await frage(t(alt ? "loeschen_fassung_text" : "loeschen_text", { nr: r.nummer }), { ja: t("wirklich_loeschen"), titel: `${t(alt ? "loeschen_fassung" : "loeschen")}: ${r.nummer}` }))) return;
  if (alt) {          // die frühere Fassung gilt wieder; inzwischen eingetragene Zahlungen bleiben
    const neu = setzeZahlungen({ ...alt, frueher: r.frueher.slice(0, -1) }, zahlungenVon(r), !!(r.bezahltAm || alt.bezahltAm));
    await speichere(neu); return;
  }
  await rechnungen.loesche(r.id); z.rechnungen = z.rechnungen.filter((x) => x.id !== r.id);
  const u = r.storniert && z.rechnungen.find((x) => x.id === r.storniert);
  if (u) { u.status = "ausgestellt"; delete u.stornoNummer; u.geaendert = jetzt(); await rechnungen.setze(u); }
  gehe("liste");
}
