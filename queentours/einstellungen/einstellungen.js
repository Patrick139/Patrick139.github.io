// Einstellungen für alle Werkzeuge: Bilder, Firma, Bank, Personen, Vorgaben, Sicherung. Jede Änderung gilt sofort.
import { $, $$, h, t, woerter, tausche, kopfzeile, symbol, beiSprachwechsel, beiRueckkehr, uebersetze, dienstStarten, melde, meldeFehler, warten, fenster, frage, waehleDateien, ladeHerunter, verzoegert, textfelderAnpassen, istBeispiel, beispielBeenden, WURZEL } from "../gemeinsam/basis.js";
import { werte, kunden, rechnungen, vorbereiten, dauerhaftBehalten, sicherungErstellen, sicherungEinspielen, kenn } from "../gemeinsam/daten.js";
import { bildAufbereiten } from "../gemeinsam/bilder.js";
import { ibanGueltig, ibanSchoen, heute, datumText } from "../rechnung/logik.js";
import texte from "./texte.js";

woerter(texte);
let d = {};
async function laden() {
  for (const k of ["firma", "bank", "personen", "person", "vorgaben", "stempel", "unterschrift", "logo", "ort", "letzte_sicherung"]) d[k] = await werte.hole(k);
  d.firma ??= {}; d.bank ??= {}; d.personen ??= [];
  d.vorgaben = { sprache: "en", ziel: 7, spesen: false, stempel: true, ...(d.vorgaben || {}) }; d.vorgaben.steuer = { art: "", satz: 20, text: "", ...(d.vorgaben.steuer || {}) };
  d.kunden = (await kunden.alle()).length; d.rechnungen = (await rechnungen.alle()).length;
}
const gespeichert = verzoegert(() => melde(t("gespeichert"), { dauer: 1600 }), 600);
const halte = async (k) => { await werte.setze(k, d[k]); gespeichert(); };
const eingerichtet = () => !!(d.firma.name && d.stempel);
// Woher man kommt, zum Beispiel „rechnung/#neu“. Dorthin führt der Knopf oben zurück.
const von = new URL(location.href).searchParams.get("von") || "", herkunft = ["unterschreiben", "rechnung"].find((x) => von.startsWith(x));
const adresse = (werkzeug) => new URL(werkzeug + "/" + (werkzeug === herkunft && von.includes("#") ? von.slice(von.indexOf("#")) : ""), WURZEL).href;

/* ---------- Bausteine ---------- */
const feld = (name, eingabe, hilfe) => h("label.feld", {}, h("span", {}, name), eingabe, hilfe);
const eingabe = (gruppe, name, art = {}) => h("input", { id: gruppe + "-" + name, value: d[gruppe][name] || "", ...art, onchange: (e) => { d[gruppe][name] = e.target.value.trim(); halte(gruppe); } });
// Abschnitt zum Aufklappen. kurz: was rechts neben der Überschrift steht; null heißt „fehlt noch“
const abschnitt = (offen, name, kurz, ...inhalt) => h("details.karte.mehr", { id: "s-" + name, open: offen.has("s-" + name) }, h("summary", {}, h("h2", {}, t(name)), kurz ? h("span.leise.klein", {}, kurz) : kurz === "" ? null : h("span.klein.schlecht", {}, t("fehlt_noch"))), h("div.stapel", {}, inhalt));

