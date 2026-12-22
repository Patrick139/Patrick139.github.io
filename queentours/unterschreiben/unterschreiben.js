// Unterlagen stempeln und unterschreiben. PDF, Stempel und Unterschrift bleiben im Browser.
//   ausgabe.js  baut das fertige PDF      hand.js   Unterschrift mit dem Finger
//   stellen.js  sucht die Unterschriftsstellen      texte.js  alle Texte
import { $, $$, h, t, woerter, tausche, beiSprachwechsel, beiRueckkehr, kopfzeile, symbol, melde, meldeFehler, warten, fenster, frage, verzoegert, ladeHerunter, kannTeilen, teile, waehleDateien, dateiName, dienstStarten, uebersetze, istBeispiel, Hinweis, WURZEL } from "../gemeinsam/basis.js";
import { werte, kenn, vorbereiten, dauerhaftBehalten } from "../gemeinsam/daten.js";
import { bildLaden, leinwand, einfaerben, datenUrlZuBytes } from "../gemeinsam/bilder.js";
import { pdfOeffnen, pdfSchreiber, fehlendeZeichen, ZEILENHOEHE } from "../gemeinsam/pdfwerk.js";
import { baueAusgabe, BLAU, SCHWARZ, ZEICHEN } from "./ausgabe.js";
import { findeStellen } from "./stellen.js";
import { vonHand } from "./hand.js";
import texte from "./texte.js";

woerter(texte);

const VORGABE = { stempel: 125, unterschrift: 88, hand: 96, text: 11, haken: 13 };   // Breiten in pt (Stempel 44 mm wie am Papier), Text als Schriftgröße
const z = {
  name: "", bytes: null, doc: null, seiten: [], objekte: [], gewaehlt: null, modus: null, zoom: 1, passend: true,
  verlauf: [], zeiger: -1, gesichert: true, stellen: [], stelle: -1, reihe: [], groessen: { ...VORGABE }, bilder: {}, bausteine: [], ort: "Wien", firma: null, schreibt: null, laufend: 0
};
const buehne = $("#buehne"), stapel = $("#stapel"), leiste = $("#leiste"), lotse = $("#lotse"), auswahl = $("#auswahl");

/* ================= Startansicht ================= */
async function zeigeStart() {
  document.body.classList.remove("arbeitet"); $("#arbeit").hidden = true; $("#start").hidden = false;
  z.doc = null;
  kopfzeile({ titel: "titel" });
  document.title = "Queen Tours – " + t("titel");
  const sitzung = await werte.hole("sitzung");
  $("#start").replaceChildren(...[
    sitzung && sitzung.objekte.length ? h("section.karte", {},
      h("h2", {}, t("weiter_titel")), h("p.leise", {}, t("weiter_text", { name: sitzung.name, n: sitzung.objekte.length })),
      h("div.reihe", { style: { marginTop: "12px" } },
        h("button.knopf.haupt", { type: "button", id: "weiter", onclick: () => sitzungFortsetzen(sitzung).catch(meldeFehler) }, t("weiter")),
        h("button.knopf", { type: "button", onclick: async () => { await sitzungLoeschen(); zeigeStart(); } }, t("verwerfen")))) : null,
    !z.bilder.stempel ? h("section.karte.hinweis", {},
      h("h2", {}, t("kein_stempel")), h("p", {}, t("kein_stempel_text")),
      h("a.knopf", { href: new URL("einstellungen/?von=unterschreiben/", WURZEL).href, style: { marginTop: "12px" } }, t("zu_einstellungen"))) : null,
    h("section.ablage", {},
      blattBild(),
      istBeispiel ? h("button.knopf.haupt", { type: "button", id: "beispieloeffnen", onclick: async () => { warten(true); try { await dateiOeffnen(await (await import("../gemeinsam/beispiel.js")).vertrag()); } catch (e) { meldeFehler(e); } finally { warten(false); } } }, symbol("datei"), t("beispiel_oeffnen")) : null,
      istBeispiel ? h("p.leise", {}, t("beispiel_pdf")) : null,
      h("button.knopf" + (istBeispiel ? ".rahmenlos" : ".haupt"), { type: "button", id: "oeffnen", onclick: () => dateienWaehlen() }, istBeispiel ? null : symbol("datei"), t(istBeispiel ? "anderes" : "pdf_oeffnen")),
      istBeispiel ? null : h("p.leise", {}, t(matchMedia("(pointer: coarse)").matches ? "ablage_handy" : "ablage"))),
    h("section.karte", {}, h("ol.schritte", {}, h("li", {}, t("schritt1")), h("li", {}, t("schritt2")), h("li", {}, t("schritt3")))),
    h("p.leise.klein", { style: { textAlign: "center" } }, t("privat"))
  ].filter(Boolean));
}
function blattBild() {
  const s = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  s.setAttribute("viewBox", "0 0 118 104"); s.setAttribute("class", "bild"); s.setAttribute("aria-hidden", "true");
  s.innerHTML = '<path d="M27 6h45l19 19v73H27z" fill="#fffdf8" stroke="#c9bca5" stroke-width="2" stroke-linejoin="round"/><path d="M72 6v19h19" fill="none" stroke="#c9bca5" stroke-width="2" stroke-linejoin="round"/><path d="M37 37h43M37 46h43M37 55h28" stroke="#d9cdb8" stroke-width="3" stroke-linecap="round"/><g transform="rotate(-7 78 79)"><rect x="63" y="64" width="31" height="30" rx="3" fill="#c2101f"/><path d="M69.500 83.500l-1.300-8.600 4.500 3.200 4-6.900 4 6.900 4.500-3.200-1.300 8.600zM69.500 86.200h14.400v2H69.500z" transform="translate(2)" fill="#f2b233"/></g>';
  return s;
}

