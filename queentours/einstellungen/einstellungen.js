// Einstellungen für alle Werkzeuge: Bilder, Firma, Bank, Personen, Vorgaben, Sicherung
import { $, $$, h, t, woerter, kopfzeile, symbol, beiSprachwechsel, uebersetze, dienstStarten, melde, meldeFehler, warten, frage, waehleDateien, ladeHerunter, verzoegert, istBeispiel, beispielBeenden, WURZEL } from "../gemeinsam/basis.js";
import { werte, kunden, rechnungen, vorbereiten, dauerhaftBehalten, sicherungErstellen, sicherungEinspielen, speicherFehlt } from "../gemeinsam/daten.js";
import { bildAufbereiten } from "../gemeinsam/bilder.js";
import { ibanGueltig, ibanSchoen, heute, datumText } from "../rechnung/logik.js";

woerter({
  ko: {
    titel: "설정", zurueck_unterschreiben: "도장·서명으로 돌아가기", zurueck_rechnung: "인보이스로 돌아가기", gespeichert: "저장됐어요", fehlt_noch: "아직 없음",
    laden_titel: "설정 파일 불러오기", laden_text: "파일 하나로 회사 정보, 도장, 서명, 고객이 한 번에 들어가요.", laden: "설정 파일 선택",
    bilder: "도장, 서명, 로고", bilder_text: "흰 종이에 도장을 찍거나 서명한 뒤 사진을 찍으세요. 흰 배경은 자동으로 지워져요.", stempel: "도장", unterschrift: "서명", logo: "로고 (인보이스용)", leer: "없음", waehlen: "이미지 선택", weg: "삭제", papier: "흰 배경 지우기", ort: "날짜 앞에 넣을 장소",
    firma: "회사", f_name: "회사 이름", f_strasse: "주소", f_plzOrt: "우편번호와 도시", f_land: "나라", f_uid: "VAT 번호 (UID)", f_fn: "회사 등록번호", f_gericht: "등록 법원", f_email: "이메일", f_web: "홈페이지",
    bank: "은행 계좌", b_inhaber: "예금주", b_institut: "은행", b_iban: "IBAN", b_bic: "BIC / SWIFT", iban_gut: "IBAN이 맞아요.", iban_schlecht: "IBAN이 맞지 않아요. 숫자를 다시 확인하세요.",
    personen: "담당자", personen_text: "이 기기를 쓰는 사람을 고르세요. 이름과 전화번호가 인보이스에 들어가요.", p_name: "이름", p_tel: "전화", p_email: "이메일", p_dazu: "담당자 추가",
    vorgaben: "인보이스 기본값", vorgaben_text: "세금 문구, 지급 기한, 도장", v_steuer: "세금 문구", v_steuer_text: "오스트리아 법에 따라 인보이스에 세금 문구가 있어야 해요. 어떤 문구인지 세무사에게 한 번만 확인하세요.", steuer_offen: "아직 정하지 않음", steuer_marge: "여행사 마진 과세 (§ 23 UStG)", steuer_reverse: "리버스 차지 (EU 사업자)", steuer_satz: "부가세 별도 (%)", steuer_text: "직접 쓰기", v_satz: "부가세율 %", v_ziel: "지급 기한 (일수)", v_stempel: "인보이스에 도장 넣기", v_spesen: "‘은행 수수료는 보내는 쪽 부담 (OUR)’ 문구 넣기",
    sicherung: "백업", sicherung_text: "모든 내용은 이 기기에만 있어요. 가끔 백업을 저장해서 Google Drive에 넣어 두세요. 다른 기기에서 불러오면 그대로 이어서 쓸 수 있어요.", sichern: "백업 저장", einspielen: "백업 불러오기", letzte: "마지막 백업: {wann}", nie: "없음", inhalt: "고객 {k}곳, 인보이스 {r}개",
    eingespielt: "불러왔어요. 고객 {k}곳, 인보이스 {r}개가 새로 들어왔어요.", texte: "저장된 글자 지우기", texte_weg: "저장된 글자를 지웠어요.", alles_weg: "이 기기에서 모두 지우기", alles_weg_frage: "도장, 서명, 고객, 인보이스를 이 기기에서 모두 지울까요? 백업이 없으면 되돌릴 수 없어요.", loeschen: "모두 지우기", geloescht: "모두 지웠어요.", lizenzen: "사용한 프로그램과 글꼴"
  },
  de: {
    titel: "Einstellungen", zurueck_unterschreiben: "Zurück zum Unterschreiben", zurueck_rechnung: "Zurück zu den Rechnungen", gespeichert: "Gespeichert", fehlt_noch: "fehlt noch",
    laden_titel: "Einrichtungsdatei laden", laden_text: "Eine Datei bringt Firmendaten, Stempel, Unterschrift und Kunden auf einmal mit.", laden: "Einrichtungsdatei wählen",
    bilder: "Stempel, Unterschrift, Logo", bilder_text: "Auf weißem Papier stempeln oder unterschreiben und fotografieren. Der weiße Hintergrund wird automatisch entfernt.", stempel: "Stempel", unterschrift: "Unterschrift", logo: "Logo (für Rechnungen)", leer: "Noch keines", waehlen: "Bild wählen", weg: "Entfernen", papier: "Weißen Hintergrund entfernen", ort: "Ort vor dem Datum",
    firma: "Firma", f_name: "Name", f_strasse: "Straße", f_plzOrt: "PLZ und Ort", f_land: "Land", f_uid: "UID-Nummer", f_fn: "Firmenbuchnummer", f_gericht: "Firmenbuchgericht", f_email: "E-Mail", f_web: "Website",
    bank: "Bankverbindung", b_inhaber: "Kontoinhaber", b_institut: "Bank", b_iban: "IBAN", b_bic: "BIC / SWIFT", iban_gut: "Die IBAN stimmt.", iban_schlecht: "Diese IBAN stimmt nicht. Bitte die Ziffern prüfen.",
    personen: "Ansprechpersonen", personen_text: "Auswählen, wer an diesem Gerät arbeitet. Name und Telefon stehen auf der Rechnung.", p_name: "Name", p_tel: "Telefon", p_email: "E-Mail", p_dazu: "Person hinzufügen",
    vorgaben: "Vorgaben für Rechnungen", vorgaben_text: "Steuerhinweis, Zahlungsziel, Stempel", v_steuer: "Steuerhinweis", v_steuer_text: "Österreichische Rechnungen brauchen einen Steuersatz oder einen Hinweis. Welcher richtig ist, einmal mit der Steuerberaterin klären.", steuer_offen: "Noch nicht festgelegt", steuer_marge: "Margenbesteuerung Reiseleistungen (§ 23 UStG)", steuer_reverse: "Reverse Charge (Unternehmen in der EU)", steuer_satz: "Zuzüglich Umsatzsteuer", steuer_text: "Eigener Text", v_satz: "Umsatzsteuer in %", v_ziel: "Zahlungsziel in Tagen", v_stempel: "Stempel auf die Rechnung", v_spesen: "Hinweis „Bankspesen zahlt der Auftraggeber (OUR)“",
    sicherung: "Sicherung", sicherung_text: "Alles liegt nur auf diesem Gerät. Ab und zu eine Sicherung speichern und in Google Drive ablegen. Auf einem anderen Gerät geladen, geht es dort gleich weiter.", sichern: "Sicherung speichern", einspielen: "Sicherung laden", letzte: "Letzte Sicherung: {wann}", nie: "noch nie", inhalt: "{k} Kunden, {r} Rechnungen",
    eingespielt: "Geladen. Neu dazugekommen: {k} Kunden, {r} Rechnungen.", texte: "Gemerkte Texte löschen", texte_weg: "Gemerkte Texte gelöscht.", alles_weg: "Alles von diesem Gerät löschen", alles_weg_frage: "Stempel, Unterschrift, Kunden und Rechnungen von diesem Gerät löschen? Ohne Sicherung lässt sich das nicht rückgängig machen.", loeschen: "Alles löschen", geloescht: "Alles gelöscht.", lizenzen: "Verwendete Programme und Schriften"
  }
});

