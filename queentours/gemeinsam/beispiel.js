// Erfundene Firma, Kunden, Rechnungen und ein Hotelvertrag zum Ansehen (Adresse mit „?beispiel“). Nichts davon gibt es wirklich.
import { werte, kunden, rechnungen } from "./daten.js";
import { leinwand } from "./bilder.js";
import { pdfSchreiber } from "./pdfwerk.js";
import { heute, plusTage, datumText, betrag } from "../rechnung/logik.js";

const FIRMA = { name: "Sample Travel GmbH", strasse: "Musterstraße 1", plzOrt: "1010 Wien", land: "Austria", uid: "ATU00000000", fn: "FN 000000 a", gericht: "Handelsgericht Wien", email: "office@example.com", web: "" };
const BANK = { inhaber: FIRMA.name, institut: "Musterbank", iban: "AT61 1904 3002 3457 3201", bic: "MUSTATWW" };      // öffentliches Beispiel der österreichischen Banken
const PERSON = { id: "p1", name: "Mina Muster", tel: "+43 1 000 0000", email: "mina@example.com" };
const STEUER = { art: "text", satz: 20, text: "Sample tax note. The tax adviser provides the wording." };
const KUNDEN = [
  { id: "k1", name: "Sample Tour Co., Ltd.", adresse: "12F, 100 Sample-ro\nJung-gu, Seoul, Korea", tel: "+82 2 000 0000", kurz: "ST" },
  { id: "k2", name: "Example Holidays Inc.", adresse: "5F, 20 Example-daero\nHaeundae-gu, Busan, Korea", tel: "+82 51 000 0000", kurz: "EH" }
];
const kurzTag = (iso) => iso.slice(2).replace(/-/g, "");

export async function anlegen() {
  if (await werte.hole("beispiel")) return;
  const tag = heute(), zeit = new Date().toISOString(), { stempel, unterschrift } = await bilder();
  for (const [k, v] of Object.entries({ firma: FIRMA, bank: BANK, personen: [PERSON], person: PERSON.id, stempel, unterschrift, ort: "Wien", vorgaben: { sprache: "en", ziel: 7, steuer: STEUER, spesen: false, stempel: true } })) await werte.setze(k, v);
  for (const { kurz, ...k } of KUNDEN) await kunden.setze({ ...k, uid: "", muster: `{JJJJ}-${kurz}-{NN}`, zuletzt: "", sprache: "en", ziel: 7, person: PERSON.id, geaendert: zeit });
  // vor wie vielen Tagen ausgestellt, laufende Nummer, Reisebeginn in Tagen, Dauer, Positionen, Zahlung
  const muster = [
    ["r1", KUNDEN[0], 3, 5, 24, 7, [["Tour fee (bus, hotel, meals, entrance fees)", 24, 1250], ["Single room supplement", 2, 280], ["Deposit received", 1, -10000]]],
    ["r2", KUNDEN[1], 20, 2, -12, 6, [["Tour fee (meals, entrance fees, guide)", 18, 640]]],
    ["r3", KUNDEN[0], 48, 4, -38, 8, [["Tour fee (bus, hotel, meals, entrance fees)", 31, 1180]], { vor: 41, abzug: 18.5 }]
  ];
  for (const [id, k, vor, nr, beginn, dauer, posten, zahlung] of muster) {
    const datum = plusTage(tag, -vor), von = plusTage(tag, beginn), bis = plusTage(von, dauer), positionen = posten.map(([text, pax, preis]) => ({ text, pax, stay: 1, preis, von: "", bis: "" }));
    await rechnungen.setze({
      id, status: "ausgestellt", art: "rechnung", fassung: 1, nummer: `${datum.slice(0, 4)}-${k.kurz}-0${nr}`, datum, faellig: plusTage(datum, 7), sprache: "en", aussteller: PERSON,
      kundeId: k.id, kunde: { name: k.name, adresse: k.adresse, tel: k.tel, uid: "" }, gruppe: `${k.kurz} ${kurzTag(von)} KE`, von, bis, positionen, steuer: STEUER, bemerkung: "", stempel: true, spesen: false,
      bezahltAm: zahlung ? plusTage(tag, -zahlung.vor) : null, ...(zahlung ? { eingang: positionen.reduce((s, p) => s + p.pax * p.preis, 0) - zahlung.abzug } : {}),
      frueher: [], absender: { firma: FIRMA, bank: BANK }, erstellt: zeit, ausgestelltAm: zeit, geaendert: zeit
    });
  }
  await werte.setze("beispiel", true);          // zuletzt, damit ein abgebrochener Aufbau beim nächsten Mal ergänzt wird
}