/* ================= Dateien öffnen ================= */
async function dateienWaehlen() {
  if (!(await darfWechseln())) return;
  const d = await waehleDateien({ accept: "application/pdf,.pdf,image/jpeg,image/png,image/webp", mehrere: true });
  if (d.length) await dateienOeffnen(d);
}
// Fragt nach, bevor nicht gespeicherte Arbeit verloren geht; auch die von vorhin, die auf der Startansicht wartet
async function darfWechseln() {
  const offen = z.doc ? !z.gesichert && z.objekte.length : (await werte.hole("sitzung"))?.objekte.length;
  return !offen || frage(t("ungesichert"), { ja: t("trotzdem") });
}
async function dateienOeffnen(dateien) {
  const passend = [...dateien].filter((d) => d.type === "application/pdf" || /\.pdf$/i.test(d.name) || /^image\//.test(d.type));
  if (!passend.length) { melde(t("f_nicht_passend"), { fehler: true }); return; }
  z.reihe = passend; await naechsteOeffnen();
}
// Öffnet die nächste Datei der Reihe. Was sich nicht öffnen lässt, wird gemeldet und übersprungen.
async function naechsteOeffnen() { while (z.reihe.length) { const [d, ...r] = z.reihe; z.reihe = r; if (await dateiOeffnen(d)) return; } }
async function dateiOeffnen(datei) {
  warten(true);
  try {
    const roh = /^image\//.test(datei.type) ? await fotoZuPdf(datei) : new Uint8Array(await datei.arrayBuffer());
    return await oeffne(datei.name.replace(/\.(jpe?g|png|webp)$/i, ".pdf"), roh);
  } catch (e) { meldeFehler(e); return false; } finally { warten(false); }
}
// Ein Foto wird zu einer A4-Seite
async function fotoZuPdf(datei) {
  const b = await createImageBitmap(datei, { imageOrientation: "from-image" }).catch(() => { throw new Hinweis("nicht_passend"); });          // zum Beispiel HEIC vom iPhone
  const k = Math.min(1, 2480 / Math.max(b.width, b.height)), c = leinwand(b.width * k, b.height * k), g = c.getContext("2d");
  g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height); g.drawImage(b, 0, 0, c.width, c.height);
  const { PDFDocument } = await pdfSchreiber(), d = await PDFDocument.create(), i = await d.embedJpg(datenUrlZuBytes(c.toDataURL("image/jpeg", .9)));
  const quer = c.width > c.height, sb = quer ? 841.89 : 595.28, sh = quer ? 595.28 : 841.89, f = Math.min(sb / c.width, sh / c.height);
  d.addPage([sb, sh]).drawImage(i, { x: (sb - c.width * f) / 2, y: (sh - c.height * f) / 2, width: c.width * f, height: c.height * f });
  return d.save();
}
async function kennwortFragen(falsch) {
  return fenster((zu) => {
    const f = h("input", { type: "password", autocomplete: "off", autofocus: true });
    return h("form", { onsubmit: (e) => { e.preventDefault(); zu(f.value); }, style: { display: "grid", gap: "14px" } },
      h("h2", {}, t("kennwort_titel")), h("p", {}, t(falsch ? "kennwort_falsch" : "kennwort_text")), f,
      h("div.reihe.ende", {}, h("button.knopf", { type: "button", onclick: () => zu(undefined) }, t("abbrechen")), h("button.knopf.haupt", { type: "submit" }, t("oeffnen"))));
  });
}

// Ergebnis: true, sobald das PDF zu sehen ist
async function oeffne(name, bytes, vorher = null) {
  let doc, passwort, falsch = false;
  for (;;) {
    try { doc = await pdfOeffnen(bytes, { passwort }); break; }
    catch (e) {
      if (e && e.name === "PasswordException") { warten(false); passwort = await kennwortFragen(falsch); falsch = true; if (passwort === undefined) return false; warten(true); continue; }
      console.error(e); melde(t("f_pdf_kaputt", { name }), { fehler: true, dauer: 9000 }); return false;
    }
  }
  const lauf = ++z.laufend, seiten = [];
  for (let i = 1; i <= doc.numPages; i++) {
    const p = await doc.getPage(i), v = p.getViewport({ scale: 1 });
    seiten.push({ nr: i, seite: p, ansicht: v, b: v.width, h: v.height, dreh: p.rotate || 0 });
  }
  const angaben = await doc.getMetadata().catch(() => null);
  if (!vorher) await sitzungLoeschen();          // erst jetzt: Lässt sich eine Datei nicht öffnen, bleibt die angefangene Arbeit erhalten
  if (lauf !== z.laufend) { doc.loadingTask.destroy(); return true; }          // inzwischen wurde ein anderes PDF geöffnet
  if (z.doc) { z.seiten.forEach((s) => s.auftrag && s.auftrag.cancel()); z.doc.loadingTask.destroy(); }
  Object.assign(z, { name, bytes, doc, passwort, seiten, objekte: [], gewaehlt: null, modus: null, schreibt: null, stellen: [], stelle: -1, gesichert: true, passend: true });
  z.gesperrt = !!(angaben && angaben.info && angaben.info.EncryptFilterName);
  if (vorher) { z.objekte = vorher.objekte; Object.assign(z.bilder, vorher.bilder || {}); z.gesichert = false; }
  z.verlauf = [stand()]; z.zeiger = 0;

  $("#start").hidden = true; $("#arbeit").hidden = false; document.body.classList.add("arbeitet");
  kopfArbeit(); baueLeiste(); baueSeiten(); lotseZeigen(); waehle(null);
  buehne.scrollTop = 0;
  if (!vorher) angebotWieZuletzt();
  findeStellen(z.seiten).then((s) => { if (lauf === z.laufend) { z.stellen = s; z.stelle = s.length ? s.findIndex((x) => x.wert === Math.max(...s.map((y) => y.wert))) - 1 : -1; lotseZeigen(); } }).catch((e) => console.warn(e));
  return true;
}

/* ================= Seiten zeichnen ================= */
let waechter = null;
const hoechsteBreite = () => Math.max(...z.seiten.map((s) => s.b));
function passenderZoom() {
  const rand = innerWidth >= 900 ? 60 : 16;
  return Math.max(.3, Math.min((buehne.clientWidth - rand) / hoechsteBreite(), 940 / 595));
}
function baueSeiten() {
  if (waechter) waechter.disconnect();
  stapel.replaceChildren();
  z.zoom = passenderZoom();
  waechter = new IntersectionObserver((e) => { for (const x of e) { const s = z.seiten[+x.target.dataset.nr - 1]; if (!s) continue; s.nah = x.isIntersecting; if (s.nah) male(s); else if (z.seiten.length > 6) leere(s); } }, { root: buehne, rootMargin: "120% 0px" });
  for (const s of z.seiten) {
    s.el = h("div.blattseite", { dataset: { nr: s.nr } });
    s.ebene = h("div.ebene");
    s.el.append(s.ebene);
    s.ebene.addEventListener("click", (e) => seiteGeklickt(e, s));
    s.ebene.addEventListener("pointermove", (e) => geistBewegen(e, s));
    s.ebene.addEventListener("pointerleave", () => { const g = $("#geist"); if (g) g.remove(); });
    stapel.append(s.el);
  }
  seitenMass();
  for (const o of z.objekte) baueObjekt(o);
  for (const s of z.seiten) waechter.observe(s.el);
}
function seitenMass() { for (const s of z.seiten) { s.el.style.width = s.b * z.zoom + "px"; s.el.style.height = s.h * z.zoom + "px"; } }
function leere(s) { if (s.auftrag) { s.auftrag.cancel(); s.auftrag = null; } if (s.bild) { s.bild.width = 0; s.bild.remove(); s.bild = null; } s.fertigFuer = 0; }
async function male(s) {
  let k = z.zoom * Math.min(devicePixelRatio || 1, 3);
  const punkte = s.b * s.h * k * k; if (punkte > 14e6) k *= Math.sqrt(14e6 / punkte);
  if (s.fertigFuer === k) return;
  if (s.auftrag) s.auftrag.cancel();
  s.fertigFuer = k;
  const v = s.seite.getViewport({ scale: k }), c = leinwand(v.width, v.height);
  const auftrag = s.auftrag = s.seite.render({ canvas: c, viewport: v, background: "#ffffff" });
  try {
    await auftrag.promise;
    if (s.auftrag !== auftrag) return;
    if (s.bild) s.bild.remove();
    s.bild = c; s.el.insertBefore(c, s.ebene);
  } catch (e) { if (e && e.name !== "RenderingCancelledException") { console.error(e); s.fertigFuer = 0; } }
  finally { if (s.auftrag === auftrag) s.auftrag = null; }
}

