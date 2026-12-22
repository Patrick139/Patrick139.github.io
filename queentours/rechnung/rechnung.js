// Rechnungen schreiben, ausstellen, berichtigen, stornieren und als Liste ausgeben. Alles bleibt im Browser.
import { $, $$, h, t, woerter, sprache, beiSprachwechsel, kopfzeile, symbol, melde, meldeFehler, warten, fenster, frage, verzoegert, ladeHerunter, kannTeilen, teile, waehleDateien, dateiName, dienstStarten, uebersetze, istBeispiel, WURZEL } from "../gemeinsam/basis.js";
import { werte, kunden, rechnungen, kenn, vorbereiten, dauerhaftBehalten, sicherungErstellen, speicherFehlt } from "../gemeinsam/daten.js";
import { leinwand } from "../gemeinsam/bilder.js";
import { pdfOeffnen, fehlendeZeichen } from "../gemeinsam/pdfwerk.js";
import { excelDatei } from "../gemeinsam/excel.js";
import { baueRechnung, ausPdf } from "./rechnung-pdf.js";
import { heute, plusTage, zahl, betrag, menge, datumText, zeitraumText, zeitraum, zeilenSumme, summen, naechsteNummer, musterGueltig, gleicheNummer, stand, pruefe, nurVolle, ausTabelle } from "./logik.js";

