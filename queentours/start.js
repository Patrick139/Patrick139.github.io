// Startseite der Queen-Tours-Werkzeuge
import { $, h, t, woerter, kopfzeile, symbol, beiSprachwechsel, uebersetze, dienstStarten, fenster, istBeispiel } from "./gemeinsam/basis.js";
import { werte, rechnungen, vorbereiten, dauerhaftBehalten } from "./gemeinsam/daten.js";
import { stand } from "./rechnung/logik.js";

woerter({
  ko: { name: "Queen Tours", unterschreiben: "서류에 도장·서명", unterschreiben_text: "호텔이 보낸 PDF를 열고 도장을 찍어서 보내요.", rechnung: "인보이스 만들기", rechnung_text: "고객을 고르고 금액을 넣으면 PDF가 완성돼요.", rechnung_offen: "미입금 {n}건", weitermachen: "하던 작업이 있어요: {name}",
    e_titel: "설정", e_text: "도장, 서명, 회사 정보, 백업", zuerst: "처음 한 번만", zuerst_text: "설정 파일을 불러오면 회사 정보, 도장, 서명, 고객이 한 번에 들어가요.", zuerst_knopf: "설정 파일 불러오기", app: "앱으로 설치하기", app_text: "바탕화면이나 홈 화면에서 바로 열고, 인터넷이 없어도 돼요.", app_wie: "Chrome이나 삼성 인터넷에서 메뉴(⋮)를 열고 ‘홈 화면에 추가’ 또는 ‘앱 설치’를 누르세요. 노트북에서는 Chrome이나 Edge 주소창 오른쪽의 설치 아이콘을 누르세요.", privat: "모든 내용은 이 기기에만 저장돼요. 인터넷으로 보내지 않아요." },
  de: { name: "Queen Tours", unterschreiben: "Stempeln und unterschreiben", unterschreiben_text: "PDF vom Hotel öffnen, Stempel und Unterschrift setzen, zurückschicken.", rechnung: "Rechnung schreiben", rechnung_text: "Kunde wählen, Beträge eintragen, fertiges PDF.", rechnung_offen: "{n} offen", weitermachen: "Angefangen: {name}",
    e_titel: "Einstellungen", e_text: "Stempel, Unterschrift, Firmendaten, Sicherung", zuerst: "Einmal einrichten", zuerst_text: "Die Einrichtungsdatei bringt Firmendaten, Stempel, Unterschrift und Kunden auf einmal mit.", zuerst_knopf: "Einrichtungsdatei laden", app: "Als App installieren", app_text: "Öffnet sich direkt vom Desktop oder Startbildschirm und läuft auch ohne Internet.", app_wie: "In Chrome oder Samsung Internet das Menü (⋮) öffnen und „Zum Startbildschirm hinzufügen“ oder „App installieren“ wählen. Am Laptop in Chrome oder Edge auf das Installieren-Zeichen rechts in der Adresszeile klicken.", privat: "Alles bleibt auf diesem Gerät. Nichts wird ins Internet geschickt." }
});