/* ---------- Vergrößern ---------- */
function setzeZoom(neu, anker) {
  if (!z.seiten.length) return;
  neu = Math.max(.3, Math.min(4.5, neu));
  if (Math.abs(neu - z.zoom) < .001) return;
  const r = buehne.getBoundingClientRect();
  const ax = anker ? anker.x - r.left : r.width / 2, ay = anker ? anker.y - r.top : r.height / 2;
  // Punkt unter dem Finger merken: Seite und Lage darauf
  const s = seiteBei(r.left + ax, r.top + ay), sr = s.el.getBoundingClientRect(), px = (r.left + ax - sr.left) / z.zoom, py = (r.top + ay - sr.top) / z.zoom;
  z.zoom = neu; seitenMass(); for (const o of z.objekte) lege(o);
  const nr = s.el.getBoundingClientRect();
  buehne.scrollLeft += nr.left + px * neu - (r.left + ax); buehne.scrollTop += nr.top + py * neu - (r.top + ay);
  for (const x of z.seiten) if (x.nah) male(x);
  lotseZeigen();
}
function seiteBei(x, y) {
  let beste = z.seiten[0], ab = Infinity;
  for (const s of z.seiten) { const r = s.el.getBoundingClientRect(), d = y < r.top ? r.top - y : y > r.bottom ? y - r.bottom : 0; if (d < ab) { ab = d; beste = s; if (!d) break; } }
  return beste;
}
buehne.addEventListener("wheel", (e) => { if (!e.ctrlKey) return; e.preventDefault(); z.passend = false; setzeZoom(z.zoom * Math.exp(-e.deltaY * .0028), { x: e.clientX, y: e.clientY }); }, { passive: false });
// Zwei Finger: während der Bewegung nur verschieben und skalieren, danach scharf zeichnen
let kneifen = null;
buehne.addEventListener("touchstart", (e) => {
  if (e.touches.length !== 2) return;
  const [a, b] = e.touches;
  kneifen = { weite: Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY), x: (a.clientX + b.clientX) / 2, y: (a.clientY + b.clientY) / 2, faktor: 1 };
  const r = stapel.getBoundingClientRect(); stapel.style.transformOrigin = `${kneifen.x - r.left}px ${kneifen.y - r.top}px`;
}, { passive: true });
buehne.addEventListener("touchmove", (e) => {
  if (!kneifen || e.touches.length !== 2) return;
  e.preventDefault();
  const [a, b] = e.touches, w = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);
  kneifen.faktor = Math.max(.3 / z.zoom, Math.min(4.5 / z.zoom, w / kneifen.weite));
  stapel.style.transform = `scale(${kneifen.faktor})`;
}, { passive: false });
const kneifenEnde = () => { if (!kneifen) return; const k = kneifen; kneifen = null; stapel.style.transform = ""; stapel.style.transformOrigin = ""; if (Math.abs(k.faktor - 1) > .02) { z.passend = false; setzeZoom(z.zoom * k.faktor, k); } };
buehne.addEventListener("touchend", (e) => { if (e.touches.length < 2) kneifenEnde(); });
buehne.addEventListener("touchcancel", kneifenEnde);
new ResizeObserver(verzoegert(() => { if (!z.doc || z.schreibt) return; if (z.passend) setzeZoom(passenderZoom()); lotseZeigen(); auswahlPlatz(); }, 160)).observe(buehne);          // auch beim Auf- und Zuklappen

/* ================= Kopf, Lotse, Leisten ================= */
function kopfArbeit() {
  const fertig = [
    h("button.knopf.rahmenlos.quadrat", { type: "button", id: "rueck", disabled: true, onclick: () => blaettere(-1), dataset: { tTitel: "rueckgaengig" } }, symbol("rueck")),
    h("button.knopf.rahmenlos.quadrat", { type: "button", id: "wieder", disabled: true, onclick: () => blaettere(1), dataset: { tTitel: "wieder" } }, symbol("wieder")),
    h("button.knopf.eng.nurgross", { type: "button", id: "anderes", onclick: () => dateienWaehlen() }, t("anderes")),
    h("button.knopf.haupt.eng", { type: "button", id: "speichern", onclick: () => speichern() }, symbol("sichern"), t("speichern"))
  ];
  const k = kopfzeile({ titel: "titel", aktionen: fertig });
  const titel = $(".titel", k); delete titel.dataset.t; titel.textContent = z.name; titel.title = z.name;
  $(".heim", k).addEventListener("click", async (e) => { if (!z.gesichert && z.objekte.length) { e.preventDefault(); await sitzungMerken.sofort(); location.href = WURZEL.href; } });
  document.title = z.name; buehne.setAttribute("aria-label", z.name);
  knoepfeStand();
}
function knoepfeStand() { const r = $("#rueck"), w = $("#wieder"); if (r) r.disabled = z.zeiger <= 0; if (w) w.disabled = z.zeiger >= z.verlauf.length - 1; }

const aktuelleSeite = () => { const r = buehne.getBoundingClientRect(); return seiteBei(r.left + r.width / 2, r.top + r.height * .4); };
function lotseZeigen() {
  if (z.modus) {
    // Haken setzt man oft mehrere hintereinander; sobald einer sitzt, heißt der Knopf „Fertig“
    lotse.replaceChildren(h("div.schwebe.anweisung", { id: "anweisung" }, h("span", {}, t(z.modus.werkzeug === "text" && !z.modus.text ? "texte_hinweis" : "setzen")), h("button", { type: "button", onclick: () => setzeModus(null) }, t(z.modus.gesetzt ? "fertig" : "abbrechen"))));
    return;
  }
  if (istBeispiel && !z.objekte.length) { lotse.replaceChildren(h("div.schwebe.anweisung", { id: "tipp" }, t("beispiel_tipp"))); return; }
  const m = z.seiten.length, n = m ? aktuelleSeite().nr : 1, teile = [];
  const knopf = (id, zeichen, tun, aus) => h("button", { type: "button", id, disabled: aus, onclick: tun, "aria-label": t(id), title: t(id) }, symbol(zeichen));
  if (m > 1) teile.push(h("div.schwebe", {}, knopf("vorige", "zurueck", () => zuSeite(n - 1), n <= 1), h("span.zahl", { id: "seitenzahl" }, t("seite", { n, m })), knopf("naechste", "vor", () => zuSeite(n + 1), n >= m)));
  if (z.stellen.length) {
    const i = (z.stelle + 1 + z.stellen.length) % z.stellen.length;
    teile.push(h("div.schwebe", {}, h("button", { type: "button", id: "zurstelle", onclick: () => springe(i) }, symbol("stift"), t("stelle", { n: z.stellen[i].nr }))));
  } else if (m > 2 && n < m) teile.push(h("div.schwebe", {}, h("button", { type: "button", id: "zurletzten", onclick: () => zuSeite(m) }, t("letzte_seite"))));
  const zoome = (f) => { z.passend = !f; setzeZoom(f ? z.zoom * f : passenderZoom()); };
  if (innerWidth >= 900) teile.push(h("div.schwebe", {}, knopf("raus", "minus", () => zoome(1 / 1.2)), h("button.zahl", { type: "button", id: "passend", onclick: () => zoome(0), title: t("passend") }, Math.round(z.zoom * 100 * 72 / 96) + " %"), knopf("rein", "plus", () => zoome(1.2))));
  tausche(lotse, teile);
}
let letzteNr = 0;
buehne.addEventListener("scroll", () => { if (z.modus || !z.seiten.length) return; const n = aktuelleSeite().nr; if (n !== letzteNr) { letzteNr = n; lotseZeigen(); } }, { passive: true });
// Kurze Wege gleiten, weite Sprünge sofort
function rolle(top, left = buehne.scrollLeft) { buehne.scrollTo({ top, left, behavior: Math.abs(top - buehne.scrollTop) < buehne.clientHeight * 2.2 ? "smooth" : "instant" }); }
function zuSeite(n) { const s = z.seiten[n - 1]; if (s) rolle(buehne.scrollTop + s.el.getBoundingClientRect().top - buehne.getBoundingClientRect().top - 56); }
function springe(i) {
  z.stelle = i; const o = z.stellen[i], s = z.seiten[o.nr - 1], r = s.el.getBoundingClientRect(), b = buehne.getBoundingClientRect();
  rolle(buehne.scrollTop + r.top + o.y * z.zoom - b.top - b.height * .45, buehne.scrollLeft + r.left + o.x * z.zoom - b.left - b.width * .4);
  $$(".zielring").forEach((x) => x.remove());
  const ring = h("div.zielring", { style: { left: o.x * z.zoom + "px", top: o.y * z.zoom + "px" } });
  s.ebene.append(ring); setTimeout(() => ring.remove(), 1800);
  lotseZeigen();
}

