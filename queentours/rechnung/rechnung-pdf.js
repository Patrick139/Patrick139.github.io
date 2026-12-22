// Setzt eine Rechnung als A4-PDF. Maße in pt, y von oben gerechnet.
import { pdfSchreiber, schrift } from "../gemeinsam/pdfwerk.js";
import { datenUrlZuBytes } from "../gemeinsam/bilder.js";
import { summen, zeilenSumme, betrag, menge, datumText, zeitraumText, zeitraum, nurVolle, ibanSchoen } from "./logik.js";

const W = {
  en: { rechnung: "Invoice", berichtigt: "Corrected invoice", storno: "Cancellation invoice", nr: "No.", datum: "Issue date", faellig: "Due date", zeitraum: "Tour period", waehrung: "Currency", von: "Supplier", an: "Customer", tel: "Tel.", uid: "VAT ID", keineUid: "VAT ID: none", gruppe: "Group code",
    leistung: "Description", pax: "Pax", stay: "Stay", preis: "Price (EUR)", summe: "Total (EUR)", netto: "Net amount", ust: "VAT {s} %", gesamt: "Total amount due", gesamtStorno: "Total credited", zahlung: "Payment details", inhaber: "Account holder", bank: "Bank", zweck: "Payment reference", spesen: "Please transfer the full amount. All bank charges are paid by the sender (OUR).",
    marge: "Margin scheme for travel agents (§ 23 Austrian VAT Act, Art. 306 VAT Directive). VAT is not shown separately.", reverse: "Reverse charge: VAT is to be accounted for by the recipient (Art. 196 VAT Directive).",
    ersetzt: "This corrected invoice replaces invoice {nr} dated {datum}.", hebtAuf: "This document cancels invoice {nr} dated {datum}.", seite: "Page {n} of {m}", fb: "Company register", kontakt: "Contact" },
  de: { rechnung: "Rechnung", berichtigt: "Berichtigte Rechnung", storno: "Stornorechnung", nr: "Nr.", datum: "Rechnungsdatum", faellig: "Fällig am", zeitraum: "Leistungszeitraum", waehrung: "Währung", von: "Leistungserbringer", an: "Rechnungsempfänger", tel: "Tel.", uid: "UID", keineUid: "UID: keine angegeben", gruppe: "Gruppencode",
    leistung: "Leistung", pax: "Pers.", stay: "Anzahl", preis: "Preis (EUR)", summe: "Gesamt (EUR)", netto: "Nettobetrag", ust: "{s} % Umsatzsteuer", gesamt: "Gesamtbetrag", gesamtStorno: "Gutgeschriebener Betrag", zahlung: "Zahlung", inhaber: "Kontoinhaber", bank: "Bank", zweck: "Verwendungszweck", spesen: "Bitte den vollen Betrag überweisen. Alle Bankspesen trägt der Auftraggeber (OUR).",
    marge: "Reiseleistungen/Sonderregelung: Margenbesteuerung nach § 23 UStG. Die Umsatzsteuer wird nicht gesondert ausgewiesen.", reverse: "Die Steuerschuld geht auf den Leistungsempfänger über (Reverse Charge, § 19 Abs. 1 UStG, Art. 196 MwStSystRL).",
    ersetzt: "Diese berichtigte Rechnung ersetzt die Rechnung {nr} vom {datum}.", hebtAuf: "Dieser Beleg hebt die Rechnung {nr} vom {datum} auf.", seite: "Seite {n} von {m}", fb: "Firmenbuch", kontakt: "Kontakt" }
};
const LAENDER = { Austria: "Österreich", Germany: "Deutschland", Italy: "Italien", "South Korea": "Südkorea", "Republic of Korea": "Republik Korea", Korea: "Korea", Switzerland: "Schweiz", "Czech Republic": "Tschechien", Hungary: "Ungarn", Croatia: "Kroatien" };
const land = (l, s) => (s === "de" ? LAENDER[l] || l : Object.keys(LAENDER).find((k) => LAENDER[k] === l) || l) || "";
const setze = (s, w) => s.replace(/\{(\w+)\}/g, (_, k) => w[k] ?? "");

export const DATENFELD = "QueenToursRechnung";       // die Angaben stecken unsichtbar im PDF, damit sich eine Rechnung daraus wiederherstellen lässt

