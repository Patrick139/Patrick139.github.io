// Unterlagen stempeln und unterschreiben. PDF, Stempel und Unterschrift bleiben im Browser.
import { $, $$, h, t, woerter, sprache, beiSprachwechsel, kopfzeile, symbol, melde, meldeFehler, warten, fenster, frage, verzoegert, ladeHerunter, kannTeilen, teile, waehleDateien, dateiName, dienstStarten, uebersetze, istBeispiel, WURZEL } from "../gemeinsam/basis.js";
import { werte, kenn, vorbereiten, dauerhaftBehalten } from "../gemeinsam/daten.js";
import { bildLaden, leinwand, zuschneiden, einfaerben, datenUrlZuBytes } from "../gemeinsam/bilder.js";
import { pdfOeffnen, pdfSchreiber, schrift, fehlendeZeichen, ZEILENHOEHE, GRUNDLINIE } from "../gemeinsam/pdfwerk.js";
import { findeStellen } from "./stellen.js";

woerter({
  ko: {
    titel: "도장·서명", pdf_oeffnen: "PDF 열기", anderes: "다른 PDF 열기", ablage: "PDF를 여기로 끌어 놓아도 돼요. 여러 개를 한 번에 열 수 있고, 사진(JPG, PNG)도 돼요.", ablage_handy: "여러 개를 한 번에 열 수 있고, 사진도 돼요. Gmail에서 PDF를 ‘공유’ → Queen Tours로 보내도 열려요.", loslassen: "놓으면 열려요",
    schritt1: "호텔이 보낸 PDF를 열어요.", schritt2: "‘도장+서명’을 누르고, 넣을 자리를 눌러요. 빈칸은 ‘글자’로 채워요.", schritt3: "저장해서 Gmail 답장에 첨부해요.",
    privat: "PDF와 도장은 이 기기에만 있어요. 인터넷으로 보내지 않아요.",
    kein_stempel: "도장이 아직 없어요", kein_stempel_text: "설정에서 도장과 서명을 한 번만 넣어 주세요.", zu_einstellungen: "설정 열기",
    weiter_titel: "하던 작업이 있어요", weiter_text: "{name} – 넣은 것 {n}개", weiter: "이어서 하기", verwerfen: "지우기",
    beides: "도장+서명", stempel: "도장", unterschrift: "서명", datum: "날짜", text: "글자", haken: "체크", hand: "직접 서명", leiste: "도구",
    setzen: "넣을 자리를 누르세요", neuer_text: "새 글자", texte_hinweis: "글자를 고르거나 바로 자리를 누르세요",
    kleiner: "작게", groesser: "크게", schwarz: "검은색", blau: "파란색", alle_seiten: "모든 페이지", kopie: "복사", loeschen: "삭제", form: "형식", loesen: "분리", aendern: "고치기", auswahl: "선택한 것",
    rueck: "되돌리기", wieder: "다시 하기", speichern: "저장", senden: "보내기", seite: "{n} / {m}", vorige: "이전 페이지", naechste: "다음 페이지", stelle: "서명란: {n}페이지", letzte_seite: "마지막 페이지", raus: "축소", rein: "확대", passend: "너비에 맞추기",
    text_platz: "입력하세요", nichts: "아직 넣은 것이 없어요.", ungesichert: "저장하지 않은 내용이 있어요. 그래도 다른 PDF를 열까요?", trotzdem: "열기",
    gespeichert: "저장했어요", wo: "다운로드 폴더에 있어요.", wie: "Gmail에서 ‘답장’을 누르고 이 파일을 첨부하세요.", naechstes: "다음 PDF 열기 ({n}개 남음)", weiter_bearbeiten: "계속 편집하기", gesendet: "보냈어요.",
    als_bild: "이 PDF는 편집이 잠겨 있어서, 인쇄한 것처럼 이미지로 저장했어요.",
    hand_titel: "손가락이나 마우스로 서명하세요", hand_leeren: "지우기", hand_merken: "내 서명으로 저장하기",
    kennwort_titel: "비밀번호가 필요한 PDF예요", kennwort_text: "보낸 사람이 알려 준 비밀번호를 입력하세요.", kennwort_falsch: "비밀번호가 맞지 않아요. 다시 입력하세요.", oeffnen: "열기", beispiel_oeffnen: "예시 서류 열기", beispiel_pdf: "호텔이 보낸 것처럼 만든 예시예요. 도장을 찍어 보세요.", beispiel_tipp: "먼저 ‘도장+서명’을 누르세요",
    f_pdf_kaputt: "‘{name}’을(를) 열 수 없어요. 파일이 손상됐거나 PDF가 아니에요.", f_nicht_passend: "PDF나 사진(JPG, PNG)만 열 수 있어요.",
    wie_zuletzt: "지난번 PDF와 같은 자리에 넣을까요?", uebernehmen: "넣기", auf_allen: "모두 {n}개 페이지에 넣었어요.", schriftzeichen: "이 글자는 글꼴에 없어서 이미지로 넣어요: {z}"
  },
  de: {
    titel: "Unterschreiben", pdf_oeffnen: "PDF öffnen", anderes: "Anderes PDF öffnen", ablage: "Oder die Datei hierher ziehen. Auch mehrere auf einmal, auch Fotos (JPG, PNG).", ablage_handy: "Auch mehrere auf einmal, auch Fotos. Aus Gmail geht es auch direkt: beim PDF auf „Teilen“ und Queen Tours wählen.", loslassen: "Loslassen zum Öffnen",
    schritt1: "Das PDF vom Hotel öffnen.", schritt2: "„Beides“ (Stempel und Unterschrift) drücken und auf die Stelle tippen. Leere Felder mit „Text“ ausfüllen.", schritt3: "Speichern und an die Gmail-Antwort anhängen.",
    privat: "PDF und Stempel bleiben auf diesem Gerät. Nichts wird ins Internet geschickt.",
    kein_stempel: "Noch kein Stempel hinterlegt", kein_stempel_text: "Stempel und Unterschrift einmal in den Einstellungen hinterlegen.", zu_einstellungen: "Einstellungen öffnen",
    weiter_titel: "Es gibt eine angefangene Arbeit", weiter_text: "{name} – {n} Einträge", weiter: "Weitermachen", verwerfen: "Verwerfen",
    beides: "Beides", stempel: "Stempel", unterschrift: "Unter\u00adschrift", datum: "Datum", text: "Text", haken: "Haken", hand: "Von Hand", leiste: "Werkzeuge",
    setzen: "Auf die Stelle tippen", neuer_text: "Neuer Text", texte_hinweis: "Text wählen oder gleich auf die Stelle tippen",
    kleiner: "Kleiner", groesser: "Größer", schwarz: "Schwarz", blau: "Blau", alle_seiten: "Alle Seiten", kopie: "Kopie", loeschen: "Löschen", form: "Form", loesen: "Trennen", aendern: "Ändern", auswahl: "Ausgewählter Eintrag",
    rueck: "Rückgängig", wieder: "Wiederholen", speichern: "Speichern", senden: "Senden", seite: "{n} / {m}", vorige: "Vorige Seite", naechste: "Nächste Seite", stelle: "Unterschrift: Seite {n}", letzte_seite: "Letzte Seite", raus: "Verkleinern", rein: "Vergrößern", passend: "An Breite anpassen",
    text_platz: "Text", nichts: "Es ist noch nichts eingefügt.", ungesichert: "Es gibt Einträge, die noch nicht gespeichert sind. Trotzdem ein anderes PDF öffnen?", trotzdem: "Öffnen",
    gespeichert: "Gespeichert", wo: "Die Datei liegt im Ordner Downloads.", wie: "In Gmail auf „Antworten“ drücken und diese Datei anhängen.", naechstes: "Nächstes PDF öffnen (noch {n})", weiter_bearbeiten: "Weiter bearbeiten", gesendet: "Gesendet.",
    als_bild: "Dieses PDF ist gegen Änderungen gesperrt. Es wurde wie ein Ausdruck als Bild gespeichert.",
    hand_titel: "Mit Finger oder Maus unterschreiben", hand_leeren: "Leeren", hand_merken: "Als meine Unterschrift merken",
    kennwort_titel: "Dieses PDF braucht ein Kennwort", kennwort_text: "Das Kennwort eingeben, das der Absender mitgeteilt hat.", kennwort_falsch: "Das Kennwort stimmt nicht. Bitte nochmals eingeben.", oeffnen: "Öffnen", beispiel_oeffnen: "Beispiel öffnen", beispiel_pdf: "Ein erfundener Hotelvertrag zum Ausprobieren.", beispiel_tipp: "Zuerst auf „Beides“ tippen",
    f_pdf_kaputt: "„{name}“ lässt sich nicht öffnen. Die Datei ist beschädigt oder kein PDF.", f_nicht_passend: "Es lassen sich nur PDFs und Fotos (JPG, PNG) öffnen.",
    wie_zuletzt: "An denselben Stellen stempeln wie beim letzten PDF?", uebernehmen: "Übernehmen", auf_allen: "Auf {n} Seiten eingefügt.", schriftzeichen: "Diese Zeichen fehlen in der Schrift und werden als Bild eingesetzt: {z}"
  }
});