function baueLeiste() {
  const { stempel, unterschrift } = z.bilder;
  const muster = { beides: () => [h("img", { src: stempel.url, alt: "" }), h("img", { src: unterschrift.url, alt: "" })], stempel: () => h("img", { src: stempel.url, alt: "" }), unterschrift: () => h("img", { src: unterschrift.url, alt: "" }), datum: () => symbol("kalender"), text: () => symbol("text"), haken: () => symbol("hakerl"), hand: () => symbol("stift") };
  const welche = [stempel && unterschrift && "beides", stempel && "stempel", unterschrift && "unterschrift", "datum", "text", "haken", "hand"].filter(Boolean);
  leiste.setAttribute("aria-label", t("leiste"));
  leiste.replaceChildren(...welche.map((w) => h("button.werkzeug", { type: "button", id: "w-" + w, "aria-pressed": String(!!z.modus && z.modus.werkzeug === w), onclick: () => werkzeugWaehlen(w) }, h("span.muster", {}, muster[w]()), h("span", {}, t(w)))));
}
function werkzeugWaehlen(w) {
  if (z.modus && z.modus.werkzeug === w) { setzeModus(null); return; }
  if (w === "hand") { setzeModus(null); handUnterschrift().catch(meldeFehler); return; }
  setzeModus({ werkzeug: w, text: w === "datum" ? datumsText(0) : "" });
}
function setzeModus(m) {
  textBeenden();
  z.modus = m;
  if (m) waehle(null);
  document.body.classList.toggle("setzt", !!m);
  $$(".werkzeug").forEach((b) => b.setAttribute("aria-pressed", String(!!m && b.id === "w-" + m.werkzeug)));
  const g = $("#geist"); if (g) g.remove();
  lotseZeigen(); auswahlZeigen();
}

/* ---------- Leiste zum ausgewählten Eintrag, Textbausteine ---------- */
function auswahlZeigen() {
  const o = z.gewaehlt;
  if (z.modus && z.modus.werkzeug === "text") {
    const feste = z.firma && z.firma.name ? [[z.firma.name, z.firma.strasse, [z.firma.plzOrt, z.firma.land].filter(Boolean).join(", ")].filter(Boolean).join("\n"), z.firma.uid].filter(Boolean) : [];
    const alle = [...new Set([...z.bausteine, ...feste])].slice(0, 14);
    if (alle.length) {
      auswahl.hidden = false; auswahl.setAttribute("aria-label", t("text"));
      auswahl.classList.remove("oben");
      tausche(auswahl, ["", ...alle].map((x, i) => h("button.marke", { type: "button", id: "baustein-" + i, "aria-pressed": String(z.modus.text === x), title: x, onclick: () => { z.modus.text = x; auswahlZeigen(); lotseZeigen(); } }, x ? x.replace(/\n/g, ", ") : t("neuer_text"))));
      return;
    }
  }
  if (!o || z.modus) { auswahl.hidden = true; return; }
  const tat = (id, name, zeichen, tun, klasse = "") => h("button.tat" + klasse, { type: "button", id: "tat-" + id, onclick: tun }, typeof zeichen === "string" ? symbol(zeichen) : zeichen, h("span", {}, t(name)));
  const andere = o.farbe === "blau" ? "schwarz" : "blau";
  auswahl.hidden = false; auswahl.setAttribute("aria-label", t("auswahl"));
  tausche(auswahl,
    o.art === "text" ? tat("aendern", "aendern", "stift", () => textBeginnen(o)) : null,
    tat("kleiner", "kleiner", "minus", () => skaliere(o, 1 / 1.12)),
    tat("groesser", "groesser", "plus", () => skaliere(o, 1.12)),
    o.art === "text" && o.datum !== undefined ? tat("form", "form", "format", () => { o.datum = (o.datum + 1) % 3; o.text = datumsText(o.datum); erneuere(o); festhalten(); }) : null,
    o.art === "haken" ? tat("form", "form", "format", () => { o.form = o.form === "kreuz" ? "haken" : "kreuz"; erneuere(o); festhalten(); }) : null,
    tat("farbe", andere, h("span.tropfen", { style: { background: andere === "blau" ? BLAU : SCHWARZ } }), () => { for (const m of gruppe(o)) { m.farbe = andere; erneuere(m); } waehle(o); festhalten(); }),
    z.seiten.length > 1 ? tat("alle", "alle_seiten", "seiten", () => aufAlleSeiten(o)) : null,
    gruppe(o).length > 1 ? tat("loesen", "loesen", "loesen", () => { for (const m of gruppe(o)) { delete m.gruppe; m.el.classList.remove("dabei"); } festhalten(); auswahlZeigen(); }) : null,
    tat("kopie", "kopie", "kopie", () => { const g = kenn(); let n; for (const m of gruppe(o)) { const k = { ...pur(m), id: kenn(), x: m.x + 14, y: m.y + 14 }; if (m.gruppe) k.gruppe = g; z.objekte.push(k); baueObjekt(k); if (m === o) n = k; } waehle(n); festhalten(); }),
    tat("loeschen", "loeschen", "korb", () => entferne(o), ".gefahr"));
  auswahlPlatz();
}
// Verdeckt die Leiste den Eintrag, um den es geht, wechselt sie nach oben
function auswahlPlatz() {
  auswahl.classList.remove("oben"); const o = z.gewaehlt; if (auswahl.hidden || !o || !o.el) return;
  const a = auswahl.getBoundingClientRect(), k = gruppe(o).map((m) => m.el.getBoundingClientRect());
  auswahl.classList.toggle("oben", k.some((r) => r.bottom > a.top - 6 && r.top < a.bottom && r.right > a.left && r.left < a.right));
}

