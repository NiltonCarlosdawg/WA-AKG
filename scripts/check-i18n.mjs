#!/usr/bin/env node
// Verifica paridade e qualidade dos dicionários de tradução (pt/en).
// Falha (exit 1) se: chaves divergentes entre idiomas, valores vazios,
// ou placeholders {…} diferentes entre idiomas para a mesma chave.
import { readFileSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const LOCALES = ["pt", "en"];

function flatten(obj, prefix = "", out = new Map()) {
  for (const [k, v] of Object.entries(obj)) {
    const key = prefix ? `${prefix}.${k}` : k;
    if (v !== null && typeof v === "object" && !Array.isArray(v)) flatten(v, key, out);
    else out.set(key, v);
  }
  return out;
}

const errors = [];
const maps = {};

for (const locale of LOCALES) {
  let raw;
  try {
    raw = readFileSync(resolve(root, "messages", `${locale}.json`), "utf8");
  } catch {
    errors.push(`[${locale}] messages/${locale}.json não existe`);
    maps[locale] = new Map();
    continue;
  }
  maps[locale] = flatten(JSON.parse(raw));
}

const [a, b] = LOCALES.map((l) => maps[l]);
for (const key of a.keys()) {
  if (!b.has(key)) errors.push(`[en] chave em falta: ${key}`);
}
for (const key of b.keys()) {
  if (!a.has(key)) errors.push(`[pt] chave em falta: ${key}`);
}
for (const locale of LOCALES) {
  for (const [key, value] of maps[locale]) {
    if (typeof value !== "string" || value.trim() === "") {
      errors.push(`[${locale}] valor vazio/não-string: ${key}`);
    }
    const placeholders = [...String(value).matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort().join(",");
    const ref = typeof a.get(key) === "string" ? [...String(a.get(key)).matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort().join(",") : "";
    if (locale !== "pt" && placeholders !== ref) {
      errors.push(`[${locale}] placeholders divergentes em ${key}: "${placeholders}" vs pt "${ref}"`);
    }
  }
}

if (errors.length) {
  console.error(`check-i18n: FALHOU (${errors.length} problema(s))`);
  for (const e of errors) console.error("  - " + e);
  process.exit(1);
}
console.log(`check-i18n: OK (${a.size} chaves × ${LOCALES.length} idiomas)`);
