// Sucht im Text eines Vertrags die Stellen, an denen gestempelt oder unterschrieben wird.
// Wörter ohne Akzente und klein geschrieben, in den Sprachen der Hotels (de, en, cs, sk, sl, hr, hu, pl, it, fr, ro, ko).
const WOERTER = new RegExp([
  "unterschrift", "unterfertig", "stempel", "rechtsverbindlich", "firmenmassig",
  "signature", "signatory", "signed by", "sign here", "signed and stamped", "\\bstamp\\b", "company seal",
  "podpis", "potpis", "razitk", "peciatk", "pecat", "\\bzig\\b", "pieczat", "pieczec",
  "alairas", "belyegzo", "pecset", "timbro", "\\bcachet\\b", "semnatur", "stampila", "서명", "도장", "날인"
].join("|"));
const LINIE = /_{4,}|\.{6,}|…{2,}/;
const schlicht = (s) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/ł/g, "l").replace(/đ/g, "d").replace(/ß/g, "ss").normalize("NFC");

// Zeilen einer Seite aus den Textstücken zusammensetzen
function zeilen(stuecke, ansicht) {
  const reihen = [];
  for (const s of stuecke) {
    if (!s.str || !s.str.trim()) continue;
    const [x, y] = ansicht.convertToViewportPoint(s.transform[4], s.transform[5]), h = Math.hypot(s.transform[2], s.transform[3]) || 10;
    let r = reihen.find((q) => Math.abs(q.y - y) < Math.max(3, h * .4));
    if (!r) reihen.push(r = { y, teile: [] });
    r.teile.push({ x, breite: s.width, text: s.str });
  }
  const aus = [];
  for (const r of reihen) {              // große Lücken trennen Spalten (Hotel links, Reisebüro rechts)
    r.teile.sort((a, b) => a.x - b.x); let l = null;
    for (const p of r.teile) { if (l && p.x - l.ende < 26) { l.text += (p.x - l.ende > 1.5 ? " " : "") + p.text; l.ende = p.x + p.breite; } else aus.push(l = { x: p.x, y: r.y, ende: p.x + p.breite, text: p.text }); }
  }
  return aus;
}

export async function findeStellen(seiten) {
  const funde = [];
  for (const s of seiten.slice(0, 60)) {
    const inhalt = await s.seite.getTextContent();
    const hier = [], alle = zeilen(inhalt.items, s.ansicht), striche = alle.filter((q) => LINIE.test(q.text));
    for (const z of alle) {
      const t = schlicht(z.text);
      // Eigener Firmenname unter oder über einem Strich: dort unterschreibt Queen Tours
      if (/queen ?tours/.test(t) && t.length < 42 && striche.some((q) => Math.abs(q.y - z.y) < 34 && q.x < z.ende + 40 && q.ende > z.x - 40)) { hier.push({ nr: s.nr, x: Math.max(8, z.x), y: z.y - 14, wert: 5 }); continue; }
      if (!WOERTER.test(t)) continue;
      const lang = t.replace(/[_.…\s]+/g, " ").trim().length, strich = LINIE.test(t);
      if (lang > 70 && !strich) continue;                     // Fließtext („gültig mit Unterschrift …“) ist keine Unterschriftsstelle
      const wert = (strich ? 2 : 0) + (lang < 40 ? 2 : 0) + (/:\s*$/.test(z.text.trim()) ? 1 : 0);
      if (wert) hier.push({ nr: s.nr, x: Math.max(8, z.x), y: z.y - 8, wert });
    }
    // je Seite höchstens drei, eng beieinander liegende zusammenfassen; die des Kunden stehen meist rechts oder unten
    hier.sort((a, b) => a.y - b.y || b.x - a.x);
    const klar = []; for (const f of hier) if (!klar.some((k) => Math.abs(k.y - f.y) < 46)) klar.push(f);
    funde.push(...klar.slice(-3));
  }
  return funde;
}