function bildFach(name) {
  const papier = h("input", { type: "checkbox", checked: name !== "logo" });
  const waehle = async () => {
    const [f] = await waehleDateien({ accept: "image/*" }); if (!f) return; warten(true);
    try { d[name] = await bildAufbereiten(f, { papierWeg: papier.checked }); await halte(name); zeige(); } catch (e) { meldeFehler(e); } finally { warten(false); }
  };
  return h("div.fach", { id: "fach-" + name }, h("strong", {}, t(name)), h("div.schau", {}, d[name] ? h("img", { src: d[name], alt: t(name) }) : t("leer")),
    h("div.reihe", {}, h("button.knopf.eng", { type: "button", onclick: waehle }, t("waehlen")),
      d[name] ? h("button.knopf.quadrat.rahmenlos.gefahr", { type: "button", title: t("weg"), "aria-label": `${t(name)}: ${t("weg")}`, onclick: async () => { d[name] = null; await werte.loesche(name); zeige(); } }, symbol("korb")) : null),
    h("label.haken.klein", {}, papier, t("papier")));
}
function bankFelder() {
  const hilfe = h("small"), iban = eingabe("bank", "iban", { spellcheck: false, autocapitalize: "characters" });
  const pruefe = () => { const w = iban.value.trim(), gut = ibanGueltig(w); hilfe.textContent = w ? t(gut ? "iban_gut" : "iban_schlecht") : ""; hilfe.className = gut ? "gut" : "schlecht"; if (gut) iban.value = ibanSchoen(w); };
  iban.addEventListener("change", () => { pruefe(); d.bank.iban = iban.value.trim(); halte("bank"); }); pruefe();
  return [h("div.raster", {}, feld(t("b_inhaber"), eingabe("bank", "inhaber")), feld(t("b_institut"), eingabe("bank", "institut"))), h("div.raster", {}, feld(t("b_iban"), iban, hilfe), feld(t("b_bic"), eingabe("bank", "bic", { spellcheck: false })))];
}
function personenFelder() {
  const entferne = async (p) => {
    if ([p.name, p.tel, p.email].some(Boolean) && !(await frage(t("p_weg_frage", { name: p.name || p.tel || p.email }), { ja: t("weg") }))) return;
    d.personen = d.personen.filter((x) => x !== p); if (d.person === p.id) { d.person = d.personen[0]?.id || null; await werte.setze("person", d.person); }
    await halte("personen"); zeige();
  };
  const dazu = async () => { const p = { id: kenn(), name: "", tel: "", email: "" }; d.personen.push(p); if (d.personen.length === 1) { d.person = p.id; await halte("person"); } zeige(); $(`#person-${p.id} input[type="text"]`)?.focus(); };
  return [h("p.leise", {}, t("personen_text")), d.personen.map((p) => h("div.person", { id: "person-" + p.id },
    h("input", { type: "radio", name: "person", checked: d.person === p.id, "aria-label": p.name || t("p_name"), onchange: () => { d.person = p.id; halte("person"); } }),
    [["name", "text"], ["tel", "tel"], ["email", "email"]].map(([n, type]) => h("input", { type, value: p[n] || "", placeholder: t("p_" + n), "aria-label": t("p_" + n), onchange: (e) => { p[n] = e.target.value.trim(); halte("personen"); } })),
    h("button.knopf.quadrat.rahmenlos.gefahr", { type: "button", title: t("p_weg"), "aria-label": `${t("p_weg")}: ${p.name}`, onclick: () => entferne(p).catch(meldeFehler) }, symbol("korb")))),
  h("div", {}, h("button.knopf.eng", { type: "button", id: "persondazu", onclick: () => dazu().catch(meldeFehler) }, symbol("plus"), t("p_dazu")))];
}
function vorgabenFelder() {
  const v = d.vorgaben, s = v.steuer, haken = (n) => h("label.haken", {}, h("input", { type: "checkbox", id: "v-" + n, checked: !!v[n], onchange: (e) => { v[n] = e.target.checked; halte("vorgaben"); } }), t("v_" + n));
  const mehr = s.art === "satz" ? feld(t("v_satz"), h("input", { type: "number", min: 0, max: 30, step: "0.1", value: s.satz, onchange: (e) => { s.satz = Number(e.target.value) || 0; halte("vorgaben"); } }))
    : s.art === "text" ? feld(t("steuer_text"), h("textarea", { value: s.text || "", onchange: (e) => { s.text = e.target.value.trim(); halte("vorgaben"); } })) : null;
  return [feld(t("v_steuer"), h("select", { id: "v-steuer", onchange: (e) => { s.art = e.target.value; halte("vorgaben"); zeige(); } }, ["", "marge", "reverse", "satz", "text"].map((a) => h("option", { value: a, selected: s.art === a }, t("steuer_" + (a || "offen"))))), h("small", {}, t("v_steuer_text"))), mehr,
    feld(t("v_ziel"), h("input", { type: "number", min: 0, max: 120, value: v.ziel, style: { maxWidth: "140px" }, onchange: (e) => { v.ziel = Number(e.target.value) || 0; halte("vorgaben"); } })), h("div", {}, haken("stempel"), haken("spesen"))];
}