const BLAU = "#1f3f8f", SCHWARZ = "#111111";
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
async function darfWechseln() { return z.gesichert || !z.objekte.length || frage(t("ungesichert"), { ja: t("trotzdem") }); }

async function dateienOeffnen(dateien) {
  const passend = [...dateien].filter((d) => d.type === "application/pdf" || /\.pdf$/i.test(d.name) || /^image\//.test(d.type));
  if (!passend.length) { melde(t("f_nicht_passend"), { fehler: true }); return; }
  z.reihe = passend.slice(1);
  await dateiOeffnen(passend[0]);
}
async function dateiOeffnen(datei) {
  warten(true);
  try {
    const roh = /^image\//.test(datei.type) ? await fotoZuPdf(datei) : new Uint8Array(await datei.arrayBuffer());
    await sitzungLoeschen();
    await oeffne(datei.name.replace(/\.(jpe?g|png|webp)$/i, ".pdf"), roh);
  } catch (e) { meldeFehler(e); } finally { warten(false); }
}
// Ein Foto wird zu einer A4-Seite
async function fotoZuPdf(datei) {
  const b = await createImageBitmap(datei, { imageOrientation: "from-image" });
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

async function oeffne(name, bytes, vorher = null) {
  let doc, passwort, falsch = false;
  for (;;) {
    try { doc = await pdfOeffnen(bytes, { passwort }); break; }
    catch (e) {
      if (e && e.name === "PasswordException") { warten(false); passwort = await kennwortFragen(falsch); falsch = true; if (passwort === undefined) return; warten(true); continue; }
      console.error(e); melde(t("f_pdf_kaputt", { name }), { fehler: true, dauer: 9000 }); return;
    }
  }
  const lauf = ++z.laufend, seiten = [];
  for (let i = 1; i <= doc.numPages; i++) {
    const p = await doc.getPage(i), v = p.getViewport({ scale: 1 });
    seiten.push({ nr: i, seite: p, ansicht: v, b: v.width, h: v.height, dreh: p.rotate || 0 });
  }
  const angaben = await doc.getMetadata().catch(() => null);
  if (lauf !== z.laufend) { doc.loadingTask.destroy(); return; }          // inzwischen wurde ein anderes PDF geöffnet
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
new ResizeObserver(verzoegert(() => { if (z.doc && z.passend && !z.schreibt) { setzeZoom(passenderZoom()); } }, 160)).observe(buehne);

/* ================= Kopf, Lotse, Leisten ================= */
function kopfArbeit() {
  const fertig = [
    h("button.knopf.rahmenlos.quadrat", { type: "button", id: "rueck", disabled: true, onclick: () => blaettere(-1), dataset: { tTitel: "rueck" } }, symbol("rueck")),
    h("button.knopf.rahmenlos.quadrat", { type: "button", id: "wieder", disabled: true, onclick: () => blaettere(1), dataset: { tTitel: "wieder" } }, symbol("wieder")),
    h("button.knopf.eng.nurgross", { type: "button", id: "anderes", onclick: () => dateienWaehlen() }, t("anderes")),
    h("button.knopf.haupt.eng", { type: "button", id: "speichern", onclick: () => speichern("laden") }, symbol("sichern"), t("speichern"))
  ];
  if (kannTeilen(new File([new Uint8Array(4)], "x.pdf", { type: "application/pdf" }))) fertig.push(h("button.knopf.haupt.eng", { type: "button", id: "senden", onclick: () => speichern("teilen") }, symbol("senden"), h("span.wort", {}, t("senden"))));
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
    lotse.replaceChildren(h("div.schwebe.anweisung", { id: "anweisung" }, h("span", {}, t(z.modus.werkzeug === "text" && !z.modus.text ? "texte_hinweis" : "setzen")), h("button", { type: "button", onclick: () => setzeModus(null) }, t("abbrechen"))));
    return;
  }
  if (istBeispiel && !z.objekte.length) { lotse.replaceChildren(h("div.schwebe.anweisung", { id: "tipp" }, t("beispiel_tipp"))); return; }
  const m = z.seiten.length, n = m ? aktuelleSeite().nr : 1;
  const teile = [];
  if (m > 1) teile.push(h("div.schwebe", {},
    h("button", { type: "button", disabled: n <= 1, onclick: () => zuSeite(n - 1), "aria-label": t("vorige"), title: t("vorige") }, symbol("zurueck")),
    h("span.zahl", { id: "seitenzahl" }, t("seite", { n, m })),
    h("button", { type: "button", disabled: n >= m, onclick: () => zuSeite(n + 1), "aria-label": t("naechste"), title: t("naechste") }, symbol("vor"))));
  if (z.stellen.length) {
    const i = (z.stelle + 1 + z.stellen.length) % z.stellen.length;
    teile.push(h("div.schwebe", {}, h("button", { type: "button", id: "zurstelle", onclick: () => springe(i) }, symbol("stift"), t("stelle", { n: z.stellen[i].nr }))));
  } else if (m > 2 && n < m) teile.push(h("div.schwebe", {}, h("button", { type: "button", id: "zurletzten", onclick: () => zuSeite(m) }, t("letzte_seite"))));
  if (innerWidth >= 900) teile.push(h("div.schwebe", {},
    h("button", { type: "button", onclick: () => { z.passend = false; setzeZoom(z.zoom / 1.2); }, "aria-label": t("raus"), title: t("raus") }, symbol("minus")),
    h("button.zahl", { type: "button", onclick: () => { z.passend = true; setzeZoom(passenderZoom()); }, title: t("passend") }, Math.round(z.zoom * 100 * 72 / 96) + " %"),
    h("button", { type: "button", onclick: () => { z.passend = false; setzeZoom(z.zoom * 1.2); }, "aria-label": t("rein"), title: t("rein") }, symbol("plus"))));
  lotse.replaceChildren(...teile);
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
  if (w === "hand") { vonHand(); return; }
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
      auswahl.replaceChildren(...["", ...alle].map((x) => h("button.marke", { type: "button", "aria-pressed": String(z.modus.text === x), title: x, onclick: () => { z.modus.text = x; auswahlZeigen(); lotseZeigen(); } }, x ? x.replace(/\n/g, ", ") : t("neuer_text"))));
      return;
    }
  }
  if (!o || z.modus) { auswahl.hidden = true; return; }
  const tat = (id, name, zeichen, tun, klasse = "") => h("button.tat" + klasse, { type: "button", id: "tat-" + id, onclick: tun }, typeof zeichen === "string" ? symbol(zeichen) : zeichen, h("span", {}, t(name)));
  const andere = o.farbe === "blau" ? "schwarz" : "blau";
  auswahl.hidden = false; auswahl.setAttribute("aria-label", t("auswahl"));
  auswahl.replaceChildren(...[
    o.art === "text" ? tat("aendern", "aendern", "stift", () => textBeginnen(o)) : null,
    tat("kleiner", "kleiner", "minus", () => skaliere(o, 1 / 1.12)),
    tat("groesser", "groesser", "plus", () => skaliere(o, 1.12)),
    o.art === "text" && o.datum !== undefined ? tat("form", "form", "format", () => { o.datum = (o.datum + 1) % 3; o.text = datumsText(o.datum); erneuere(o); festhalten(); }) : null,
    o.art === "haken" ? tat("form", "form", "format", () => { o.form = o.form === "kreuz" ? "haken" : "kreuz"; erneuere(o); festhalten(); }) : null,
    tat("farbe", andere, h("span.tropfen", { style: { background: andere === "blau" ? BLAU : SCHWARZ } }), () => { for (const m of gruppe(o)) { m.farbe = andere; erneuere(m); } waehle(o); festhalten(); }),
    z.seiten.length > 1 ? tat("alle", "alle_seiten", "seiten", () => aufAlleSeiten(o)) : null,
    gruppe(o).length > 1 ? tat("loesen", "loesen", "loesen", () => { for (const m of gruppe(o)) { delete m.gruppe; m.el.classList.remove("dabei"); } festhalten(); auswahlZeigen(); }) : null,
    tat("kopie", "kopie", "kopie", () => { const g = kenn(); let n; for (const m of gruppe(o)) { const k = { ...pur(m), id: kenn(), x: m.x + 14, y: m.y + 14 }; if (m.gruppe) k.gruppe = g; z.objekte.push(k); baueObjekt(k); if (m === o) n = k; } waehle(n); festhalten(); }),
    tat("loeschen", "loeschen", "korb", () => entferne(o), ".gefahr")
  ].filter(Boolean));
}

