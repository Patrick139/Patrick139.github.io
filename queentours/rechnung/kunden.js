// Kunden: Auswahl für eine neue Rechnung, Liste, anlegen, ändern, löschen
import { $, h, t, symbol, melde, fenster, frage, istBeispiel } from "../gemeinsam/basis.js";
import { kunden, rechnungen, kenn } from "../gemeinsam/daten.js";
import { heute, plusTage, musterGueltig } from "./logik.js";
import { VORLAGEN } from "./texte.js";
import { z, ort, kopf, reiter, feld, auswahl, jetzt, gehe, einreihen, rechnungenVon, vorschlag, person } from "./zustand.js";

export const kundenBild = (k) => ({ name: k.name, adresse: k.adresse, tel: k.tel, uid: k.uid });          // so steht der Kunde auf der Rechnung

function geordnet() {          // eigene Kunden zuerst, dann die zuletzt gebrauchten
  const zuletzt = (k) => z.rechnungen.filter((r) => r.kundeId === k.id).map((r) => r.geaendert || "").sort().pop() || "";
  return [...z.kunden].sort((a, b) => ((b.person === z.person) - (a.person === z.person)) || zuletzt(b).localeCompare(zuletzt(a)) || a.name.localeCompare(b.name));
}
const kachel = (k, darunter, tun) => h("button", { type: "button", dataset: { kunde: k.id }, onclick: tun }, h("strong", {}, k.name), h("span.leise.klein", {}, darunter));

export function zeigeKundenwahl() {
  kopf(true);
  const letzte = (k) => rechnungenVon(k).pop()?.nummer || k.zuletzt;
  ort.replaceChildren(h("div.seite", {}, h("h1", {}, t("wer")),
    h("div.kundenwahl", {},
      geordnet().map((k) => kachel(k, letzte(k) ? t("zuletzt_am", { nr: letzte(k) }) : t("noch_keine"), () => neueRechnung(k))),
      h("button.neu", { type: "button", id: "neuerkunde", onclick: async () => { const k = await kundeBearbeiten(null); if (k) neueRechnung(k); } }, symbol("plus"), t("neuer_kunde")))));
}
export function zeigeKunden() {
  kopf();
  const bearbeite = async (k) => { if (await kundeBearbeiten(k)) zeigeKunden(); };
  ort.replaceChildren(h("div.seite", {}, reiter("kunden"),
    h("div.listenkopf", {}, h("button.knopf.haupt", { type: "button", onclick: () => bearbeite(null) }, symbol("plus"), t("neuer_kunde"))),
    z.kunden.length ? h("div.kundenwahl", {}, geordnet().map((k) => kachel(k, t("k_naechste", { nr: vorschlag(k) }), () => bearbeite(k)))) : h("p.leise", {}, t("kunden_leer"))));
}

/* ---------- Neue Rechnung ---------- */
export async function neueRechnung(k, aus = z.vorlage) {
  const letzte = rechnungenVon(k).filter((r) => r.art !== "storno").pop(), tag = heute(), sp = k.sprache || z.vorgaben.sprache;
  const erste = letzte ? letzte.positionen[0].text.replace(/\b\d{6}\S*/g, "").trim() || VORLAGEN[sp][0] : VORLAGEN[sp][1];          // Text vom letzten Mal, ohne den Gruppencode
  const r = {
    id: kenn(), status: "entwurf", art: "rechnung", fassung: 1, nummer: "", nummerFest: false, datum: tag, faellig: plusTage(tag, k.ziel ?? z.vorgaben.ziel), sprache: sp, aussteller: person(k.person),
    kundeId: k.id, kunde: kundenBild(k), gruppe: "", von: "", bis: "", positionen: [{ text: erste, von: "", bis: "", pax: 1, stay: 1, preis: null }],
    steuer: structuredClone(z.vorgaben.steuer), bemerkung: "", stempel: z.vorgaben.stempel, spesen: z.vorgaben.spesen, bezahltAm: null, frueher: [], erstellt: jetzt(), geaendert: jetzt()
  };
  if (aus) Object.assign(r, { gruppe: aus.gruppe, positionen: structuredClone(aus.positionen).map((p) => ({ ...p, von: "", bis: "" })), steuer: structuredClone(aus.steuer), bemerkung: aus.bemerkung, sprache: aus.sprache, beruehrt: true });
  else if (istBeispiel) Object.assign(r, (await import("../gemeinsam/beispiel.js")).ausgefuellt(k));
  r.nummer = vorschlag(k, r.datum, r.id);
  await rechnungen.setze(r); z.rechnungen.push(r); gehe("r=" + r.id);
}

