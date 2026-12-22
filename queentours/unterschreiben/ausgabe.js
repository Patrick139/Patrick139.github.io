// Baut das fertige PDF: das Original, darauf Stempel, Unterschrift, Text und Haken
import { bildLaden, leinwand, datenUrlZuBytes } from "../gemeinsam/bilder.js";
import { pdfOeffnen, pdfSchreiber, schrift, fehlendeZeichen, ZEILENHOEHE, GRUNDLINIE } from "../gemeinsam/pdfwerk.js";

export const BLAU = "#1f3f8f", SCHWARZ = "#111111", farbwert = (o) => (o.farbe === "blau" ? BLAU : SCHWARZ);
export const ZEICHEN = { kreuz: [[[.1, .1], [.9, .9]], [[.9, .1], [.1, .9]]], haken: [[[.06, .54], [.36, .86], [.95, .1]]] };          // Linienzüge in Anteilen der Größe
const aufSeite = (objekte, nr) => objekte.filter((o) => o.nr === nr && (o.art !== "text" || o.text.trim()));

// auftrag: { bytes, seiten, objekte, gesperrt, bildQuelle }. Ergebnis: { bytes, alsBild }
// Lässt sich das Original nicht bearbeiten oder wäre danach etwas verdeckt, entsteht ein neues PDF aus Bildern der Seiten, wie ein Ausdruck.
export async function baueAusgabe(auftrag) {
  if (!auftrag.gesperrt) {
    try {
      const bytes = await insOriginal(auftrag);
      if (await allesZuSehen(auftrag, bytes)) return { bytes, alsBild: false };
      console.warn("Im fertigen PDF wäre etwas verdeckt, speichere als Bild");
    } catch (e) { console.warn("PDF nicht direkt bearbeitbar, speichere als Bild:", e); }
  }
  const bytes = await alsBilder(auftrag);
  await allesZuSehen(auftrag, bytes);          // meldet einen Fehler, wenn sich das Ergebnis nicht öffnen lässt oder Seiten fehlen
  return { bytes, alsBild: true };
}

/* ================= Zwei Wege zum fertigen PDF ================= */
async function insOriginal({ bytes, seiten, objekte, bildQuelle }) {
  const lib = await pdfSchreiber(), aus = await lib.PDFDocument.load(bytes, { updateMetadata: false, forIncrementalUpdate: enthaelt(bytes, "/ByteRange") }), stift = macheStift(lib, aus, bildQuelle), kx = aus.context;
  for (const s of seiten) {
    const meine = aufSeite(objekte, s.nr); if (!meine.length) continue;
    const blatt = aus.getPage(s.nr - 1), lage = (x, y) => s.ansicht.convertToPdfPoint(x, y);
    blatt.node.normalize();          // was das Original an Einstellungen offen lässt, soll auf die Einträge nicht wirken
    blatt.node.wrapContentStreams(kx.register(kx.contentStream([lib.pushGraphicsState()])), kx.register(kx.contentStream([lib.popGraphicsState()])));
    festdrucken(lib, aus, blatt, meine.map((o) => { const { b, h } = masse(o), [ax, ay] = lage(o.x, o.y), [bx, by] = lage(o.x + b, o.y + h); return [Math.min(ax, bx), Math.min(ay, by), Math.max(ax, bx), Math.max(ay, by)]; }));
    for (const o of meine) await stift(blatt, o, lage, s.dreh);
  }
  return aus.save({ updateFieldAppearances: false });
}
async function alsBilder({ seiten, objekte, bildQuelle }) {
  const lib = await pdfSchreiber(), aus = await lib.PDFDocument.create(), stift = macheStift(lib, aus, bildQuelle);
  for (const s of seiten) {
    const c = await male(s.seite, Math.min(200 / 72, Math.sqrt(12e6 / (s.b * s.h)))), blatt = aus.addPage([s.b, s.h]);
    blatt.drawImage(await aus.embedJpg(datenUrlZuBytes(c.toDataURL("image/jpeg", .9))), { x: 0, y: 0, width: s.b, height: s.h }); c.width = 0;
    for (const o of aufSeite(objekte, s.nr)) await stift(blatt, o, (x, y) => [x, s.h - y], 0);
  }
  return aus.save();
}
// Sucht zum Beispiel nach einer digitalen Signatur des Absenders. Dann wird nur angehängt, damit sie gültig bleibt.
function enthaelt(bytes, wort) {
  const w = [...wort].map((c) => c.charCodeAt(0));
  for (let i = bytes.indexOf(w[0]); i !== -1; i = bytes.indexOf(w[0], i + 1)) { let j = 1; while (j < w.length && bytes[i + j] === w[j]) j++; if (j === w.length) return true; }
  return false;
}
async function male(seite, massstab) {
  const v = seite.getViewport({ scale: massstab }), c = leinwand(v.width, v.height);
  await seite.render({ canvas: c, viewport: v, background: "#ffffff" }).promise; return c;
}

