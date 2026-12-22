// Trägt in sw.js eine neue Fassung ein, sobald sich eine der vorgehaltenen Dateien geändert hat.
// Aufruf nach jeder Änderung: node tests/fassung.mjs        nur vergleichen: node tests/fassung.mjs --nur-pruefen
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const ORT = fileURLToPath(new URL("../", import.meta.url));
export function kernDateien() {
  const s = readFileSync(ORT + "sw.js", "utf8");
  return JSON.parse(s.match(/const KERN = (\[[\s\S]*?\]);/)[1]).map((d) => (d.endsWith("/") ? d + "index.html" : d).replace(/^\.\//, ""));
}
export function pruefsumme() {
  const h = createHash("sha256");
  for (const d of kernDateien().sort()) h.update(d + "\0").update(readFileSync(ORT + d));
  h.update(readFileSync(ORT + "sw.js", "utf8").replace(/const FASSUNG = ".*?"/, ""));
  return h.digest("hex").slice(0, 10);
}
export const eingetragen = () => readFileSync(ORT + "sw.js", "utf8").match(/const FASSUNG = "(.*?)"/)[1];

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const neu = pruefsumme(), alt = eingetragen();
  if (alt.endsWith(neu)) console.log("Fassung unverändert:", alt);
  else if (process.argv.includes("--nur-pruefen")) { console.error("sw.js trägt eine alte Fassung. Bitte node tests/fassung.mjs ausführen."); process.exit(1); }
  else {
    const f = new Date().toISOString().slice(0, 10) + "-" + neu;
    writeFileSync(ORT + "sw.js", readFileSync(ORT + "sw.js", "utf8").replace(/const FASSUNG = ".*?"/, `const FASSUNG = "${f}"`));
    console.log("Neue Fassung:", f);
  }
}