/* ================= Einträge ================= */
function datumsText(form) {
  const d = new Date(), zz = (n) => String(n).padStart(2, "0"), kurz = `${zz(d.getDate())}.${zz(d.getMonth() + 1)}.${d.getFullYear()}`;
  return form === 0 ? `${z.ort}, ${kurz}` : form === 1 ? kurz : `${d.getDate()} ${["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"][d.getMonth()]} ${d.getFullYear()}`;
}
const KREUZ = [[[.1, .1], [.9, .9]], [[.9, .1], [.1, .9]]], HAKEN = [[[.06, .54], [.36, .86], [.95, .1]]];
function hakenBild(o) {
  const s = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  s.setAttribute("viewBox", "0 0 1 1"); s.setAttribute("preserveAspectRatio", "none");
  s.innerHTML = `<path d="${(o.form === "kreuz" ? KREUZ : HAKEN).map((l) => "M" + l.map((p) => p.join(",")).join("L")).join("")}" fill="none" stroke="${o.farbe === "blau" ? BLAU : SCHWARZ}" stroke-width=".13" stroke-linecap="round" stroke-linejoin="round"/>`;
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
  const r = s.ebene.getBoundingClientRect(), px = (e.clientX - r.left) / z.zoom, py = (e.clientY - r.top) / z.zoom, modus = z.modus;
  let letztes = null;
  for (const p of plan(modus)) {
    const o = { id: kenn(), nr: s.nr, farbe: "schwarz", ...p, x: px + p.x, y: py + p.y };
    if (o.art !== "text" && o.b > s.b * .9) { const f = s.b * .9 / o.b; o.b *= f; o.h *= f; }
    z.objekte.push(o); baueObjekt(o); begrenze(o); lege(o); letztes = o;
    if (o.art === "bild") { o.el.classList.add("frisch"); const el = o.el; setTimeout(() => el.classList.remove("frisch"), 400); }
  }
  if (modus.werkzeug !== "text" && modus.werkzeug !== "haken" && navigator.vibrate) { try { navigator.vibrate(12); } catch { /* egal */ } }
  if (modus.werkzeug === "haken") { festhalten(); const g = $("#geist"); if (g) g.remove(); return; }         // mehrere Haken hintereinander setzen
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
    if (bewegt) { o._gezogen = true; setTimeout(() => { o._gezogen = false; }, 60); if (amGriff) gruppe(o).forEach(merkeGroesse); festhalten(); }
  };
  el.addEventListener("pointermove", zieh); el.addEventListener("pointerup", los); el.addEventListener("pointercancel", los);
}

