// Prüft alle Werkzeuge in einem echten Chrome, mit erfundener Firma und selbst erzeugten PDFs.
//   node tests/pruefe.mjs                 alles
//   node tests/pruefe.mjs rechnung netz   nur Abschnitte, deren Name so beginnt
// Braucht Playwright und Chrome. Liegt Playwright woanders:  PLAYWRIGHT_ORT=/pfad/node_modules/ node tests/pruefe.mjs
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { createRequire } from "node:module";
import { readFileSync, existsSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { tmpdir } from "node:os";
import { join, extname, normalize } from "node:path";
import { fileURLToPath } from "node:url";
import * as L from "../rechnung/logik.js";
import { pruefsumme, eingetragen } from "./fassung.mjs";

const HIER = fileURLToPath(new URL("../", import.meta.url)), WURZEL = fileURLToPath(new URL("../../", import.meta.url));
const { chromium } = createRequire(process.env.PLAYWRIGHT_ORT || import.meta.url)("playwright");
const P = await import("../gemeinsam/bibliotheken/pdf-lib.min.js");
const ORDNER = mkdtempSync(join(tmpdir(), "queentours-"));

/* ---------- Kleiner Server, liefert wie GitHub Pages ---------- */
const ARTEN = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".json": "application/json", ".webmanifest": "application/manifest+json", ".svg": "image/svg+xml", ".png": "image/png", ".woff2": "font/woff2", ".gz": "application/gzip", ".wasm": "application/wasm", ".pdf": "application/pdf" };
const server = createServer((a, r) => {
  let p = normalize(decodeURIComponent(new URL(a.url, "http://x").pathname)); if (p.endsWith("/")) p += "index.html";
  const d = join(WURZEL, p);
  if (!d.startsWith(WURZEL) || !existsSync(d) || a.method !== "GET") { r.writeHead(404); r.end(); return; }
  r.writeHead(200, { "content-type": ARTEN[extname(d)] || "application/octet-stream" }); r.end(readFileSync(d));
});
await new Promise((ja) => server.listen(0, "127.0.0.1", ja));
const HEIM = `http://localhost:${server.address().port}/`, BASIS = HEIM + "queentours/";
const chrome = await chromium.launch({ executablePath: process.env.CHROME || (existsSync("/usr/bin/google-chrome") ? "/usr/bin/google-chrome" : undefined), args: ["--no-sandbox"] });

/* ---------- Hilfen ---------- */
async function fenster({ mobil = false, sprache = "de-AT", breite, hoehe } = {}) {
  const kx = await chrome.newContext({ viewport: { width: breite || (mobil ? 412 : 1366), height: hoehe || (mobil ? 915 : 768) }, isMobile: mobil, hasTouch: mobil, deviceScaleFactor: mobil ? 2 : 1, locale: sprache, acceptDownloads: true });
  const s = await kx.newPage(), fehler = [], fremd = [];
  s.on("pageerror", (e) => fehler.push(e.message)); s.on("console", (m) => { if (m.type() === "error") fehler.push(m.text()); });
  kx.on("request", (r) => { if (/^https?:/.test(r.url()) && !r.url().startsWith(HEIM)) fremd.push(r.url()); });
  const auf = async (wo) => { await s.goto(BASIS + wo); await s.waitForSelector('body[data-bereit="1"]'); };
  const zu = async () => { assert.deepEqual(fehler, [], "Fehler in der Konsole"); assert.deepEqual(fremd, [], "Verbindung zu einem fremden Server"); await kx.close(); };
  return { kx, s, auf, zu, fehler };
}
const lade = async (s, knopf, name) => { const [d] = await Promise.all([s.waitForEvent("download"), typeof knopf === "string" ? s.click(knopf) : knopf()]); const p = join(ORDNER, name || d.suggestedFilename()); await d.saveAs(p); return { name: d.suggestedFilename(), pfad: p, bytes: readFileSync(p) }; };
const waehle = async (s, knopf, dateien) => { const [w] = await Promise.all([s.waitForEvent("filechooser"), s.click(knopf)]); await w.setFiles(dateien); };

