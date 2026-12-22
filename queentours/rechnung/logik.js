// Rechenregeln für Rechnungen: Zahlen, Daten, Nummern, Summen, Prüfungen. Ohne Bildschirm, damit sie sich testen lassen.

export const zwei = (n) => String(n).padStart(2, "0");
export const heute = (d = new Date()) => `${d.getFullYear()}-${zwei(d.getMonth() + 1)}-${zwei(d.getDate())}`;
export function plusTage(iso, n) { const [j, m, t] = iso.split("-").map(Number), d = new Date(j, m - 1, t + n); return heute(d); }

/* ---------- Zahlen ---------- */
// Versteht 14.000,00 – 14,000.00 – 14 000 – 14000 – -10000. Ein einzelnes Trennzeichen vor genau drei Ziffern gilt als Tausenderpunkt.
export function zahl(eingabe) {
  if (typeof eingabe === "number") return Number.isFinite(eingabe) ? eingabe : null;
  let s = String(eingabe ?? "").replace(/[\s\u00a0\u202f€'’]/g, "").replace(/^[\u2212\u2013]/, "-").replace(/^EUR|EUR$/i, "");
  if (!s) return null;
  const minus = s.startsWith("-"); if (minus || s.startsWith("+")) s = s.slice(1);
  if (!/^[\d.,]+$/.test(s)) return null;
  const p = s.lastIndexOf("."), k = s.lastIndexOf(",");
  let dez = -1;
  if (p >= 0 && k >= 0) dez = Math.max(p, k);
  else if (p >= 0 || k >= 0) {
    const i = Math.max(p, k), z = s[i], einmal = s.indexOf(z) === i, nach = s.length - i - 1;
    if (einmal && !(nach === 3 && i >= 1 && i <= 3 && s.slice(0, i) !== "0")) dez = i;
  }
  const ganz = (dez >= 0 ? s.slice(0, dez) : s).replace(/[.,]/g, ""), rest = dez >= 0 ? s.slice(dez + 1).replace(/[.,]/g, "") : "";
  const n = Number((ganz || "0") + (rest ? "." + rest : ""));
  return Number.isFinite(n) ? (minus ? -n : n) : null;
}
export const cent = (n) => Math.round((n + Math.sign(n) * 1e-9) * 100) / 100;
export function betrag(n, sprache = "en", stellen = 2) {
  const [g, k] = Math.abs(cent(n)).toFixed(stellen).split("."), [t, d] = sprache === "en" ? [",", "."] : [".", ","];
  return (n < 0 && cent(n) !== 0 ? "\u2212" : "") + g.replace(/\B(?=(\d{3})+$)/g, t) + (k ? d + k : "");
}
export const menge = (n, sprache = "en") => (Number.isInteger(n) ? betrag(n, sprache, 0) : String(n).replace(".", sprache === "en" ? "." : ","));

/* ---------- Daten ---------- */
const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
export function datumText(iso, sprache = "en") {
  if (!iso) return ""; const [j, m, t] = iso.split("-");
  return sprache === "en" ? `${+t} ${MON[m - 1]} ${j}` : `${t}.${m}.${j}`;
}
export function zeitraumText(von, bis, sprache = "en") {
  if (!von && !bis) return ""; if (!von || !bis || von === bis) return datumText(von || bis, sprache);
  const [j1, m1, t1] = von.split("-"), [j2, m2, t2] = bis.split("-"), en = sprache === "en";
  if (j1 !== j2) return `${datumText(von, sprache)} – ${datumText(bis, sprache)}`;
  if (m1 !== m2) return en ? `${+t1} ${MON[m1 - 1]} – ${+t2} ${MON[m2 - 1]} ${j2}` : `${t1}.${m1}. – ${t2}.${m2}.${j2}`;
  return en ? `${+t1}–${+t2} ${MON[m2 - 1]} ${j2}` : `${t1}.–${t2}.${m2}.${j2}`;
}
// Reisezeitraum: eingetragen, sonst aus den Positionen
export function zeitraum(r) {
  if (r.von || r.bis) return [r.von || r.bis, r.bis || r.von];
  const v = r.positionen.map((p) => p.von || p.bis).filter(Boolean).sort(), b = r.positionen.map((p) => p.bis || p.von).filter(Boolean).sort();
  return v.length ? [v[0], b[b.length - 1]] : ["", ""];
}

/* ---------- Summen ---------- */
export const zeilenSumme = (p) => cent((p.pax ?? 1) * (p.stay ?? 1) * (p.preis || 0));
export function summen(r) {
  const netto = cent(r.positionen.reduce((s, p) => s + zeilenSumme(p), 0));
  const satz = r.steuer && r.steuer.art === "satz" ? Number(r.steuer.satz) || 0 : 0, ust = cent(netto * satz / 100);
  return { netto, satz, ust, brutto: cent(netto + ust) };
}

/* ---------- Zahlungen ---------- */
// zahlungen: jede einzeln, eingang: ihre Summe, bezahltAm: Tag der letzten Zahlung, sobald nichts mehr erwartet wird (Bankspesen dürfen fehlen)
export const zahlungenVon = (r) => r.zahlungen || (r.bezahltAm ? [{ tag: r.bezahltAm, betrag: r.eingang ?? summen(r).brutto }] : []);
export const rest = (r) => cent(summen(r).brutto - zahlungenVon(r).reduce((s, q) => s + q.betrag, 0));
export function setzeZahlungen(r, liste, erledigt) {
  delete r.zahlungen; delete r.eingang; r.bezahltAm = null;
  if (!liste.length) return r;
  r.zahlungen = liste; r.eingang = cent(liste.reduce((s, q) => s + q.betrag, 0));
  if (erledigt || rest(r) <= 0) r.bezahltAm = liste.map((q) => q.tag).sort().pop();
  return r;
}

/* ---------- Rechnungsnummern ---------- */
// Muster mit Platzhaltern: {JJJJ} Jahr, {JJ} Jahr kurz, {MM} Monat, {NN} laufende Nummer (Anzahl N = Stellen). Beispiel: {JJJJ}-AB-{NN}
const maskiere = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
function zerlege(muster, datum) {
  const [j, m] = datum.split("-"), fest = muster.replace(/\{JJJJ\}/g, j).replace(/\{JJ\}/g, j.slice(2)).replace(/\{MM\}/g, m), t = fest.match(/\{(N+)\}/);
  if (!t) return null;
  return { vor: fest.slice(0, t.index), nach: fest.slice(t.index + t[0].length), stellen: t[1].length };
}
export const musterGueltig = (muster) => /\{N+\}/.test(muster || "");
export function naechsteNummer(muster, datum, vergeben = [], zuletzt = "") {
  const z = zerlege(muster, datum); if (!z) return "";
  const re = new RegExp("^" + maskiere(z.vor) + "(\\d+)" + maskiere(z.nach) + "$");
  let hoch = 0; for (const n of [...vergeben, zuletzt]) { const t = re.exec(String(n || "").trim()); if (t) hoch = Math.max(hoch, Number(t[1])); }
  return z.vor + String(hoch + 1).padStart(z.stellen, "0") + z.nach;
}
export const gleicheNummer = (a, b) => String(a || "").replace(/\s+/g, "").toUpperCase() === String(b || "").replace(/\s+/g, "").toUpperCase();

/* ---------- Bank ---------- */
export const ibanRoh = (s) => String(s || "").replace(/\s+/g, "").toUpperCase();
export const ibanSchoen = (s) => ibanRoh(s).replace(/(.{4})(?=.)/g, "$1 ");
export function ibanGueltig(s) {
  const i = ibanRoh(s); if (!/^[A-Z]{2}\d{2}[A-Z0-9]{11,30}$/.test(i) || (i.startsWith("AT") && i.length !== 20)) return false;
  let rest = 0; for (const c of i.slice(4) + i.slice(0, 4)) for (const z of (c >= "A" ? String(c.charCodeAt(0) - 55) : c)) rest = (rest * 10 + Number(z)) % 97;
  return rest === 1;
}

/* ---------- Stand und Prüfung ---------- */
export function stand(r, tag = heute()) {
  if (r.status === "entwurf") return "entwurf";
  if (r.status === "storniert") return "storniert";
  if (r.art === "storno") return "storno";
  if (r.bezahltAm) return "bezahlt";
  return r.faellig && r.faellig < tag ? "ueberfaellig" : "offen";
}
// Liefert [{ art: "fehler" | "hinweis", was }]; Fehler verhindern das Ausstellen
export function pruefe(r, andere = []) {
  const l = [], s = summen(r), fehler = (was) => l.push({ art: "fehler", was }), hinweis = (was) => l.push({ art: "hinweis", was });
  if (!r.kunde || !r.kunde.name) fehler("kunde_fehlt");
  else if (!(r.kunde.adresse || "").trim()) fehler("adresse_fehlt");
  if (!(r.nummer || "").trim()) fehler("nummer_fehlt");
  else if (andere.some((a) => a.id !== r.id && a.status !== "entwurf" && gleicheNummer(a.nummer, r.nummer))) fehler("nummer_doppelt");
  if (!r.datum) fehler("datum_fehlt");
  const voll = r.positionen.filter((p) => (p.text || "").trim() || p.preis);
  if (!voll.length) fehler("positionen_fehlen");
  else if (voll.some((p) => !(p.text || "").trim())) fehler("text_fehlt");
  else if (voll.some((p) => p.preis === null || p.preis === undefined)) fehler("preis_fehlt");
  if (!zeitraum(r)[0]) hinweis("zeitraum_fehlt");
  if (zeitraum(r)[0] && zeitraum(r)[1] < zeitraum(r)[0]) fehler("zeitraum_verkehrt");
  if (r.faellig && r.datum && r.faellig < r.datum) fehler("faellig_vor_datum");
  if (voll.length && s.brutto <= 0 && r.art !== "storno") hinweis("summe_null");
  if (!r.steuer || !r.steuer.art) hinweis("steuer_offen");
  if (r.steuer && r.steuer.art === "reverse" && !(r.kunde && r.kunde.uid)) hinweis("uid_fehlt");
  return l;
}
export const nurVolle = (r) => r.positionen.filter((p) => (p.text || "").trim() || p.preis);

// Aus Excel eingefügte Zeilen: Text, Pax, Stay, Preis (Tabulator getrennt). Zwei Spalten: Text, Preis. Drei: Text, Pax, Preis.
export function ausTabelle(text) {
  const zeilen = String(text).replace(/\r/g, "").split("\n").map((z) => z.split("\t").map((s) => s.trim())).filter((z) => z.some(Boolean));
  if (!zeilen.length || !zeilen.some((z) => z.length > 1)) return null;
  const aus = [];
  for (const z of zeilen) {
    const t = z[0], w = z.slice(1).filter((x) => x !== "").map(zahl); if (!t || w.some((x) => x === null) || !w.length) continue;
    aus.push({ text: t, pax: w.length > 1 ? w[0] : 1, stay: w.length > 2 ? w[1] : 1, preis: w.length > 2 ? w[2] : w[w.length - 1] });
  }
  return aus.length ? aus : null;
}