/* ---------- Text schreiben ---------- */
function textBeginnen(o) {
  if (z.schreibt === o) return;
  if (z.gewaehlt !== o) waehle(o, true);
  z.schreibt = o; delete o.datum;
  const f = o.el.querySelector(".schrift");
  o.el.classList.add("schreibt"); document.body.classList.add("tippt");
  try { f.contentEditable = "plaintext-only"; } catch { f.contentEditable = "true"; }
  f.oninput = () => { o.text = f.innerText.replace(/\u00a0/g, " ").replace(/\n$/, ""); };
  f.onpaste = f.contentEditable === "true" ? (e) => { e.preventDefault(); document.execCommand("insertText", false, e.clipboardData.getData("text/plain")); } : null;
  f.onblur = () => textBeenden();
  f.focus({ preventScroll: true });
  const w = getSelection(), r = document.createRange(); r.selectNodeContents(f); r.collapse(false); w.removeAllRanges(); w.addRange(r);
  auswahlZeigen();
  setTimeout(() => { if (z.schreibt === o) o.el.scrollIntoView({ block: "nearest", behavior: "smooth" }); }, 320);     // Bildschirmtastatur abwarten
}
function textBeenden() {
  const o = z.schreibt; if (!o) return;
  z.schreibt = null;
  const f = o.el.querySelector(".schrift"); f.onblur = null; f.oninput = null;
  o.text = f.innerText.replace(/\u00a0/g, " ").replace(/\s+$/, "");
  f.contentEditable = "false"; f.textContent = o.text;
  o.el.classList.remove("schreibt"); document.body.classList.remove("tippt");
  if (!o.text) { entferne(o); return; }
  if (o.text.length > 2) { z.bausteine = [o.text, ...z.bausteine.filter((x) => x !== o.text)].slice(0, 12); werte.setze("bausteine", z.bausteine); }
  fehlendeZeichen(o.text).then((f2) => { if (f2.length) melde(t("schriftzeichen", { z: f2.join(" ") })); }).catch(() => {});
  festhalten();
}