/* ---------- Kunde anlegen oder ändern ---------- */
const kuerzel = (name) => (name.replace(/\b(co|ltd|inc|gmbh|srl|srls|kg|the)\b\.?/gi, " ").match(/[A-Za-zÄÖÜ]+/g) || []).map((w) => w[0]).join("").toUpperCase().slice(0, 4) || "K";

// Ergebnis: der gespeicherte Kunde, true nach dem Löschen, null bei Abbruch
export async function kundeBearbeiten(alt) {
  const k = alt ? structuredClone(alt) : { id: kenn(), name: "", adresse: "", tel: "", uid: "", muster: "", zuletzt: "", sprache: z.vorgaben.sprache, ziel: z.vorgaben.ziel, person: z.person };
  let selbst = !!alt;          // Nummernmuster selbst gewählt; sonst folgt es dem Firmennamen
  const erg = await fenster((zu) => {
    const probe = h("span"), zeigeProbe = () => { probe.textContent = musterGueltig(k.muster) ? t("k_naechste", { nr: vorschlag(k) }) : t("k_muster_falsch"); };
    const ein = (name, art = {}) => h("input", { value: k[name] ?? "", name, ...art, oninput: (e) => {
      k[name] = e.target.value;
      if (name === "name" && !selbst) { k.muster = `{JJJJ}-${kuerzel(k.name)}-{NN}`; muster.value = k.muster; }
      if (name === "muster") selbst = true;
      zeigeProbe();
    } });
    const muster = ein("muster", { spellcheck: false, autocapitalize: "off", "aria-label": t("k_muster") });
    zeigeProbe();
    const sende = (e) => {
      e.preventDefault();
      if (!k.name.trim()) { melde(t("k_name_fehlt"), { fehler: true }); return; }
      if (!musterGueltig(k.muster)) { $("#nummernmuster").open = true; melde(t("k_muster_falsch"), { fehler: true }); return; }
      zu("ok");
    };
    return h("form", { style: { display: "grid", gap: "14px" }, onsubmit: sende },
      h("h2", {}, alt ? alt.name : t("neuer_kunde")),
      feld(t("k_name"), ein("name", { autofocus: !alt, autocomplete: "off" })),
      feld(t("k_adresse"), h("textarea", { rows: 3, value: k.adresse, oninput: (e) => { k.adresse = e.target.value; } })),
      h("div.raster", {}, feld(t("k_tel"), ein("tel", { type: "tel" })), feld(t("k_uid"), ein("uid", { spellcheck: false }))),
      h("div.raster", {},
        feld(t("rsprache"), auswahl([["en", "English"], ["de", "Deutsch"]], k.sprache, (w) => { k.sprache = w; })),
        feld(t("k_ziel"), h("input", { type: "number", min: 0, max: 120, value: k.ziel ?? 7, oninput: (e) => { k.ziel = Number(e.target.value) || 0; } })),
        z.personen.length > 1 ? feld(t("k_person"), auswahl(z.personen.map((p) => [p.id, p.name]), k.person, (w) => { k.person = w; })) : null),
      h("details.mehr", { id: "nummernmuster" }, h("summary", {}, probe, h("span.leise.klein", {}, t("k_nummer_aendern"))),
        h("div.raster", {}, h("div.feld", {}, h("span", {}, t("k_muster")), muster, h("small", {}, t("k_muster_hilfe"))), feld(t("k_zuletzt"), ein("zuletzt", { spellcheck: false })))),
      h("div.reihe.ende", {},
        alt ? h("button.knopf.gefahr.rahmenlos", { type: "button", style: { marginRight: "auto" }, onclick: async () => { if (await frage(t("k_loeschen_frage", { name: alt.name }), { ja: t("wirklich_loeschen") })) zu("weg"); } }, t("k_loeschen")) : null,
        h("button.knopf", { type: "button", onclick: () => zu(null) }, t("abbrechen")),
        h("button.knopf.haupt", { type: "submit" }, t("speichern"))));
  });
  if (erg === "weg") { await kunden.loesche(alt.id); z.kunden = z.kunden.filter((x) => x.id !== alt.id); return true; }
  if (erg !== "ok") return null;
  k.name = k.name.trim(); k.adresse = k.adresse.trim(); k.geaendert = jetzt();
  await kunden.setze(k); einreihen(z.kunden, k);
  return k;
}