/* ================= Einträge ================= */
function datumsText(form) {
  const d = new Date(), zz = (n) => String(n).padStart(2, "0"), kurz = `${zz(d.getDate())}.${zz(d.getMonth() + 1)}.${d.getFullYear()}`;
  return form === 0 ? `${z.ort}, ${kurz}` : form === 1 ? kurz : `${d.getDate()} ${["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"][d.getMonth()]} ${d.getFullYear()}`;
}
function hakenBild(o) {
  const s = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  s.setAttribute("viewBox", "0 0 1 1"); s.setAttribute("preserveAspectRatio", "none");
  s.innerHTML = `<path d="${(ZEICHEN[o.form] || ZEICHEN.haken).map((l) => "M" + l.map((p) => p.join(",")).join("L")).join("")}" fill="none" stroke="${o.farbe === "blau" ? BLAU : SCHWARZ}" stroke-width=".13" stroke-linecap="round" stroke-linejoin="round"/>`;
  return s;
}
const bildQuelle = async (o) => { const b = z.bilder[o.bild]; return b ? (o.farbe === "blau" ? einfaerben(b.url, BLAU) : b.url) : ""; };

function baueObjekt(o) {
  const s = z.seiten[o.nr - 1]; if (!s) return;
  const el = o.el = h("div.obj", { tabIndex: 0, role: "group", "aria-label": o.art === "bild" ? t(o.rolle) : o.art === "haken" ? t("haken") : t("text") });
  if (o.art === "bild") { const i = h("img", { alt: "", draggable: false }); el.append(i); bildQuelle(o).then((u) => { i.src = u; }); }
  else if (o.art === "haken") el.append(hakenBild(o));
  else el.append(h("div.schrift", { textContent: o.text, spellcheck: false, dataset: { platz: t("text_platz") }, style: { color: o.farbe === "blau" ? BLAU : SCHWARZ } }));
  el.append(h("button.griff", { type: "button", tabIndex: -1, "aria-label": t("groesser") }));
  el.addEventListener("pointerdown", (e) => greife(e, o));
  el.addEventListener("click", (e) => { e.stopPropagation(); if (z.modus) return; if (o._gezogen) { o._gezogen = false; return; } if (z.gewaehlt === o && o.art === "text" && !e.target.closest(".griff") && o._warGewaehlt) textBeginnen(o); else waehle(o); });
  el.addEventListener("focus", () => { if (!z.modus && z.gewaehlt !== o) waehle(o, true); });
  s.ebene.append(el);
  lege(o);
}
function lege(o) {
  if (!o.el) return;
  o.el.style.left = o.x * z.zoom + "px"; o.el.style.top = o.y * z.zoom + "px";
  if (o.art === "text") o.el.querySelector(".schrift").style.fontSize = o.gr * z.zoom + "px";
  else { o.el.style.width = o.b * z.zoom + "px"; o.el.style.height = o.h * z.zoom + "px"; }
}
function erneuere(o) { const war = z.gewaehlt === o; if (o.el) o.el.remove(); baueObjekt(o); if (war) { z.gewaehlt = null; waehle(o); } }
// Stempel und Unterschrift, die zusammen gesetzt wurden, bleiben zusammen, bis sie getrennt werden
const gruppe = (o) => (o.gruppe ? z.objekte.filter((x) => x.gruppe === o.gruppe && x.nr === o.nr) : [o]);
function waehle(o, ohneFokus) {
  if (z.schreibt && z.schreibt !== o) textBeenden();
  $$(".gewaehlt, .dabei", stapel).forEach((e) => e.classList.remove("gewaehlt", "dabei"));
  z.gewaehlt = o;
  if (o && o.el) { for (const m of gruppe(o)) m.el.classList.add(m === o ? "gewaehlt" : "dabei"); if (!ohneFokus) o.el.focus({ preventScroll: true }); }
  auswahlZeigen();
}
function entferne(o) { const weg = gruppe(o); for (const m of weg) if (m.el) m.el.remove(); z.objekte = z.objekte.filter((x) => !weg.includes(x)); if (weg.includes(z.schreibt)) z.schreibt = null; if (weg.includes(z.gewaehlt)) waehle(null); festhalten(); }
function begrenze(o) {
  const s = z.seiten[o.nr - 1], b = o.art === "text" ? (o.el ? o.el.offsetWidth / z.zoom : 40) : o.b, ho = o.art === "text" ? (o.el ? o.el.offsetHeight / z.zoom : 14) : o.h;
  o.x = Math.max(-b * .5, Math.min(s.b - b * .5, o.x)); o.y = Math.max(-ho * .5, Math.min(s.h - ho * .5, o.y));
}
function merkeGroesse(o) { const k = o.art === "bild" ? (o.rolle in VORGABE ? o.rolle : null) : o.art; if (!k) return; z.groessen[k] = +(o.art === "text" ? o.gr : o.b).toFixed(1); werte.setze("groessen", z.groessen); }
// Skaliert einen Eintrag samt Gruppe um einen festen Punkt; aus: Ausgangsmaße beim Ziehen
function strecke(teile, f, fx, fy) {
  for (const { o, x, y, b, h: ho, gr } of teile) {
    if (o.art === "text") { o.gr = Math.max(5, Math.min(60, gr * f)); if (teile.length > 1) { o.x = fx + (x - fx) * f; o.y = fy + (y - fy) * f; } }
    else { o.b = b * f; o.h = ho * f; o.x = fx + (x - fx) * f; o.y = fy + (y - fy) * f; }
    lege(o);
  }
}
const ausgang = (o) => gruppe(o).map((m) => ({ o: m, x: m.x, y: m.y, b: m.b, h: m.h, gr: m.gr }));
function erlaubtVon(teile, o, f) { const w = teile.filter((m) => m.b).map((m) => m.b); return w.length ? Math.max(6 / Math.min(...w), Math.min(z.seiten[o.nr - 1].b * .95 / Math.max(...w), f)) : f; }
function skaliere(o, f) {
  const l = ausgang(o).filter((m) => m.o.art !== "text"), x0 = Math.min(...l.map((m) => m.x)), y0 = Math.min(...l.map((m) => m.y)), x1 = Math.max(...l.map((m) => m.x + m.b)), y1 = Math.max(...l.map((m) => m.y + m.h));
  strecke(ausgang(o), erlaubtVon(ausgang(o), o, f), (x0 + x1) / 2, (y0 + y1) / 2);
  gruppe(o).forEach(merkeGroesse); festhalten();
}
function aufAlleSeiten(o) {
  const von = z.seiten[o.nr - 1], teile = gruppe(o); let n = 1;
  for (const s of z.seiten) {
    if (s.nr === o.nr) continue;
    const g = kenn(); let neu = false;
    for (const m of teile) {
      const x = m.x / von.b * s.b, y = m.y / von.h * s.h;
      if (z.objekte.some((q) => q.nr === s.nr && q.art === m.art && q.bild === m.bild && q.text === m.text && Math.abs(q.x - x) < 4 && Math.abs(q.y - y) < 4)) continue;
      const k = { ...pur(m), id: kenn(), nr: s.nr, x, y }; if (m.gruppe) k.gruppe = g;
      z.objekte.push(k); baueObjekt(k); neu = true;
    }
    if (neu) n++;
  }
  festhalten(); melde(t("auf_allen", { n }));
}