woerter({
  ko: {
    titel: "인보이스", reiter_rechnungen: "인보이스", reiter_kunden: "고객", neu: "새 인보이스", suchen: "번호, 고객, 단체 코드 찾기", alle_jahre: "전체",
    spalte_nr: "번호", spalte_kunde: "고객 · 단체", spalte_datum: "발행일", spalte_faellig: "지급 기한", spalte_betrag: "금액 (EUR)", spalte_stand: "상태",
    st_entwurf: "작성 중", st_offen: "미입금", st_ueberfaellig: "기한 지남", st_bezahlt: "입금 완료", st_storniert: "취소됨", st_storno: "취소 인보이스",
    offene: "미입금 {n}건, EUR {summe}", davon: "그중 {n}건은 기한이 지났어요.", keine: "아직 인보이스가 없어요.", nichts_gefunden: "찾은 인보이스가 없어요.", ohne_nummer: "번호 없음", fassung: "수정본 {n}",
    excel: "엑셀 목록", einlesen: "PDF에서 불러오기", sicherung: "백업 저장", sicherung_rat: "마지막 백업: {wann}. 인보이스는 이 기기에만 저장돼요.", nie: "없음", sicherung_ok: "백업을 저장했어요. Google Drive에 넣어 두세요.",
    wer: "누구에게 보내는 인보이스예요?", neuer_kunde: "새 고객", zuletzt_am: "최근: {nr}", noch_keine: "아직 없음",
    kunde: "고객", aendern: "고치기", rechnungsdaten: "인보이스 정보", nummer: "인보이스 번호", datum: "발행일", faellig: "지급 기한", rsprache: "인보이스 언어", aussteller: "담당자",
    reise: "여행", gruppe: "단체 코드", gruppe_platz: "예: AB 270315 KE", von: "여행 시작", bis: "여행 끝", posten: "항목", haeufig: "자주 쓰는 항목", was: "내용", preis: "단가 (EUR)", posten_dazu: "항목 추가", posten_weg: "항목 삭제", mit_datum: "날짜 넣기", excel_tipp: "엑셀에서 여러 줄을 복사해서 내용 칸에 붙여 넣을 수 있어요 (내용, Pax, Stay, 단가).", eingefuegt: "{n}줄을 넣었어요.",
    weiteres: "기타", weiteres_text: "세금 문구, 비고, 도장", steuer: "세금 문구", steuer_offen: "아직 정하지 않음", steuer_marge: "여행사 마진 과세 (§ 23 UStG)", steuer_reverse: "리버스 차지 (EU 사업자)", steuer_satz: "부가세 별도 (%)", steuer_text: "직접 쓰기", steuer_hilfe: "어떤 문구가 맞는지는 세무사가 정해요. 설정에서 한 번 정하면 계속 적용돼요.", satz: "부가세율 %", bemerkung: "비고", bemerkung_platz: "인보이스에 함께 인쇄돼요", mit_stempel: "도장 넣기", mit_spesen: "‘은행 수수료는 보내는 쪽 부담 (OUR)’ 문구 넣기",
    gesamt: "합계", vorschau: "미리보기", formular: "고치기", ausstellen: "발행하고 PDF 저장", ausstellen_kurz: "발행", entwurf_weg: "작성 중인 인보이스 지우기", entwurf_weg_frage: "작성 중인 인보이스를 지울까요?", wirklich_loeschen: "지우기",
    pruefen_titel: "발행하기 전에", trotzdem: "그대로 발행하기", zurueck: "돌아가서 고치기",
    p_kunde_fehlt: "고객이 없어요.", p_adresse_fehlt: "고객 주소가 없어요.", p_nummer_fehlt: "인보이스 번호가 없어요.", p_nummer_doppelt: "이 번호는 이미 사용했어요. 번호는 한 번만 쓸 수 있어요.", p_datum_fehlt: "발행일이 없어요.", p_positionen_fehlen: "항목이 없어요.", p_text_fehlt: "내용이 없는 항목이 있어요.", p_preis_fehlt: "단가가 없거나 숫자가 아닌 항목이 있어요.", p_zeitraum_fehlt: "여행 기간이 없어요. 오스트리아 인보이스에는 꼭 들어가야 해요.", p_zeitraum_verkehrt: "여행 끝 날짜가 시작 날짜보다 빨라요.", p_faellig_vor_datum: "지급 기한이 발행일보다 빨라요.", p_summe_null: "합계가 0이거나 마이너스예요.", p_steuer_offen: "세금 문구가 정해지지 않았어요. 세무사에게 한 번 확인하고 설정에서 골라 주세요.", p_uid_fehlt: "리버스 차지에는 고객의 VAT 번호가 필요해요.", p_erste: "이 프로그램에서 이 고객에게 처음 발행하는 인보이스예요. 마지막으로 보낸 인보이스의 다음 번호가 맞는지 확인하세요: {nr}",
    fertig_titel: "{nr} 발행했어요", fertig_text: "PDF는 다운로드 폴더에 있어요.", pdf: "PDF 저장", senden: "보내기", zur_liste: "목록으로",
    bezahlt: "입금 확인", bezahlt_am: "입금일", eingelangt: "받은 금액 (EUR)", differenz: "차이", bezahlt_weg: "입금 기록 지우기", speichern: "저장", bezahlt_info: "{datum} 입금, EUR {betrag}",
    falsch: "잘못 만들었나요?", berichtigen_kurz: "같은 번호로 고쳐서 다시 발행해요.", stornieren_kurz: "이미 보낸 인보이스를 취소해요.", loeschen_kurz: "아직 아무에게도 보내지 않았을 때만 지워요.",
    berichtigen: "수정하기", berichtigen_text: "같은 번호로 수정본을 만들어요. 인보이스에 ‘Corrected invoice’라고 표시되고, 이전 버전도 남아 있어요.", stornieren: "인보이스 취소", stornieren_text: "취소 인보이스를 만들고 원래 인보이스는 취소됨으로 표시해요.", vorlage: "복사해서 새로 만들기", loeschen: "인보이스 지우기", loeschen_text: "아직 아무에게도 보내지 않은 인보이스만 지우세요. {nr} 번호는 다시 쓸 수 있어요. 이미 보냈다면 지우지 말고 취소하거나 수정하세요.", loeschen_fassung: "이 수정본 지우기", loeschen_fassung_text: "아직 아무에게도 보내지 않은 수정본만 지우세요. {nr}의 이전 버전이 다시 유효해요.", fruehere: "이전 버전", zeitraum: "여행 기간", steuerhinweis: "세금 문구", ersetzt_von: "취소 인보이스: {nr}",
    k_name: "회사 이름", k_adresse: "주소", k_tel: "전화", k_uid: "VAT 번호 / 사업자 번호", k_muster: "번호 규칙", k_muster_hilfe: "{JJJJ} 연도, {JJ} 연도 두 자리, {MM} 월, {NN} 순번", k_zuletzt: "마지막으로 쓴 번호", k_naechste: "다음 번호: {nr}", k_nummer_aendern: "번호 규칙 바꾸기", k_muster_falsch: "규칙에 {NN}이 있어야 해요.", k_ziel: "지급 기한 (일수)", k_person: "담당자", k_loeschen: "고객 삭제", k_loeschen_frage: "‘{name}’을(를) 삭제할까요? 이미 만든 인보이스는 그대로 남아요.", k_name_fehlt: "회사 이름을 입력하세요.", kunden_leer: "아직 고객이 없어요.",
    firma_fehlt: "회사 정보가 아직 없어요", firma_fehlt_text: "설정에서 설정 파일을 불러오거나 회사 이름, 주소, 은행 정보를 입력하세요.", zu_einstellungen: "설정 열기",
    gelesen: "인보이스 {n}개를 불러왔어요.", nichts_gelesen: "이 프로그램으로 만든 인보이스 PDF가 아니에요.", schriftzeichen: "이 글자는 인보이스에 인쇄되지 않아요: {z}", ungueltig: "숫자가 아니에요", entwurf_gespeichert: "자동으로 저장돼요"
  },
  de: {
    titel: "Rechnungen", reiter_rechnungen: "Rechnungen", reiter_kunden: "Kunden", neu: "Neue Rechnung", suchen: "Nummer, Kunde, Gruppencode", alle_jahre: "Alle",
    spalte_nr: "Nummer", spalte_kunde: "Kunde, Gruppe", spalte_datum: "Ausgestellt", spalte_faellig: "Fällig", spalte_betrag: "Betrag (EUR)", spalte_stand: "Stand",
    st_entwurf: "Entwurf", st_offen: "Offen", st_ueberfaellig: "Überfällig", st_bezahlt: "Bezahlt", st_storniert: "Storniert", st_storno: "Storno",
    offene: "{n} offen, zusammen EUR {summe}", davon: "Davon {n} überfällig.", keine: "Noch keine Rechnung.", nichts_gefunden: "Keine Rechnung gefunden.", ohne_nummer: "ohne Nummer", fassung: "Fassung {n}",
    excel: "Excel-Liste", einlesen: "Aus PDF einlesen", sicherung: "Sicherung speichern", sicherung_rat: "Letzte Sicherung: {wann}. Die Rechnungen liegen nur auf diesem Gerät.", nie: "noch nie", sicherung_ok: "Sicherung gespeichert. Am besten in Google Drive ablegen.",
    wer: "An wen geht die Rechnung?", neuer_kunde: "Neuer Kunde", zuletzt_am: "Zuletzt: {nr}", noch_keine: "noch keine",
    kunde: "Kunde", aendern: "Ändern", rechnungsdaten: "Rechnung", nummer: "Rechnungsnummer", datum: "Ausgestellt am", faellig: "Fällig am", rsprache: "Sprache der Rechnung", aussteller: "Ansprechperson",
    reise: "Reise", gruppe: "Gruppencode", gruppe_platz: "z. B. AB 270315 KE", von: "Reise von", bis: "Reise bis", posten: "Positionen", haeufig: "Häufige Positionen", was: "Leistung", preis: "Preis (EUR)", posten_dazu: "Position hinzufügen", posten_weg: "Position löschen", mit_datum: "Datum hinzufügen", excel_tipp: "Mehrere Zeilen aus Excel lassen sich in das Feld „Leistung“ einfügen (Leistung, Pax, Stay, Preis).", eingefuegt: "{n} Zeilen eingefügt.",
    weiteres: "Weitere Angaben", weiteres_text: "Steuerhinweis, Bemerkung, Stempel", steuer: "Steuerhinweis", steuer_offen: "Noch nicht festgelegt", steuer_marge: "Margenbesteuerung Reiseleistungen (§ 23 UStG)", steuer_reverse: "Reverse Charge (Unternehmen in der EU)", steuer_satz: "Zuzüglich Umsatzsteuer", steuer_text: "Eigener Text", steuer_hilfe: "Welcher Hinweis richtig ist, legt die Steuerberaterin fest. Einmal in den Einstellungen gewählt, gilt er für alle neuen Rechnungen.", satz: "Umsatzsteuer in %", bemerkung: "Bemerkung", bemerkung_platz: "Wird auf der Rechnung mitgedruckt", mit_stempel: "Mit Stempel", mit_spesen: "Hinweis „Bankspesen zahlt der Auftraggeber (OUR)“",
    gesamt: "Gesamt", vorschau: "Vorschau", formular: "Bearbeiten", ausstellen: "Ausstellen und PDF speichern", ausstellen_kurz: "Ausstellen", entwurf_weg: "Entwurf löschen", entwurf_weg_frage: "Diesen Entwurf löschen?", wirklich_loeschen: "Löschen",
    pruefen_titel: "Vor dem Ausstellen", trotzdem: "Trotzdem ausstellen", zurueck: "Zurück und ändern",
    p_kunde_fehlt: "Es ist kein Kunde gewählt.", p_adresse_fehlt: "Die Anschrift des Kunden fehlt.", p_nummer_fehlt: "Die Rechnungsnummer fehlt.", p_nummer_doppelt: "Diese Nummer ist schon vergeben. Jede Nummer darf es nur einmal geben.", p_datum_fehlt: "Das Rechnungsdatum fehlt.", p_positionen_fehlen: "Es gibt noch keine Position.", p_text_fehlt: "Bei einer Position fehlt die Leistung.", p_preis_fehlt: "Bei einer Position fehlt der Preis oder er ist keine Zahl.", p_zeitraum_fehlt: "Der Reisezeitraum fehlt. Auf österreichischen Rechnungen ist er Pflicht.", p_zeitraum_verkehrt: "Das Ende der Reise liegt vor dem Beginn.", p_faellig_vor_datum: "Die Fälligkeit liegt vor dem Rechnungsdatum.", p_summe_null: "Die Summe ist null oder negativ.", p_steuer_offen: "Der Steuerhinweis ist noch nicht festgelegt. Einmal mit der Steuerberaterin klären und in den Einstellungen wählen.", p_uid_fehlt: "Für Reverse Charge braucht es die UID des Kunden.", p_erste: "Erste Rechnung an diesen Kunden in diesem Programm. Bitte prüfen, ob {nr} auf die letzte Rechnung folgt.",
    fertig_titel: "{nr} ist ausgestellt", fertig_text: "Das PDF liegt im Ordner Downloads.", pdf: "PDF speichern", senden: "Senden", zur_liste: "Zur Liste",
    bezahlt: "Zahlung eintragen", bezahlt_am: "Eingegangen am", eingelangt: "Eingegangener Betrag (EUR)", differenz: "Differenz", bezahlt_weg: "Zahlung entfernen", speichern: "Speichern", bezahlt_info: "Am {datum} eingegangen: EUR {betrag}",
    falsch: "Ist etwas falsch?", berichtigen_kurz: "Mit derselben Nummer neu ausstellen.", stornieren_kurz: "Für Rechnungen, die schon verschickt sind.", loeschen_kurz: "Nur, wenn sie noch niemand bekommen hat.",
    berichtigen: "Berichtigen", berichtigen_text: "Es entsteht eine berichtigte Rechnung mit derselben Nummer. Sie ist als „Corrected invoice“ bzw. „Berichtigte Rechnung“ gekennzeichnet, die frühere Fassung bleibt erhalten.", stornieren: "Stornieren", stornieren_text: "Es entsteht eine Stornorechnung mit eigener Nummer. Die ursprüngliche Rechnung gilt danach als storniert.", vorlage: "Als Vorlage für eine neue", loeschen: "Rechnung löschen", loeschen_text: "Nur löschen, wenn die Rechnung noch niemand bekommen hat. Die Nummer {nr} wird dann wieder frei. Eine verschickte Rechnung bitte stornieren oder berichtigen.", loeschen_fassung: "Diese Fassung löschen", loeschen_fassung_text: "Nur löschen, wenn diese Fassung noch niemand bekommen hat. Danach gilt wieder die frühere Fassung von {nr}.", fruehere: "Frühere Fassungen", zeitraum: "Reisezeitraum", steuerhinweis: "Steuerhinweis", ersetzt_von: "Stornorechnung: {nr}",
    k_name: "Firma", k_adresse: "Anschrift", k_tel: "Telefon", k_uid: "UID / Steuernummer", k_muster: "Muster der Rechnungsnummer", k_muster_hilfe: "{JJJJ} Jahr, {JJ} Jahr kurz, {MM} Monat, {NN} laufende Nummer", k_zuletzt: "Zuletzt vergebene Nummer", k_naechste: "Nächste Nummer: {nr}", k_nummer_aendern: "Nummernmuster ändern", k_muster_falsch: "Im Muster fehlt {NN}.", k_ziel: "Zahlungsziel in Tagen", k_person: "Ansprechperson", k_loeschen: "Löschen", k_loeschen_frage: "„{name}“ löschen? Bereits erstellte Rechnungen bleiben erhalten.", k_name_fehlt: "Der Firmenname fehlt.", kunden_leer: "Noch keine Kunden.",
    firma_fehlt: "Die Firmendaten fehlen noch", firma_fehlt_text: "In den Einstellungen die Einrichtungsdatei laden oder Name, Anschrift und Bankverbindung eintragen.", zu_einstellungen: "Einstellungen öffnen",
    gelesen: "{n} Rechnungen eingelesen.", nichts_gelesen: "Das ist kein PDF, das mit diesem Programm erstellt wurde.", schriftzeichen: "Diese Zeichen lassen sich nicht drucken: {z}", ungueltig: "Das ist keine Zahl", entwurf_gespeichert: "Wird automatisch gespeichert"
  }
});
const VORLAGEN = { en: ["Tour fee (bus, hotel, meals, entrance fees)", "Tour fee (meals, entrance fees, guide)", "Single room supplement", "Deposit received", "ADD"], de: ["Reiseleistung (Bus, Hotel, Verpflegung, Eintritte)", "Reiseleistung (Verpflegung, Eintritte, Reiseleitung)", "Einzelzimmerzuschlag", "Anzahlung erhalten", "Bustransfer"] };

