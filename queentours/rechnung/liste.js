// Die Liste aller Rechnungen, dazu Excel, Sicherung und das Einlesen aus PDFs
import { $, h, t, symbol, melde, meldeFehler, warten, ladeHerunter, waehleDateien, istBeispiel } from "../gemeinsam/basis.js";
import { werte, rechnungen, sicherungErstellen } from "../gemeinsam/daten.js";
import { pdfOeffnen } from "../gemeinsam/pdfwerk.js";
import { excelDatei } from "../gemeinsam/excel.js";
import { ausPdf } from "./rechnung-pdf.js";
import { heute, zeitraum, summen, gleicheNummer, stand, zahlungenVon, rest, cent } from "./logik.js";
import { z, ort, kopf, reiter, geld, tagText, jetzt, jahrVon, ausgestellt, istOffen, einreihen, nachDatum } from "./zustand.js";
import { chip } from "./beleg.js";

export function zeigeListe() {
  kopf();
  const jahre = [...new Set(ausgestellt().map(jahrVon))].sort().reverse(), tafel = h("div"), offen = ausgestellt().filter(istOffen), spaet = offen.filter((r) => stand(r) === "ueberfaellig").length;
  if (z.jahr === null || (z.jahr && !jahre.includes(z.jahr))) z.jahr = jahre[0] || "";
  const passt = (r) => {
    const q = z.suche.trim().toLowerCase(); if (!q) return r.status === "entwurf" || !z.jahr || jahrVon(r) === z.jahr;
    return [r.nummer, r.kunde?.name, r.gruppe, ...r.positionen.map((p) => p.text)].some((x) => String(x || "").toLowerCase().includes(q));
  };
  const zeile = (r) => h("a.zeile", { href: "#r=" + r.id, dataset: { nr: r.nummer || "" } },
    h("span.nr", {}, r.nummer || t("ohne_nummer"), r.fassung > 1 ? h("span.leise.klein", {}, " " + t("fassung", { n: r.fassung })) : null),
    h("span.wer", {}, h("span", {}, r.kunde?.name || "–"), r.gruppe ? h("span.leise.klein", {}, r.gruppe.split("\n")[0]) : null, r.art !== "storno" && r.faellig ? h("span.leise.klein.nurschmal", {}, `${t("faellig")}: ${tagText(r.faellig)}`) : null,
      istOffen(r) && zahlungenVon(r).length ? h("span.klein.dringend", {}, `${t("noch_offen")}: ${geld(rest(r))}`) : null),
    h("span.tag.zahl", {}, tagText(r.datum)), h("span.tag.zahl", {}, r.art === "storno" ? "" : tagText(r.faellig)),
    h("span.geld.zahl", {}, geld((r.art === "storno" ? -1 : 1) * summen(r).brutto)), h("span.chip", {}, chip(r)));
  const fuelle = () => {
    const l = z.rechnungen.filter(passt).sort((a, b) => (b.status === "entwurf") - (a.status === "entwurf") || nachDatum(b, a));
    tafel.replaceChildren(l.length ? h("div.zeilen", {},
      h("div.zeile.ueber", { "aria-hidden": "true" }, ["nr", "kunde", "datum", "faellig", "betrag", "stand"].map((n) => h("span" + (n === "betrag" ? ".rechts" : ""), {}, t("spalte_" + n)))), l.map(zeile))
      : h("div.karte.leer", {}, h("p", {}, t(z.rechnungen.length ? "nichts_gefunden" : "keine")), z.rechnungen.length ? null : h("a.knopf.haupt", { href: "#neu" }, symbol("plus"), t("neu"))));
  };
  ort.replaceChildren(h("div.seite", {}, reiter("rechnungen"),
    h("div.listenkopf", {}, h("a.knopf.haupt", { href: "#neu", id: "neu" }, symbol("plus"), t("neu")),
      jahre.length > 1 ? h("div.marken", {}, [...jahre, ""].map((j) => h("button.marke", { type: "button", "aria-pressed": String(z.jahr === j), onclick: () => { z.jahr = j; zeigeListe(); } }, j || t("alle_jahre")))) : null,
      z.rechnungen.length > 6 ? h("div.suche", {}, symbol("lupe"), h("input", { type: "search", id: "suche", value: z.suche, placeholder: t("suchen"), "aria-label": t("suchen"), oninput: (e) => { z.suche = e.target.value; fuelle(); } })) : null),
    offen.length ? h("p.offen", {}, h("strong", {}, t("offene", { n: offen.length, summe: geld(offen.reduce((s, r) => s + rest(r), 0)) })), spaet ? " " + t("davon", { n: spaet }) : "") : null, tafel,
    h("div.reihe.unten", {}, h("button.knopf", { type: "button", id: "excel", disabled: !ausgestellt().length, onclick: excelListe }, symbol("tabelle"), t("excel")),
      istBeispiel ? null : [h("button.knopf", { type: "button", id: "einlesen", onclick: () => waehleDateien({ accept: "application/pdf,.pdf", mehrere: true }).then(pdfsEinlesen).catch(meldeFehler) }, symbol("datei"), t("einlesen")),
        h("button.knopf", { type: "button", id: "sichern", onclick: () => sichern().catch(meldeFehler) }, symbol("sichern"), t("sicherung"))]),
    istBeispiel ? null : h("p.leise.klein", { id: "sicherungsrat", style: { marginTop: "10px" } })));
  fuelle(); zeigeSicherungsrat();
}