const bild = (inhalt) => { const s = document.createElementNS("http://www.w3.org/2000/svg", "svg"); s.setAttribute("viewBox", "0 0 216 158"); s.setAttribute("aria-hidden", "true"); s.innerHTML = inhalt; return s; };
const KRONE = '<path d="M12.3 30.8l-2-12.6c-.1-.8.7-1.3 1.4-.8l6.3 4.7 5-9.3c.4-.8 1.6-.8 2 0l5 9.3 6.3-4.7c.7-.5 1.5 0 1.4.8l-2 12.6c-.1.6-.5.9-1.1.9H13.4c-.6 0-1-.3-1.1-.9zM13.4 34.2h21.2c.6 0 1 .4 1 1v1.3c0 .6-.4 1-1 1H13.4c-.6 0-1-.4-1-1v-1.3c0-.6.4-1 1-1z"/>';
const VERTRAG = '<rect x="38" y="14" width="140" height="170" rx="3" fill="#fffdf8" stroke="#cdbfa5"/><path d="M54 36h62" stroke="#2a2620" stroke-width="5" stroke-linecap="round"/><path d="M54 54h108M54 66h108M54 78h84" stroke="#ded2bd" stroke-width="4" stroke-linecap="round"/><path d="M54 128h52" stroke="#b9a98c" stroke-width="1.5"/><path d="M58 122c6-12 9-14 10-6s5 5 9-3 4 8 8 6 5-9 9-6 4 5 9 1" fill="none" stroke="#2a2620" stroke-width="2.2" stroke-linecap="round"/><g class="siegelabdruck"><g transform="translate(136 90) scale(1.08)"><path fill="#c2101f" d="M7.2 4.3c8-1 26-.8 33.6.2 2.4.3 3.3 1.7 3.5 4.2.8 10.6.5 21.4-.2 31.3-.2 2.7-1.6 4-4.3 4.2-10.7.8-21.5.6-31.5-.2-2.8-.2-4-1.6-4.2-4.4-.7-10.3-.6-21.2.1-31 .2-2.6 1-4 3-4.3z"/><g fill="#f2b233">' + KRONE + '</g></g></g>';
const BELEG = '<g class="blattrechnung"><rect x="38" y="14" width="140" height="170" rx="3" fill="#fffdf8" stroke="#cdbfa5"/><g transform="translate(50 20) scale(.62)" fill="#f2b233">' + KRONE + '</g><path d="M124 34h40" stroke="#2a2620" stroke-width="5" stroke-linecap="round"/><path d="M138 46h26" stroke="#c2101f" stroke-width="3.5" stroke-linecap="round"/><rect x="54" y="58" width="110" height="14" rx="2" fill="#f1e8d7"/><path d="M54 84h110" stroke="#c2101f" stroke-width="2"/><path d="M54 95h56M54 108h44M54 121h50" stroke="#ded2bd" stroke-width="4" stroke-linecap="round"/><path d="M144 95h20M148 108h16M140 121h24" stroke="#b9a98c" stroke-width="4" stroke-linecap="round"/><rect x="104" y="134" width="60" height="15" rx="2" fill="#f1e8d7"/><path d="M130 141.5h27" stroke="#2a2620" stroke-width="5" stroke-linecap="round"/></g>';

let einladen = null;
addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); einladen = e; });
const alsApp = () => matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;

async function zeige() {
  kopfzeile({ titel: "name" }); document.title = "Queen Tours";
  const [logo, firma, sitzung, alle] = await Promise.all([werte.hole("logo"), werte.hole("firma"), werte.hole("sitzung"), rechnungen.alle()]);
  const offen = alle.filter((r) => ["offen", "ueberfaellig"].includes(stand(r))).length;
  const tuer = (id, ziel, was, zusatz) => h("a.tuer", { href: ziel, id }, h("div.bild", {}, was), h("div.text", {}, h("h2", {}, t(id)), h("p.leise", {}, t(id + "_text")), zusatz ? h("p.klein", { style: { color: "var(--rot-tief)", fontWeight: "600" } }, zusatz) : null));
  $("#haus").replaceChildren(h("div.haus", {},
    logo ? h("img.logo", { src: logo, alt: "Queen Tours" }) : null,
    firma && firma.name ? null : h("section.karte.hinweis", { id: "zuerst" }, h("h2", {}, t("zuerst")), h("p", {}, t("zuerst_text")), h("div.reihe", { style: { marginTop: "12px" } }, h("a.knopf.haupt", { href: "einstellungen/" }, t("zuerst_knopf")), h("a.knopf", { href: "?beispiel", id: "beispielansehen" }, t("beispiel_ansehen")))),
    h("div.tueren", {}, tuer("unterschreiben", "unterschreiben/", bild(VERTRAG), sitzung && sitzung.objekte.length ? t("weitermachen", { name: sitzung.name }) : null), tuer("rechnung", "rechnung/", bild(BELEG), offen ? t("rechnung_offen", { n: offen }) : null)),
    istBeispiel ? null : h("div.nebenbei", {},
      h("a", { href: "einstellungen/", id: "zueinstellungen" }, symbol("zahnrad"), h("span.mitte", {}, h("strong", {}, t("e_titel")), h("span.leise", {}, t("e_text"))), symbol("vor")),
      alsApp() ? null : h("button", { type: "button", id: "alsapp", onclick: async () => { if (einladen) { einladen.prompt(); await einladen.userChoice; einladen = null; } else fenster((zu) => [h("h2", {}, t("app")), h("p", {}, t("app_wie")), h("div.reihe.ende", {}, h("button.knopf.haupt", { type: "button", onclick: () => zu() }, t("schliessen")))]); } }, symbol("sichern"), h("span.mitte", {}, h("strong", {}, t("app")), h("span.leise", {}, t("app_text"))), symbol("vor"))),
    h("p.leise.klein", {}, t("privat"))));
  uebersetze($("#haus"));
}
beiSprachwechsel(zeige);
(async () => { await vorbereiten(); await zeige(); document.body.dataset.bereit = "1"; dienstStarten(); dauerhaftBehalten(); })();
addEventListener("pageshow", (e) => { if (e.persisted) zeige(); });