const z = { firma: null, bank: null, logo: null, stempel: null, personen: [], person: null, vorgaben: {}, kunden: [], rechnungen: [], jahr: null, suche: "", offen: null };
const ort = $("#ansicht");
const VORGABEN = { sprache: "en", ziel: 7, steuer: { art: "", satz: 20, text: "" }, spesen: false, stempel: true };
const jetzt = () => new Date().toISOString();
// Text, in dem die Rechnungsnummer nicht am Bindestrich umbricht
const mitNummer = (name, nr, mehr) => t(name, { ...mehr, nr: "\u0001" }).split("\u0001").flatMap((x, i) => (i ? [h("span.ganz", {}, nr), x] : [x]));
const feld = (name, eingabe, hilfe) => h("label.feld", {}, h("span", {}, name), eingabe, hilfe ? h("small", {}, hilfe) : null);
const geld = (n) => betrag(n, sprache() === "de" ? "de" : "en");
const tagText = (iso) => datumText(iso, "de");
const einreihen = (liste, neu) => { const i = liste.findIndex((x) => x.id === neu.id); if (i < 0) liste.push(neu); else liste[i] = neu; };

/* ================= Wege ================= */
async function laden() {
  const v = await Promise.all(["firma", "bank", "logo", "stempel", "personen", "person", "vorgaben"].map((k) => werte.hole(k)));
  [z.firma, z.bank, z.logo, z.stempel] = v; z.personen = v[4] || []; z.person = v[5]; z.vorgaben = { ...VORGABEN, ...(v[6] || {}) };
  z.kunden = await kunden.alle(); z.rechnungen = await rechnungen.alle();
}
async function weg() {
  if (jetztSichern) { jetztSichern(); jetztSichern = null; }
  if (vorschau) { vorschau.zu(); vorschau = null; }
  const w = location.hash.slice(1);
  $$("dialog[open]").forEach((d) => d.close());
  document.body.className = "";
  if (!z.firma || !z.firma.name) return zeigeOhneFirma();
  if (w === "neu") return zeigeKundenwahl();
  if (w === "kunden") return zeigeKunden();
  if (w.startsWith("r=")) { const r = z.rechnungen.find((x) => x.id === w.slice(2)); if (r) { r.status === "entwurf" ? zeigeFormular(r) : zeigeBeleg(r); window.scrollTo(0, 0); return; } }
  await leereEntwuerfeWeg();
  zeigeListe();
}
const gehe = (w) => { if (location.hash === "#" + w) weg(); else location.hash = w; };
// Ein Entwurf, in dem nichts steht, wird nicht aufgehoben
async function leereEntwuerfeWeg() {
  for (const r of z.rechnungen.filter((x) => x.status === "entwurf" && !(x.fassung > 1) && !x.beruehrt)) { await rechnungen.loesche(r.id); z.rechnungen = z.rechnungen.filter((x) => x !== r); }
}
function kopf(unter) { kopfzeile(unter ? { mitte: [h("a.knopf.rahmenlos.eng", { href: "#liste", id: "zurueck" }, symbol("zurueck"), t("zur_liste"))] } : { titel: "titel" }); document.title = "Queen Tours – " + t("titel"); }
function reiter(aktiv) { return h("nav.reiter", {}, ["rechnungen", "kunden"].map((n) => h("a", { href: n === "kunden" ? "#kunden" : "#liste", "aria-current": n === aktiv ? "page" : null }, t("reiter_" + n)))); }
function zeigeOhneFirma() {
  kopf();
  ort.replaceChildren(h("div.seite.schmal", {}, h("section.karte.hinweis", {}, h("h2", {}, t("firma_fehlt")), h("p", {}, t("firma_fehlt_text")), h("div.reihe", { style: { marginTop: "12px" } }, h("a.knopf.haupt", { href: new URL("einstellungen/?von=rechnung/", WURZEL).href }, t("zu_einstellungen")), h("a.knopf", { href: "?beispiel", id: "beispielansehen" }, t("beispiel_ansehen"))))));
}

