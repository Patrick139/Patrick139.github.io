// Startseite der Queen-Tours-Werkzeuge
import { $, h, t, woerter, kopfzeile, symbol, beiSprachwechsel, beiRueckkehr, uebersetze, dienstStarten, fenster, meldeFehler, istBeispiel } from "./gemeinsam/basis.js";
import { werte, rechnungen, vorbereiten, dauerhaftBehalten } from "./gemeinsam/daten.js";
import { stand } from "./rechnung/logik.js";
import texte from "./texte.js";

woerter(texte);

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
beiRueckkehr(zeige);
(async () => { await vorbereiten(); await zeige(); document.body.dataset.bereit = "1"; dienstStarten(); dauerhaftBehalten(); })().catch(meldeFehler);
