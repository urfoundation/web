#!/usr/bin/env node
// Inject <link rel="modulepreload"> for the hydration graph of client:load
// islands into every built page.
//
// Astro discovers an island's component-url only after the HTML is parsed and
// its hydration bootstrap runs, so the entry chunk — and the chunks it imports
// — load as a 2–3 hop waterfall AFTER the framework chunk. Preloading them
// from the <head> flattens the waterfall and lets the browser compile the
// modules off-thread while the HTML streams. A page with client:load islands
// also preloads its client:idle islands' own chunks (the launch film's, on the
// home page): they hydrate seconds later at most. A client:visible island may
// never hydrate at all.
//
// The i18n module loads the page language's dictionary with a dynamic import
// before hydration (top-level await), which a static scan cannot see — so the
// page's dictionary is preloaded too, on the
// pages whose islands import that module, found through its own import map:
// the per-page copy chunks carry the same <lang>.<hash>.js names.
//
// Links are inserted AFTER the last stylesheet: render-blocking CSS keeps
// first claim on bandwidth (capo head order).
//
// Usage: node scripts/modulepreload.mjs [distDir]   (default: dist)

import { readdirSync, readFileSync, statSync, writeFileSync, existsSync } from "node:fs";
import path from "node:path";

const DIST = path.resolve(process.argv[2] || "dist");
if (!existsSync(DIST)) {
  console.error(`modulepreload: no such dir ${DIST}`);
  process.exit(2);
}

// depth of static-import expansion below the island entry. 1 level covers the
// shared chunks (framework runtime arrives via renderer-url) without turning
// the head into a manifest of the whole graph.
const IMPORT_DEPTH = 2;
const MAX_LINKS = 12;

const walk = (dir, out = []) => {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, out);
    else out.push(p);
  }
  return out;
};

const importCache = new Map();
function directImports(url) {
  if (importCache.has(url)) return importCache.get(url);
  const p = path.join(DIST, url);
  const out = [];
  if (existsSync(p)) {
    const src = readFileSync(p, "utf8");
    for (const m of src.matchAll(/(?:import|from)\s*["']([^"']+\.js)["']/g)) {
      if (m[1].startsWith(".")) out.push(path.posix.join(path.posix.dirname(url), m[1]));
    }
  }
  importCache.set(url, out);
  return out;
}

// The dictionaries a chunk loads by language, from its import.meta.glob map:
// "./ru.js":()=>load(()=>import(`./ru.<hash>.js`)). Only the i18n module
// (react/src/i18n/index.jsx) has one keyed "./<lang>.js".
const localeCache = new Map();
function localeChunks(url) {
  if (localeCache.has(url)) return localeCache.get(url);
  const out = new Map();
  const p = path.join(DIST, url);
  if (existsSync(p)) {
    const src = readFileSync(p, "utf8");
    for (const m of src.matchAll(/["']\.\/([a-z]{2})\.js["']:\(\)=>[^"']{0,40}?import\([`"'](\.\/[^`"']+\.js)[`"']\)/g)) {
      out.set(m[1], path.posix.join(path.posix.dirname(url), m[2]));
    }
  }
  localeCache.set(url, out);
  return out;
}

let pages = 0;
let skipped = 0;
for (const file of walk(DIST)) {
  if (!file.endsWith(".html")) continue;
  const html = readFileSync(file, "utf8");

  // client:load islands only. The island tag carries all attrs on one element.
  const urls = new Set();
  const idle = new Set();
  for (const island of html.matchAll(/<astro-island\b[^>]*>/g)) {
    const tag = island[0];
    if (/client="idle"/.test(tag)) {
      const own = tag.match(/component-url="(\/_astro\/[^"]+)"/);
      if (own) idle.add(own[1]);
    }
    if (!/client="load"/.test(tag)) continue;
    for (const m of tag.matchAll(/(?:component-url|renderer-url)="([^"]+)"/g)) {
      if (m[1].startsWith("/_astro/")) urls.add(m[1]);
    }
  }
  if (!urls.size) { skipped++; continue; }

  // expand static imports a bounded number of levels
  let frontier = [...urls];
  for (let depth = 0; depth < IMPORT_DEPTH; depth++) {
    const next = [];
    for (const u of frontier) {
      for (const dep of directImports(u)) {
        if (!urls.has(dep)) { urls.add(dep); next.push(dep); }
      }
    }
    frontier = next;
  }

  // the page language's dictionary
  const lang = (html.match(/<html[^>]*\blang="([a-z]{2})/i)?.[1] || "en").toLowerCase();
  const dicts = new Set();
  for (const u of urls) {
    const chunks = localeChunks(u);
    const chunk = chunks.get(lang) || chunks.get("en");
    if (chunk) {
      // the named chunk can be a stub that re-exports the dictionary's own
      dicts.add(chunk);
      for (const dep of directImports(chunk)) dicts.add(dep);
    }
  }

  // the dictionaries are outside the cap: hydration waits for them
  const links = [...new Set([...[...urls].slice(0, MAX_LINKS), ...dicts, ...idle])]
    .map((u) => `<link rel="modulepreload" href="${u}">`)
    .join("");

  // after the LAST stylesheet so CSS keeps bandwidth priority
  const lastCss = html.lastIndexOf('rel="stylesheet"');
  let out;
  if (lastCss >= 0) {
    const end = html.indexOf(">", lastCss) + 1;
    out = html.slice(0, end) + links + html.slice(end);
  } else {
    out = html.replace("</head>", `${links}</head>`);
  }
  if (out !== html) {
    writeFileSync(file, out);
    pages++;
  }
}

console.log(`modulepreload: injected on ${pages} pages (${skipped} without load islands)`);