/* ================= Liste ================= */
const jahrVon = (r) => (r.datum || "").slice(0, 4);
const chip = (r) => { const s = stand(r); return h("span.stand." + s, {}, t("st_" + s)); };
const ausgestellt = () => z.rechnungen.filter((r) => r.status !== "entwurf");
function zeigeListe() {
  kopf();
  const jahre = [...new Set(ausgestellt().map(jahrVon))].sort().reverse();
  if (z.jahr === null || (z.jahr && !jahre.includes(z.jahr))) z.jahr = jahre[0] || "";
  const suche = h("input", { type: "search", id: "suche", value: z.suche, placeholder: t("suchen"), "aria-label": t("suchen"), oninput: (e) => { z.suche = e.target.value; fuelle(); } });
  const tafel = h("div"), offen = h("p.offen"), wichtig = ausgestellt().filter((r) => ["offen", "ueberfaellig"].includes(stand(r)));
  if (wichtig.length) { const spaet = wichtig.filter((r) => stand(r) === "ueberfaellig").length; offen.append(h("strong", {}, t("offene", { n: wichtig.length, summe: geld(wichtig.reduce((s, r) => s + summen(r).brutto, 0)) })), spaet ? " " + t("davon", { n: spaet }) : ""); }
  const fuelle = () => {
    const q = z.suche.trim().toLowerCase();
    const l = z.rechnungen.filter((r) => (q ? [r.nummer, r.kunde && r.kunde.name, r.gruppe, ...r.positionen.map((p) => p.text)].some((x) => String(x || "").toLowerCase().includes(q)) : r.status === "entwurf" || !z.jahr || jahrVon(r) === z.jahr))
      .sort((a, b) => (b.status === "entwurf") - (a.status === "entwurf") || (b.datum || "").localeCompare(a.datum || "") || (b.nummer || "").localeCompare(a.nummer || "", undefined, { numeric: true }));
    tafel.replaceChildren(l.length ? h("div.zeilen", {},
      h("div.zeile.ueber", { "aria-hidden": "true" }, h("span", {}, t("spalte_nr")), h("span", {}, t("spalte_kunde")), h("span", {}, t("spalte_datum")), h("span", {}, t("spalte_faellig")), h("span.rechts", {}, t("spalte_betrag")), h("span", {}, t("spalte_stand"))),
      l.map((r) => h("a.zeile", { href: "#r=" + r.id, dataset: { nr: r.nummer || "" } },
        h("span.nr", {}, r.nummer || t("ohne_nummer"), r.fassung > 1 ? h("span.leise.klein", {}, " " + t("fassung", { n: r.fassung })) : null),
        h("span.wer", {}, h("span", {}, (r.kunde && r.kunde.name) || "–"), r.gruppe ? h("span.leise.klein", {}, r.gruppe.split("\n")[0]) : null, r.art !== "storno" && r.faellig ? h("span.leise.klein.nurschmal", {}, `${t("faellig")}: ${tagText(r.faellig)}`) : null),
        h("span.tag.zahl", {}, tagText(r.datum)), h("span.tag.zahl", {}, r.art === "storno" ? "" : tagText(r.faellig)),
        h("span.geld.zahl", {}, geld((r.art === "storno" ? -1 : 1) * summen(r).brutto)), h("span.chip", {}, chip(r))))) : h("div.karte.leer", {}, h("p", {}, t(z.rechnungen.length ? "nichts_gefunden" : "keine")), z.rechnungen.length ? null : h("a.knopf.haupt", { href: "#neu" }, symbol("plus"), t("neu"))));
  };
  const unten = h("div.reihe.unten", {},
    h("button.knopf", { type: "button", id: "excel", disabled: !ausgestellt().length, onclick: excelListe }, symbol("tabelle"), t("excel")),
    istBeispiel ? null : h("button.knopf", { type: "button", id: "einlesen", onclick: () => waehleDateien({ accept: "application/pdf,.pdf", mehrere: true }).then(pdfsEinlesen) }, symbol("datei"), t("einlesen")),
    istBeispiel ? null : h("button.knopf", { type: "button", id: "sichern", onclick: sichern }, symbol("sichern"), t("sicherung")));
  ort.replaceChildren(h("div.seite", {}, reiter("rechnungen"),
    h("div.listenkopf", {}, h("a.knopf.haupt", { href: "#neu", id: "neu" }, symbol("plus"), t("neu")),
      jahre.length > 1 ? h("div.marken", {}, [...jahre, ""].map((j) => h("button.marke", { type: "button", "aria-pressed": String(z.jahr === j), onclick: () => { z.jahr = j; zeigeListe(); } }, j || t("alle_jahre")))) : null,
      z.rechnungen.length > 6 ? h("div.suche", {}, symbol("lupe"), suche) : null),
    wichtig.length ? offen : null, tafel, unten, istBeispiel ? null : h("p.leise.klein", { id: "sicherungsrat", style: { marginTop: "10px" } })));
  fuelle();
  werte.hole("letzte_sicherung").then((w) => { const p = $("#sicherungsrat"); if (!p) return; p.textContent = t("sicherung_rat", { wann: w ? tagText(w.slice(0, 10)) : t("nie") }); p.classList.toggle("dringend", ausgestellt().filter((r) => (r.ausgestelltAm || r.geaendert || "") > (w || "")).length >= 5); });
}
function excelListe() {
  const l = ausgestellt().filter((r) => !z.jahr || jahrVon(r) === z.jahr).sort((a, b) => a.datum.localeCompare(b.datum) || a.nummer.localeCompare(b.nummer, undefined, { numeric: true }));
  const de = (k) => ({ offen: "Offen", ueberfaellig: "Überfällig", bezahlt: "Bezahlt", storniert: "Storniert", storno: "Storno" })[k];
  const blob = excelDatei({
    blatt: "Rechnungen " + (z.jahr || ""), summe: [8, 9, 10, 13],
    spalten: [["Rechnungsnummer", 18], ["Fassung", 9, "zahl0"], ["Ausgestellt", 12, "datum"], ["Fällig", 12, "datum"], ["Kunde", 30], ["Gruppencode", 34], ["Reise von", 12, "datum"], ["Reise bis", 12, "datum"], ["Netto EUR", 14, "zahl"], ["USt EUR", 12, "zahl"], ["Gesamt EUR", 14, "zahl"], ["Stand", 12], ["Eingegangen am", 15, "datum"], ["Eingegangen EUR", 16, "zahl"], ["Differenz EUR", 14, "zahl"]].map(([titel, breite, art]) => ({ titel, breite, art: art === "zahl0" ? "text" : art })),
    zeilen: l.map((r) => { const s = summen(r), v = r.art === "storno" ? -1 : 1, zr = zeitraum(r), ein = r.bezahltAm ? (r.eingang ?? s.brutto) : ""; return [r.nummer, String(r.fassung || 1), r.datum, r.art === "storno" ? "" : r.faellig, r.kunde.name, r.gruppe || "", zr[0], zr[1], v * s.netto, v * s.ust, v * s.brutto, de(stand(r)), r.bezahltAm || "", ein, ein === "" ? "" : Math.round((ein - s.brutto) * 100) / 100]; })
  });
  ladeHerunter(blob, `Queen_Tours_Rechnungen_${z.jahr || "alle"}.xlsx`);
}
async function sichern() {
  const d = await sicherungErstellen();
  ladeHerunter(new Blob([JSON.stringify(d)], { type: "application/json" }), `Queen_Tours_Sicherung_${heute()}.json`);
  await werte.setze("letzte_sicherung", jetzt()); melde(t("sicherung_ok")); if (!location.hash || location.hash === "#liste") zeigeListe();
}
async function pdfsEinlesen(dateien) {
  if (!dateien.length) return;
  warten(true); let n = 0;
  try {
    for (const d of dateien) {
      const r = await ausPdf(new Uint8Array(await d.arrayBuffer()), pdfOeffnen).catch(() => null); if (!r || !Array.isArray(r.positionen)) continue;
      const da = z.rechnungen.find((x) => x.id === r.id || (x.status !== "entwurf" && gleicheNummer(x.nummer, r.nummer)));
      if (da && (da.fassung || 1) >= (r.fassung || 1)) { n++; continue; }
      const neu = { ...r, id: da ? da.id : r.id, status: r.status === "entwurf" ? "ausgestellt" : r.status, frueher: da ? [...(da.frueher || []), { ...da, frueher: undefined }] : [], geaendert: jetzt() };
      await rechnungen.setze(neu); einreihen(z.rechnungen, neu); n++;
    }
  } finally { warten(false); }
  if (n) { z.jahr = null; zeigeListe(); melde(t("gelesen", { n })); } else melde(t("nichts_gelesen"), { fehler: true });
}

/* ================= Kunden ================= */
const nummernVon = (k) => ausgestellt().filter((r) => r.kundeId === k.id).sort((a, b) => a.datum.localeCompare(b.datum) || a.nummer.localeCompare(b.nummer, undefined, { numeric: true }));
const vergeben = (ausser) => ausgestellt().filter((r) => r.id !== ausser).map((r) => r.nummer);
const vorschlag = (k, datum, ausser) => naechsteNummer(k.muster || "{JJJJ}-{NN}", datum || heute(), vergeben(ausser), k.zuletzt);
function kundenGeordnet() {
  const letzte = (k) => { const n = z.rechnungen.filter((r) => r.kundeId === k.id).map((r) => r.geaendert || "").sort(); return n[n.length - 1] || ""; };
  return [...z.kunden].sort((a, b) => ((b.person === z.person) - (a.person === z.person)) || letzte(b).localeCompare(letzte(a)) || a.name.localeCompare(b.name));
}
function letzteNummer(k) { const n = nummernVon(k); return n.length ? n[n.length - 1].nummer : k.zuletzt; }
function zeigeKundenwahl() {
  kopf(true);
  ort.replaceChildren(h("div.seite", {}, h("h1", {}, t("wer")),
    h("div.kundenwahl", {}, kundenGeordnet().map((k) => h("button", { type: "button", dataset: { kunde: k.id }, onclick: () => neueRechnung(k) }, h("strong", {}, k.name), h("span.leise.klein", {}, letzteNummer(k) ? t("zuletzt_am", { nr: letzteNummer(k) }) : t("noch_keine")))),
      h("button.neu", { type: "button", id: "neuerkunde", onclick: async () => { const k = await kundeBearbeiten(null); if (k) neueRechnung(k); } }, symbol("plus"), t("neuer_kunde")))));
}
function zeigeKunden() {
  kopf();
  ort.replaceChildren(h("div.seite", {}, reiter("kunden"),
    h("div.listenkopf", {}, h("button.knopf.haupt", { type: "button", onclick: async () => { if (await kundeBearbeiten(null)) zeigeKunden(); } }, symbol("plus"), t("neuer_kunde"))),
    z.kunden.length ? h("div.kundenwahl", {}, kundenGeordnet().map((k) => h("button", { type: "button", dataset: { kunde: k.id }, onclick: async () => { if (await kundeBearbeiten(k)) zeigeKunden(); } }, h("strong", {}, k.name), h("span.leise.klein", {}, t("k_naechste", { nr: vorschlag(k) }))))) : h("p.leise", {}, t("kunden_leer"))));
}
const kuerzel = (name) => (name.replace(/\b(co|ltd|inc|gmbh|srl|srls|kg|the)\b\.?/gi, " ").match(/[A-Za-zÄÖÜ]+/g) || []).map((w) => w[0]).join("").toUpperCase().slice(0, 4) || "K";
async function kundeBearbeiten(alt) {
  const k = alt ? structuredClone(alt) : { id: kenn(), name: "", adresse: "", tel: "", uid: "", muster: "", zuletzt: "", sprache: z.vorgaben.sprache, ziel: z.vorgaben.ziel, person: z.person };
  let selbst = !!alt;
  const erg = await fenster((zu) => {
    const probe = h("span");
    const zeigeProbe = () => { probe.textContent = musterGueltig(k.muster) ? t("k_naechste", { nr: vorschlag(k) }) : t("k_muster_falsch"); };
    const ein = (name, art = {}) => h("input", { value: k[name] ?? "", name, ...art, oninput: (e) => { k[name] = e.target.value; if (name === "name" && !selbst) { k.muster = `{JJJJ}-${kuerzel(k.name)}-{NN}`; muster.value = k.muster; } if (name === "muster") selbst = true; zeigeProbe(); } });
    const muster = ein("muster", { spellcheck: false, autocapitalize: "off", "aria-label": t("k_muster") });
    zeigeProbe();
    return h("form", { style: { display: "grid", gap: "14px" }, onsubmit: (e) => { e.preventDefault(); if (!k.name.trim()) { melde(t("k_name_fehlt"), { fehler: true }); return; } if (!musterGueltig(k.muster)) { $("#nummernmuster").open = true; melde(t("k_muster_falsch"), { fehler: true }); return; } zu("ok"); } },
      h("h2", {}, alt ? alt.name : t("neuer_kunde")),
      feld(t("k_name"), ein("name", { autofocus: !alt, autocomplete: "off" })),
      feld(t("k_adresse"), h("textarea", { rows: 3, value: k.adresse, oninput: (e) => { k.adresse = e.target.value; } })),
      h("div.raster", {}, feld(t("k_tel"), ein("tel", { type: "tel" })), feld(t("k_uid"), ein("uid", { spellcheck: false }))),
      h("div.raster", {}, feld(t("rsprache"), auswahl([["en", "English"], ["de", "Deutsch"]], k.sprache, (w) => { k.sprache = w; })), feld(t("k_ziel"), h("input", { type: "number", min: 0, max: 120, value: k.ziel ?? 7, oninput: (e) => { k.ziel = Number(e.target.value) || 0; } })),
        z.personen.length > 1 ? feld(t("k_person"), auswahl(z.personen.map((p) => [p.id, p.name]), k.person, (w) => { k.person = w; })) : null),
      h("details.mehr", { id: "nummernmuster" }, h("summary", {}, probe, h("span.leise.klein", {}, t("k_nummer_aendern"))), h("div.raster", {}, h("div.feld", {}, h("span", {}, t("k_muster")), muster, h("small", {}, t("k_muster_hilfe"))), feld(t("k_zuletzt"), ein("zuletzt", { spellcheck: false })))),
      h("div.reihe.ende", {}, alt ? h("button.knopf.gefahr.rahmenlos", { type: "button", style: { marginRight: "auto" }, onclick: async () => { if (await frage(t("k_loeschen_frage", { name: alt.name }), { ja: t("wirklich_loeschen") })) zu("weg"); } }, t("k_loeschen")) : null,
        h("button.knopf", { type: "button", onclick: () => zu(null) }, t("abbrechen")), h("button.knopf.haupt", { type: "submit" }, t("speichern"))));
  });
  if (erg === "weg") { await kunden.loesche(alt.id); z.kunden = z.kunden.filter((x) => x.id !== alt.id); return true; }
  if (erg !== "ok") return null;
  k.name = k.name.trim(); k.adresse = k.adresse.trim(); k.geaendert = jetzt();
  await kunden.setze(k); einreihen(z.kunden, k); return k;
}
function auswahl(paare, wert, bei, art = {}) { return h("select", { ...art, onchange: (e) => bei(e.target.value) }, paare.map(([w, n]) => h("option", { value: w, selected: w === (wert ?? "") }, n))); }