const feld = (name, eingabe, hilfe) => h("label.feld", {}, h("span", {}, name), eingabe, hilfe);
const gespeichert = verzoegert(() => melde(t("gespeichert"), { dauer: 1600 }), 600);
let d = {};
async function laden() {
  for (const k of ["firma", "bank", "personen", "person", "vorgaben", "stempel", "unterschrift", "logo", "ort", "letzte_sicherung"]) d[k] = await werte.hole(k);
  d.firma ??= {}; d.bank ??= {}; d.personen ??= []; d.vorgaben = { sprache: "en", ziel: 7, spesen: false, stempel: true, ...(d.vorgaben || {}) }; d.vorgaben.steuer = { art: "", satz: 20, text: "", ...(d.vorgaben.steuer || {}) };
  d.kunden = (await kunden.alle()).length; d.rechnungen = (await rechnungen.alle()).length;
}
const halte = async (k) => { await werte.setze(k, d[k]); gespeichert(); };

function bildFach(name) {
  const papier = h("input", { type: "checkbox", checked: name !== "logo" }), schau = h("div.schau", {}, d[name] ? h("img", { src: d[name], alt: t(name) }) : t("leer"));
  return h("div.fach", { id: "fach-" + name }, h("strong", {}, t(name)), schau,
    h("div.reihe", {}, h("button.knopf.eng", { type: "button", onclick: async () => {
      const [f] = await waehleDateien({ accept: "image/*" }); if (!f) return; warten(true);
      try { d[name] = await bildAufbereiten(f, { papierWeg: papier.checked }); await halte(name); zeige(); } catch (e) { meldeFehler(e); } finally { warten(false); }
    } }, t("waehlen")), d[name] ? h("button.knopf.quadrat.rahmenlos.gefahr", { type: "button", title: t("weg"), "aria-label": `${t(name)}: ${t("weg")}`, onclick: async () => { d[name] = null; await werte.loesche(name); zeige(); } }, symbol("korb")) : null),
    h("label.haken.klein", {}, papier, t("papier")));
}
async function einspielen() {
  const [f] = await waehleDateien({ accept: "application/json,.json" }); if (!f) return; warten(true);
  try {
    let daten; try { daten = JSON.parse(await f.text()); } catch { daten = null; }
    const e = await sicherungEinspielen(daten); await laden(); zeige(); melde(t("eingespielt", { k: e.kundenNeu, r: e.rechnungenNeu }), { dauer: 7000 });
  } catch (e) { meldeFehler(e); } finally { warten(false); }
}
async function sichern() {
  ladeHerunter(new Blob([JSON.stringify(await sicherungErstellen())], { type: "application/json" }), `Queen_Tours_Sicherung_${heute()}.json`);
  d.letzte_sicherung = new Date().toISOString(); await werte.setze("letzte_sicherung", d.letzte_sicherung); zeige();
}