/* ---------- Setzen ---------- */
function plan(modus) {   // Was wird gesetzt? Lage relativ zum angetippten Punkt, in pt
  const g = z.groessen, bild = (rolle, name, b) => { const q = z.bilder[name]; return { art: "bild", rolle, bild: name, b, h: b * q.h / q.b }; };
  if (modus.werkzeug === "stempel" || modus.werkzeug === "beides") {
    const s = bild("stempel", "stempel", g.stempel), l = [{ ...s, x: -s.b / 2, y: -s.h / 2 }];
    if (modus.werkzeug === "beides") { const u = bild("unterschrift", "unterschrift", g.unterschrift); const g2 = kenn(); l[0].gruppe = g2; l.push({ ...u, x: s.b * .33, y: -u.h * .36, gruppe: g2 }); }
    return l;
  }
  if (modus.werkzeug === "unterschrift") { const u = bild("unterschrift", "unterschrift", g.unterschrift); return [{ ...u, x: -u.b / 2, y: -u.h / 2 }]; }
  if (modus.werkzeug === "hand") { const u = bild("hand", modus.bild, g.hand); return [{ ...u, x: -u.b / 2, y: -u.h / 2 }]; }
  if (modus.werkzeug === "haken") return [{ art: "haken", form: "haken", b: g.haken, h: g.haken, x: -g.haken / 2, y: -g.haken / 2 }];
  return [{ art: "text", text: modus.text || "", gr: g.text, x: 0, y: -g.text * ZEILENHOEHE * .62, ...(modus.werkzeug === "datum" ? { datum: 0 } : {}) }];
}
function geistBewegen(e, s) {
  if (!z.modus || e.pointerType !== "mouse") return;
  let g = $("#geist");
  if (!g || g.parentNode !== s.ebene) {
    if (g) g.remove();
    g = h("div", { id: "geist" });
    for (const p of plan(z.modus)) {
      const el = h("div", { style: { position: "absolute", left: p.x * z.zoom + "px", top: p.y * z.zoom + "px" } });
      if (p.art === "text") el.append(h("div.schrift", { style: { fontSize: p.gr * z.zoom + "px" } }, p.text || t("text_platz")));
      else { el.style.width = p.b * z.zoom + "px"; el.style.height = p.h * z.zoom + "px"; el.append(p.art === "haken" ? hakenBild(p) : h("img", { src: z.bilder[p.bild].url, alt: "" })); }
      g.append(el);
    }
    s.ebene.append(g);
  }
  const r = s.ebene.getBoundingClientRect(); g.style.left = e.clientX - r.left + "px"; g.style.top = e.clientY - r.top + "px";
}
function seiteGeklickt(e, s) {
  if (!z.modus) { waehle(null); return; }
  const r = s.ebene.getBoundingClientRect(); setzeHier(s, (e.clientX - r.left) / z.zoom, (e.clientY - r.top) / z.zoom);
}
function setzeHier(s, px, py) {
  const modus = z.modus; let letztes = null;
  for (const p of plan(modus)) {
    const o = { id: kenn(), nr: s.nr, farbe: "schwarz", ...p, x: px + p.x, y: py + p.y };
    if (o.art !== "text" && o.b > s.b * .9) { const f = s.b * .9 / o.b; o.b *= f; o.h *= f; }
    z.objekte.push(o); baueObjekt(o); begrenze(o); lege(o); letztes = o;
    if (o.art === "bild") { o.el.classList.add("frisch"); const el = o.el; setTimeout(() => el.classList.remove("frisch"), 400); }
  }
  if (modus.werkzeug !== "text" && modus.werkzeug !== "haken" && navigator.vibrate) { try { navigator.vibrate(12); } catch { /* egal */ } }
  if (modus.werkzeug === "haken") { modus.gesetzt = true; festhalten(); lotseZeigen(); const g = $("#geist"); if (g) g.remove(); return; }         // mehrere Haken hintereinander setzen
  setzeModus(null); waehle(letztes); festhalten();
  if (modus.werkzeug === "text" && !letztes.text) textBeginnen(letztes);
}

/* ---------- Ziehen und Größe ändern ---------- */
function greife(e, o) {
  if (z.modus || z.schreibt === o || e.button > 0) return;
  o._warGewaehlt = z.gewaehlt === o; o._gezogen = false;
  const amGriff = !!e.target.closest(".griff");
  if (e.pointerType === "touch" && z.gewaehlt !== o) return;               // am Handy: erst antippen, dann ziehen
  if (z.gewaehlt !== o) waehle(o);
  e.preventDefault();
  const el = o.el, a = { x: e.clientX, y: e.clientY, breite: el.offsetWidth }, teile = ausgang(o); let bewegt = false;
  const gx = Math.min(...teile.map((m) => m.x)), gy = Math.min(...teile.map((m) => m.y));
  el.setPointerCapture(e.pointerId);
  const zieh = (m) => {
    const dx = m.clientX - a.x, dy = m.clientY - a.y;
    if (!bewegt && Math.hypot(dx, dy) < 3) return;
    bewegt = true;
    if (amGriff) { strecke(teile, erlaubtVon(teile, o, Math.max(.1, (a.breite + dx) / a.breite)), gx, gy); return; }
    for (const q of teile) { q.o.x = q.x + dx / z.zoom; q.o.y = q.y + dy / z.zoom; }
    const vx = o.x, vy = o.y; begrenze(o); for (const q of teile) if (q.o !== o) { q.o.x += o.x - vx; q.o.y += o.y - vy; }
    for (const q of teile) lege(q.o);
  };
  const los = () => {
    el.removeEventListener("pointermove", zieh); el.removeEventListener("pointerup", los); el.removeEventListener("pointercancel", los);
    if (bewegt) { o._gezogen = true; setTimeout(() => { o._gezogen = false; }, 60); if (amGriff) gruppe(o).forEach(merkeGroesse); festhalten(); auswahlPlatz(); }
  };
  el.addEventListener("pointermove", zieh); el.addEventListener("pointerup", los); el.addEventListener("pointercancel", los);
}