/* ================= Neue Rechnung ================= */
const kundenBild = (k) => ({ name: k.name, adresse: k.adresse, tel: k.tel, uid: k.uid });
const person = (id) => { const p = z.personen.find((x) => x.id === id) || z.personen.find((x) => x.id === z.person) || z.personen[0]; return p ? { id: p.id, name: p.name, tel: p.tel, email: p.email } : {}; };
async function neueRechnung(k, aus = null) {
  const letzte = nummernVon(k).filter((r) => r.art !== "storno").pop(), tag = heute(), sp = k.sprache || z.vorgaben.sprache;
  const r = {
    id: kenn(), status: "entwurf", art: "rechnung", fassung: 1, nummer: "", nummerFest: false, datum: tag, faellig: plusTage(tag, k.ziel ?? z.vorgaben.ziel), sprache: sp, aussteller: person(k.person),
    kundeId: k.id, kunde: kundenBild(k), gruppe: "", von: "", bis: "", positionen: [{ text: letzte ? letzte.positionen[0].text.replace(/\b\d{6}\S*/g, "").trim() || VORLAGEN[sp][0] : VORLAGEN[sp][1], von: "", bis: "", pax: 1, stay: 1, preis: null }],
    steuer: structuredClone(z.vorgaben.steuer), bemerkung: "", stempel: z.vorgaben.stempel, spesen: z.vorgaben.spesen, bezahltAm: null, frueher: [], erstellt: jetzt(), geaendert: jetzt()
  };
  if (aus) Object.assign(r, { gruppe: aus.gruppe, positionen: structuredClone(aus.positionen).map((p) => ({ ...p, von: "", bis: "" })), steuer: structuredClone(aus.steuer), bemerkung: aus.bemerkung, sprache: aus.sprache, beruehrt: true });
  else if (istBeispiel) Object.assign(r, (await import("../gemeinsam/beispiel.js")).ausgefuellt(k));
  r.nummer = vorschlag(k, r.datum, r.id);
  await rechnungen.setze(r); z.rechnungen.push(r); gehe("r=" + r.id);
}

/* ================= Vorschau (dasselbe PDF, das gespeichert wird) ================= */
let vorschau = null, jetztSichern = null;
// Ausgestellte Rechnungen behalten Anschrift und Bankverbindung vom Tag der Ausstellung
const unterlagen = (r) => ({ firma: (r.absender && r.absender.firma) || z.firma, bank: (r.absender && r.absender.bank) || z.bank || {}, logo: z.logo, stempel: z.stempel, spesen: !!r.spesen, mitStempel: r.stempel !== false, beispiel: istBeispiel });
function macheVorschau(ziel) {
  let lauf = 0, zu = false;
  const zeichne = async (r) => {
    const n = ++lauf;
    try {
      const doc = await pdfOeffnen(await baueRechnung(r, unterlagen(r))), neu = [];
      if (n !== lauf || zu) { doc.loadingTask.destroy(); return; }
      for (let i = 1; i <= doc.numPages; i++) { const s = await doc.getPage(i), b = Math.max(500, ziel.clientWidth || 700) * Math.min(2, devicePixelRatio || 1), v = s.getViewport({ scale: b / s.getViewport({ scale: 1 }).width }), c = leinwand(v.width, v.height); await s.render({ canvas: c, viewport: v, background: "#ffffff" }).promise; neu.push(c); }
      if (n === lauf && !zu) { ziel.replaceChildren(...neu); ziel.dataset.fertig = String(n); }
      doc.loadingTask.destroy();
    } catch (e) { if (n === lauf && !zu) console.error(e); }
  };
  const bald = verzoegert(zeichne, 300);
  return { zeichne, bald, zu: () => { zu = true; bald.weg(); } };
}