function zeige() {
  kopfzeile({ titel: "titel", ohneEinstellungen: true }); document.title = "Queen Tours – " + t("titel");
  const von = new URL(location.href).searchParams.get("von") || "", zurueck = von.startsWith("unterschreiben") ? "unterschreiben" : von.startsWith("rechnung") ? "rechnung" : null;
  const text = (gruppe, name, art = {}) => h("input", { id: gruppe + "-" + name, value: d[gruppe][name] || "", ...art, onchange: (e) => { d[gruppe][name] = e.target.value.trim(); halte(gruppe); } });
  const ibanHilfe = h("small"), iban = text("bank", "iban", { spellcheck: false, autocapitalize: "characters" });
  const zeigeIban = () => { const w = iban.value.trim(), gut = ibanGueltig(w); ibanHilfe.textContent = w ? t(gut ? "iban_gut" : "iban_schlecht") : ""; ibanHilfe.className = gut ? "gut" : "schlecht"; if (gut) iban.value = ibanSchoen(w); };
  iban.addEventListener("change", () => { zeigeIban(); d.bank.iban = iban.value.trim(); halte("bank"); });
  const v = d.vorgaben, steuerExtra = v.steuer.art === "satz" ? feld(t("v_satz"), h("input", { type: "number", min: 0, max: 30, step: "0.1", value: v.steuer.satz, onchange: (e) => { v.steuer.satz = Number(e.target.value) || 0; halte("vorgaben"); } })) : v.steuer.art === "text" ? feld(t("steuer_text"), h("textarea", { value: v.steuer.text || "", onchange: (e) => { v.steuer.text = e.target.value.trim(); halte("vorgaben"); } })) : null;
  const vHaken = (n) => h("label.haken", {}, h("input", { type: "checkbox", id: "v-" + n, checked: !!v[n], onchange: (e) => { v[n] = e.target.checked; halte("vorgaben"); } }), t("v_" + n));
  const eingerichtet = d.firma.name && d.stempel;
  const einrichtung = h("section.karte" + (eingerichtet ? "" : ".hinweis"), {}, h("h2", {}, t("laden_titel")), h("p.leise", {}, t("laden_text")), h("button.knopf" + (eingerichtet ? "" : ".haupt"), { type: "button", id: "einrichten", style: { marginTop: "12px" }, onclick: einspielen }, symbol("datei"), t("laden")));
  const offen = new Set($$("details[open]").map((x) => x.id));          // aufgeklappt bleibt aufgeklappt
  const fach = (name, kurz, ...inhalt) => h("details.karte.mehr", { id: "s-" + name, open: offen.has("s-" + name) }, h("summary", {}, h("h2", {}, t(name)), kurz ? h("span.leise.klein", {}, kurz) : kurz === "" ? null : h("span.klein.schlecht", {}, t("fehlt_noch"))), ...inhalt);
  const wer = d.personen.find((p) => p.id === d.person);
  $("#alles").replaceChildren(...[
    zurueck ? h("div", {}, h("a.knopf", { href: new URL(zurueck + "/" + (von.includes("#") ? von.slice(von.indexOf("#")) : ""), WURZEL).href }, symbol("zurueck"), t("zurueck_" + zurueck))) : null,
    eingerichtet ? null : einrichtung,
    fach("bilder", d.stempel && d.unterschrift ? "" : null, h("p.leise", {}, t("bilder_text")), h("div.bilder", {}, ["stempel", "unterschrift", "logo"].map(bildFach)), h("div.stapel", {}, feld(t("ort"), h("input", { id: "ort", value: d.ort || "Wien", style: { maxWidth: "240px" }, onchange: (e) => { d.ort = e.target.value.trim() || "Wien"; halte("ort"); } })))),
    fach("firma", d.firma.name || null, h("div.stapel", {}, feld(t("f_name"), text("firma", "name")), h("div.raster", {}, feld(t("f_strasse"), text("firma", "strasse")), feld(t("f_plzOrt"), text("firma", "plzOrt")), feld(t("f_land"), text("firma", "land"))), h("div.raster", {}, feld(t("f_uid"), text("firma", "uid")), feld(t("f_fn"), text("firma", "fn")), feld(t("f_gericht"), text("firma", "gericht"))), h("div.raster", {}, feld(t("f_email"), text("firma", "email", { type: "email" })), feld(t("f_web"), text("firma", "web"))))),
    fach("bank", d.bank.iban ? d.bank.institut || "" : null, h("div.stapel", {}, h("div.raster", {}, feld(t("b_inhaber"), text("bank", "inhaber")), feld(t("b_institut"), text("bank", "institut"))), h("div.raster", {}, feld(t("b_iban"), iban, ibanHilfe), feld(t("b_bic"), text("bank", "bic", { spellcheck: false }))))),
    fach("personen", (wer && wer.name) || null, h("p.leise", {}, t("personen_text")), h("div.stapel", {}, d.personen.map((p) => h("div.person", {}, h("input", { type: "radio", name: "person", checked: d.person === p.id, "aria-label": p.name, onchange: () => { d.person = p.id; halte("person"); } }), ["name", "tel", "email"].map((n) => h("input", { value: p[n] || "", placeholder: t("p_" + n), "aria-label": t("p_" + n), onchange: (e) => { p[n] = e.target.value.trim(); if (!p.name && !p.tel && !p.email) { d.personen = d.personen.filter((x) => x !== p); zeige(); } halte("personen"); } })))),
      h("div", {}, h("button.knopf.eng", { type: "button", onclick: () => { d.personen.push({ id: Date.now().toString(36), name: "", tel: "", email: "" }); if (d.personen.length === 1) { d.person = d.personen[0].id; halte("person"); } zeige(); } }, symbol("plus"), t("p_dazu"))))),
    fach("vorgaben", t("vorgaben_text"), h("div.stapel", {}, feld(t("v_steuer"), h("select", { id: "v-steuer", onchange: (e) => { v.steuer.art = e.target.value; halte("vorgaben"); zeige(); } }, ["", "marge", "reverse", "satz", "text"].map((a) => h("option", { value: a, selected: v.steuer.art === a }, t("steuer_" + (a || "offen"))))), h("small", {}, t("v_steuer_text"))), steuerExtra, feld(t("v_ziel"), h("input", { type: "number", min: 0, max: 120, value: v.ziel, style: { maxWidth: "140px" }, onchange: (e) => { v.ziel = Number(e.target.value) || 0; halte("vorgaben"); } })), h("div", {}, vHaken("stempel"), vHaken("spesen")))),
    h("section.karte", { id: "sicherung" }, h("h2", {}, t("sicherung")), h("p.leise", {}, t("sicherung_text")), h("p", { style: { marginTop: "8px" } }, t("inhalt", { k: d.kunden, r: d.rechnungen }) + ". " + t("letzte", { wann: d.letzte_sicherung ? datumText(d.letzte_sicherung.slice(0, 10), "de") : t("nie") })),
      h("div.reihe", { style: { marginTop: "12px" } }, h("button.knopf", { type: "button", id: "sichern", onclick: () => sichern().catch(meldeFehler) }, symbol("sichern"), t("sichern")), h("button.knopf", { type: "button", id: "einspielen", onclick: einspielen }, symbol("datei"), t("einspielen")))),
    eingerichtet ? einrichtung : null,
    h("div.reihe", {}, h("button.knopf.rahmenlos.eng", { type: "button", onclick: async () => { await werte.loesche("bausteine"); melde(t("texte_weg")); } }, t("texte")), h("button.knopf.rahmenlos.eng.gefahr", { type: "button", id: "allesweg", onclick: async () => { if (!(await frage(t("alles_weg_frage"), { ja: t("loeschen") }))) return; await allesLoeschen(); melde(t("geloescht")); } }, t("alles_weg")), h("a.knopf.rahmenlos.eng", { href: new URL("gemeinsam/bibliotheken/LIZENZEN.html", WURZEL).href }, t("lizenzen")))
  ].filter(Boolean));
  if (iban.value) zeigeIban();
}
async function allesLoeschen() {
  for (const k of ["firma", "bank", "personen", "person", "vorgaben", "stempel", "unterschrift", "logo", "ort", "bausteine", "groessen", "sitzung", "sitzung_pdf", "letztes", "letzte_sicherung"]) await werte.loesche(k);
  for (const k of await kunden.alle()) await kunden.loesche(k.id);
  for (const r of await rechnungen.alle()) await rechnungen.loesche(r.id);
  try { for (const k of ["qt_stamp", "qt_sig", "qt_place"]) localStorage.removeItem(k); } catch { /* gesperrt */ }
  d = {}; await laden(); zeige();
}
beiSprachwechsel(zeige);
(async () => {
  if (istBeispiel) return beispielBeenden(new URL("einstellungen/", WURZEL).href);          // hier geht es immer um die echten Daten
  await vorbereiten(); await laden(); uebersetze(); zeige();
  if (await speicherFehlt()) melde(t("speicher_fehlt"), { fehler: true, dauer: 0 });
  document.body.dataset.bereit = "1"; dienstStarten(); dauerhaftBehalten();
})().catch(meldeFehler);
