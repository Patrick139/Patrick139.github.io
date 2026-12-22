// Fenster, in dem man mit Finger, Stift oder Maus unterschreibt. Ergebnis: { url, b, h, merken } oder null
import { h, t, fenster } from "../gemeinsam/basis.js";
import { leinwand, zuschneiden } from "../gemeinsam/bilder.js";

export async function vonHand() {
  let striche = [], breite = 0, hoehe = 0;
  const brett = h("canvas.brett", { "aria-label": t("hand_titel") }), merken = h("input", { type: "checkbox" }), mitte = (a, b) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
  const zeichne = (ziel = brett, k = devicePixelRatio || 1) => {
    const g = ziel.getContext("2d"); g.clearRect(0, 0, ziel.width, ziel.height); g.strokeStyle = g.fillStyle = "#14131a"; g.lineCap = g.lineJoin = "round";
    for (const s of striche) {
      if (s.length === 1) { g.beginPath(); g.arc(s[0].x * k, s[0].y * k, 1.5 * k, 0, 7); g.fill(); continue; }
      for (let i = 1; i < s.length; i++) {          // weiche Bögen von Mitte zu Mitte
        const a = i > 1 ? mitte(s[i - 2], s[i - 1]) : s[0], e = i === s.length - 1 ? s[i] : mitte(s[i - 1], s[i]);
        g.beginPath(); g.lineWidth = s[i].d * k; g.moveTo(a.x * k, a.y * k); g.quadraticCurveTo(s[i - 1].x * k, s[i - 1].y * k, e.x * k, e.y * k); g.stroke();
      }
    }
  };
  const fertig = await fenster((zu) => {
    let strich = null;
    const punkt = (e) => { const r = brett.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top, z: e.timeStamp }; };
    brett.addEventListener("pointerdown", (e) => { e.preventDefault(); brett.setPointerCapture(e.pointerId); strich = [{ ...punkt(e), d: 2.6 }]; striche.push(strich); zeichne(); });
    brett.addEventListener("pointermove", (e) => {
      if (!strich) return;
      const alle = e.getCoalescedEvents?.() || [];
      for (const m of alle.length ? alle : [e]) {
        const p = punkt(m), v = strich[strich.length - 1], w = Math.hypot(p.x - v.x, p.y - v.y); if (w < 1.2) continue;
        p.d = v.d * .72 + Math.max(1.5, Math.min(3.7, 3.7 - w / Math.max(1, p.z - v.z) * 1.15)) * .28; strich.push(p);          // schnell = dünner, wie mit der Feder
      }
      zeichne();
    });
    for (const n of ["pointerup", "pointercancel"]) brett.addEventListener(n, () => { strich = null; });
    new ResizeObserver(() => {          // auch wenn das Gerät währenddessen auf- oder zugeklappt wird
      const r = brett.getBoundingClientRect(), k = devicePixelRatio || 1; if (!r.width) return;
      breite = r.width; hoehe = r.height; brett.width = Math.round(r.width * k); brett.height = Math.round(r.height * k); zeichne();
    }).observe(brett);
    return [h("h2", {}, t("hand_titel")), h("div.brettlinie", {}, brett), h("label.haken", {}, merken, t("hand_merken")),
      h("div.reihe.ende", {}, h("button.knopf", { type: "button", onclick: () => { striche = []; zeichne(); } }, t("hand_leeren")), h("button.knopf", { type: "button", onclick: () => zu(false) }, t("abbrechen")), h("button.knopf.haupt", { type: "button", id: "handfertig", onclick: () => zu(true) }, t("fertig")))];
  });
  if (!fertig || !striche.length) return null;
  const k = 3, gross = leinwand(breite * k, hoehe * k); zeichne(gross, k);
  const bild = zuschneiden(gross, .008); return bild && { url: bild.toDataURL("image/png"), b: bild.width, h: bild.height, merken: merken.checked };
}