/* ================= Formular ================= */
function zeigeFormular(r) {
  kopf(true); document.body.className = "formular-offen";
  if (!r.steuer.art && z.vorgaben.steuer.art) r.steuer = structuredClone(z.vorgaben.steuer);          // inzwischen in den Einstellungen festgelegt
  const kunde = () => z.kunden.find((k) => k.id === r.kundeId), berichtigung = r.fassung > 1, ziel = () => { const k = kunde(); return (k && k.ziel) ?? z.vorgaben.ziel; };
  if (!r.datumFest && r.datum !== heute()) { r.datum = heute(); if (!r.faelligFest) r.faellig = plusTage(r.datum, ziel()); }          // ein liegen gebliebener Entwurf bekommt das heutige Datum
  if (!r.nummerFest && !berichtigung && kunde()) r.nummer = vorschlag(kunde(), r.datum, r.id);
  const speichereBald = verzoegert(() => { r.geaendert = jetzt(); rechnungen.setze(r).catch(meldeFehler); }, 350);
  jetztSichern = () => { if (speichereBald.offen()) speichereBald.sofort(); };
  const geaendert = () => { r.beruehrt = true; speichereBald(); summe(); vorschau.bald(r); };
  const blaetter = h("div.blaetter"), gesamt = h("b.zahl"), posten = h("div");
  vorschau = macheVorschau(blaetter);
  const summe = () => { gesamt.textContent = "EUR " + geld(summen(r).brutto); };
  const nummer = h("input", { id: "f-nummer", value: r.nummer, spellcheck: false, autocapitalize: "off", disabled: berichtigung, oninput: (e) => { r.nummer = e.target.value.trim(); r.nummerFest = true; geaendert(); } });
  const neueNummer = () => { const k = kunde(); if (!r.nummerFest && !berichtigung && k) { r.nummer = vorschlag(k, r.datum, r.id); nummer.value = r.nummer; } };
  const datum = (name, id, dazu) => h("input", { type: "date", id, value: r[name] || "", onchange: (e) => { r[name] = e.target.value; if (name === "datum") r.datumFest = true; if (name === "faellig") r.faelligFest = true; dazu && dazu(); geaendert(); } });
  const faellig = datum("faellig", "f-faellig");
  const mehr = h("div"), steuerFelder = () => { const s = r.steuer; mehr.replaceChildren(...(s.art === "satz" ? [feld(t("satz"), h("input", { type: "number", id: "f-satz", min: 0, max: 30, step: "0.1", value: s.satz ?? 20, oninput: (e) => { s.satz = Number(e.target.value) || 0; geaendert(); } }))] : s.art === "text" ? [feld(t("steuer_text"), h("textarea", { value: s.text || "", oninput: (e) => { s.text = e.target.value; geaendert(); } }))] : [])); };
  const haken = (name, text, vorgabe) => h("label.haken", {}, h("input", { type: "checkbox", id: "f-" + name, checked: r[name] ?? vorgabe, onchange: (e) => { r[name] = e.target.checked; geaendert(); } }), text);

  function zahlFeld(p, name, id) {
    const zeige = () => (p[name] === null || p[name] === undefined ? "" : name === "preis" ? geld(p[name]) : menge(p[name], sprache() === "de" ? "de" : "en"));
    return h("input.zahl", { inputmode: "decimal", id, value: zeige(), "aria-label": name === "preis" ? t("preis") : name === "pax" ? "Pax" : "Stay",
      onfocus: (e) => { e.target.value = p[name] === null || p[name] === undefined ? "" : String(p[name]).replace(".", sprache() === "de" ? "," : "."); e.target.select(); },
      oninput: (e) => { const n = zahl(e.target.value); p[name] = n; e.target.setCustomValidity(n === null && e.target.value.trim() ? t("ungueltig") : ""); zeilensumme(p); geaendert(); },
      onblur: (e) => { if (p[name] === null && name !== "preis") p[name] = 1; if (e.target.validity.valid) e.target.value = zeige(); else e.target.reportValidity(); zeilensumme(p); geaendertLeise(); } });
  }
  const geaendertLeise = () => { summe(); vorschau.bald(r); };
  const zeilensumme = (p) => { if (p._summe) p._summe.textContent = geld(zeilenSumme(p)); };
  function zeichnePosten(fokus = -1) {
    posten.replaceChildren(...r.positionen.map((p, i) => {
      Object.defineProperty(p, "_summe", { value: h("span.zahl", {}, geld(zeilenSumme(p))), enumerable: false, configurable: true });
      const text = h("textarea", { rows: 1, value: p.text || "", id: `p${i}-text`, "aria-label": t("was"), oninput: (e) => { p.text = e.target.value; geaendert(); },
        onpaste: (e) => { const l = ausTabelle(e.clipboardData.getData("text/plain")); if (!l) return; e.preventDefault(); const ersetzt = !(p.text || "").trim() || p.preis === null; r.positionen.splice(ersetzt ? i : i + 1, ersetzt ? 1 : 0, ...l.map((q) => ({ von: "", bis: "", ...q }))); zeichnePosten(); geaendert(); melde(t("eingefuegt", { n: l.length })); } });
      const mitDatum = p.von || p.bis || p.datumOffen;
      return h("div.posten", {},
        h("div.was", {}, text),
        h("div", {}, h("span.beschriftung", {}, "Pax"), zahlFeld(p, "pax", `p${i}-pax`)), h("div", {}, h("span.beschriftung", {}, "Stay"), zahlFeld(p, "stay", `p${i}-stay`)), h("div", {}, h("span.beschriftung", {}, t("preis")), zahlFeld(p, "preis", `p${i}-preis`)),
        h("button.weg", { type: "button", "aria-label": t("posten_weg"), title: t("posten_weg"), onclick: () => { r.positionen.splice(i, 1); if (!r.positionen.length) r.positionen.push(leererPosten()); zeichnePosten(); geaendert(); } }, symbol("weg")),
        h("div.datumszeile", {}, mitDatum ? [h("input", { type: "date", id: `p${i}-von`, value: p.von || "", "aria-label": t("von"), onchange: (e) => { p.von = e.target.value; if (p.von && !p.bis) { p.bis = p.von; } zeichnePosten(); geaendert(); } }), "–", h("input", { type: "date", id: `p${i}-bis`, value: p.bis || "", min: p.von || "", "aria-label": t("bis"), onchange: (e) => { p.bis = e.target.value; geaendert(); } })]
          : h("button.marke", { type: "button", onclick: () => { p.datumOffen = true; zeichnePosten(); $(`#p${i}-von`).focus(); } }, t("mit_datum"))),
        h("div.zwischensumme", {}, p._summe));
    }));
    if (fokus >= 0) { const f = $(`#p${fokus}-text`); if (f) { f.focus(); f.select(); } }
  }
  const leererPosten = (text = "") => ({ text, von: "", bis: "", pax: 1, stay: 1, preis: null });
  const dazu = (text = "") => { const l = r.positionen[r.positionen.length - 1]; if (text && l && !(l.text || "").trim() && l.preis === null) l.text = text; else r.positionen.push(leererPosten(text)); zeichnePosten(text ? -1 : r.positionen.length - 1); geaendert(); };

  const k = r.kunde;
  ort.replaceChildren(h("h1.unsichtbar", {}, t("neu")), h("div.zweispalter", {},
    h("div.formular", {},
      h("section.karte", {}, h("div.kopfzeilchen", {}, h("h2", {}, t("kunde")), h("div.reihe", {},
        h("button.knopf.eng.rahmenlos", { type: "button", id: "kundeaendern", onclick: async () => { const alt = kunde() || { id: r.kundeId || kenn(), ...r.kunde, muster: "{JJJJ}-{NN}", zuletzt: "", sprache: r.sprache, ziel: 7 }; const n = await kundeBearbeiten(alt); if (n && n.id) { r.kundeId = n.id; r.kunde = kundenBild(n); neueNummer(); r.beruehrt = true; await rechnungen.setze(r); zeigeFormular(r); } } }, t("aendern")))),
        h("strong", {}, k.name), h("p.anschrift.leise", {}, [k.adresse, k.tel, k.uid].filter(Boolean).join("\n"))),
      h("section.karte", {}, h("div.kopfzeilchen", {}, h("h2", {}, t("rechnungsdaten")), h("span.leise.klein", {}, t("entwurf_gespeichert"))), berichtigung ? h("p.leise", {}, t("berichtigen_text")) : null,
        h("div.raster.dicht", { style: { marginTop: "10px" } }, feld(t("nummer"), nummer), feld(t("datum"), datum("datum", "f-datum", () => { neueNummer(); if (r.datum && !r.faelligFest) { r.faellig = plusTage(r.datum, ziel()); faellig.value = r.faellig; } })), feld(t("faellig"), faellig),
          h("div.feld", {}, h("span", {}, t("rsprache")), h("div.segment", {}, [["en", "English"], ["de", "Deutsch"]].map(([w, n]) => h("button", { type: "button", "aria-pressed": String(r.sprache === w), onclick: (e) => { r.sprache = w; $$("button", e.target.parentNode).forEach((b) => b.setAttribute("aria-pressed", String(b === e.target))); r.positionen.forEach((p) => { const i = VORLAGEN[w === "en" ? "de" : "en"].indexOf(p.text); if (i >= 0 && i < 4) p.text = VORLAGEN[w][i]; }); zeichnePosten(); vorlagen(); geaendert(); } }, n)))),
          z.personen.length > 1 ? feld(t("aussteller"), auswahl(z.personen.map((p) => [p.id, p.name]), r.aussteller.id, (w) => { r.aussteller = person(w); geaendert(); }, { id: "f-aussteller" })) : null)),
      h("section.karte", {}, h("h2", {}, t("reise")), h("div", { style: { display: "grid", gap: "12px", marginTop: "10px" } },
        feld(t("gruppe"), h("textarea", { rows: 1, id: "f-gruppe", value: r.gruppe, placeholder: t("gruppe_platz"), oninput: (e) => { r.gruppe = e.target.value; geaendert(); } })),
        h("div.raster.dicht", {}, feld(t("von"), datum("von", "f-von", () => { if (r.von && (!r.bis || r.bis < r.von)) { r.bis = r.von; $("#f-bis").value = r.bis; } })), feld(t("bis"), datum("bis", "f-bis"))))),
      h("section.karte", {}, h("h2", { style: { marginBottom: "10px" } }, t("posten")), h("div.postenkopf", { "aria-hidden": "true" }, h("span", {}, t("was")), h("span", {}, "Pax"), h("span", {}, "Stay"), h("span", {}, t("preis")), h("span", {}, "")), posten,
        h("button.knopf.eng", { type: "button", id: "postendazu", style: { marginTop: "4px" }, onclick: () => dazu() }, symbol("plus"), t("posten_dazu")),
        h("p.leise.klein", { style: { margin: "14px 0 6px" } }, t("haeufig")), h("div.marken", { id: "vorlagen" }), matchMedia("(pointer: coarse)").matches ? null : h("p.leise.klein", { style: { marginTop: "10px" } }, t("excel_tipp"))),
      h("details.karte.mehr", { id: "weiteres", open: !!(r.bemerkung || "").trim() }, h("summary", {}, h("h2", {}, t("weiteres")), h("span.leise.klein", {}, t("weiteres_text"))), h("div", { style: { display: "grid", gap: "12px" } },
        feld(t("steuer"), auswahl(["", "marge", "reverse", "satz", "text"].map((a) => [a, t("steuer_" + (a || "offen"))]), r.steuer.art, (w) => { r.steuer.art = w; steuerFelder(); geaendert(); }, { id: "f-steuer" }), t("steuer_hilfe")), mehr,
        feld(t("bemerkung"), h("textarea", { rows: 2, id: "f-bemerkung", value: r.bemerkung || "", placeholder: t("bemerkung_platz"), oninput: (e) => { r.bemerkung = e.target.value; geaendert(); } })),
        h("div", {}, haken("stempel", t("mit_stempel"), true), haken("spesen", t("mit_spesen"), false)))),
      h("div", {}, h("button.knopf.rahmenlos.gefahr", { type: "button", id: "entwurfweg", onclick: async () => { if (!(await frage(t("entwurf_weg_frage"), { ja: t("wirklich_loeschen") }))) return; speichereBald.weg(); await rechnungen.loesche(r.id); z.rechnungen = z.rechnungen.filter((x) => x.id !== r.id); gehe(r.berichtigt ? "r=" + r.berichtigt : "liste"); } }, symbol("korb"), t("entwurf_weg")))),
    h("aside.vorschau", { "aria-label": t("vorschau"), tabIndex: 0 }, blaetter)),
  h("div.fussleiste", {}, h("div.gesamt", {}, h("small", {}, t("gesamt")), gesamt),
    h("button.knopf.nurklein", { type: "button", id: "umschalten", onclick: (e) => { const zeig = document.body.className !== "vorschau-offen"; document.body.className = zeig ? "vorschau-offen" : "formular-offen"; e.currentTarget.replaceChildren(symbol(zeig ? "stift" : "auge"), h("span", {}, t(zeig ? "formular" : "vorschau"))); window.scrollTo(0, 0); if (zeig) vorschau.zeichne(r); } }, symbol("auge"), h("span", {}, t("vorschau"))),
    h("button.knopf.haupt", { type: "button", id: "ausstellen", onclick: () => { speichereBald.sofort(); ausstellen(r).catch(meldeFehler); } }, matchMedia("(max-width: 560px)").matches ? t("ausstellen_kurz") : t("ausstellen"))));
  const vorlagen = () => $("#vorlagen").replaceChildren(...VORLAGEN[r.sprache].map((v) => h("button.marke", { type: "button", onclick: () => dazu(v) }, v)));
  vorlagen(); zeichnePosten(); steuerFelder(); summe(); vorschau.zeichne(r);
}