/* ================= Einträge zeichnen ================= */
const schriftbild = (gr) => `${gr}px "QT Sans", "Malgun Gothic", "Noto Sans CJK KR", "Noto Sans KR", sans-serif`;
let messer = null;
function masse(o) {          // Breite und Höhe in pt; bei Text aus der Schrift
  if (o.art !== "text") return o;
  messer ??= leinwand(4, 4).getContext("2d"); messer.font = schriftbild(o.gr); const zeilen = o.text.split("\n");
  return { b: Math.max(...zeilen.map((x) => messer.measureText(x).width)), h: zeilen.length * o.gr * ZEILENHOEHE };
}
function textAlsBild(o) {          // nur für Zeichen, die die eingebettete Schrift nicht hat
  const k = 5, m = masse(o), c = leinwand((m.b + 4) * k, m.h * k), g = c.getContext("2d");
  g.font = schriftbild(o.gr * k); g.fillStyle = farbwert(o); o.text.split("\n").forEach((x, i) => g.fillText(x, 0, (GRUNDLINIE + i * ZEILENHOEHE) * o.gr * k));
  return { url: c.toDataURL("image/png"), b: c.width / k, h: c.height / k };
}
// Liefert die Funktion, die einen Eintrag auf ein Blatt setzt. lage(x, y) rechnet vom Bildschirm (von oben) in die Lage im PDF um.
function macheStift(lib, aus, bildQuelle) {
  const { degrees, LineCapStyle } = lib, eingebettet = new Map(); let schriftart = null;
  aus.registerFontkit(lib.schriftwerk);
  const png = async (url) => { if (!eingebettet.has(url)) eingebettet.set(url, await aus.embedPng(datenUrlZuBytes(url))); return eingebettet.get(url); };
  const farbe = (o) => { const f = farbwert(o); return lib.rgb(...[1, 3, 5].map((i) => parseInt(f.slice(i, i + 2), 16) / 255)); };
  const setzeBild = async (blatt, url, x, y, b, h, lage, dreh) => { const [px, py] = lage(x, y + h); blatt.drawImage(await png(url), { x: px, y: py, width: b, height: h, rotate: degrees(dreh) }); };
  return async (blatt, o, lage, dreh) => {
    if (o.art === "bild") { await setzeBild(blatt, await bildQuelle(o), o.x, o.y, o.b, o.h, lage, dreh); return; }
    if (o.art === "haken") {
      const punkt = ([x, y]) => { const [px, py] = lage(o.x + x * o.b, o.y + y * o.h); return { x: px, y: py }; };
      for (const l of ZEICHEN[o.form] || ZEICHEN.haken) for (let i = 1; i < l.length; i++) blatt.drawLine({ start: punkt(l[i - 1]), end: punkt(l[i]), thickness: o.b * .13, color: farbe(o), lineCap: LineCapStyle.Round });
      return;
    }
    if ((await fehlendeZeichen(o.text)).length) { const t = textAlsBild(o); await setzeBild(blatt, t.url, o.x, o.y, t.b, t.h, lage, dreh); return; }
    schriftart ??= await aus.embedFont(await schrift("Regular"), { subset: true });
    o.text.replace(/\s+$/, "").split("\n").forEach((zeile, i) => {
      if (!zeile) return; const [x, y] = lage(o.x, o.y + (GRUNDLINIE + i * ZEILENHOEHE) * o.gr);
      blatt.drawText(zeile, { x, y, size: o.gr, font: schriftart, color: farbe(o), rotate: degrees(dreh) });
    });
  };
}