// Erfundene Firma. Die IBAN ist das öffentliche Beispiel der österreichischen Banken.
async function einrichtungsdatei() {
  const f = await fenster(); await f.s.goto(BASIS + "gemeinsam/bibliotheken/LIZENZEN.html");
  const [stempel, unterschrift, logo] = await f.s.evaluate(() => {
    const bild = (b, h, tun) => { const c = document.createElement("canvas"); c.width = b; c.height = h; tun(c.getContext("2d")); return c.toDataURL("image/png"); };
    return [bild(400, 160, (g) => { g.fillStyle = "#e00000"; g.fillRect(0, 0, 400, 160); }), bild(300, 120, (g) => { g.fillStyle = "#0000e0"; g.fillRect(0, 0, 300, 120); }), bild(300, 100, (g) => { g.fillStyle = "#008000"; g.fillRect(0, 0, 300, 100); })];
  });
  await f.kx.close();
  const d = {
    art: "queentours-sicherung", fassung: 1, erstellt: "2026-01-01T00:00:00.000Z",
    werte: {
      firma: { name: "Muster Reisen GmbH", strasse: "Beispielgasse 1", plzOrt: "1010 Wien", land: "Austria", uid: "ATU00000000", fn: "FN 000000 a", gericht: "Handelsgericht Wien", email: "", web: "" },
      bank: { inhaber: "Muster Reisen GmbH", institut: "Musterbank", iban: "AT61 1904 3002 3457 3201", bic: "MUSTATWW" }, stempel, unterschrift, logo, ort: "Wien",
      personen: [{ id: "a", name: "Anna Muster", tel: "+43 1 000", email: "anna@example.com" }, { id: "b", name: "Berta Muster", tel: "+43 1 001", email: "berta@example.com" }], person: "a",
      vorgaben: { sprache: "en", ziel: 7, steuer: { art: "marge", satz: 20, text: "" }, spesen: false, stempel: true }
    },
    kunden: [
      { id: "k1", name: "Beispiel Tours Ltd.", adresse: "Teststreet 5\nSeoul, Korea", tel: "+82 2 000", uid: "", muster: "{JJJJ}-BT-{NN}", zuletzt: L.heute().slice(0, 4) + "-BT-07", sprache: "en", ziel: 10, person: "a" },
      { id: "k2", name: "Reisefreunde GmbH", adresse: "Musterweg 2\n1010 Wien", tel: "", uid: "ATU00000001", muster: "R{JJ}{MM}-{NN}", zuletzt: "", sprache: "de", ziel: 14, person: "b" }
    ], rechnungen: []
  };
  const p = join(ORDNER, "einrichtung.json"); writeFileSync(p, JSON.stringify(d)); return { pfad: p, daten: d };
}
async function einrichten(f) { await f.auf("einstellungen/"); await waehle(f.s, "#einrichten", E.pfad); await f.s.waitForFunction(() => document.querySelector("#firma-name") && document.querySelector("#firma-name").value); }
async function vertrag(name, { seiten = 2, dreh = 0, versatz = false, schutz = null, signiert = false } = {}) {
  const d = await P.PDFDocument.create(), f = await d.embedFont(P.StandardFonts.Helvetica);
  for (let i = 1; i <= seiten; i++) {
    const s = d.addPage([595, 842]); if (versatz) { s.setMediaBox(-20, -30, 635, 902); s.setCropBox(0, 0, 595, 842); }
    s.drawText(`Hotel Contract page ${i}`, { x: 60, y: 760, size: 16, font: f }); s.drawText("Rooms and rates as agreed. The client confirms the booking conditions.", { x: 60, y: 720, size: 10, font: f });
    if (i === seiten) { s.drawText("Signature and stamp of the client:", { x: 60, y: 260, size: 10, font: f }); s.drawText("________________________________", { x: 60, y: 200, size: 10, font: f }); }
    if (dreh) s.setRotation(P.degrees(dreh));
  }
  if (schutz) await d.encrypt(schutz);
  let b = Buffer.from(await d.save({ useObjectStreams: false }));
  if (signiert) b = Buffer.concat([b.subarray(0, b.lastIndexOf("startxref")), Buffer.from("% /ByteRange [0 1 2 3]\n"), b.subarray(b.lastIndexOf("startxref"))]);
  const p = join(ORDNER, name); writeFileSync(p, b); return p;
}
// Öffnet ein PDF mit pdf.js in der Seite: Text je Seite und Farbe an Punkten (Bildschirmlage in pt)
const lies = (s, bytes, punkte = []) => s.evaluate(async ([b64, punkte]) => {
  const { pdfOeffnen } = await import("/queentours/gemeinsam/pdfwerk.js"), d = await pdfOeffnen(Uint8Array.from(atob(b64), (c) => c.charCodeAt(0))), seiten = [], farben = [];
  for (let i = 1; i <= d.numPages; i++) seiten.push((await (await d.getPage(i)).getTextContent()).items.map((x) => x.str).join(" "));
  for (const [n, x, y] of punkte) { const p = await d.getPage(n), v = p.getViewport({ scale: 1 }), c = document.createElement("canvas"); c.width = v.width; c.height = v.height; await p.render({ canvas: c, viewport: v, background: "#fff" }).promise; const [r, g, b] = c.getContext("2d").getImageData(x, y, 1, 1).data; farben.push(r > 180 && g < 90 && b < 90 ? "rot" : b > 180 && r < 90 && g < 90 ? "blau" : r < 90 && g > 90 && b < 90 ? "gruen" : r > 230 && g > 230 && b > 230 ? "weiss" : `${r},${g},${b}`); }
  return { seiten, farben };
}, [Buffer.from(bytes).toString("base64"), punkte]);
const oeffne = async (f, dateien) => { await waehle(f.s, "#oeffnen", dateien); await f.s.waitForSelector(".blattseite canvas"); };
const setze = async (f, werkzeug, seite, x, y) => {
  await f.s.click("#w-" + werkzeug);
  const p = await f.s.evaluate(([n, x, y]) => { const e = document.querySelector(`.blattseite[data-nr="${n}"]`), b = document.querySelector("#buehne"); b.scrollTo({ top: b.scrollTop + e.getBoundingClientRect().top - b.getBoundingClientRect().top + y * window.__werkzeug.z.zoom - 260, behavior: "instant" }); const r = e.getBoundingClientRect(); return { x: r.left + x * window.__werkzeug.z.zoom, y: r.top + y * window.__werkzeug.z.zoom }; }, [seite, x, y]);
  await f.s.mouse.click(p.x, p.y);
};
const stand = (f) => f.s.evaluate(() => window.__werkzeug.z.objekte.map((o) => ({ art: o.art, bild: o.bild, nr: o.nr, x: o.x, y: o.y, b: o.b, h: o.h, text: o.text })));
const auf = (s, id) => s.locator(`#${id}:not([open]) > summary`).click();          // Abschnitt aufklappen
const mitte = (o) => [o.nr, Math.round(o.x + o.b / 2), Math.round(o.y + o.h / 2)];