/* ---------- Von Hand unterschreiben ---------- */
async function vonHand() {
  setzeModus(null);
  let striche = [], c, g;
  const mitte = (a, b) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
  const zeichneNeu = (k = devicePixelRatio || 1, ziel = c, zg = g) => {
    zg.setTransform(1, 0, 0, 1, 0, 0); zg.clearRect(0, 0, ziel.width, ziel.height); zg.strokeStyle = zg.fillStyle = "#14131a"; zg.lineCap = zg.lineJoin = "round";
    for (const s of striche) {
      if (s.length === 1) { zg.beginPath(); zg.arc(s[0].x * k, s[0].y * k, 1.5 * k, 0, 7); zg.fill(); continue; }
      for (let i = 1; i < s.length; i++) {          // weiche Bögen von Mitte zu Mitte
        const a = i > 1 ? mitte(s[i - 2], s[i - 1]) : s[0], e = i === s.length - 1 ? s[i] : mitte(s[i - 1], s[i]);
        zg.beginPath(); zg.lineWidth = s[i].d * k; zg.moveTo(a.x * k, a.y * k); zg.quadraticCurveTo(s[i - 1].x * k, s[i - 1].y * k, e.x * k, e.y * k); zg.stroke();
      }
    }
  };
  const merken = h("input", { type: "checkbox" });
  const fertig = await fenster((zu) => {
    c = h("canvas.brett", { "aria-label": t("hand_titel") }); g = c.getContext("2d");
    let an = null;
    const punkt = (e) => { const r = c.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top, z: e.timeStamp }; };
    c.addEventListener("pointerdown", (e) => { e.preventDefault(); c.setPointerCapture(e.pointerId); an = [{ ...punkt(e), d: 2.6 }]; striche.push(an); zeichneNeu(); });
    c.addEventListener("pointermove", (e) => {
      if (!an) return;
      for (const m of (e.getCoalescedEvents && e.getCoalescedEvents().length ? e.getCoalescedEvents() : [e])) {
        const p = punkt(m), v = an[an.length - 1], w = Math.hypot(p.x - v.x, p.y - v.y); if (w < 1.2) continue;
        const tempo = w / Math.max(1, p.z - v.z); p.d = v.d * .72 + Math.max(1.5, Math.min(3.7, 3.7 - tempo * 1.15)) * .28; an.push(p);      // schnell = dünner, wie mit der Feder
      }
      zeichneNeu();
    });
    const auf = () => { an = null; }; c.addEventListener("pointerup", auf); c.addEventListener("pointercancel", auf);
    requestAnimationFrame(() => { const r = c.getBoundingClientRect(), k = devicePixelRatio || 1; c.width = Math.round(r.width * k); c.height = Math.round(r.height * k); });
    return [h("h2", {}, t("hand_titel")), h("div.brettlinie", {}, c), h("label.haken", {}, merken, t("hand_merken")),
      h("div.reihe.ende", {}, h("button.knopf", { type: "button", onclick: () => { striche = []; zeichneNeu(); } }, t("hand_leeren")), h("button.knopf", { type: "button", onclick: () => zu(false) }, t("abbrechen")), h("button.knopf.haupt", { type: "button", id: "handfertig", onclick: () => zu(true) }, t("fertig")))];
  });
  if (!fertig || !striche.length) return;
  const k = 3, gross = leinwand(c.width / (devicePixelRatio || 1) * k, c.height / (devicePixelRatio || 1) * k); zeichneNeu(k, gross, gross.getContext("2d"));
  const zu = zuschneiden(gross, .008); if (!zu) return;
  const url = zu.toDataURL("image/png"), name = "hand-" + kenn();
  z.bilder[name] = { url, b: zu.width, h: zu.height };
  if (merken.checked) { await werte.setze("unterschrift", url); z.bilder.unterschrift = { url, b: zu.width, h: zu.height }; baueLeiste(); setzeModus({ werkzeug: "unterschrift" }); }
  else setzeModus({ werkzeug: "hand", bild: name });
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
  try {
    if (z.gemerkt !== z.bytes) { await werte.setze("sitzung_pdf", z.bytes); z.gemerkt = z.bytes; }
    await werte.setze("sitzung", { name: z.name, objekte: o, bilder: Object.fromEntries([...namen].map((n) => [n, z.bilder[n]])), zeit: Date.now() });
  } catch (e) { console.warn("Zwischenspeichern nicht möglich", e); }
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
const farbwert = (lib, f) => (f === "blau" ? lib.rgb(0x1f / 255, 0x3f / 255, 0x8f / 255) : lib.rgb(.067, .067, .067));
function enthaelt(bytes, wort) {   // sucht z. B. nach einer digitalen Signatur des Absenders
  const w = [...wort].map((c) => c.charCodeAt(0));
  for (let i = bytes.indexOf(w[0]); i !== -1; i = bytes.indexOf(w[0], i + 1)) { let j = 1; while (j < w.length && bytes[i + j] === w[j]) j++; if (j === w.length) return true; }
  return false;
}
async function textAlsBild(o) {   // nur für Zeichen, die die eingebettete Schrift nicht hat
  const k = 5, zeilen = o.text.split("\n"), f = `${o.gr * k}px "QT Sans", "Malgun Gothic", "Noto Sans CJK KR", "Noto Sans KR", sans-serif`, m = leinwand(4, 4).getContext("2d"); m.font = f;
  const c = leinwand(Math.max(...zeilen.map((x) => m.measureText(x).width)) + 4 * k, zeilen.length * o.gr * ZEILENHOEHE * k), g = c.getContext("2d");
  g.font = f; g.fillStyle = o.farbe === "blau" ? BLAU : SCHWARZ; zeilen.forEach((x, i) => g.fillText(x, 0, (GRUNDLINIE + i * ZEILENHOEHE) * o.gr * k));
  return { url: c.toDataURL("image/png"), b: c.width / k, h: c.height / k };
}
export async function baueAusgabe() {
  const lib = await pdfSchreiber(), { PDFDocument, degrees, pushGraphicsState, popGraphicsState, LineCapStyle } = lib;
  let aus = null, alsBild = z.gesperrt;
  if (!alsBild) { try { aus = await PDFDocument.load(z.bytes, { updateMetadata: false, forIncrementalUpdate: enthaelt(z.bytes, "/ByteRange") }); } catch (e) { console.warn("PDF nicht direkt bearbeitbar, speichere als Bild:", e); alsBild = true; } }
  if (alsBild) aus = await PDFDocument.create();
  aus.registerFontkit(lib.schriftwerk);
  let schriftart = null; const eingebettet = new Map();
  const png = async (url) => { if (!eingebettet.has(url)) eingebettet.set(url, await aus.embedPng(datenUrlZuBytes(url))); return eingebettet.get(url); };

  for (const s of z.seiten) {
    const meine = z.objekte.filter((o) => o.nr === s.nr && (o.art !== "text" || o.text.trim()));
    let blatt, lage, dreh = 0;
    if (alsBild) {
      const v = s.seite.getViewport({ scale: 200 / 72 }), c = leinwand(v.width, v.height);
      await s.seite.render({ canvas: c, viewport: v, background: "#ffffff" }).promise;
      blatt = aus.addPage([s.b, s.h]);
      blatt.drawImage(await aus.embedJpg(datenUrlZuBytes(c.toDataURL("image/jpeg", .9))), { x: 0, y: 0, width: s.b, height: s.h });
      c.width = 0; lage = (x, y) => [x, s.h - y];
    } else {
      if (!meine.length) continue;
      blatt = aus.getPage(s.nr - 1);
      const kx = aus.context;
      blatt.node.normalize();
      blatt.node.wrapContentStreams(kx.register(kx.contentStream([pushGraphicsState()])), kx.register(kx.contentStream([popGraphicsState()])));
      lage = (x, y) => s.ansicht.convertToPdfPoint(x, y); dreh = s.dreh;
    }
    for (const o of meine) {
      if (o.art === "bild") {
        const [x, y] = lage(o.x, o.y + o.h);
        blatt.drawImage(await png(await bildQuelle(o)), { x, y, width: o.b, height: o.h, rotate: degrees(dreh) });
      } else if (o.art === "haken") {
        for (const l of o.form === "kreuz" ? KREUZ : HAKEN) for (let i = 1; i < l.length; i++) {
          const [ax, ay] = lage(o.x + l[i - 1][0] * o.b, o.y + l[i - 1][1] * o.h), [bx, by] = lage(o.x + l[i][0] * o.b, o.y + l[i][1] * o.h);
          blatt.drawLine({ start: { x: ax, y: ay }, end: { x: bx, y: by }, thickness: o.b * .13, color: farbwert(lib, o.farbe), lineCap: LineCapStyle.Round });
        }
      } else if ((await fehlendeZeichen(o.text)).length) {
        const b = await textAlsBild(o), [x, y] = lage(o.x, o.y + b.h);
        blatt.drawImage(await png(b.url), { x, y, width: b.b, height: b.h, rotate: degrees(dreh) });
      } else {
        schriftart ??= await aus.embedFont(await schrift("Regular"), { subset: true });
        o.text.replace(/\s+$/, "").split("\n").forEach((zeile, i) => {
          if (!zeile) return;
          const [x, y] = lage(o.x, o.y + (GRUNDLINIE + i * ZEILENHOEHE) * o.gr);
          blatt.drawText(zeile, { x, y, size: o.gr, font: schriftart, color: farbwert(lib, o.farbe), rotate: degrees(dreh) });
        });
      }
    }
  }
  const bytes = await aus.save({ updateFieldAppearances: false });
  // Selbstkontrolle: Das Ergebnis muss sich öffnen lassen und gleich viele Seiten haben
  const probe = await pdfOeffnen(bytes), n = probe.numPages; await probe.loadingTask.destroy();
  if (n !== z.seiten.length) throw new Error("Seitenzahl stimmt nicht");
  return { bytes, alsBild };
}
const ausgabeName = () => dateiName(z.name.replace(/\.pdf$/i, "").replace(/_signed$/i, "") + "_signed") + ".pdf";