/* ---------- Text schreiben ---------- */
function textBeginnen(o) {
  if (z.schreibt === o) return;
  if (z.gewaehlt !== o) waehle(o, true);
  z.schreibt = o; const vorher = o.text;
  const f = o.el.querySelector(".schrift");
  o.el.classList.add("schreibt"); document.body.classList.add("tippt");
  try { f.contentEditable = "plaintext-only"; } catch { f.contentEditable = "true"; }
  f.oninput = () => { o.text = f.innerText.replace(/\u00a0/g, " ").replace(/\n$/, ""); if (o.text !== vorher) delete o.datum; };          // ein geändertes Datum ist gewöhnlicher Text
  f.onpaste = f.contentEditable === "true" ? (e) => { e.preventDefault(); document.execCommand("insertText", false, e.clipboardData.getData("text/plain")); } : null;
  f.onblur = () => textBeenden();
  f.focus({ preventScroll: true });
  const w = getSelection(), r = document.createRange(); r.selectNodeContents(f); r.collapse(false); w.removeAllRanges(); w.addRange(r);
  auswahlZeigen();
  setTimeout(() => {          // Bildschirmtastatur abwarten, dann muss der Text noch frei zu sehen sein
    if (z.schreibt !== o) return; const r = o.el.getBoundingClientRect(), b = buehne.getBoundingClientRect();
    if (r.top < b.top + 50 || r.bottom > b.bottom - 120) o.el.scrollIntoView({ block: "center", behavior: "smooth" });
  }, 320);
}
function textBeenden() {
  const o = z.schreibt; if (!o) return;
  z.schreibt = null;
  const f = o.el.querySelector(".schrift"); f.onblur = null; f.oninput = null;
  o.text = f.innerText.replace(/\u00a0/g, " ").replace(/\s+$/, "");
  f.contentEditable = "false"; f.textContent = o.text;
  o.el.classList.remove("schreibt"); document.body.classList.remove("tippt");
  if (!o.text) { entferne(o); return; }
  if (o.text.length > 2 && o.datum === undefined && !/^[\d\s.,:/-]+$/.test(o.text)) {          // zum Wiederverwenden merken; Daten und bloße Zahlen lohnen nicht
    z.bausteine = [o.text, ...z.bausteine.filter((x) => x !== o.text)].slice(0, 12); werte.setze("bausteine", z.bausteine);
  }
  fehlendeZeichen(o.text).then((f2) => { if (f2.length) melde(t("schriftzeichen", { z: f2.join(" ") })); }).catch(() => {});
  festhalten();
}

/* ---------- Von Hand unterschreiben ---------- */
async function handUnterschrift() {
  const u = await vonHand(); if (!u) return;
  const bild = { url: u.url, b: u.b, h: u.h };
  if (u.merken) { await werte.setze("unterschrift", u.url); z.bilder.unterschrift = bild; baueLeiste(); setzeModus({ werkzeug: "unterschrift" }); return; }
  const name = "hand-" + kenn(); z.bilder[name] = bild; setzeModus({ werkzeug: "hand", bild: name });
}

/* ================= Verlauf und Zwischenspeicher ================= */
const pur = (o) => { const { el, _gezogen, _warGewaehlt, ...r } = o; return r; };
const stand = () => JSON.stringify(z.objekte.filter((o) => o.art !== "text" || o.text || z.schreibt === o).map(pur));
function festhalten() {
  const s = stand();
  if (s !== z.verlauf[z.zeiger]) { z.verlauf.splice(z.zeiger + 1); z.verlauf.push(s); if (z.verlauf.length > 120) z.verlauf.shift(); z.zeiger = z.verlauf.length - 1; z.gesichert = false; sitzungMerken(); }
  knoepfeStand();
}
function blaettere(w) {
  textBeenden(); setzeModus(null);
  const n = z.zeiger + w; if (n < 0 || n >= z.verlauf.length) return;
  z.zeiger = n; waehle(null);
  for (const o of z.objekte) if (o.el) o.el.remove();
  z.objekte = JSON.parse(z.verlauf[n]); z.objekte.forEach(baueObjekt);
  z.gesichert = false; sitzungMerken(); knoepfeStand();
}
const sitzungMerken = verzoegert(async () => {
  if (!z.doc) return;
  const o = JSON.parse(stand()), namen = new Set(o.map((x) => x.bild).filter((b) => b && b.startsWith("hand-")));
  const pdf = z.gemerkt === z.bytes ? null : werte.setze("sitzung_pdf", z.bytes); z.gemerkt = z.bytes;          // beides sofort anstoßen, die Seite kann gleich weg sein
  await Promise.all([pdf, werte.setze("sitzung", { name: z.name, objekte: o, bilder: Object.fromEntries([...namen].map((n) => [n, z.bilder[n]])), zeit: Date.now() })])
    .catch((e) => { z.gemerkt = null; console.warn("Zwischenspeichern nicht möglich", e); });
}, 700);
async function sitzungLoeschen() { sitzungMerken.weg(); z.gemerkt = null; await werte.loesche("sitzung"); await werte.loesche("sitzung_pdf"); }
async function sitzungFortsetzen(s) {
  const b = await werte.hole("sitzung_pdf"); if (!b) { await sitzungLoeschen(); return zeigeStart(); }
  warten(true); try { z.reihe = []; await oeffne(s.name, new Uint8Array(b), s); z.gemerkt = z.bytes; } finally { warten(false); }
}
// Beim nächsten Vertrag mit gleichem Aufbau dieselben Stellen anbieten
async function angebotWieZuletzt() {
  const l = await werte.hole("letztes"), s = z.seiten[0];
  if (!l || !l.objekte.length || l.seiten !== z.seiten.length || Math.abs(l.b - s.b) > 2 || Math.abs(l.h - s.h) > 2) return;
  if (l.objekte.some((o) => o.art === "bild" && !z.bilder[o.bild])) return;
  melde(t("wie_zuletzt"), { dauer: 9000, aktion: { name: t("uebernehmen"), tun: () => {
    for (const o of l.objekte) { const n = { ...o, id: kenn() }; if (n.datum !== undefined) n.text = datumsText(n.datum); z.objekte.push(n); baueObjekt(n); }
    festhalten(); const e = l.objekte[0]; springeZu(e.nr, e.y);
  } } });
}
function springeZu(nr, y) { const s = z.seiten[nr - 1], r = s.el.getBoundingClientRect(), b = buehne.getBoundingClientRect(); rolle(buehne.scrollTop + r.top + y * z.zoom - b.top - b.height * .4); }

/* ================= Speichern ================= */
const ausgabeName = () => dateiName(z.name.replace(/\.pdf$/i, "").replace(/_signed$/i, "") + "_signed") + ".pdf";
const ausgabe = () => baueAusgabe({ bytes: z.bytes, seiten: z.seiten, objekte: z.objekte, gesperrt: z.gesperrt, bildQuelle });
let speichert = false;
async function speichern() {
  if (speichert) return;          // zweimal gedrückt
  textBeenden(); setzeModus(null);
  if (!z.objekte.length) { melde(t("nichts")); return; }
  speichert = true; warten(true);
  let datei, alsBild;
  try { const e = await ausgabe(); alsBild = e.alsBild; datei = new File([e.bytes], ausgabeName(), { type: "application/pdf" }); }
  catch (e) { meldeFehler(e); return; } finally { speichert = false; warten(false); }
  ladeHerunter(datei, datei.name);
  z.gesichert = true; await sitzungLoeschen();
  await werte.setze("letztes", { seiten: z.seiten.length, b: z.seiten[0].b, h: z.seiten[0].h, objekte: JSON.parse(stand()).filter((o) => (o.art === "bild" && !o.bild.startsWith("hand-")) || o.art === "haken" || o.datum !== undefined) });
  waehle(null);
  const sende = async (zu) => { try { if (await teile(datei)) zu(); } catch (e) { meldeFehler(e); } }, naechstes = (zu) => { zu(); naechsteOeffnen(); };
  await fenster((zu) => {
    const wege = [          // der erste ist der naheliegende
      kannTeilen(datei) ? h("button.knopf.breit", { type: "button", id: "senden", onclick: () => sende(zu) }, symbol("senden"), t("senden")) : null,
      z.reihe.length ? h("button.knopf.breit", { type: "button", id: "naechstes", onclick: () => naechstes(zu) }, t("naechstes", { n: z.reihe.length })) : null,
      h("button.knopf.breit", { type: "button", onclick: () => { zu(); dateienWaehlen(); } }, t("anderes"))].filter(Boolean);
    if (wege.length > 1) wege[0].classList.add("haupt");
    return h("div.erledigt", {}, h("h2", {}, t("gespeichert")), h("p.dateiname", {}, datei.name), h("p.leise", {}, t("wo") + " " + t("wie")), alsBild ? h("p.karte.hinweis.klein", {}, t("als_bild")) : null,
      h("div.stapelknoepfe", {}, wege, h("button.knopf.breit.rahmenlos", { type: "button", id: "weiterbearbeiten", onclick: () => zu() }, t("weiter_bearbeiten"))));
  });
}