/* ---------- Abschnitte ---------- */
const abschnitte = {
  "logik": async () => {
    for (const [e, w] of [["14.000,00", 14000], ["14,000.00", 14000], ["14 000", 14000], ["-10000", -10000], ["1.215", 1215], ["1,215", 1215], ["192,43", 192.43], ["20869.93", 20869.93], ["1.234.567,89", 1234567.89], ["€ 5", 5], ["abc", null], ["", null], ["−10.000", -10000], ["1,5", 1.5]]) assert.equal(L.zahl(e), w, e);
    assert.equal(L.betrag(-10000), "\u221210,000.00"); assert.equal(L.betrag(1234567.891, "de"), "1.234.567,89");
    assert.equal(L.naechsteNummer("{JJJJ}-AB-{NN}", "2026-12-22", ["2026-AB-06", "2026-AB-11", "2025-AB-40"]), "2026-AB-12"); assert.equal(L.naechsteNummer("{JJJJ}-AB-{NN}", "2027-01-02", ["2026-AB-11"], "2026-AB-11"), "2027-AB-01");
    assert.equal(L.naechsteNummer("X-{JJJJ}-{MM}-{NN}", "2026-05-30", ["X-2026-05-07"]), "X-2026-05-08"); assert.equal(L.naechsteNummer("{JJJJ}/{MM}{NN}", "2026-05-30", [], "2026/0509"), "2026/0510");
    assert(L.ibanGueltig("AT61 1904 3002 3457 3201")); assert(!L.ibanGueltig("AT61 1904 3002 3457 3202"));
    assert.equal(L.zeitraumText("2026-09-17", "2026-09-27"), "17–27 Sep 2026"); assert.equal(L.plusTage("2026-12-28", 7), "2027-01-04");
    assert.deepEqual(L.ausTabelle("261112\t20\t1\t1695\t33 900,00\n261113(B)\t29\t1\t428\t12 412,00").map((x) => [x.text, x.pax, x.stay, x.preis]), [["261112", 20, 1, 1695], ["261113(B)", 29, 1, 428]]);
    assert.equal(L.ausTabelle("nur ein Text"), null);
  },
  "sprachen": async () => {
    const dateien = ["gemeinsam/basis.js", "start.js", "einstellungen/einstellungen.js", "rechnung/rechnung.js", "unterschreiben/unterschreiben.js"], gemeinsam = new Set();
    for (const d of dateien) {
      const q = readFileSync(HIER + d, "utf8"), eigene = new Set(gemeinsam); let n = 0;
      for (const m of q.matchAll(/woerter\((\{\s*ko: \{[\s\S]*?\n  \}\n\}|\{\s*\n  ko: [\s\S]*?\n\})\);/g)) {
        const w = new Function("return " + m[1])(), ko = Object.keys(w.ko).sort(), de = Object.keys(w.de).sort(); n++;
        assert.deepEqual(ko, de, d + ": Koreanisch und Deutsch haben nicht dieselben Einträge");
        for (const s of ["ko", "de"]) for (const [k, v] of Object.entries(w[s])) assert(String(v).trim(), `${d}: ${s}.${k} ist leer`);
        for (const k of ko) { const f = (x) => [...String(x).matchAll(/\{([a-z]\w*)\}/g)].map((y) => y[1]).sort().join(); assert.equal(f(w.ko[k]), f(w.de[k]), `${d}: Platzhalter in ${k}`); eigene.add(k); if (d.startsWith("gemeinsam")) gemeinsam.add(k); }
      }
      if (d === "gemeinsam/basis.js") { const w = new Function("return " + q.match(/const buch = (\{[\s\S]*?\n\});/)[1])(); n++; assert.deepEqual(Object.keys(w.ko).sort(), Object.keys(w.de).sort(), d); for (const k of Object.keys(w.ko)) { gemeinsam.add(k); eigene.add(k); } }
      assert(n, d + ": keine Wörterliste gefunden");
      for (const m of q.matchAll(/\bt\("([a-z]\w*)"[,)]|\b(?:tTitel|titel|t): "([a-z]\w*)"/g)) { const k = m[1] || m[2]; assert(eigene.has(k), `${d}: Text „${k}“ fehlt`); }
    }
  },
  "privates": async () => {      // Das Verzeichnis ist öffentlich: keine echten Firmen-, Bank- oder Kundendaten
    const dateien = execFileSync("git", ["-C", WURZEL, "ls-files", "-co", "--exclude-standard"], { encoding: "utf8" }).trim().split("\n").filter((d) => /\.(html|js|mjs|css|json|md|webmanifest|svg|txt)$/.test(d) && !/bibliotheken\/|lizenzen\//.test(d));
    for (const d of dateien) {
      const q = readFileSync(join(WURZEL, d), "utf8");
      for (const m of q.matchAll(/\b[A-Z]{2}\d{2}(?: ?[A-Z0-9]{4}){3,7}(?: ?[A-Z0-9]{1,3})?\b/g)) if (L.ibanGueltig(m[0])) assert.equal(m[0].replace(/ /g, ""), "AT611904300234573201", `${d}: IBAN ${m[0]}`);
      for (const m of q.matchAll(/\bATU\d{8}\b/g)) assert(/ATU0000000\d/.test(m[0]), `${d}: UID ${m[0]}`);
      for (const m of q.matchAll(/[\w.+-]+@[\w-]+\.[a-z]{2,}/gi)) assert(/@example\.(com|org)$/i.test(m[0]) || d === "index.html" || d === "datenschutz.html" || /LIZENZ/i.test(d), `${d}: Adresse ${m[0]}`);
      assert(!/data:image\/(png|jpeg);base64,[A-Za-z0-9+/]{400}/.test(q), d + ": eingebettetes Bild");
    }
  },
  "fassung": async () => { assert(eingetragen().endsWith(pruefsumme()), "sw.js trägt eine alte Fassung. Bitte node tests/fassung.mjs ausführen."); },
  "start": async () => {
    for (const sprache of ["de-AT", "ko-KR"]) { const f = await fenster({ sprache }); await f.auf(""); assert(await f.s.isVisible("#zuerst")); assert.equal(await f.s.getAttribute("html", "lang"), sprache.slice(0, 2)); await einrichten(f); await f.auf(""); assert(!(await f.s.isVisible("#zuerst"))); assert(await f.s.isVisible(".logo")); await f.s.click("#sprachknopf"); assert.equal(await f.s.getAttribute("html", "lang"), sprache === "de-AT" ? "ko" : "de"); await f.zu(); }
  },
  "unterschreiben: Ablauf": async () => {
    const f = await fenster(); await einrichten(f); await f.auf("unterschreiben/");
    await oeffne(f, await vertrag("Vertrag A.pdf"));
    await f.s.waitForSelector("#zurstelle"); assert.match(await f.s.innerText("#zurstelle"), /2/);
    await setze(f, "beides", 2, 180, 600); await setze(f, "datum", 2, 330, 640); await setze(f, "haken", 1, 100, 300); await f.s.keyboard.press("Escape");
    await setze(f, "text", 1, 100, 400); await f.s.keyboard.type("홍길동 & Größe Žižkov"); await f.s.keyboard.press("Escape");
    let o = await stand(f); assert.deepEqual(o.map((x) => x.art), ["bild", "bild", "text", "haken", "text"]);
    await f.s.keyboard.press("Control+z"); assert.equal((await stand(f)).length, 4); await f.s.keyboard.press("Control+y"); assert.equal((await stand(f)).length, 5);
    const a = await lade(f.s, "#speichern"); assert.equal(a.name, "Vertrag A_signed.pdf");
    const [st, un] = o, e = await lies(f.s, a.bytes, [[2, Math.round(st.x + 8), Math.round(st.y + 8)], mitte(un), [1, 300, 600]]);
    assert.deepEqual(e.farben, ["rot", "blau", "weiss"]); assert.match(e.seiten[1], /Wien, \d\d\.\d\d\.\d{4}/); assert.match(e.seiten[0], /홍길동 & Größe Žižkov/); assert.equal(e.seiten.length, 2);
    // nächstes PDF mit gleichem Aufbau: dieselben Stellen anbieten
    await f.s.click("#weiterbearbeiten"); await waehle(f.s, "#anderes", await vertrag("Vertrag B.pdf")); await f.s.waitForSelector(".meldung button"); await f.s.click(".meldung button");
    o = await stand(f); assert.deepEqual(o.map((x) => x.art), ["bild", "bild", "text", "haken"]); assert(Math.abs(o[0].x - st.x) < .01);
    // Seite neu laden: angefangene Arbeit ist noch da
    await f.s.waitForTimeout(1000); await f.auf("unterschreiben/"); await f.s.click("#weiter"); await f.s.waitForSelector(".blattseite canvas"); assert.equal((await stand(f)).length, 4);
    await f.zu();
  },
  "unterschreiben: alle Seiten, Reihe, Foto": async () => {
    const f = await fenster(); await einrichten(f); await f.auf("unterschreiben/");
    const foto = join(ORDNER, "Foto.png"); writeFileSync(foto, Buffer.from(E.daten.werte.logo.split(",")[1], "base64"));
    await oeffne(f, [await vertrag("Drei.pdf", { seiten: 3 }), foto]);
    await setze(f, "stempel", 1, 480, 780); await f.s.click("#tat-alle"); const o = await stand(f); assert.deepEqual(o.map((x) => x.nr), [1, 2, 3]);
    const a = await lade(f.s, "#speichern"), e = await lies(f.s, a.bytes, o.map(mitte)); assert.deepEqual(e.farben, ["rot", "rot", "rot"]);
    await f.s.click("#naechstes"); await f.s.waitForFunction(() => window.__werkzeug.z.name === "Foto.pdf"); await setze(f, "unterschrift", 1, 300, 60);
    const b = await lade(f.s, "#speichern"); assert.equal(b.name, "Foto_signed.pdf"); assert.deepEqual((await lies(f.s, b.bytes, [mitte((await stand(f))[0]), [1, 420, 300]])).farben, ["blau", "gruen"]);
    await f.zu();
  },
  "unterschreiben: gedreht und verschoben": async () => {
    const f = await fenster(); await einrichten(f);
    for (const [name, art] of [["d90.pdf", { dreh: 90 }], ["d180.pdf", { dreh: 180 }], ["d270.pdf", { dreh: 270 }], ["versatz.pdf", { versatz: true }]]) {
      await f.auf("unterschreiben/"); await oeffne(f, await vertrag(name, art)); await setze(f, "stempel", 1, 300, 330); await setze(f, "text", 1, 60, 120); await f.s.keyboard.type("Lage"); await f.s.keyboard.press("Escape");
      const o = (await stand(f))[0], a = await lade(f.s, "#speichern"), ecken = [[1, Math.round(o.x + 5), Math.round(o.y + 5)], [1, Math.round(o.x + o.b - 5), Math.round(o.y + o.h - 5)], [1, Math.round(o.x - 6), Math.round(o.y + 5)], [1, Math.round(o.x + o.b / 2), Math.round(o.y + o.h + 6)]];
      const e = await lies(f.s, a.bytes, ecken); assert.deepEqual(e.farben, ["rot", "rot", "weiss", "weiss"], name); assert.match(e.seiten[0], /Lage/); await f.s.click("#weiterbearbeiten");
    }
    await f.zu();
  },
  "unterschreiben: gesperrt, Kennwort, signiert, kaputt": async () => {
    const f = await fenster(); await einrichten(f); await f.auf("unterschreiben/");
    await oeffne(f, await vertrag("Gesperrt.pdf", { schutz: { ownerPassword: "geheim", permissions: { modifying: false } } })); await setze(f, "stempel", 2, 200, 600);
    let o = await stand(f), a = await lade(f.s, "#speichern"); assert.deepEqual((await lies(f.s, a.bytes, [mitte(o[0])])).farben, ["rot"]); assert(await f.s.isVisible(".erledigt .hinweis")); await f.s.click("#weiterbearbeiten");
    await waehle(f.s, "#anderes", await vertrag("Kennwort.pdf", { schutz: { userPassword: "hotel", ownerPassword: "chef" } })); await f.s.waitForSelector('dialog input[type="password"]');
    await f.s.fill('dialog input[type="password"]', "falsch"); await f.s.keyboard.press("Enter"); await f.s.waitForTimeout(400); await f.s.fill('dialog input[type="password"]', "hotel"); await f.s.keyboard.press("Enter");
    await f.s.waitForFunction(() => window.__werkzeug.z.name === "Kennwort.pdf"); await setze(f, "stempel", 1, 200, 500); o = await stand(f); a = await lade(f.s, "#speichern"); assert.deepEqual((await lies(f.s, a.bytes, [mitte(o[0])])).farben, ["rot"]); await f.s.click("#weiterbearbeiten");
    const sp = await vertrag("Signiert.pdf", { signiert: true }), roh = readFileSync(sp); await waehle(f.s, "#anderes", sp); await f.s.waitForFunction(() => window.__werkzeug.z.name === "Signiert.pdf"); await setze(f, "stempel", 1, 200, 500);
    o = await stand(f); a = await lade(f.s, "#speichern"); assert(a.bytes.subarray(0, roh.length).equals(roh), "signiertes PDF muss unverändert am Anfang stehen"); assert.deepEqual((await lies(f.s, a.bytes, [mitte(o[0])])).farben, ["rot"]); await f.s.click("#weiterbearbeiten");
    const kaputt = join(ORDNER, "kaputt.pdf"); writeFileSync(kaputt, "kein pdf"); await waehle(f.s, "#anderes", kaputt); await f.s.waitForSelector(".meldung.fehler"); assert.equal(await f.s.evaluate(() => window.__werkzeug.z.name), "Signiert.pdf");
    f.fehler.length = 0; await f.zu();
  },
  "unterschreiben: geteilt aus einer anderen App": async () => {
    const f = await fenster({ mobil: true }); await einrichten(f); await f.auf("unterschreiben/"); await f.s.evaluate(() => navigator.serviceWorker.ready); await f.auf("unterschreiben/"); await f.s.waitForFunction(() => navigator.serviceWorker.controller);
    await f.s.evaluate(() => { const m = document.createElement("form"); m.id = "teil"; m.method = "post"; m.enctype = "multipart/form-data"; m.action = "/queentours/unterschreiben/empfangen"; m.innerHTML = '<input type="file" name="dateien" multiple>'; document.body.append(m); });
    const teil = async (name) => ({ name, mimeType: "application/pdf", buffer: readFileSync(await vertrag("teil.pdf")) });          // als Inhalt, weil Chrome Pfade mit Umlaut je nach Umgebung nicht findet
    await f.s.setInputFiles("#teil input", [await teil("Aus Gmail ü.pdf"), await teil("호텔 계약서.pdf")]); await f.s.evaluate(() => document.querySelector("#teil").submit());
    await f.s.waitForFunction(() => window.__werkzeug && window.__werkzeug.z.name === "Aus Gmail ü.pdf"); assert.deepEqual(await f.s.evaluate(() => window.__werkzeug.z.reihe.map((d) => d.name)), ["호텔 계약서.pdf"]); assert.equal(new URL(f.s.url()).search, ""); await f.zu();
  },
  "alte Adresse und alte Daten": async () => {
    const f = await fenster(); await f.s.goto(BASIS + "gemeinsam/bibliotheken/LIZENZEN.html"); await f.s.evaluate(([a, b]) => { localStorage.setItem("qt_stamp", a); localStorage.setItem("qt_sig", b); localStorage.setItem("qt_place", "Graz"); localStorage.setItem("qt_lang", "ko"); }, [E.daten.werte.stempel, E.daten.werte.unterschrift]);
    await f.s.goto(HEIM + "unterschreiben/"); await f.s.waitForURL(BASIS + "unterschreiben/"); await f.s.waitForSelector('body[data-bereit="1"]'); await oeffne(f, await vertrag("Alt.pdf")); assert(await f.s.isVisible("#w-beides")); assert.equal(await f.s.evaluate(() => window.__werkzeug.z.ort), "Graz"); assert.equal(await f.s.getAttribute("html", "lang"), "ko"); await f.zu();
  },
  "rechnung: Ablauf": async () => {
    const f = await fenster(), j = L.heute().slice(0, 4), { s } = f; await einrichten(f); await f.auf("rechnung/#neu"); await s.click('[data-kunde="k1"]'); await s.waitForSelector("#f-nummer");
    assert.equal(await s.inputValue("#f-nummer"), j + "-BT-08"); assert.equal(await s.inputValue("#f-faellig"), L.plusTage(L.heute(), 10));
    const fuelle = async () => { await s.fill("#f-gruppe", "BT 270110 AB"); await s.fill("#f-von", "2027-01-10"); await s.fill("#f-bis", "2027-01-17"); await s.fill("#p0-text", "Tour fee"); await s.fill("#p0-pax", "20"); await s.fill("#p0-preis", "1.695,50"); await s.locator("#p0-preis").blur(); };
    await fuelle(); await s.click("#postendazu"); await s.fill("#p1-text", "Deposit received"); await s.fill("#p1-preis", "-10000"); await s.locator("#p1-preis").blur();
    assert.equal(await s.innerText(".fussleiste .gesamt b"), "EUR 23.910,00");
    let a = await lade(s, async () => { await s.click("#ausstellen"); await s.click("#trotzdem"); }); assert.equal(a.name, j + "-BT-08.pdf");
    let e = await lies(s, a.bytes); for (const x of ["Invoice", j + "-BT-08", "Beispiel Tours Ltd.", "BT 270110 AB", "10–17 Jan 2027", "33,910.00", "\u221210,000.00", "23,910.00", "AT61 1904 3002 3457 3201", "Muster Reisen GmbH", "Anna Muster", "VAT ID: none", "margin"]) assert(e.seiten[0].toLowerCase().includes(x.toLowerCase()), `Auf der Rechnung fehlt „${x}“: ${e.seiten[0]}`);
    await s.click("#zurliste"); await s.waitForSelector(`.zeile[data-nr="${j}-BT-08"]`); assert.match(await s.innerText(".offen"), /23\.910,00/);
    // Zahlung mit Bankspesen
    await s.click(`.zeile[data-nr="${j}-BT-08"]`); await s.click("#bezahlt"); await s.fill("#z-betrag", "23.861,17"); await s.click("#z-ok"); await s.waitForSelector(".stand.bezahlt"); assert.match(await s.innerText(".angaben"), /\u221248,83/);
    // Zweite Rechnung: nächste Nummer, doppelte Nummer wird abgelehnt
    await s.click("#vorlage"); await s.waitForSelector("#f-nummer"); assert.equal(await s.inputValue("#f-nummer"), j + "-BT-09"); assert.equal(await s.inputValue("#p1-text"), "Deposit received"); await s.fill("#f-von", "2027-02-01"); await s.fill("#f-nummer", j + "-bt-08"); await s.click("#ausstellen"); await s.waitForSelector(".pruefliste .fehler"); assert(!(await s.isVisible("#trotzdem"))); await s.click("dialog .haupt");
    await s.fill("#f-nummer", j + "-BT-09"); a = await lade(s, "#ausstellen"); await s.click("#zurliste");
    // Berichtigen: gleiche Nummer, gekennzeichnet, alte Fassung bleibt
    await s.click(`.zeile[data-nr="${j}-BT-09"]`); await auf(s, "korrigieren"); await s.click("#berichtigen"); await s.click("dialog .haupt"); await s.waitForSelector("#f-nummer"); assert(await s.isDisabled("#f-nummer")); await s.fill("#p0-pax", "21"); await s.locator("#p0-pax").blur();
    a = await lade(s, "#ausstellen"); assert.equal(a.name, j + "-BT-09_v2.pdf"); e = await lies(s, a.bytes); assert.match(e.seiten[0], /Corrected invoice/i); assert.match(e.seiten[0], /25,605\.50/); await s.click("dialog .rahmenlos"); assert.equal(await s.locator(".formular .karte").count(), 4);
    // Stornieren: eigene Nummer, Original storniert
    a = await lade(s, async () => { await auf(s, "korrigieren"); await s.click("#stornieren"); await s.click("dialog .haupt"); }); assert.equal(a.name, j + "-BT-10.pdf"); e = await lies(s, a.bytes); assert.match(e.seiten[0], /Cancellation/i); assert.match(e.seiten[0], new RegExp(j + "-BT-09")); assert.match(e.seiten[0], /\u221225,605\.50/); await s.click("#zurliste");
    assert.equal(await s.innerText(`.zeile[data-nr="${j}-BT-09"] .stand`), "Storniert"); assert.equal(await s.locator("a.zeile").count(), 3); assert(!(await s.isVisible(".offen")));
    // Excel-Liste
    a = await lade(s, "#excel"); assert.equal(a.bytes.subarray(0, 2).toString(), "PK"); assert.match(a.name, /\.xlsx$/);
    // PDF in einem leeren Browser wieder einlesen
    const g = await fenster(); await einrichten(g); await g.auf("rechnung/"); await waehle(g.s, "#einlesen", [join(ORDNER, j + "-BT-08.pdf"), join(ORDNER, j + "-BT-09.pdf"), join(ORDNER, j + "-BT-09_v2.pdf"), await vertrag("fremd.pdf")]); await g.s.waitForSelector("a.zeile"); assert.equal(await g.s.locator("a.zeile").count(), 2); assert.match(await g.s.innerText(`.zeile[data-nr="${j}-BT-09"]`), /25\.605,50/); await g.auf("rechnung/#neu"); await g.s.click('[data-kunde="k1"]'); await g.s.waitForSelector("#f-nummer"); assert.equal(await g.s.inputValue("#f-nummer"), j + "-BT-10"); await g.zu();
    await f.zu();
  },
  "rechnung: Entwurf, Einfügen aus Excel, Deutsch, Kunden": async () => {
    const f = await fenster(), { s } = f; await einrichten(f); await f.auf("rechnung/#neu"); await s.click('[data-kunde="k1"]'); await s.waitForSelector("#f-nummer"); await s.click("#zurueck"); await s.waitForSelector(".leer"); // unberührter Entwurf bleibt nicht liegen
    await s.click(".leer a"); await s.click('[data-kunde="k2"]'); await s.waitForSelector("#f-nummer"); assert.match(await s.inputValue("#f-nummer"), /^R\d{4}-01$/); assert.equal(await s.inputValue("#f-aussteller"), "b");
    await s.fill("#p0-text", ""); await s.focus("#p0-text"); await s.evaluate(() => { const d = new DataTransfer(); d.setData("text/plain", "270201\t20\t1\t1695\n270202(B)\t29\t1\t428,50\n270203\t31\t2\t100"); document.activeElement.dispatchEvent(new ClipboardEvent("paste", { clipboardData: d, bubbles: true, cancelable: true })); });
    assert.equal(await s.locator(".posten").count(), 3); assert.equal(await s.innerText(".fussleiste .gesamt b"), "EUR 52.526,50"); assert(!(await s.isVisible("#f-steuer"))); await auf(s, "weiteres"); await s.selectOption("#f-steuer", "satz"); await s.fill("#f-satz", "10"); assert.equal(await s.innerText(".fussleiste .gesamt b"), "EUR 57.779,15");
    await s.fill("#f-von", "2027-02-01"); await s.fill("#f-bis", "2027-02-08"); await s.waitForTimeout(600); await f.auf("rechnung/"); await s.click("a.zeile"); await s.waitForSelector("#f-nummer"); assert.equal(await s.locator(".posten").count(), 3);          // Entwurf überlebt das Neuladen
    const a = await lade(s, async () => { await s.click("#ausstellen"); await s.click("#trotzdem"); }), e = await lies(s, a.bytes); for (const x of ["Rechnung", "Reisefreunde GmbH", "52.526,50", "5.252,65", "57.779,15", "10 %"]) assert(e.seiten[0].includes(x), `Es fehlt „${x}“: ${e.seiten[0]}`);
    await s.click("#zurliste"); await s.click('.reiter a[href="#kunden"]'); await s.click(".listenkopf .haupt"); await s.fill('dialog input[name="name"]', "Alpen Blick Reisen Co., Ltd."); assert(!(await s.isVisible('dialog input[name="muster"]'))); assert.match(await s.innerText("#nummernmuster summary"), /\d{4}-ABR-01/); assert.equal(await s.inputValue('dialog input[name="muster"]'), "{JJJJ}-ABR-{NN}"); await s.click('dialog button[type="submit"]'); await s.waitForFunction(() => document.querySelectorAll(".kundenwahl button").length === 3); await f.zu();
  },
  "rechnung: Löschen, liegen gebliebene Entwürfe, zweites Fenster": async () => {
    const f = await fenster(), { s } = f, j = L.heute().slice(0, 4); await einrichten(f);
    const neu = async (q = s) => { await q.goto(BASIS + "rechnung/#neu"); await q.reload(); await q.waitForSelector('body[data-bereit="1"]'); await q.click('[data-kunde="k1"]'); await q.waitForSelector("#f-nummer"); await q.fill("#f-von", "2027-03-01"); await q.fill("#p0-preis", "500"); await q.waitForTimeout(500); };
    const ausstellen = (q = s) => lade(q, async () => { await q.click("#ausstellen"); await Promise.race([q.waitForSelector("#zurliste"), q.waitForSelector("#trotzdem").then(() => q.click("#trotzdem"))]).catch(() => {}); });
    // Versuchsrechnung wieder löschen: Nummer wird frei
    await neu(); let a = await ausstellen(); assert.equal(a.name, j + "-BT-08.pdf"); await s.click("dialog .rahmenlos"); await auf(s, "korrigieren"); await s.click("#loeschen"); await s.click("dialog .haupt"); await s.waitForSelector(".leer");
    // zwei Entwürfe mit derselben Nummer in zwei Fenstern: der zweite rückt weiter
    await neu(); assert.equal(await s.inputValue("#f-nummer"), j + "-BT-08"); const s2 = await f.kx.newPage(); await neu(s2); assert.equal(await s2.inputValue("#f-nummer"), j + "-BT-08"); a = await ausstellen(s2); assert.equal(a.name, j + "-BT-08.pdf"); await s2.close(); a = await ausstellen(); assert.equal(a.name, j + "-BT-09.pdf"); await s.click("dialog .rahmenlos");
    // Storno löschen macht die Rechnung wieder gültig, Fassung löschen holt die frühere zurück
    await lade(s, async () => { await auf(s, "korrigieren"); await s.click("#stornieren"); await s.click("dialog .haupt"); }); await s.click("dialog .rahmenlos"); await auf(s, "korrigieren"); await s.click("#loeschen"); await s.click("dialog .haupt"); await s.waitForSelector(`.zeile[data-nr="${j}-BT-09"] .stand.offen`);
    await s.click(`.zeile[data-nr="${j}-BT-09"]`); await auf(s, "korrigieren"); await s.click("#berichtigen"); await s.click("dialog .haupt"); await s.waitForSelector("#f-nummer"); await s.fill("#p0-preis", "600"); await ausstellen(); await s.click("dialog .rahmenlos"); assert.match(await s.innerText(".angaben"), /600,00/); await auf(s, "korrigieren"); await s.click("#loeschen"); await s.click("dialog .haupt"); await s.waitForFunction(() => /500,00/.test(document.querySelector(".angaben").innerText)); assert.equal(await s.locator("#loeschen").count(), 1);
    // Entwurf von gestern bekommt das heutige Datum; ein selbst gewähltes bleibt
    await neu(); const id = await s.evaluate(async () => { const { rechnungen } = await import("/queentours/gemeinsam/daten.js"), r = (await rechnungen.alle()).find((x) => x.status === "entwurf"); r.datum = "2026-01-05"; r.faellig = "2026-01-15"; r.nummer = "2026-BT-01"; await rechnungen.setze(r); return r.id; });
    await s.goto(BASIS + "rechnung/#r=" + id); await s.reload(); await s.waitForSelector("#f-nummer"); assert.equal(await s.inputValue("#f-datum"), L.heute()); assert.equal(await s.inputValue("#f-nummer"), j + "-BT-10"); await s.fill("#f-datum", "2026-01-05"); await s.waitForTimeout(500); await s.reload(); await s.waitForSelector("#f-nummer"); assert.equal(await s.inputValue("#f-datum"), "2026-01-05");
    // Umzug der Firma: ausgestellte Rechnungen behalten die alte Anschrift
    await s.goto(BASIS + "einstellungen/"); await auf(s, "s-firma"); await s.fill("#firma-strasse", "Neue Straße 9"); await s.locator("#firma-strasse").blur(); await s.waitForTimeout(300); await f.auf("rechnung/"); await s.click(`.zeile[data-nr="${j}-BT-08"]`); a = await lade(s, "#pdf", "alt.pdf"); assert.match((await lies(s, a.bytes)).seiten[0], /Beispielgasse 1/); await f.zu();
  },
  "rechnung: fehlende Angaben": async () => {
    const f = await fenster(), { s } = f; await f.auf("rechnung/"); assert(await s.isVisible(".karte.hinweis a")); await einrichten(f); await f.auf("rechnung/#neu"); await s.click('[data-kunde="k1"]'); await s.waitForSelector("#f-nummer"); await s.click("#ausstellen"); await s.waitForSelector(".pruefliste .fehler"); assert(await s.locator(".pruefliste li").count() >= 2); assert(!(await s.isVisible("#trotzdem"))); await f.zu();
  },
  "sicherung": async () => {
    const f = await fenster(), { s } = f; await einrichten(f); await f.auf("rechnung/#neu"); await s.click('[data-kunde="k1"]'); await s.waitForSelector("#f-nummer"); await s.fill("#f-von", "2027-03-01"); await s.fill("#p0-preis", "500"); await lade(s, async () => { await s.click("#ausstellen"); await s.click("#trotzdem"); }); await s.click("#zurliste");
    const a = await lade(s, "#sichern"); assert.match(a.name, /\.json$/); await f.zu();
    const g = await fenster({ sprache: "ko-KR" }); await g.auf("einstellungen/"); await waehle(g.s, "#einspielen", a.pfad); await g.s.waitForFunction(() => document.querySelector("#firma-name").value); await waehle(g.s, "#einspielen", a.pfad); await g.s.waitForTimeout(400); await g.auf("rechnung/"); assert.equal(await g.s.locator("a.zeile").count(), 1);   // zweimal geladen, trotzdem nur einmal da
    const fremd = join(ORDNER, "fremd.json"); writeFileSync(fremd, "{}"); await g.auf("einstellungen/"); await waehle(g.s, "#einspielen", fremd); await g.s.waitForSelector(".meldung.fehler"); await g.s.click("#allesweg"); await g.s.click("dialog .haupt"); await g.s.waitForFunction(() => !document.querySelector("#firma-name").value); await g.auf(""); assert(await g.s.isVisible("#zuerst")); await g.zu();
  },
  "beispiel": async () => {
    const f = await fenster({ mobil: true, sprache: "en-US" }), { s } = f, jahr = (n) => L.plusTage(L.heute(), -n).slice(0, 4);
    // Gerät ohne Daten: vom Hinweis auf der Startseite ins Beispiel
    await f.auf("rechnung/"); assert(await s.isVisible("#beispielansehen")); await f.auf(""); await s.click("#beispielansehen"); await s.waitForSelector(".beispiel"); await s.waitForSelector("#rechnung"); for (const x of ["#zuerst", "#einstellungsknopf", ".nebenbei"]) assert.equal(await s.locator(x).count(), 0, x);
    await s.click("#rechnung"); await s.waitForSelector("a.zeile"); assert.equal(await s.locator("#sichern, #einlesen, #sicherungsrat").count(), 0); await s.click(`.zeile[data-nr="${jahr(3)}-ST-05"]`);
    let a = await lade(s, "#pdf", "beispiel.pdf"), e = await lies(s, a.bytes); for (const x of ["SAMPLE", "Sample Travel GmbH", "20,560.00", `${jahr(3)}-ST-05`]) assert(e.seiten[0].includes(x), `Es fehlt „${x}“: ${e.seiten[0]}`);
    // neue Rechnung ohne Rückfragen
    await f.auf("rechnung/#neu"); await s.click('[data-kunde="k1"]'); await s.waitForSelector("#f-nummer"); assert.equal(await s.inputValue("#p0-preis"), "1,150.00"); a = await lade(s, "#ausstellen"); assert.equal(a.name, L.naechsteNummer("{JJJJ}-ST-{NN}", L.heute(), [`${jahr(3)}-ST-05`, `${jahr(48)}-ST-04`]) + ".pdf"); await s.click("#zurliste");
    // Vertrag stempeln
    await s.click(".heim"); await s.click("#unterschreiben"); await s.click("#beispieloeffnen"); await s.waitForSelector(".blattseite canvas"); assert(await s.isVisible("#tipp")); await setze(f, "beides", 1, 400, 352); assert.equal(await s.locator("#tipp").count(), 0); assert.deepEqual((await stand(f)).map((o) => o.bild), ["stempel", "unterschrift"]);
    a = await lade(s, "#speichern"); assert.equal(a.name, "Hotel_Alpenblick_signed.pdf"); assert.match((await lies(s, a.bytes)).seiten[0], /Group contract/);
    // Sprache bleibt, Beenden räumt auf
    await f.auf(""); assert.equal(await s.getAttribute("html", "lang"), "ko"); await s.click("#sprachknopf"); await f.auf("rechnung/"); assert.equal(await s.getAttribute("html", "lang"), "de"); assert.match(await s.innerText(".beispiel"), /Beispiel/);
    await s.click("#beispielende"); await s.waitForSelector("#zuerst"); assert.equal(await s.locator(".beispiel").count(), 0); assert(!(await s.evaluate(async () => (await indexedDB.databases()).map((d) => d.name))).includes("queentours-beispiel"));
    // Gerät mit echten Daten: das Beispiel rührt sie nicht an, und sein PDF lässt sich nicht einlesen
    await einrichten(f); await f.auf("rechnung/"); assert.equal(await s.locator("a.zeile").count(), 0); await waehle(s, "#einlesen", join(ORDNER, "beispiel.pdf")); await s.waitForSelector(".meldung.fehler");
    await f.auf("?beispiel=ko"); assert.equal(await s.getAttribute("html", "lang"), "ko"); assert.equal(await s.locator(".logo").count(), 0); await s.click("#rechnung"); await s.waitForSelector("a.zeile"); assert.equal(await s.locator("a.zeile").count(), [3, 20, 48].filter((n) => jahr(n) === jahr(3)).length);          // die Liste zeigt das neueste Jahr
    await f.auf("einstellungen/"); assert.equal(await s.inputValue("#firma-name"), "Muster Reisen GmbH"); assert.equal(await s.locator(".beispiel").count(), 0); await f.auf("rechnung/"); assert.equal(await s.locator("a.zeile").count(), 0);
    // ohne Internet
    await s.evaluate(() => navigator.serviceWorker.ready); await f.auf(""); await f.kx.setOffline(true); await f.auf("?beispiel=ko"); await s.click("#unterschreiben"); await s.click("#beispieloeffnen"); await s.waitForSelector(".blattseite canvas"); f.fehler.length = 0; await f.zu();
  },
  "netz: ohne Internet": async () => {
    const f = await fenster(), { s } = f; await einrichten(f); await s.evaluate(() => navigator.serviceWorker.ready); await f.auf(""); await f.kx.setOffline(true);
    for (const w of ["", "einstellungen/", "rechnung/", "unterschreiben/"]) await f.auf(w);
    await oeffne(f, await vertrag("Offline.pdf")); await setze(f, "beides", 2, 200, 600); await setze(f, "text", 1, 100, 500); await s.keyboard.type("한글"); await s.keyboard.press("Escape"); const a = await lade(s, "#speichern"); assert.match((await lies(s, a.bytes)).seiten[0], /한글/);
    await f.auf("rechnung/#neu"); await s.click('[data-kunde="k1"]'); await s.waitForSelector("#f-nummer"); await s.fill("#f-von", "2027-03-01"); await s.fill("#p0-preis", "500"); const b = await lade(s, async () => { await s.click("#ausstellen"); await s.click("#trotzdem"); }); assert.match((await lies(s, b.bytes)).seiten[0], /500\.00/); f.fehler.length = 0; await f.zu();
  },
  "telefon: nichts ragt hinaus": async () => {          // mit der wirklichen Breite vergleichen: innerWidth wächst am Handy mit, wenn etwas hinausragt
    for (const [breite, hoehe] of [[360, 740], [412, 915], [748, 832]]) for (const sprache of ["ko-KR", "de-AT"]) {
      const f = await fenster({ mobil: true, breite, hoehe, sprache }), { s } = f, passt = async (wo) => { const m = await s.evaluate(() => [document.documentElement.scrollWidth, innerWidth, [...document.querySelectorAll("button, a.knopf, .marke")].filter((b) => b.offsetParent && b.scrollWidth > b.clientWidth + 1 && getComputedStyle(b).textOverflow !== "ellipsis").map((b) => b.id || b.textContent)]); assert(m[0] <= breite + 1 && m[1] <= breite + 1, `${wo} ist bei ${breite} (${sprache}) zu breit: ${m[0]}, ${m[1]}`); assert.deepEqual(m[2], [], `${wo}: abgeschnittene Knöpfe bei ${breite}`); };
      await f.auf(""); await passt("Start"); await s.click("#beispielansehen"); await s.waitForSelector(".beispiel"); await passt("Beispiel"); await f.auf("unterschreiben/"); await passt("Beispiel zum Unterschreiben"); await s.click("#beispieloeffnen"); await s.waitForSelector("#tipp"); await passt("Beispielvertrag"); await f.auf(""); await s.click("#beispielende"); await s.waitForSelector("#zuerst"); await einrichten(f); await passt("Einstellungen"); for (const x of ["bilder", "firma", "bank", "personen", "vorgaben"]) { assert(!(await s.locator("#s-" + x).getAttribute("open")), x); await auf(s, "s-" + x); } await passt("Einstellungen offen"); await s.selectOption("#v-steuer", "satz"); assert.equal(await s.locator("details[open]").count(), 5); await s.selectOption("#v-steuer", "marge"); await s.waitForTimeout(200); await f.auf("rechnung/"); await passt("Liste"); await f.auf("rechnung/#neu"); await passt("Kundenwahl"); await s.click('[data-kunde="k1"]'); await s.waitForSelector("#f-nummer"); await passt("Formular"); await auf(s, "weiteres"); await passt("Formular offen"); await s.fill("#f-von", "2027-03-01"); await s.fill("#p0-preis", "123456.78"); await passt("Formular gefüllt");
      if (breite < 1020) { await s.click("#umschalten"); await s.waitForSelector(".vorschau canvas"); await passt("Vorschau"); await s.click("#umschalten"); }
      await lade(s, async () => { await s.click("#ausstellen"); await s.click("#trotzdem"); }); await passt("Ausgestellt"); await s.click("#zurliste"); await passt("Liste mit Rechnung"); await s.click("a.zeile"); await passt("Rechnung"); await auf(s, "korrigieren"); await passt("Rechnung offen"); await f.auf("rechnung/#kunden"); await s.click(".kundenwahl button"); await auf(s, "nummernmuster"); await passt("Kunde offen"); await s.keyboard.press("Escape");
      await f.auf("unterschreiben/"); await passt("Unterschreiben"); await oeffne(f, await vertrag("Handy.pdf")); await passt("Arbeitsfläche"); await setze(f, "beides", 2, 200, 600); await passt("Auswahl"); await f.zu();
    }
  }
};

/* ---------- Lauf ---------- */
const E = await einrichtungsdatei(), nur = process.argv.slice(2);
let schlecht = 0;
for (const [name, tun] of Object.entries(abschnitte)) {
  if (nur.length && !nur.some((n) => name.startsWith(n))) continue;
  const t0 = Date.now();
  try { await tun(); console.log("ok      ", name, `(${((Date.now() - t0) / 1000).toFixed(1)} s)`); }
  catch (e) { schlecht++; console.error("FEHLER  ", name + "\n         ", String(e.stack || e).split("\n").slice(0, 14).join("\n          ")); }
}
await chrome.close(); server.close(); rmSync(ORDNER, { recursive: true, force: true });
console.log(schlecht ? `${schlecht} Abschnitt(e) mit Fehlern` : "Alles in Ordnung");
process.exit(schlecht ? 1 : 0);