/* ================= Ausstellen ================= */
async function ausstellen(r) {
  z.rechnungen = (await rechnungen.alle()).map((x) => (x.id === r.id ? r : x));         // auch Rechnungen aus einem zweiten Fenster berücksichtigen
  const andere = z.rechnungen.filter((x) => x.id !== r.id && x.id !== r.berichtigt), k = z.kunden.find((x) => x.id === r.kundeId);
  if (k && !r.nummerFest && !(r.fassung > 1) && andere.some((x) => x.status !== "entwurf" && gleicheNummer(x.nummer, r.nummer))) { r.nummer = vorschlag(k, r.datum, r.id); const f = $("#f-nummer"); if (f) f.value = r.nummer; }          // in einem anderen Fenster inzwischen vergeben
  const funde = pruefe(r, andere).filter((f) => r.art !== "storno" || f.art === "fehler");
  if (k && r.art !== "storno" && !(r.fassung > 1) && !nummernVon(k).length) funde.push({ art: "hinweis", was: "erste", werte: { nr: r.nummer } });
  const text = [r.kunde.name, r.kunde.adresse, r.gruppe, r.bemerkung, ...r.positionen.map((p) => p.text)].join(" "), fehlt = await fehlendeZeichen(text).catch(() => []);
  if (funde.length || fehlt.length) {
    const schwer = funde.some((f) => f.art === "fehler");
    const weiter = await fenster((zu) => [h("h2", {}, t("pruefen_titel")),
      h("ul.pruefliste", {}, funde.sort((a, b) => (a.art === "hinweis") - (b.art === "hinweis")).map((f) => h("li." + f.art, {}, f.werte ? mitNummer("p_" + f.was, f.werte.nr) : t("p_" + f.was))), fehlt.length ? h("li.hinweis", {}, t("schriftzeichen", { z: fehlt.join(" ") })) : null),
      h("div.reihe.ende", {}, h("button.knopf" + (schwer ? ".haupt" : ""), { type: "button", autofocus: true, onclick: () => zu(false) }, t("zurueck")), schwer ? null : h("button.knopf.haupt", { type: "button", id: "trotzdem", onclick: () => zu(true) }, t("trotzdem")))]);
    if (!weiter) return;
  }
  warten(true);
  let datei;
  try {
    r.positionen = nurVolle(r).map(({ datumOffen, ...p }) => p); r.status = "ausgestellt"; r.ausgestelltAm = r.geaendert = jetzt(); r.absender = structuredClone({ firma: z.firma, bank: z.bank || {} });
    if (r.art === "storno") delete r.faellig;
    for (const k of ["nummerFest", "datumFest", "faelligFest", "beruehrt"]) delete r[k];
    datei = await alsDatei(r);
    const alt = r.berichtigt && z.rechnungen.find((x) => x.id === r.berichtigt);
    if (alt) {          // frühere Fassung aufheben, neue an ihre Stelle setzen
      const { frueher = [], ...fassung } = alt, entwurf = r.id;
      r.id = alt.id; r.frueher = [...frueher, fassung]; delete r.berichtigt;
      await rechnungen.setze(r); await rechnungen.loesche(entwurf);
      z.rechnungen = z.rechnungen.filter((x) => x.id !== entwurf);
    } else await rechnungen.setze(r);
    einreihen(z.rechnungen, r);
    if (r.storniert) { const u = z.rechnungen.find((x) => x.id === r.storniert); if (u) { u.status = "storniert"; u.stornoNummer = r.nummer; u.geaendert = jetzt(); await rechnungen.setze(u); } }
  } catch (e) { r.status = "entwurf"; throw e; } finally { warten(false); }
  z.jahr = jahrVon(r);
  ladeHerunter(datei, datei.name);
  history.replaceState(null, "", "#r=" + r.id);          // der Entwurf ist weg, „Zurück“ soll nicht mehr dorthin führen
  await weg();
  await fenster((zu) => h("div", { style: { display: "grid", gap: "12px", textAlign: "center" } }, h("h2", {}, mitNummer("fertig_titel", r.nummer)), h("p.leise", {}, t("fertig_text")),
    kannTeilen(datei) ? h("button.knopf.haupt.breit", { type: "button", onclick: async () => { try { if (await teile(datei)) zu(); } catch (e) { meldeFehler(e); } } }, symbol("senden"), t("senden")) : null,
    h("a.knopf.breit" + (kannTeilen(datei) ? "" : ".haupt"), { href: "#liste", id: "zurliste", onclick: () => zu() }, t("zur_liste")), h("button.knopf.breit.rahmenlos", { type: "button", onclick: () => zu() }, t("schliessen"))));
}
async function alsDatei(r) { return new File([await baueRechnung(r, unterlagen(r))], dateiName(r.nummer + (r.fassung > 1 ? "_v" + r.fassung : "")) + ".pdf", { type: "application/pdf" }); }