/* ================= Tastatur, Ziehen, Einfügen, Teilen ================= */
const taste = (e) => (/^[a-z]$/i.test(e.key) ? e.key : e.code.replace(/^Key/, "")).toLowerCase();          // auch bei koreanischer Tastaturbelegung
document.addEventListener("keydown", (e) => {
  if (!z.doc || document.querySelector("dialog[open]")) return;
  const tippt = z.schreibt || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName), strg = e.ctrlKey || e.metaKey;
  if (e.key === "Escape") { if (z.schreibt) textBeenden(); else if (z.modus) setzeModus(null); else waehle(null); return; }
  if (strg && taste(e) === "s") { e.preventDefault(); speichern(); return; }
  if (tippt) return;
  if (strg && taste(e) === "z") { e.preventDefault(); blaettere(e.shiftKey ? 1 : -1); return; }
  if (strg && taste(e) === "y") { e.preventDefault(); blaettere(1); return; }
  if (strg && (e.key === "+" || e.key === "=" || e.key === "-")) { e.preventDefault(); z.passend = false; setzeZoom(z.zoom * (e.key === "-" ? 1 / 1.2 : 1.2)); return; }
  if (strg && e.key === "0") { e.preventDefault(); z.passend = true; setzeZoom(passenderZoom()); return; }
  if (z.modus && e.key === "Enter" && e.target === buehne) {          // ohne Maus: in die Mitte der sichtbaren Seite setzen, danach mit den Pfeiltasten verschieben
    e.preventDefault(); const s = aktuelleSeite(), r = s.el.getBoundingClientRect(), b = buehne.getBoundingClientRect(); setzeHier(s, s.b / 2, Math.max(20, Math.min(s.h - 20, (b.top + b.height / 2 - r.top) / z.zoom))); return;
  }
  const o = z.gewaehlt; if (!o) return;
  if (e.key === "Delete" || e.key === "Backspace") { e.preventDefault(); entferne(o); return; }
  if (e.key === "Enter" && o.art === "text" && e.target === o.el) { e.preventDefault(); textBeginnen(o); return; }
  const w = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
  if (w) { e.preventDefault(); const s = e.shiftKey ? 10 : 1; for (const m of gruppe(o)) { m.x += w[0] * s; m.y += w[1] * s; lege(m); } festhaltenBald(); }
});
const festhaltenBald = verzoegert(festhalten, 350);
let ziehTiefe = 0;
const hatDateien = (e) => e.dataTransfer && [...e.dataTransfer.types].includes("Files");
addEventListener("dragenter", (e) => { if (!hatDateien(e)) return; e.preventDefault(); ziehTiefe++; document.body.dataset.loslassen = t("loslassen"); document.body.classList.add("zieht"); });
addEventListener("dragover", (e) => { if (hatDateien(e)) e.preventDefault(); });
addEventListener("dragleave", (e) => { if (hatDateien(e) && --ziehTiefe <= 0) { ziehTiefe = 0; document.body.classList.remove("zieht"); } });
addEventListener("drop", async (e) => { if (!hatDateien(e)) return; e.preventDefault(); ziehTiefe = 0; document.body.classList.remove("zieht"); const d = [...e.dataTransfer.files]; if (await darfWechseln()) dateienOeffnen(d); });
addEventListener("paste", async (e) => { if (z.schreibt || !e.clipboardData || !e.clipboardData.files.length) return; const d = [...e.clipboardData.files]; e.preventDefault(); if (await darfWechseln()) dateienOeffnen(d); });
addEventListener("beforeunload", (e) => { if (!z.gesichert && z.objekte.length && sitzungMerken.offen()) { sitzungMerken.sofort(); e.preventDefault(); } });
const sofortMerken = () => { if (sitzungMerken.offen()) sitzungMerken.sofort(); };
addEventListener("pagehide", sofortMerken); addEventListener("visibilitychange", () => { if (document.hidden) sofortMerken(); });          // am Handy endet eine Seite oft ohne Vorwarnung

// Aus einer anderen App geteilt (Android) oder per „Öffnen mit“ (PC)
async function geteilteDateien() {
  if (!new URL(location.href).searchParams.has("eingang") || !("caches" in window)) return [];
  history.replaceState(null, "", location.pathname);
  const lager = await caches.open("queentours-eingang"), dateien = [];
  for (const k of [...(await lager.keys())].sort((a, b) => a.url.localeCompare(b.url, undefined, { numeric: true }))) { const r = await lager.match(k); if (r) dateien.push(new File([await r.blob()], decodeURIComponent(r.headers.get("x-name") || "Dokument.pdf"), { type: r.headers.get("content-type") || "application/pdf" })); await lager.delete(k); }
  return dateien;
}
if ("launchQueue" in window) launchQueue.setConsumer(async (p) => { if (!p.files || !p.files.length) return; const d = await Promise.all(p.files.map((f) => f.getFile())); await bereit; if (await darfWechseln()) dateienOeffnen(d); });

/* ================= Start ================= */
async function bilderLaden() {
  for (const n of ["stempel", "unterschrift"]) {
    const url = await werte.hole(n);
    if (url) { try { const i = await bildLaden(url); z.bilder[n] = { url, b: i.naturalWidth, h: i.naturalHeight }; } catch { /* beschädigtes Bild auslassen */ } } else delete z.bilder[n];
  }
}
beiSprachwechsel(() => { if (z.doc) { kopfArbeit(); baueLeiste(); lotseZeigen(); auswahlZeigen(); } else zeigeStart(); });
async function vorgabenLaden() {
  await bilderLaden();
  z.groessen = { ...VORGABE, ...(await werte.hole("groessen", {})) };
  z.bausteine = await werte.hole("bausteine", []); z.ort = await werte.hole("ort", "Wien"); z.firma = await werte.hole("firma");
}
beiRueckkehr(async () => { await vorgabenLaden(); if (z.doc) baueLeiste(); else await zeigeStart(); });          // zum Beispiel aus den Einstellungen, mit neuem Stempel
const bereit = (async () => {
  await vorbereiten(); await vorgabenLaden(); uebersetze(); await zeigeStart();
  document.body.dataset.bereit = "1";
})();
bereit.then(async () => { dienstStarten(); dauerhaftBehalten(); const d = await geteilteDateien(); if (d.length && await darfWechseln()) await dateienOeffnen(d); }).catch(meldeFehler);

// Zugang für die automatische Prüfung (tests/)
window.__werkzeug = { z, ausgabe, setzeZoom, dateienOeffnen };