async function speichern(wie) {
  textBeenden(); setzeModus(null);
  if (!z.objekte.length) { melde(t("nichts")); return; }
  warten(true);
  let datei, alsBild;
  try {
    let e;
    try { e = await baueAusgabe(); }
    catch (f) { if (z.gesperrt) throw f; console.warn("Zweiter Versuch als Bild:", f); z.gesperrt = true; e = await baueAusgabe(); }
    alsBild = e.alsBild; datei = new File([e.bytes], ausgabeName(), { type: "application/pdf" });
  } catch (e) { meldeFehler(e); return; } finally { warten(false); }
  let gesendet = false;
  if (wie === "teilen") { try { gesendet = await teile(datei); } catch { ladeHerunter(datei, datei.name); } }
  else ladeHerunter(datei, datei.name);
  z.gesichert = true; await sitzungLoeschen();
  await werte.setze("letztes", { seiten: z.seiten.length, b: z.seiten[0].b, h: z.seiten[0].h, objekte: JSON.parse(stand()).filter((o) => (o.art === "bild" && !o.bild.startsWith("hand-")) || o.art === "haken" || o.datum !== undefined) });
  waehle(null);
  await fenster((zu) => h("div.erledigt", {},
    h("h2", {}, wie === "teilen" ? (gesendet ? t("gesendet") : datei.name) : t("gespeichert")),
    h("p.dateiname", {}, datei.name),
    wie === "teilen" ? null : h("p.leise", {}, t("wo") + " " + t("wie")),
    alsBild ? h("p.karte.hinweis.klein", {}, t("als_bild")) : null,
    h("div.stapelknoepfe", {},
      z.reihe.length ? h("button.knopf.haupt.breit", { type: "button", id: "naechstes", onclick: () => { zu(); const [n, ...r] = z.reihe; z.reihe = r; dateiOeffnen(n); } }, t("naechstes", { n: z.reihe.length })) : null,
      kannTeilen(datei) && !gesendet ? h("button.knopf.breit" + (z.reihe.length ? "" : ".haupt"), { type: "button", onclick: async () => { try { if (await teile(datei)) zu(); } catch (e) { meldeFehler(e); } } }, symbol("senden"), t("senden")) : null,
      wie === "teilen" ? h("button.knopf.breit", { type: "button", onclick: () => ladeHerunter(datei, datei.name) }, symbol("sichern"), t("speichern")) : null,
      h("button.knopf.breit", { type: "button", onclick: () => { zu(); dateienWaehlen(); } }, t("anderes")),
      h("button.knopf.breit.rahmenlos", { type: "button", id: "weiterbearbeiten", onclick: () => zu() }, t("weiter_bearbeiten")))));
}