/* ================= Ausgestellte Rechnung ================= */
function zeigeBeleg(r) {
  kopf(true);
  const blaetter = h("div.blaetter"); vorschau = macheVorschau(blaetter);
  const s = summen(r), v = r.art === "storno" ? -1 : 1, zr = zeitraum(r), zeile = (n, w) => (w ? [h("dt", {}, n), h("dd", {}, w)] : []);
  const teilbar = kannTeilen(new File([new Uint8Array(4)], "x.pdf", { type: "application/pdf" }));
  const korrektur = (id, zeichen, tun, name = id) => h("button", { type: "button", id, onclick: () => tun().catch(meldeFehler) }, symbol(zeichen), h("span", {}, h("strong", {}, t(name)), h("small", {}, t(id + "_kurz"))));
  const speicherePdf = async (q) => { warten(true); try { const d = await alsDatei(q); ladeHerunter(d, d.name); } catch (e) { meldeFehler(e); } finally { warten(false); } };
  ort.replaceChildren(h("div.zweispalter", {},
    h("div.formular", {},
      h("section.karte", {}, h("div.kopfzeilchen", {}, h("h1", {}, r.nummer), chip(r)),
        h("dl.angaben", {}, zeile(t("kunde"), r.kunde.name), zeile(t("gruppe"), r.gruppe), zeile(t("zeitraum"), zeitraumText(zr[0], zr[1], "de")), zeile(t("datum"), tagText(r.datum)), r.art === "storno" ? [] : zeile(t("faellig"), tagText(r.faellig)), zeile(t("gesamt"), h("strong.zahl", {}, "EUR " + geld(v * s.brutto))),
          zeile(t("steuerhinweis"), r.steuer && r.steuer.art === "text" ? r.steuer.text : t("steuer_" + ((r.steuer && r.steuer.art) || "offen"))), r.bezahltAm ? zeile(t("st_bezahlt"), [t("bezahlt_info", { datum: tagText(r.bezahltAm), betrag: geld(r.eingang ?? s.brutto) }), (r.eingang ?? s.brutto) !== s.brutto ? h("span.leise", {}, ` (${t("differenz")}: ${geld(r.eingang - s.brutto)})`) : null]) : [], r.stornoNummer ? zeile(t("st_storniert"), t("ersetzt_von", { nr: r.stornoNummer })) : [])),
      h("section.karte", {}, h("div.aktionen", {},
        teilbar ? h("button.knopf.haupt", { type: "button", onclick: async () => { try { await teile(await alsDatei(r)); } catch (e) { meldeFehler(e); } } }, symbol("senden"), t("senden")) : null,
        h("button.knopf" + (teilbar ? "" : ".haupt"), { type: "button", id: "pdf", onclick: () => speicherePdf(r) }, symbol("sichern"), t("pdf")),
        r.art !== "storno" && r.status === "ausgestellt" ? h("button.knopf", { type: "button", id: "bezahlt", onclick: () => zahlung(r) }, symbol("hakerl"), t("bezahlt")) : null,
        r.art !== "storno" ? h("button.knopf", { type: "button", id: "vorlage", onclick: () => { const k = z.kunden.find((x) => x.id === r.kundeId); if (k) neueRechnung(k, r); else gehe("neu"); } }, symbol("kopie"), t("vorlage")) : null)),
      r.status === "ausgestellt" ? h("details.karte.mehr", { id: "korrigieren" }, h("summary", {}, h("h2", {}, t("falsch"))), h("div.wege", {},
        r.art === "storno" ? null : [korrektur("berichtigen", "stift", () => berichtigen(r)), korrektur("stornieren", "weg", () => stornieren(r))],
        korrektur("loeschen", "korb", () => loeschen(r), (r.frueher || []).length ? "loeschen_fassung" : "loeschen"))) : null,
      (r.frueher || []).length ? h("section.karte", {}, h("h2", {}, t("fruehere")), h("div", { style: { display: "grid", gap: "6px", marginTop: "10px" } }, r.frueher.map((f) => h("div.reihe", {}, h("span", {}, `${t("fassung", { n: f.fassung || 1 })}, ${tagText(f.datum)}, EUR ${geld(summen(f).brutto)}`), h("button.knopf.eng.rahmenlos", { type: "button", onclick: () => speicherePdf(f) }, t("pdf")))))) : null),
    h("aside.vorschau", { "aria-label": t("vorschau"), tabIndex: 0 }, blaetter)));
  vorschau.zeichne(r);
}
async function zahlung(r) {
  const s = summen(r).brutto, a = { tag: r.bezahltAm || heute(), betrag: r.eingang ?? s };
  const erg = await fenster((zu) => {
    const diff = h("small"), zeig = () => { const n = zahl(a.betrag); diff.textContent = n !== null && n !== s ? `${t("differenz")}: EUR ${geld(n - s)}` : ""; };
    zeig();
    return h("form", { style: { display: "grid", gap: "14px" }, onsubmit: (e) => { e.preventDefault(); if (zahl(a.betrag) !== null && a.tag) zu("ok"); } }, h("h2", {}, `${t("bezahlt")}: ${r.nummer}`),
      h("div.raster", {}, feld(t("bezahlt_am"), h("input", { type: "date", id: "z-tag", value: a.tag, onchange: (e) => { a.tag = e.target.value; } })), h("label.feld", {}, h("span", {}, t("eingelangt")), h("input.zahl", { id: "z-betrag", inputmode: "decimal", value: geld(a.betrag), oninput: (e) => { a.betrag = e.target.value; zeig(); } }), diff)),
      h("div.reihe.ende", {}, r.bezahltAm ? h("button.knopf.gefahr.rahmenlos", { type: "button", style: { marginRight: "auto" }, onclick: () => zu("weg") }, t("bezahlt_weg")) : null, h("button.knopf", { type: "button", onclick: () => zu(null) }, t("abbrechen")), h("button.knopf.haupt", { type: "submit", id: "z-ok" }, t("speichern"))));
  });
  if (!erg) return;
  if (erg === "weg") { r.bezahltAm = null; delete r.eingang; } else { r.bezahltAm = a.tag; r.eingang = zahl(a.betrag); }
  r.geaendert = jetzt(); await rechnungen.setze(r); zeigeBeleg(r);
}
// Die Berichtigung ist zunächst ein eigener Entwurf. Erst beim Ausstellen ersetzt sie die frühere Fassung.
async function berichtigen(r) {
  const offen = z.rechnungen.find((x) => x.berichtigt === r.id); if (offen) { gehe("r=" + offen.id); return; }
  if (!(await frage(t("berichtigen_text"), { ja: t("berichtigen"), titel: `${t("berichtigen")}: ${r.nummer}` }))) return;
  const { frueher, eingang, absender, ...alt } = r, neu = { ...structuredClone(alt), id: kenn(), berichtigt: r.id, status: "entwurf", fassung: (r.fassung || 1) + 1, bezug: { nummer: r.nummer, datum: r.datum }, datum: heute(), frueher: [], bezahltAm: null, beruehrt: true, nummerFest: true, faelligFest: true, geaendert: jetzt() };
  if (neu.faellig < neu.datum) neu.faellig = plusTage(neu.datum, 7);
  await rechnungen.setze(neu); z.rechnungen.push(neu); gehe("r=" + neu.id);
}
// Nur für Versuche und Irrtümer: Eine Rechnung, die schon verschickt ist, wird berichtigt oder storniert.
async function loeschen(r) {
  const alt = (r.frueher || [])[(r.frueher || []).length - 1];
  if (!(await frage(t(alt ? "loeschen_fassung_text" : "loeschen_text", { nr: r.nummer }), { ja: t("wirklich_loeschen"), titel: `${t(alt ? "loeschen_fassung" : "loeschen")}: ${r.nummer}` }))) return;
  if (alt) { const neu = { ...alt, frueher: r.frueher.slice(0, -1), geaendert: jetzt() }; await rechnungen.setze(neu); einreihen(z.rechnungen, neu); weg(); return; }
  await rechnungen.loesche(r.id); z.rechnungen = z.rechnungen.filter((x) => x.id !== r.id);
  if (r.storniert) { const u = z.rechnungen.find((x) => x.id === r.storniert); if (u) { u.status = "ausgestellt"; delete u.stornoNummer; u.geaendert = jetzt(); await rechnungen.setze(u); } }
  gehe("liste");
}
async function stornieren(r) {
  if (!(await frage(t("stornieren_text"), { ja: t("stornieren"), nein: t("schliessen"), titel: `${t("stornieren")}: ${r.nummer}` }))) return;
  const k = z.kunden.find((x) => x.id === r.kundeId) || { muster: "{JJJJ}-{NN}" }, tag = heute(), { frueher, bezahltAm, eingang, stornoNummer, absender, ...kopie } = structuredClone(r);
  const n = { ...kopie, id: kenn(), art: "storno", status: "entwurf", fassung: 1, datum: tag, faellig: "", bezug: { nummer: r.nummer, datum: r.datum }, storniert: r.id, frueher: [], bezahltAm: null, bemerkung: "", beruehrt: true, erstellt: jetzt(), geaendert: jetzt() };
  n.nummer = vorschlag(k, tag, n.id);
  z.rechnungen.push(n);
  try { await ausstellen(n); } finally { if (n.status === "entwurf") z.rechnungen = z.rechnungen.filter((x) => x !== n); }
}

/* ================= Start ================= */
addEventListener("hashchange", () => weg().catch(meldeFehler));
addEventListener("dragover", (e) => { if ([...e.dataTransfer.types].includes("Files")) e.preventDefault(); });
addEventListener("drop", (e) => { if (!e.dataTransfer.files.length) return; e.preventDefault(); if (!document.querySelector("dialog[open]") && !location.hash.startsWith("#r=")) pdfsEinlesen([...e.dataTransfer.files]).catch(meldeFehler); });
// Andere Fenster können inzwischen etwas geändert haben; beim Verlassen die letzte Eingabe sichern
addEventListener("visibilitychange", () => { if (document.hidden) { if (jetztSichern) jetztSichern(); } else if (!location.hash.startsWith("#r=") && !document.querySelector("dialog[open]")) laden().then(weg).catch(meldeFehler); });
addEventListener("pageshow", (e) => { if (e.persisted) laden().then(weg).catch(meldeFehler); });
beiSprachwechsel(() => weg());
(async () => {
  await vorbereiten(); await laden(); uebersetze(); await weg();
  if (await speicherFehlt()) melde(t("speicher_fehlt"), { fehler: true, dauer: 0 });
  document.body.dataset.bereit = "1"; dienstStarten(); dauerhaftBehalten();
})().catch(meldeFehler);
window.__rechnung = { z, laden };      // Zugang für die automatische Prüfung (tests/)