/* ================= Formularfelder und Anmerkungen ================= */
// Ein PDF-Programm zeigt Formularfelder und Anmerkungen immer über dem Inhalt der Seite. Ein Stempel auf einem farbig hinterlegten Feld läge dahinter.
// Deshalb werden sie dort, wo etwas eingesetzt wird, fest in die Seite gedruckt. kaesten: [links, unten, rechts, oben] in der Lage des PDFs
function festdrucken(lib, aus, blatt, kaesten) {
  const { PDFName, PDFDict, PDFArray, PDFStream } = lib, n = (x) => PDFName.of(x), liste = blatt.node.Annots(); if (!liste) return;
  const erbt = (a, k) => { for (let d = a; d instanceof PDFDict; d = d.lookup(n("Parent"))) if (d.has(n(k))) return d.lookup(n(k)); return undefined; };
  const weg = [];
  for (let i = 0; i < liste.size(); i++) {
    const a = liste.lookup(i); if (!(a instanceof PDFDict) || !(a.lookup(n("Rect")) instanceof PDFArray)) continue;
    const art = String(a.lookup(n("Subtype"))), zeichen = a.lookup(n("F"))?.asNumber?.() ?? 0; if (art === "/Link" || art === "/Popup" || zeichen & 34) continue;          // unsichtbar oder ohne eigenes Bild
    const r = a.lookup(n("Rect")).asRectangle(), [x, y, b, h] = [Math.min(r.x, r.x + r.width), Math.min(r.y, r.y + r.height), Math.abs(r.width), Math.abs(r.height)];
    if (!kaesten.some((k) => k[0] < x + b && k[2] > x && k[1] < y + h && k[3] > y)) continue;
    if (String(erbt(a, "FT")) === "/Sig" && erbt(a, "V")) continue;          // digitale Signatur des Absenders nicht anfassen
    const bilder = a.lookup(n("AP")), normal = bilder instanceof PDFDict ? bilder.lookup(n("N")) : undefined, mitStand = normal instanceof PDFDict && !(normal instanceof PDFStream);
    const quelle = mitStand ? normal : bilder, name = mitStand ? a.lookup(n("AS")) : n("N"), bild = quelle instanceof PDFDict && name ? quelle.lookup(name) : undefined;
    if (!(bild instanceof PDFStream)) {
      if (!normal && erbt(a, "V") && String(erbt(a, "V")) !== "/Off") throw new Error("Formularfeld mit Inhalt, aber ohne Darstellung");          // das zeichnet jedes Programm anders
      weg.push(i); continue;
    }
    // Das Bild des Feldes so einpassen, wie es der PDF-Standard vorschreibt (ISO 32000, 12.5.5)
    const q = bild.dict.lookup(n("BBox")).asRectangle(), m = bild.dict.lookup(n("Matrix")) instanceof PDFArray ? bild.dict.lookup(n("Matrix")).asArray().map((z) => z.asNumber()) : [1, 0, 0, 1, 0, 0];
    const ecken = [[q.x, q.y], [q.x + q.width, q.y], [q.x, q.y + q.height], [q.x + q.width, q.y + q.height]].map(([u, v]) => [m[0] * u + m[2] * v + m[4], m[1] * u + m[3] * v + m[5]]);
    const [l, o] = [0, 1].map((k) => Math.min(...ecken.map((e) => e[k]))), [bb, bh] = [0, 1].map((k) => Math.max(...ecken.map((e) => e[k])) - [l, o][k]); weg.push(i); if (!bb || !bh) continue;
    bild.dict.set(n("Type"), n("XObject")); bild.dict.set(n("Subtype"), n("Form"));
    const sx = b / bb, sy = h / bh, kennung = blatt.node.newXObject("Feld", quelle.get(name));
    blatt.pushOperators(lib.pushGraphicsState(), lib.concatTransformationMatrix(sx, 0, 0, sy, x - l * sx, y - o * sy), lib.drawObject(kennung), lib.popGraphicsState());
  }
  for (const i of weg.reverse()) { const verweis = liste.get(i), a = liste.lookup(i); liste.remove(i); loeseFeld(lib, aus, verweis, a); }
}
// Nimmt ein festgedrucktes Feld aus dem Verzeichnis der Formularfelder
function loeseFeld({ PDFName, PDFDict, PDFArray }, aus, verweis, a) {
  const vater = a.lookup(PDFName.of("Parent")), formular = aus.catalog.lookup(PDFName.of("AcroForm")), wo = vater instanceof PDFDict ? vater.lookup(PDFName.of("Kids")) : formular instanceof PDFDict ? formular.lookup(PDFName.of("Fields")) : null;
  if (!(wo instanceof PDFArray)) return;
  const i = wo.indexOf(verweis); if (i !== undefined && i >= 0) wo.remove(i);
  if (vater instanceof PDFDict && !wo.size()) loeseFeld({ PDFName, PDFDict, PDFArray }, aus, a.get(PDFName.of("Parent")), vater);
}