/* ================= Tastatur, Ziehen, Einfügen, Teilen ================= */
document.addEventListener("keydown", (e) => {
  if (!z.doc || document.querySelector("dialog[open]")) return;
  const tippt = z.schreibt || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName), strg = e.ctrlKey || e.metaKey;
  if (e.key === "Escape") { if (z.schreibt) textBeenden(); else if (z.modus) setzeModus(null); else waehle(null); return; }
  if (strg && e.key.toLowerCase() === "s") { e.preventDefault(); speichern("laden"); return; }
  if (tippt) return;
  if (strg && e.key.toLowerCase() === "z") { e.preventDefault(); blaettere(e.shiftKey ? 1 : -1); return; }
  if (strg && e.key.toLowerCase() === "y") { e.preventDefault(); blaettere(1); return; }
  if (strg && (e.key === "+" || e.key === "=" || e.key === "-")) { e.preventDefault(); z.passend = false; setzeZoom(z.zoom * (e.key === "-" ? 1 / 1.2 : 1.2)); return; }
  if (strg && e.key === "0") { e.preventDefault(); z.passend = true; setzeZoom(passenderZoom()); return; }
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
addEventListener("pagehide", () => { if (sitzungMerken.offen()) sitzungMerken.sofort(); });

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
const bereit = (async () => {
  await vorbereiten();
  await bilderLaden();
  z.groessen = { ...VORGABE, ...(await werte.hole("groessen", {})) };
  z.bausteine = await werte.hole("bausteine", []);
  z.ort = await werte.hole("ort", "Wien");
  z.firma = await werte.hole("firma");
  uebersetze(); await zeigeStart();
  document.body.dataset.bereit = "1";
})();
bereit.then(async () => { const d = await geteilteDateien(); if (d.length) dateienOeffnen(d); dienstStarten(); dauerhaftBehalten(); }).catch(meldeFehler);

// Zugang für die automatische Prüfung (tests/)
window.__werkzeug = { z, baueAusgabe, setzeZoom, dateienOeffnen };
