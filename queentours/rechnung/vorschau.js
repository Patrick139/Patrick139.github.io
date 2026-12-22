// Das PDF einer Rechnung: als Datei und als Vorschau (beides aus derselben Quelle, damit stimmt, was man sieht)
import { h, t, verzoegert, dateiName, istBeispiel } from "../gemeinsam/basis.js";
import { leinwand } from "../gemeinsam/bilder.js";
import { pdfOeffnen } from "../gemeinsam/pdfwerk.js";
import { baueRechnung } from "./rechnung-pdf.js";
import { z } from "./zustand.js";

// Ausgestellte Rechnungen behalten Anschrift und Bankverbindung vom Tag der Ausstellung
const unterlagen = (r) => ({ firma: r.absender?.firma || z.firma, bank: r.absender?.bank || z.bank || {}, logo: z.logo, stempel: z.stempel, spesen: !!r.spesen, mitStempel: r.stempel !== false, beispiel: istBeispiel });

export async function alsDatei(r) {
  return new File([await baueRechnung(r, unterlagen(r))], dateiName(r.nummer + (r.fassung > 1 ? "_v" + r.fassung : "")) + ".pdf", { type: "application/pdf" });
}

// feld: das Element für die Seite; zeichne(r): sofort; bald(r): sobald kurz nicht getippt wurde
export function macheVorschau() {
  const blaetter = h("div.blaetter");
  let lauf = 0, zu = false, stand = null, breite = 0;
  const zeichne = async (r) => {
    stand = r;
    const n = ++lauf, platz = blaetter.clientWidth; if (!platz) { breite = 0; return; }          // am Handy ausgeblendet: erst rechnen, wenn sie gebraucht wird
    breite = platz;
    try {
      const doc = await pdfOeffnen(await baueRechnung(r, unterlagen(r))), neu = [];
      for (let i = 1; i <= doc.numPages && n === lauf && !zu; i++) {
        const s = await doc.getPage(i), b = Math.max(500, platz) * Math.min(2, devicePixelRatio || 1), v = s.getViewport({ scale: b / s.getViewport({ scale: 1 }).width }), c = leinwand(v.width, v.height);
        await s.render({ canvas: c, viewport: v, background: "#ffffff" }).promise; neu.push(c);
      }
      if (n === lauf && !zu) { blaetter.replaceChildren(...neu); blaetter.dataset.fertig = String(n); }
      doc.loadingTask.destroy();
    } catch (e) { if (n === lauf && !zu) console.error(e); }
  };
  const bald = verzoegert(zeichne, 300);
  // Gerät auf- oder zugeklappt, Fenster breiter gezogen: in passender Größe neu zeichnen
  const waechter = new ResizeObserver(verzoegert(() => { if (stand && Math.abs(blaetter.clientWidth - breite) > 40) zeichne(stand); }, 200));
  waechter.observe(blaetter);
  return { feld: h("aside.vorschau", { "aria-label": t("vorschau"), tabIndex: 0 }, blaetter), zeichne, bald, zu: () => { zu = true; bald.weg(); waechter.disconnect(); } };
}