export async function baueRechnung(r, { firma, bank, logo, stempel, spesen = false, mitStempel = true, beispiel = false }) {
  const lib = await pdfSchreiber(), { PDFDocument, rgb, PDFName, PDFHexString } = lib;
  const d = await PDFDocument.create(); d.registerFontkit(lib.schriftwerk);
  const [f, fett] = await Promise.all([schrift("Regular"), schrift("SemiBold")].map(async (b) => d.embedFont(await b, { subset: true, features: { tnum: true } })));
  const s = r.sprache === "de" ? "de" : "en", w = W[s];
  const farbe = (h) => rgb(parseInt(h.slice(1, 3), 16) / 255, parseInt(h.slice(3, 5), 16) / 255, parseInt(h.slice(5, 7), 16) / 255);
  const TINTE = farbe("#211d18"), GRAU = farbe("#6b6254"), LINIE = farbe("#ddd3c2"), ROT = farbe("#c2101f"), PAPIER = farbe("#f8f4eb");
  const B = 595.28, H = 841.89, L = 51, R = B - 51, UNTEN = H - 78;
  let blatt, y;

  const text = (t, x, yy, { g = 9.5, schriftart = f, c = TINTE, rechts = false } = {}) => { t = String(t ?? ""); if (!t) return 0; const b = schriftart.widthOfTextAtSize(t, g); blatt.drawText(t, { x: rechts ? x - b : x, y: H - yy, size: g, font: schriftart, color: c }); return b; };
  const linie = (x1, x2, yy, { d: dicke = .7, c = LINIE } = {}) => blatt.drawLine({ start: { x: x1, y: H - yy }, end: { x: x2, y: H - yy }, thickness: dicke, color: c });
  const umbrechen = (t, breite, g, schriftart = f) => {
    const aus = [];
    for (const absatz of String(t ?? "").split("\n")) {
      let z = "";
      for (const wort of absatz.split(/(?<=\s)/)) {
        if (schriftart.widthOfTextAtSize((z + wort).trimEnd(), g) <= breite) { z += wort; continue; }
        if (z.trim()) { aus.push(z.trimEnd()); z = ""; }
        let rest = wort;                                                     // sehr lange Wörter hart teilen
        while (schriftart.widthOfTextAtSize(rest.trimEnd(), g) > breite) { let n = rest.length - 1; while (n > 1 && schriftart.widthOfTextAtSize(rest.slice(0, n), g) > breite) n--; aus.push(rest.slice(0, n)); rest = rest.slice(n); }
        z = rest;
      }
      aus.push(z.trimEnd());
    }
    return aus;
  };
  const bild = async (u) => { try { return u ? await (u.startsWith("data:image/jpeg") ? d.embedJpg(datenUrlZuBytes(u)) : d.embedPng(datenUrlZuBytes(u))) : null; } catch { return null; } };
  const [bLogo, bStempel] = await Promise.all([bild(logo), bild(mitStempel ? stempel : null)]);

  /* ---------- Kopf ---------- */
  const titel = r.art === "storno" ? w.storno : r.fassung > 1 ? w.berichtigt : w.rechnung;
  blatt = d.addPage([B, H]);
  if (bLogo) { const b = Math.min(146, 54 * bLogo.width / bLogo.height); blatt.drawImage(bLogo, { x: L - 2, y: H - 38 - b * bLogo.height / bLogo.width, width: b, height: b * bLogo.height / bLogo.width }); }
  else text(firma.name, L, 66, { g: 17, schriftart: fett });
  text(titel, R, 62, { g: titel.length > 12 ? 19 : 25, schriftart: fett, rechts: true });
  text(`${w.nr} ${r.nummer || "…"}`, R, 82, { g: 12.5, schriftart: fett, c: ROT, rechts: true });

  /* ---------- Eckdaten ---------- */
  const zr = zeitraum(r), felder = [[w.datum, datumText(r.datum, s)], r.art === "storno" ? null : [w.faellig, datumText(r.faellig, s)], [w.zeitraum, zeitraumText(zr[0], zr[1], s) || "–"], [w.waehrung, "EUR"]].filter(Boolean);
  y = 112; blatt.drawRectangle({ x: L, y: H - y - 42, width: R - L, height: 42, color: PAPIER });
  const spalten = felder.length === 4 ? [0, .22, .44, .84] : [0, .3, .84];
  felder.forEach(([n, v], i) => { const x = L + 12 + (R - L - 12) * spalten[i]; text(n, x, y + 16, { g: 7.8, c: GRAU }); text(v, x, y + 31, { g: 10.3, schriftart: fett }); });
  y += 42 + 26;

  /* ---------- Parteien ---------- */
  const mitte = L + (R - L) / 2 + 8, k = r.kunde || {}, au = r.aussteller || {}, breite = (R - L) / 2 - 20;
  const partei = (x, kopf, name, zeilen) => { let yy = y; text(kopf, x, yy, { g: 7.8, c: GRAU }); yy += 15; for (const z of umbrechen(name, breite, 11, fett)) { text(z, x, yy, { g: 11, schriftart: fett }); yy += 14.5; } for (const z of zeilen.filter(Boolean).flatMap((q) => umbrechen(q, breite, 9.5))) { text(z, x, yy); yy += 13.4; } return yy; };
  const ueber10000 = summen(r).brutto > 10000;
  const y1 = partei(L, w.von, firma.name, [firma.strasse, [firma.plzOrt, land(firma.land, s)].filter(Boolean).join(", "), au.tel ? `${w.tel} ${au.tel}` : "", firma.uid ? `${w.uid}: ${firma.uid}` : "", au.name ? `${w.kontakt}: ${au.name}` : ""]);
  const y2 = partei(mitte, w.an, k.name || "…", [...String(k.adresse || "").split("\n"), k.tel ? `${w.tel} ${k.tel}` : "", k.uid ? `${w.uid}: ${k.uid}` : ueber10000 ? w.keineUid : ""]);
  y = Math.max(y1, y2) + 14;

  /* ---------- Gruppencode und Verweise ---------- */
  if ((r.gruppe || "").trim()) {
    const z = umbrechen(r.gruppe.trim(), R - L - 92, 10.3, fett);
    text(w.gruppe, L, y, { g: 9.5, c: GRAU });
    z.forEach((q, i) => text(q, L + 92, y + i * 14.2, { g: 10.3, schriftart: i ? f : fett }));
    y += z.length * 14.2 + 10;
  }
  if (r.bezug) { const t = setze(r.art === "storno" ? w.hebtAuf : w.ersetzt, { nr: r.bezug.nummer, datum: datumText(r.bezug.datum, s) }); for (const q of umbrechen(t, R - L, 9.5)) { text(q, L, y, { c: ROT }); y += 13.4; } y += 8; }

  /* ---------- Positionen ---------- */
  const X = { pax: L + 303, stay: L + 348, preis: L + 422, summe: R }, tBreite = 262;
  const tabellenkopf = () => { text(w.leistung, L, y, { g: 8.4, schriftart: fett }); for (const n of ["pax", "stay", "preis", "summe"]) text(w[n], X[n], y, { g: 8.4, schriftart: fett, rechts: true }); y += 7; linie(L, R, y, { d: 1.3, c: ROT }); y += 15; };
  const neueSeite = (mitKopf) => { blatt = d.addPage([B, H]); y = 54; text(`${titel} ${r.nummer || ""}`, L, y, { g: 9.5, schriftart: fett }); text(k.name || "", R, y, { c: GRAU, rechts: true }); y += 30; if (mitKopf) tabellenkopf(); };
  y += 4; tabellenkopf();
  const vz = r.art === "storno" ? -1 : 1, eng = nurVolle(r).length > 14;                      // lange Listen etwas dichter, das spart eine Seite
  for (const p of nurVolle(r)) {
    const zeilen = umbrechen(p.text, tBreite, 9.8), wann = p.von || p.bis ? zeitraumText(p.von, p.bis, s) : "", hoehe = zeilen.length * 13.6 + (wann ? 12.6 : 0) + 7;
    if (y + hoehe - 7 > UNTEN - 20) neueSeite(true);
    zeilen.forEach((z, i) => text(z, L, y + i * 13.6, { g: 9.8 }));
    if (wann) text(wann, L, y + zeilen.length * 13.6 - .6, { g: 8.6, c: GRAU });
    text(menge(p.pax ?? 1, s), X.pax, y, { rechts: true }); text(menge(p.stay ?? 1, s), X.stay, y, { rechts: true });
    text(betrag(vz * (p.preis || 0), s), X.preis, y, { rechts: true }); text(betrag(vz * zeilenSumme(p), s), X.summe, y, { rechts: true, schriftart: fett });
    y += hoehe - 7; linie(L, R, y - (eng ? 6.2 : 3)); y += eng ? 7.6 : 13;
  }

  /* ---------- Summe ---------- */
  const su = summen(r); if (y + 60 > UNTEN) neueSeite(false);
  y += 4;
  const zeile = (n, v) => { text(n, X.preis, y, { rechts: true, c: GRAU }); text(betrag(vz * v, s), R, y, { rechts: true }); y += 15; };
  if (su.satz || (r.steuer && r.steuer.art === "satz")) { zeile(w.netto, su.netto); zeile(setze(w.ust, { s: menge(su.satz, s) }), su.ust); y += 9; }
  blatt.drawRectangle({ x: L + 200, y: H - y - 19, width: R - L - 200, height: 34, color: PAPIER });
  text(r.art === "storno" ? w.gesamtStorno : w.gesamt, L + 212, y + 5.8, { g: 10.5, schriftart: fett }); text(`EUR ${betrag(vz * su.brutto, s)}`, R - 12, y + 7.2, { g: 15, schriftart: fett, rechts: true });
  y += 42;

  /* ---------- Steuer und Bemerkung ---------- */
  const steuer = !r.steuer ? "" : r.steuer.art === "marge" ? w.marge : r.steuer.art === "reverse" ? w.reverse : r.steuer.art === "text" ? r.steuer.text : "";
  const absatz = (t, g, c, abstand) => { if (!String(t || "").trim()) return; for (const z of umbrechen(String(t).trim(), R - L, g)) { if (y > UNTEN - 6) neueSeite(false); text(z, L, y, { g, c }); y += g * 1.42; } y += abstand; };
  absatz(steuer, 8.8, GRAU, 7); absatz(r.bemerkung, 9.8, TINTE, 8);

  /* ---------- Zahlung und Stempel ---------- */
  if (r.art !== "storno") {
    const zr2 = [[w.inhaber, bank.inhaber || firma.name], [w.bank, bank.institut], ["IBAN", ibanSchoen(bank.iban)], ["BIC / SWIFT", bank.bic], [w.zweck, r.nummer || "…"]].filter((z) => z[1]);
    const hoehe = 22 + zr2.length * 15.5 + (spesen ? 18 : 0); if (y + hoehe > UNTEN) neueSeite(false);
    y += 8; const oben = y;
    text(w.zahlung, L, y, { g: 10.5, schriftart: fett }); y += 8; linie(L, L + 300, y); y += 15;
    for (const [n, v] of zr2) { text(n, L, y, { c: GRAU }); text(v, L + 104, y, { schriftart: n === "IBAN" || n === w.zweck ? fett : f }); y += 15.5; }
    if (spesen) { for (const z of umbrechen(w.spesen, 345, 8.8)) { text(z, L, y + 2, { g: 8.8 }); y += 12.5; } }
    if (bStempel) { const b = 132, h = b * bStempel.height / bStempel.width; blatt.drawImage(bStempel, { x: R - b, y: H - oben - 4 - h, width: b, height: h }); y = Math.max(y, oben + 8 + h); }
  } else if (bStempel) { const b = 132, h = b * bStempel.height / bStempel.width; if (y + h > UNTEN) neueSeite(false); blatt.drawImage(bStempel, { x: R - b, y: H - y - h, width: b, height: h }); }

  /* ---------- Fuß ---------- */
  const seiten = d.getPages(), fuss1 = [firma.name, firma.strasse, [firma.plzOrt, land(firma.land, s)].filter(Boolean).join(", ")].filter(Boolean).join(", "), fuss2 = [firma.fn ? `${w.fb}: ${firma.fn}${firma.gericht ? ", " + firma.gericht : ""}` : "", firma.uid ? `${w.uid}: ${firma.uid}` : "", firma.email || au.email, firma.web].filter(Boolean).join("   ");
  seiten.forEach((p, i) => { blatt = p; linie(L, R, H - 58); text(fuss1, L, H - 44, { g: 7.6, c: GRAU }); text(fuss2, L, H - 33, { g: 7.6, c: GRAU }); if (seiten.length > 1) text(setze(w.seite, { n: i + 1, m: seiten.length }), R, H - 44, { g: 7.6, c: GRAU, rechts: true }); });

  if (beispiel) for (const p of seiten) p.drawText("SAMPLE", { x: 112, y: 250, size: 118, font: fett, color: ROT, opacity: .1, rotate: lib.degrees(42) });          // damit niemand das Beispiel für eine echte Rechnung hält

  d.setTitle(`${titel} ${r.nummer || ""}`.trim()); d.setAuthor(firma.name || ""); d.setSubject(k.name || ""); d.setLanguage(s); d.setCreator("Queen Tours Werkzeuge"); d.setProducer("Queen Tours Werkzeuge");
  const { frueher, zahlungen, eingang, bezahltAm, ...daten } = r;          // nur, was auf der Rechnung steht; Zahlungen gehen den Empfänger des PDFs nichts an
  if (!beispiel) d.context.lookup(d.context.trailerInfo.Info).set(PDFName.of(DATENFELD), PDFHexString.fromText(JSON.stringify(daten)));
  return d.save({ useObjectStreams: false });
}

// Rechnung aus einem mit diesem Werkzeug erstellten PDF zurückholen
export async function ausPdf(bytes, pdfOeffnen) {
  const doc = await pdfOeffnen(bytes);
  try { const c = (await doc.getMetadata()).info?.Custom, roh = c instanceof Map ? c.get(DATENFELD) : c?.[DATENFELD]; return roh ? JSON.parse(roh) : null; } finally { await doc.loadingTask.destroy(); }
}
