// Schreibt eine kleine Excel-Datei (.xlsx) ohne Fremdbibliothek. CSV würde im koreanischen Excel in einer Spalte landen.
const kodiere = new TextEncoder();
const x = (s) => String(s ?? "").replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const spalte = (n) => { let s = ""; for (n++; n > 0; n = Math.floor((n - 1) / 26)) s = String.fromCharCode(65 + (n - 1) % 26) + s; return s; };
const tag = (iso) => Math.round(Date.parse(iso + "T00:00:00Z") / 864e5) + 25569;

let tafel = null;
function pruefsumme(b) { tafel ??= Uint32Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1; return n >>> 0; }); let c = ~0; for (let i = 0; i < b.length; i++) c = tafel[(c ^ b[i]) & 255] ^ (c >>> 8); return ~c >>> 0; }
function packe(dateien) {      // ZIP ohne Verdichtung
  const teile = [], verzeichnis = []; let ort = 0;
  for (const [name, inhalt] of dateien) {
    const n = kodiere.encode(name), d = kodiere.encode(inhalt), crc = pruefsumme(d);
    const k = (lokal) => { const v = new DataView(new ArrayBuffer(lokal ? 30 : 46)); let i = 0; const u4 = (w) => { v.setUint32(i, w, true); i += 4; }, u2 = (w) => { v.setUint16(i, w, true); i += 2; };
      u4(lokal ? 0x04034b50 : 0x02014b50); if (!lokal) u2(20); u2(20); u2(0x0800); u2(0); u2(0); u2(0x5b21); u4(crc); u4(d.length); u4(d.length); u2(n.length); u2(0); if (!lokal) { u2(0); u2(0); u2(0); u4(0); u4(ort); } return new Uint8Array(v.buffer); };
    const l = k(true); verzeichnis.push(k(false), n); teile.push(l, n, d); ort += l.length + n.length + d.length;
  }
  const vl = verzeichnis.reduce((s, b) => s + b.length, 0), e = new DataView(new ArrayBuffer(22));
  e.setUint32(0, 0x06054b50, true); e.setUint16(8, dateien.length, true); e.setUint16(10, dateien.length, true); e.setUint32(12, vl, true); e.setUint32(16, ort, true);
  return new Blob([...teile, ...verzeichnis, new Uint8Array(e.buffer)], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
}

// spalten: [{ titel, breite, art: "text" | "zahl" | "datum" }], zeilen: Werte in gleicher Reihenfolge, summe: Spaltennummern, die unten addiert werden
export function excelDatei({ blatt = "Tabelle", spalten, zeilen, summe = [] }) {
  const zelle = (w, s, r, art, stil) => { const ort = spalte(s) + r; if (w === null || w === undefined || w === "") return `<c r="${ort}" s="${stil || 0}"/>`; if (art === "zahl" && typeof w === "number") return `<c r="${ort}" s="2"><v>${w}</v></c>`; if (art === "datum") return `<c r="${ort}" s="3"><v>${tag(w)}</v></c>`; return `<c r="${ort}" s="${stil || 0}" t="inlineStr"><is><t xml:space="preserve">${x(w)}</t></is></c>`; };
  const reihen = [`<row r="1" ht="20" customHeight="1">${spalten.map((s, i) => zelle(s.titel, i, 1, "text", 1)).join("")}</row>`, ...zeilen.map((z, n) => `<row r="${n + 2}">${z.map((w, i) => zelle(w, i, n + 2, spalten[i].art)).join("")}</row>`)];
  const letzte = zeilen.length + 1;
  if (summe.length && zeilen.length) reihen.push(`<row r="${letzte + 1}">${summe.map((i) => `<c r="${spalte(i)}${letzte + 1}" s="4"><f>SUBTOTAL(9,${spalte(i)}2:${spalte(i)}${letzte})</f><v>${zeilen.reduce((s, z) => s + (typeof z[i] === "number" ? z[i] : 0), 0)}</v></c>`).join("")}</row>`);
  const kopf = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n', n = "http://schemas.openxmlformats.org/";
  return packe([
    ["[Content_Types].xml", `${kopf}<Types xmlns="${n}package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>`],
    ["_rels/.rels", `${kopf}<Relationships xmlns="${n}package/2006/relationships"><Relationship Id="rId1" Type="${n}officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>`],
    ["xl/workbook.xml", `${kopf}<workbook xmlns="${n}spreadsheetml/2006/main" xmlns:r="${n}officeDocument/2006/relationships"><sheets><sheet name="${x(blatt.slice(0, 31))}" sheetId="1" r:id="rId1"/></sheets></workbook>`],
    ["xl/_rels/workbook.xml.rels", `${kopf}<Relationships xmlns="${n}package/2006/relationships"><Relationship Id="rId1" Type="${n}officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="${n}officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>`],
    ["xl/styles.xml", `${kopf}<styleSheet xmlns="${n}spreadsheetml/2006/main"><numFmts count="1"><numFmt numFmtId="164" formatCode="dd\\.mm\\.yyyy"/></numFmts><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font></fonts><fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FFF3EBDC"/></patternFill></fill></fills><borders count="2"><border/><border><left/><right/><top style="thin"><color rgb="FFC2101F"/></top><bottom/></border></borders><cellStyleXfs count="1"><xf/></cellStyleXfs><cellXfs count="5"><xf xfId="0"/><xf xfId="0" fontId="1" fillId="2" applyFont="1" applyFill="1"/><xf xfId="0" numFmtId="4" applyNumberFormat="1"/><xf xfId="0" numFmtId="164" applyNumberFormat="1"/><xf xfId="0" numFmtId="4" fontId="1" borderId="1" applyNumberFormat="1" applyFont="1" applyBorder="1"/></cellXfs><cellStyles count="1"><cellStyle name="Standard" xfId="0" builtinId="0"/></cellStyles></styleSheet>`],
    ["xl/worksheets/sheet1.xml", `${kopf}<worksheet xmlns="${n}spreadsheetml/2006/main"><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><cols>${spalten.map((s, i) => `<col min="${i + 1}" max="${i + 1}" width="${s.breite || 14}" customWidth="1"/>`).join("")}</cols><sheetData>${reihen.join("")}</sheetData>${zeilen.length ? `<autoFilter ref="A1:${spalte(spalten.length - 1)}${letzte}"/>` : ""}</worksheet>`]
  ]);
}