/* ---------- Seite ---------- */
function zeige() {
  kopfzeile({ titel: "titel", ohneEinstellungen: true }); document.title = "Queen Tours – " + t("titel");
  const offen = new Set($$("details[open]").map((x) => x.id)), fertig = eingerichtet(), wer = d.personen.find((p) => p.id === d.person);          // aufgeklappt bleibt aufgeklappt
  const fach = (...a) => abschnitt(offen, ...a);
  const einrichtung = () => h("section.karte.hinweis", {}, h("h2", {}, t("laden_titel")), h("p", {}, t("laden_text")), h("button.knopf.haupt", { type: "button", id: "einrichten", style: { marginTop: "12px" }, onclick: einspielen }, symbol("datei"), t("laden")));
  tausche($("#alles"),
    herkunft ? h("div", {}, h("a.knopf", { href: adresse(herkunft) }, symbol("zurueck"), t("zurueck_" + herkunft))) : null,
    fertig ? null : einrichtung(),
    fach("bilder", d.stempel && d.unterschrift ? "" : null, h("p.leise", {}, t("bilder_text")), h("div.bilder", {}, ["stempel", "unterschrift", "logo"].map(bildFach)), feld(t("ort"), h("input", { id: "ort", value: d.ort || "Wien", style: { maxWidth: "240px" }, onchange: (e) => { d.ort = e.target.value.trim() || "Wien"; halte("ort"); } }))),
    fach("firma", d.firma.name || null, feld(t("f_name"), eingabe("firma", "name")), ...[["strasse", "plzOrt", "land"], ["uid", "fn", "gericht"], ["email", "web"]].map((l) => h("div.raster", {}, l.map((n) => feld(t("f_" + n), eingabe("firma", n, n === "email" ? { type: "email" } : {})))))),
    fach("bank", d.bank.iban ? d.bank.institut || "" : null, bankFelder()),
    fach("personen", wer?.name || null, personenFelder()),
    fach("vorgaben", t("vorgaben_text"), vorgabenFelder()),
    h("section.karte", { id: "sicherung" }, h("h2", {}, t("sicherung")), h("p.leise", {}, t("sicherung_text")),
      h("p", { style: { marginTop: "8px" } }, t("inhalt", { k: d.kunden, r: d.rechnungen }) + ". " + t("letzte", { wann: d.letzte_sicherung ? datumText(d.letzte_sicherung.slice(0, 10), "de") : t("nie") })),
      h("div.reihe", { style: { marginTop: "12px" } }, h("button.knopf", { type: "button", id: "sichern", onclick: () => sichern().catch(meldeFehler) }, symbol("sichern"), t("sichern")), h("button.knopf", { type: "button", id: "einspielen", onclick: einspielen }, symbol("datei"), t("einspielen")))),
    h("div.reihe", {}, h("button.knopf.rahmenlos.eng", { type: "button", onclick: async () => { await werte.loesche("bausteine"); melde(t("texte_weg")); } }, t("texte")),
      h("button.knopf.rahmenlos.eng.gefahr", { type: "button", id: "allesweg", onclick: async () => { if (await frage(t("alles_weg_frage"), { ja: t("loeschen") })) { await allesLoeschen(); melde(t("geloescht")); } } }, t("alles_weg")),
      h("a.knopf.rahmenlos.eng", { href: new URL("gemeinsam/bibliotheken/LIZENZEN.html", WURZEL).href }, t("lizenzen"))));
  textfelderAnpassen($("#alles"));
}

/* ---------- Sicherung und Einrichtungsdatei ---------- */
async function einspielen() {
  const [f] = await waehleDateien({ accept: "application/json,.json" }); if (!f) return;
  const neu = !eingerichtet(); let e; warten(true);
  try { e = await sicherungEinspielen(await f.text().then(JSON.parse).catch(() => null)); await laden(); zeige(); } catch (x) { meldeFehler(x); return; } finally { warten(false); }
  if (neu && eingerichtet()) losgehen(); else melde(t("eingespielt", { k: e.kundenNeu, r: e.rechnungenNeu }), { dauer: 7000 });
}
// Zum ersten Mal eingerichtet: gleich zeigen, wo es weitergeht
const losgehen = () => fenster((zu) => h("div.erledigt", {}, h("h2", {}, t("fertig_titel")), h("p.leise", {}, t("fertig_text", { k: d.kunden })),
  h("div.stapelknoepfe", {}, ["unterschreiben", "rechnung"].map((w) => h("a.knopf.breit" + (w === herkunft ? ".haupt" : ""), { href: adresse(w), id: "los-" + w }, t("los_" + w))), h("button.knopf.breit.rahmenlos", { type: "button", onclick: () => zu() }, t("schliessen")))));
async function sichern() {
  ladeHerunter(new Blob([JSON.stringify(await sicherungErstellen())], { type: "application/json" }), `Queen_Tours_Sicherung_${heute()}.json`);
  d.letzte_sicherung = new Date().toISOString(); await werte.setze("letzte_sicherung", d.letzte_sicherung); zeige();
}
async function allesLoeschen() {
  for (const k of ["firma", "bank", "personen", "person", "vorgaben", "stempel", "unterschrift", "logo", "ort", "bausteine", "groessen", "sitzung", "sitzung_pdf", "letztes", "letzte_sicherung"]) await werte.loesche(k);
  for (const k of await kunden.alle()) await kunden.loesche(k.id);
  for (const r of await rechnungen.alle()) await rechnungen.loesche(r.id);
  try { for (const k of ["qt_stamp", "qt_sig", "qt_place"]) localStorage.removeItem(k); } catch { /* gesperrt */ }
  d = {}; await laden(); zeige();
}

/* ---------- Start ---------- */
beiSprachwechsel(zeige);
beiRueckkehr(() => laden().then(zeige));
(async () => {
  if (istBeispiel) return beispielBeenden(new URL("einstellungen/", WURZEL).href);          // hier geht es immer um die echten Daten
  await vorbereiten(); await laden(); uebersetze(); zeige();
  document.body.dataset.bereit = "1"; dienstStarten(); dauerhaftBehalten();
})().catch(meldeFehler);