/* ---------- Sicherung ---------- */
async function zeigeSicherungsrat() {
  const w = await werte.hole("letzte_sicherung"), p = $("#sicherungsrat"); if (!p) return;
  p.textContent = t("sicherung_rat", { wann: w ? tagText(w.slice(0, 10)) : t("nie") });
  p.classList.toggle("dringend", ausgestellt().filter((r) => (r.ausgestelltAm || r.geaendert || "") > (w || "")).length >= 5);
}
async function sichern() {
  ladeHerunter(new Blob([JSON.stringify(await sicherungErstellen())], { type: "application/json" }), `Queen_Tours_Sicherung_${heute()}.json`);
  await werte.setze("letzte_sicherung", jetzt()); melde(t("sicherung_ok")); zeigeSicherungsrat();
}

/* ---------- Excel ---------- */
const SPALTEN = [["Rechnungsnummer", 18], ["Fassung", 9], ["Ausgestellt", 12, "datum"], ["Fällig", 12, "datum"], ["Kunde", 30], ["Gruppencode", 34], ["Reise von", 12, "datum"], ["Reise bis", 12, "datum"], ["Netto EUR", 14, "zahl"], ["USt EUR", 12, "zahl"],
  ["Gesamt EUR", 14, "zahl"], ["Stand", 16], ["Eingegangen am", 15, "datum"], ["Eingegangen EUR", 16, "zahl"], ["Differenz EUR", 14, "zahl"]].map(([titel, breite, art = "text"]) => ({ titel, breite, art }));
const STAND = { offen: "Offen", ueberfaellig: "Überfällig", bezahlt: "Bezahlt", storniert: "Storniert", storno: "Storno" };          // die Liste geht an die Steuerberatung, daher immer Deutsch
function excelListe() {
  const zeilen = ausgestellt().filter((r) => !z.jahr || jahrVon(r) === z.jahr).sort(nachDatum).map((r) => {
    const s = summen(r), v = r.art === "storno" ? -1 : 1, [von, bis] = zeitraum(r), gezahlt = zahlungenVon(r), ein = gezahlt.length ? cent(s.brutto - rest(r)) : "";
    return [r.nummer, String(r.fassung || 1), r.datum, v < 0 ? "" : r.faellig, r.kunde.name, r.gruppe || "", von, bis, v * s.netto, v * s.ust, v * s.brutto, gezahlt.length && istOffen(r) ? "Teilweise bezahlt" : STAND[stand(r)],
      gezahlt.length ? gezahlt[gezahlt.length - 1].tag : "", ein, ein === "" ? "" : -rest(r) || 0];
  });
  ladeHerunter(excelDatei({ blatt: "Rechnungen " + (z.jahr || ""), summe: [8, 9, 10, 13], spalten: SPALTEN, zeilen }), `Queen_Tours_Rechnungen_${z.jahr || "alle"}.xlsx`);
}

/* ---------- Rechnungen aus PDFs zurückholen ---------- */
export async function pdfsEinlesen(dateien) {
  if (!dateien.length) return;
  warten(true); let n = 0;
  try {
    for (const d of dateien) {
      const r = await ausPdf(new Uint8Array(await d.arrayBuffer()), pdfOeffnen).catch(() => null); if (!r || !Array.isArray(r.positionen)) continue;
      const da = z.rechnungen.find((x) => x.id === r.id || (x.status !== "entwurf" && gleicheNummer(x.nummer, r.nummer))); n++;
      if (da && (da.fassung || 1) >= (r.fassung || 1)) continue;
      const neu = { ...r, id: da ? da.id : r.id, status: r.status === "entwurf" ? "ausgestellt" : r.status, frueher: da ? [...(da.frueher || []), { ...da, frueher: undefined }] : [], geaendert: jetzt() };
      await rechnungen.setze(neu); einreihen(z.rechnungen, neu);
    }
    for (const s of ausgestellt().filter((r) => r.art === "storno" && r.bezug)) {          // was eine Stornorechnung aufhebt, ist nicht mehr offen
      const u = ausgestellt().find((r) => r.art !== "storno" && r.status === "ausgestellt" && gleicheNummer(r.nummer, s.bezug.nummer)); if (!u) continue;
      Object.assign(u, { status: "storniert", stornoNummer: s.nummer, geaendert: jetzt() }); await rechnungen.setze(u); s.storniert = u.id; await rechnungen.setze(s);
    }
  } finally { warten(false); }
  if (n) { z.jahr = null; zeigeListe(); melde(t("gelesen", { n })); } else melde(t("nichts_gelesen"), { fehler: true });
}
