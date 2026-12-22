// PDF lesen (pdf.js) und schreiben (pdf-lib). Die Bibliotheken liegen im Ordner und werden erst bei Bedarf geladen.
const ORT = new URL("./bibliotheken/", import.meta.url), SCHRIFT = new URL("./schrift/", import.meta.url);

let leser = null, schreiber = null;
const schriften = new Map();

export function pdfLeser() {
  return leser ??= import(new URL("pdfjs/pdf.min.js", ORT)).then((p) => { p.GlobalWorkerOptions.workerSrc = new URL("pdfjs/pdf.worker.min.js", ORT).href; return p; })
    .catch((e) => { leser = null; throw e; });
}
export async function pdfOeffnen(bytes, { passwort } = {}) {
  const p = await pdfLeser();
  return p.getDocument({
    data: bytes.slice(), password: passwort,
    cMapUrl: new URL("pdfjs/cmaps/", ORT).href, cMapPacked: true,            // asiatische Schriften, die nicht eingebettet sind
    standardFontDataUrl: new URL("pdfjs/standard_fonts/", ORT).href,
    wasmUrl: new URL("pdfjs/wasm/", ORT).href, iccUrl: new URL("pdfjs/iccs/", ORT).href,   // Scans in JPEG 2000 und JBIG2
    isEvalSupported: false, enableXfa: false
  }).promise;
}

// Schrift zum Einbetten (vollständige TTF, gepackt)
export function schrift(schnitt = "Regular") {
  if (!schriften.has(schnitt)) {
    const laden = fetch(new URL(`QTSans-${schnitt}.ttf.gz`, SCHRIFT)).then(async (r) => {
      if (!r.ok) throw new Error("Schrift nicht gefunden");
      const b = new Uint8Array(await r.arrayBuffer());
      if (b[0] !== 0x1f || b[1] !== 0x8b) return b;                        // manche Server liefern bereits entpackt
      return new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream("gzip"))).arrayBuffer());
    });
    laden.catch(() => schriften.delete(schnitt));
    schriften.set(schnitt, laden);
  }
  return schriften.get(schnitt);
}

export function pdfSchreiber() {
  return schreiber ??= Promise.all([import(new URL("pdf-lib.min.js", ORT)), import(new URL("fontkit.min.js", ORT))])
    .then(([lib, fk]) => ({ ...lib, schriftwerk: { create: (b) => fk.create(b) } }))
    .catch((e) => { schreiber = null; throw e; });
}
// Welche Zeichen eines Textes kennt die eingebettete Schrift nicht?
let zeichen = null;
export async function fehlendeZeichen(text) {
  const lib = await pdfSchreiber();
  zeichen ??= lib.schriftwerk.create(await schrift("Regular"));
  return [...new Set([...String(text)].filter((c) => c !== "\n" && !zeichen.hasGlyphForCodePoint(c.codePointAt(0))))];
}

// Lage der Schrift in der Zeile (Anteile der Schriftgröße), damit Bildschirm und PDF übereinstimmen
export const ZEILENHOEHE = 1.2;
const OBEN = 1950 / 2048, UNTEN = 494 / 2048;
export const GRUNDLINIE = (ZEILENHOEHE - (OBEN + UNTEN)) / 2 + OBEN;