/* ================= Selbstkontrolle ================= */
// Das Ergebnis muss sich öffnen lassen, gleich viele Seiten haben, und jeder Eintrag muss darauf zu sehen sein.
async function allesZuSehen({ seiten, objekte, bildQuelle }, bytes) {
  const probe = await pdfOeffnen(bytes);
  try {
    if (probe.numPages !== seiten.length) throw new Error("Seitenzahl stimmt nicht");
    const betroffen = seiten.filter((s) => aufSeite(objekte, s.nr).length), stichprobe = betroffen.length > 12 ? [...betroffen.slice(0, 6), ...betroffen.slice(-6)] : betroffen;
    for (const s of stichprobe) {
      const k = Math.min(1, Math.sqrt(4e6 / (s.b * s.h))), vorher = await male(s.seite, k), nachher = await male(await probe.getPage(s.nr), k);
      for (const o of aufSeite(objekte, s.nr)) if (!(await zuSehen(o, vorher, nachher, k, bildQuelle))) return false;
    }
    return true;
  } finally { await probe.loadingTask.destroy(); }
}
async function zuSehen(o, vorher, nachher, k, bildQuelle) {
  const m = masse(o), x = Math.max(0, Math.floor(o.x * k)), y = Math.max(0, Math.floor(o.y * k)), b = Math.min(vorher.width, Math.ceil((o.x + m.b) * k)) - x, h = Math.min(vorher.height, Math.ceil((o.y + m.h) * k)) - y;
  if (b < 1 || h < 1) return true;
  const [alt, neu] = [vorher, nachher].map((c) => c.getContext("2d").getImageData(x, y, b, h).data);
  let anders = 0; for (let i = 0; i < alt.length; i += 4) if (Math.abs(alt[i] - neu[i]) + Math.abs(alt[i + 1] - neu[i + 1]) + Math.abs(alt[i + 2] - neu[i + 2]) > 60) anders++;
  if (o.art !== "bild") return anders > 1;
  // Bei Bildern: mindestens die Hälfte der dunklen Punkte muss angekommen sein
  const c = leinwand(b, h), g = c.getContext("2d", { willReadFrequently: true }); g.drawImage(await bildLaden(await bildQuelle(o)), o.x * k - x, o.y * k - y, o.b * k, o.h * k);
  const d = g.getImageData(0, 0, b, h).data; let soll = 0; for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 128 && Math.min(d[i], d[i + 1], d[i + 2]) < 150) soll++;
  return anders >= Math.max(2, soll / 2);
}