// Eine neue Rechnung ist im Beispiel schon ausgefüllt, damit man gleich sieht, was herauskommt.
export function ausgefuellt(kunde) {
  const von = plusTage(heute(), 60), { kurz } = KUNDEN.find((k) => k.id === kunde.id) || KUNDEN[0], posten = (text, pax, preis) => ({ text, von: "", bis: "", pax, stay: 1, preis });
  return { gruppe: `${kurz} ${kurzTag(von)} KE`, von, bis: plusTage(von, 7), positionen: [posten("Tour fee (bus, hotel, meals, entrance fees)", 20, 1150), posten("Single room supplement", 3, 290)] };
}

// Stempel und Unterschrift werden gezeichnet, damit keine echten Bilder im öffentlichen Verzeichnis liegen.
async function bilder() {
  await Promise.all([400, 600].map((w) => document.fonts.load(`${w} 40px "QT Sans"`))).catch(() => { /* dann eben mit der Ersatzschrift */ });
  const st = leinwand(900, 380), g = st.getContext("2d");
  g.strokeStyle = g.fillStyle = "#c2101f"; g.lineWidth = 11; g.strokeRect(12, 12, 876, 356); g.lineWidth = 4; g.strokeRect(32, 32, 836, 316);
  g.textAlign = "center"; g.textBaseline = "middle";
  for (const [text, y, schrift] of [["SAMPLE TRAVEL", 116, '600 88px'], ["Musterstraße 1, 1010 Wien", 206, '400 50px'], ["예시 · SAMPLE", 286, '600 56px']]) { g.font = `${schrift} "QT Sans", sans-serif`; g.fillText(text, 450, y); }
  const un = leinwand(620, 250), s = un.getContext("2d");
  s.strokeStyle = "#14131a"; s.lineWidth = 7; s.lineCap = s.lineJoin = "round"; s.beginPath(); s.moveTo(40, 170);
  for (const b of [[60, 20, 130, 20, 110, 150], [100, 230, 150, 210, 175, 140], [195, 90, 215, 110, 205, 160], [200, 200, 245, 180, 265, 130], [285, 90, 300, 120, 292, 160], [290, 195, 350, 170, 372, 110], [392, 50, 350, 40, 352, 110], [354, 205, 440, 190, 470, 140], [500, 95, 520, 150, 590, 120]]) s.bezierCurveTo(...b);
  s.stroke();
  return { stempel: st.toDataURL("image/png"), unterschrift: un.toDataURL("image/png") };
}

// Hotelvertrag auf einer Seite. Die Stelle für Stempel und Unterschrift liegt so hoch, dass man sie ohne Blättern sieht.
export async function vertrag() {
  const { PDFDocument, StandardFonts, rgb } = await pdfSchreiber(), d = await PDFDocument.create(), f = await d.embedFont(StandardFonts.Helvetica), fett = await d.embedFont(StandardFonts.HelveticaBold);
  const s = d.addPage([595.28, 841.89]), blau = rgb(.12, .3, .45), grau = rgb(.35, .35, .35), an = plusTage(heute(), 90), ab = plusTage(an, 2);
  const text = (t, x, y, { g = 11, schrift = f, farbe } = {}) => s.drawText(t, { x, y: 841.89 - y, size: g, font: schrift, color: farbe }), linie = (x1, x2, y, dicke = .7, farbe) => s.drawLine({ start: { x: x1, y: 841.89 - y }, end: { x: x2, y: 841.89 - y }, thickness: dicke, color: farbe });
  text("HOTEL ALPENBLICK", 60, 60, { g: 19, schrift: fett, farbe: blau }); text("Musterstrasse 1, 5020 Salzburg, Austria", 60, 77, { g: 10, farbe: grau }); text("SAMPLE", 481, 60, { g: 13, schrift: fett, farbe: rgb(.76, .06, .12) }); linie(60, 535, 88, 1.2, blau);
  text("Group contract", 60, 120, { g: 17, schrift: fett }); text(`Client: ${FIRMA.name}, 1010 Wien`, 60, 142); text(`Group: ST ${kurzTag(an)} KE`, 330, 142);
  const spalten = [60, 190, 300, 420];
  [["Arrival", "Departure", "Rooms", "Rate per night"], [datumText(an), datumText(ab), "12 double", `EUR ${betrag(118)}`], [datumText(an), datumText(ab), "2 single", `EUR ${betrag(96)}`]].forEach((z, i) => { z.forEach((t, k) => text(t, spalten[k], 174 + i * 22, { schrift: i ? f : fett })); linie(60, 535, 181 + i * 22, .5, rgb(.8, .8, .8)); });
  text("Breakfast, city tax and service are included.", 60, 250);
  text("Tour guide:", 60, 288); linie(124, 300, 291); text("Date:", 330, 288); linie(362, 535, 291);
  linie(60, 250, 388); linie(330, 535, 388); text("Hotel Alpenblick", 60, 402, { g: 10 }); text("Stamp and signature of the client", 330, 402, { g: 10 });
  return new File([await d.save()], "Hotel_Alpenblick.pdf", { type: "application/pdf" });
}
