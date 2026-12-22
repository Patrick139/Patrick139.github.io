// Bilder aufbereiten: Papier entfernen, zuschneiden, umfärben
import { Hinweis } from "./basis.js";

export function leinwand(b, h) { const c = document.createElement("canvas"); c.width = Math.max(1, Math.round(b)); c.height = Math.max(1, Math.round(h)); return c; }
export function bildLaden(quelle) {
  return new Promise((ja, nein) => { const i = new Image(); i.onload = () => ja(i); i.onerror = () => nein(new Hinweis("bild_kaputt")); i.src = quelle; });
}
export function datenUrlZuBytes(u) {
  const roh = atob(u.slice(u.indexOf(",") + 1)), a = new Uint8Array(roh.length);
  for (let i = 0; i < roh.length; i++) a[i] = roh.charCodeAt(i);
  return a;
}
const helligkeit = (d, i) => 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];

// Schneidet auf den sichtbaren Inhalt zu. Einzelne Staubpunkte zählen nicht mit.
export function zuschneiden(c, rand = 0.012) {
  const { width: b, height: h } = c, d = c.getContext("2d", { willReadFrequently: true }).getImageData(0, 0, b, h).data;
  const zeilen = new Uint32Array(h), spalten = new Uint32Array(b);
  for (let y = 0; y < h; y++) for (let x = 0; x < b; x++) if (d[(y * b + x) * 4 + 3] > 40) { zeilen[y]++; spalten[x]++; }
  const grenzen = (a, min) => { let v = 0, n = a.length - 1; while (v < n && a[v] < min) v++; while (n > v && a[n] < min) n--; return a[v] < min ? null : [v, n]; };
  const gy = grenzen(zeilen, Math.max(1, b * 0.0015)), gx = grenzen(spalten, Math.max(1, h * 0.0015));
  if (!gx || !gy) return null;
  const r = Math.round(Math.max(b, h) * rand);
  const x0 = Math.max(0, gx[0] - r), y0 = Math.max(0, gy[0] - r), x1 = Math.min(b - 1, gx[1] + r), y1 = Math.min(h - 1, gy[1] + r);
  const aus = leinwand(x1 - x0 + 1, y1 - y0 + 1);
  aus.getContext("2d").drawImage(c, -x0, -y0);
  return aus;
}

// Ersetzt das Papier durch Transparenz. Der Papierton wird örtlich geschätzt, damit Schatten auf Handyfotos nicht stehen bleiben.
export function papierEntfernen(c) {
  const g = c.getContext("2d", { willReadFrequently: true }), { width: b, height: h } = c;
  const bild = g.getImageData(0, 0, b, h), d = bild.data;
  const kb = Math.max(4, Math.round(b / 24)), kh = Math.max(4, Math.round(h / 24)), z = new Float32Array(kb * kh);
  for (let y = 0; y < h; y++) for (let x = 0; x < b; x++) {               // hellster Wert je Kachel = Papier
    const k = Math.min(kh - 1, (y * kh / h) | 0) * kb + Math.min(kb - 1, (x * kb / b) | 0), l = helligkeit(d, (y * b + x) * 4);
    if (l > z[k]) z[k] = l;
  }
  const mittel = (a) => { const n = new Float32Array(a.length); for (let y = 0; y < kh; y++) for (let x = 0; x < kb; x++) { let s = 0, m = 0; for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) { const X = x + i, Y = y + j; if (X >= 0 && Y >= 0 && X < kb && Y < kh) { s += a[Y * kb + X]; m++; } } n[y * kb + x] = s / m; } return n; };
  const papier = mittel(mittel(z));
  for (let y = 0; y < h; y++) {
    const fy = Math.min(kh - 1.001, Math.max(0, (y + .5) * kh / h - .5)), y0 = fy | 0, ty = fy - y0, y1 = Math.min(kh - 1, y0 + 1);
    for (let x = 0; x < b; x++) {
      const fx = Math.min(kb - 1.001, Math.max(0, (x + .5) * kb / b - .5)), x0 = fx | 0, tx = fx - x0, x1 = Math.min(kb - 1, x0 + 1);
      const p = (papier[y0 * kb + x0] * (1 - tx) + papier[y0 * kb + x1] * tx) * (1 - ty) + (papier[y1 * kb + x0] * (1 - tx) + papier[y1 * kb + x1] * tx) * ty;
      const i = (y * b + x) * 4, v = helligkeit(d, i) / Math.max(60, p);
      const a = Math.max(0, Math.min(1, (0.86 - v) / 0.34));
      d[i + 3] = Math.min(d[i + 3], Math.round(255 * a));
      if (a > 0) { d[i] *= .86; d[i + 1] *= .86; d[i + 2] *= .86; }
    }
  }
  g.putImageData(bild, 0, 0);
  return c;
}

// Datei → fertiges Stempel-/Unterschriftbild (PNG als Daten-URL)
export async function bildAufbereiten(datei, { papierWeg = true, hoechstens = 1600 } = {}) {
  const url = URL.createObjectURL(datei);
  try {
    const i = await bildLaden(url), b = i.naturalWidth || 1200, h = i.naturalHeight || Math.round(1200 * (i.height / i.width || .5));
    const k = Math.min(1, hoechstens / Math.max(b, h));
    const c = leinwand(b * k, h * k), g = c.getContext("2d", { willReadFrequently: true });
    g.drawImage(i, 0, 0, c.width, c.height);
    const d = g.getImageData(0, 0, c.width, c.height).data;
    let frei = 0; for (let n = 3; n < d.length; n += 4 * 7) if (d[n] < 30) frei++;
    const schonFreigestellt = frei / (d.length / 28) > 0.05;
    if (papierWeg && !schonFreigestellt) papierEntfernen(c);
    const z = zuschneiden(c);
    if (!z) throw new Hinweis("bild_leer");
    return z.toDataURL("image/png");
  } finally { URL.revokeObjectURL(url); }
}

// Färbt ein freigestelltes Bild in einer Tintenfarbe
const gefaerbt = new Map();
export async function einfaerben(quelle, farbe) {
  const k = farbe + quelle.length + quelle.slice(-64);
  if (gefaerbt.has(k)) return gefaerbt.get(k);
  const i = await bildLaden(quelle), c = leinwand(i.naturalWidth, i.naturalHeight), g = c.getContext("2d");
  g.drawImage(i, 0, 0); g.globalCompositeOperation = "source-in"; g.fillStyle = farbe; g.fillRect(0, 0, c.width, c.height);
  const u = c.toDataURL("image/png"); gefaerbt.set(k, u); return u;
}
