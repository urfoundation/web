// Core Web Vitals gate: the built site, on a slow phone, stays inside Google's
// "good" limits (LCP 2.5 s, INP 200 ms, CLS 0.1). Runs with the pixel-parity
// gate on every checked build. The pages and taps are in web-vitals.config.mjs;
// this file is the same in mmm/ur.io and web/ur.xyz (keep the copies equal).
//
// Two kinds of check, per page:
//   timed       LCP and CLS of a cold load (Lighthouse's slow-4G throughput and
//               round trip, a 600 ms first byte, a 4x slower CPU), CLS of a
//               scroll, INP of real taps (each must have its effect) and of taps
//               during the load, and the share of the main thread an idle page uses. The best of up to ATTEMPTS
//               tries counts: a busy build machine only ever adds time. The CPU
//               slowdown is set from a benchmark, so that a loaded or slower
//               machine is not slowed a second time.
//   structural  bytes of render-blocking CSS, and endless animations of
//               properties that repaint or relayout on every frame. These do not
//               depend on the machine at all.
//
// Usage:  node tests/web-vitals.mjs <built site dir> [route ...]
import { chromium, devices } from "playwright-core";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import http2 from "node:http2";
import os from "node:os";
import path from "node:path";
import zlib from "node:zlib";
import { OFFLINE_CHROMIUM_ARGS } from "./offline-chromium.mjs";
import { blockingStylesheets, cpuSlowdown, merge, overBudget, selectRoutes } from "./web-vitals-lib.mjs";
import { ROUTES, BUDGETS, ANIMATION_ALLOW } from "./web-vitals.config.mjs";

// the pixel gate builds the site again inside itself
if (process.env.UR_SKIP_PARITY) {
  console.log("web-vitals: skipped (nested build inside a parity run)");
  process.exit(0);
}
const DIST = path.resolve(process.argv[2] || "");
if (!process.argv[2] || !fs.existsSync(path.join(DIST, "index.html"))) {
  console.error("usage: web-vitals.mjs <built site dir> [route ...]");
  process.exit(2);
}
const routes = selectRoutes(ROUTES, process.argv.slice(3));
const ATTEMPTS = 6;
const RETRY_PAUSE_MS = 10_000; // a burst of other work on the machine passes
const ATTEMPT_LIMIT_MS = 3 * 60_000;
const TOTAL_LIMIT_MS = 90 * 60_000; // about 35 s per try, 21 pages: room for several tries of each
// the run has failed already: report the other pages, but not six tries each
const ATTEMPTS_AFTER_FAILURE = 2;
const CPU_SLOWDOWN = 4;
// The page's first byte: connection, TLS and request round trips (3 x 150 ms)
// and 150 ms of server. Chromium's emulated latency is a minimum for each
// response (it does not add to this) and never slows the connection itself.
const SERVER_MS = 600;
const REFERENCE_BENCH_MS = 150; // the benchmark on the build machine, measured (M-series)
const NETWORK = { offline: false, latency: 150, downloadThroughput: 1.6e6 / 8, uploadThroughput: 750e3 / 8 };

// ── the built site, over HTTP/2 and gzip like production ──
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".json": "application/json", ".svg": "image/svg+xml", ".webp": "image/webp", ".png": "image/png", ".jpg": "image/jpeg", ".avif": "image/avif", ".woff2": "font/woff2", ".ico": "image/x-icon", ".wasm": "application/wasm", ".webmanifest": "application/manifest+json", ".xml": "application/xml", ".txt": "text/plain", ".md": "text/markdown", ".mp4": "video/mp4", ".webm": "video/webm" };
const GZIP = new Set([".html", ".js", ".mjs", ".css", ".json", ".svg", ".xml", ".txt", ".md"]);
function resolveFile(pathname) {
  const clean = path.normalize(decodeURIComponent(pathname)).replace(/\/+$/, "");
  const full = path.join(DIST, clean);
  if (full !== DIST && !full.startsWith(DIST + path.sep)) return null;
  return [full, `${full}.html`, path.join(full, "index.html")].find((f) => fs.existsSync(f) && fs.statSync(f).isFile()) || null;
}
const bodies = new Map();
function body(file) {
  if (!bodies.has(file)) {
    const raw = fs.readFileSync(file);
    const gzip = GZIP.has(path.extname(file));
    bodies.set(file, { data: gzip ? zlib.gzipSync(raw) : raw, gzip });
  }
  return bodies.get(file);
}
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "web-vitals-"));
let key, cert;
try {
  execFileSync("openssl", ["req", "-x509", "-newkey", "rsa:2048", "-nodes", "-days", "2", "-subj", "/CN=127.0.0.1", "-keyout", path.join(tmp, "k"), "-out", path.join(tmp, "c")], { stdio: ["ignore", "ignore", "pipe"], timeout: 60_000 });
  key = fs.readFileSync(path.join(tmp, "k"));
  cert = fs.readFileSync(path.join(tmp, "c"));
} catch (error) {
  console.error(`web-vitals: openssl could not make the local certificate: ${error.message}`);
  process.exit(2);
} finally {
  fs.rmSync(tmp, { recursive: true, force: true });
}
const server = http2.createSecureServer({ key, cert, allowHTTP1: true });
server.on("sessionError", () => {});
server.on("request", (req, res) => {
  // a page that closes mid-response is not this server's failure
  req.on("error", () => {});
  res.on("error", () => {});
  let file = null;
  try { file = resolveFile(new URL(req.url, "https://x").pathname); } catch { /* a malformed path is a 404 */ }
  const send = () => {
    try {
      if (!file) { res.writeHead(404); res.end(); return; }
      const { data, gzip } = body(file);
      res.writeHead(200, { "content-type": TYPES[path.extname(file)] || "application/octet-stream", ...(gzip ? { "content-encoding": "gzip" } : {}) });
      res.end(data);
    } catch (error) {
      if (!res.destroyed && !res.stream?.destroyed) console.error(`web-vitals: ${req.url}: ${error.message}`);
    }
  };
  if (file?.endsWith(".html")) setTimeout(send, SERVER_MS);
  else send();
});
await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
const BASE = `https://127.0.0.1:${server.address().port}`;

const observers = () => {
  const v = (window.__vitals = { lcp: null, cls: 0, events: [], taps: 0, errors: [] });
  addEventListener("click", (e) => {
    if (!e.isTrusted) return;
    v.taps++;
    // measure this page: a tapped link goes nowhere
    if (e.target?.closest?.("a[href]")) e.preventDefault();
  }, true);
  addEventListener("error", (e) => {
    const url = /^(LINK|SCRIPT)$/.test(e.target?.tagName) && (e.target.href || e.target.src);
    if (url && url.startsWith(location.origin + "/")) v.errors.push(url);
  }, true);
  let start = 0, last = 0, sum = 0;
  new PerformanceObserver((l) => { for (const e of l.getEntries()) v.lcp = { ms: Math.round(e.startTime), el: `${e.element?.tagName || "?"}.${String(e.element?.className || "").slice(0, 40)}` }; }).observe({ type: "largest-contentful-paint", buffered: true });
  new PerformanceObserver((l) => {
    for (const e of l.getEntries()) {
      if (e.hadRecentInput) continue;
      // a session window, as CLS is defined
      if (sum && e.startTime - last < 1000 && e.startTime - start < 5000) sum += e.value;
      else { sum = e.value; start = e.startTime; }
      last = e.startTime;
      v.cls = Math.max(v.cls, sum);
    }
  }).observe({ type: "layout-shift", buffered: true });
  new PerformanceObserver((l) => { for (const e of l.getEntries()) if (e.interactionId) v.events.push({ name: e.name, ms: e.duration }); }).observe({ type: "event", durationThreshold: 16, buffered: true });
};

// A phone draws 3D on its graphics chip. On a Mac use the machine's: in software
// the drawing competes for the same busy cores, and its wait is charged to taps.
const GPU_ARGS = process.platform === "darwin" ? ["--enable-gpu", "--use-angle=metal"] : ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"];
const launch = () => chromium.launch({ args: [...OFFLINE_CHROMIUM_ARGS, ...GPU_ARGS] });
let browser = await launch();
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function withTimeout(promise, ms, what) {
  let timer;
  return Promise.race([
    promise,
    new Promise((_, reject) => { timer = setTimeout(() => reject(new Error(`${what}: no result in ${ms / 1000} s`)), ms); }),
  ]).finally(() => clearTimeout(timer));
}

// Idle work counts as on a 60 Hz phone: a faster screen runs the same animation
// more often. Headless frames at the machine's own screen rate.
async function idleScale() {
  const page = await browser.newPage();
  const hz = await page.evaluate(() => new Promise((resolve) => {
    let n = 0;
    const start = performance.now();
    const frame = (t) => { n++; if (t - start < 1000) requestAnimationFrame(frame); else resolve((n * 1000) / (t - start)); };
    requestAnimationFrame(frame);
  }));
  await page.close();
  return Math.min(1, 60 / hz);
}

async function cpuRate() {
  const page = await browser.newPage();
  const bench = () => page.evaluate(() => {
    const t = performance.now();
    let x = 0;
    for (let i = 0; i < 2e7; i++) x = (x * 31 + i) | 0;
    return performance.now() - t + (x === 42 ? 1e-9 : 0);
  });
  await bench();
  const ms = Math.min(await bench(), await bench(), await bench());
  await page.close();
  return cpuSlowdown(ms, REFERENCE_BENCH_MS, CPU_SLOWDOWN);
}

// A slow phone on a fresh profile. Nothing but the built site answers: the
// launch arguments fail every other host name. (Not context.route: it turns the
// HTTP cache off and holds each request for this process.)
async function slowPhone(rate, run) {
  const context = await browser.newContext({ ...devices["Pixel 5"], ignoreHTTPSErrors: true, serviceWorkers: "block", reducedMotion: "no-preference", locale: "en-US" });
  try {
    const page = await context.newPage();
    const cdp = await context.newCDPSession(page);
    await cdp.send("Network.enable");
    await cdp.send("Network.emulateNetworkConditions", NETWORK);
    await cdp.send("Emulation.setCPUThrottlingRate", { rate });
    await page.addInitScript(observers);
    return await run(page, cdp);
  } finally {
    await withTimeout(context.close(), 15_000, "closing the page").catch(() => {});
  }
}

async function open(page, route, waitUntil) {
  const response = await page.goto(BASE + route, { waitUntil, timeout: 90_000 });
  if (response?.status() !== 200) throw new Error(`HTTP ${response?.status()}`);
}

// still the page asked for, with its parts: no redirect, no missing file
async function checkPage(page, route) {
  const at = new URL(page.url()).pathname.replace(/(.)\/$/, "$1");
  if (at !== route) throw new Error(`the page went to ${at}`);
  const state = await page.evaluate(() => ({ errors: window.__vitals.errors, text: document.body.innerText.trim().length, refresh: !!document.querySelector('meta[http-equiv="refresh" i]') }));
  if (state.refresh) throw new Error("the page is a redirect");
  if (state.text < 100) throw new Error("the page is empty");
  if (state.errors.length) throw new Error(`files did not load: ${state.errors.join(", ")}`);
}

const visible = (page, selector) => page.locator(`${selector} >> visible=true`).first();

// events are reported after the frame they end in
const settle = async (page) => {
  await page.evaluate(() => new Promise((resolve) => { requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(resolve, 50))); }));
  await page.waitForTimeout(500);
};

async function runTap(page, { tap, type, expect, gone }) {
  const target = visible(page, tap);
  await target.scrollIntoViewIfNeeded({ timeout: 10_000 });
  await page.waitForTimeout(400);
  await page.evaluate(() => { window.__vitals.events.length = 0; window.__vitals.taps = 0; });
  await target.tap({ timeout: 10_000 });
  if (type) await page.keyboard.type(type, { delay: 150 });
  try {
    if (expect) await visible(page, expect).waitFor({ timeout: 10_000 });
    if (gone) await visible(page, gone).waitFor({ state: "hidden", timeout: 10_000 });
  } catch {
    throw new Error(`tap ${tap}: ${expect || gone} did not ${expect ? "appear" : "go"}`);
  }
  if (type && !(await target.inputValue()).includes(type)) throw new Error(`tap ${tap}: the typed text is not in the field`);
  await settle(page);
  const { taps, worst } = await page.evaluate(() => ({ taps: window.__vitals.taps, worst: Math.max(0, ...window.__vitals.events.map((e) => e.ms)) }));
  if (!taps) throw new Error(`tap ${tap}: the page received no tap`);
  return worst;
}

async function measurePage(page, cdp, { path: route, taps = [], prepare }) {
  await prepare?.(page); // a page's own fixture (web-vitals.config.mjs)
  await open(page, route, "load");
  await page.waitForTimeout(3500); // idle-time chunks and late shifts
  await checkPage(page, route);
  const out = await page.evaluate(() => ({ lcp: window.__vitals.lcp }));
  if (!out.lcp) throw new Error("no LCP was reported");
  // the islands on screen are live: a tap before that measures nothing
  await page.waitForFunction(() => !document.querySelector('astro-island[ssr]:is([client="load"],[client="idle"],[client="only"])'), null, { timeout: 30_000, polling: 250 });
  await cdp.send("Performance.enable");
  // TaskDuration is wall time and grows when the machine is busy, ThreadTime is
  // CPU time of the main thread: the smaller is the page's own work
  const busy = async () => Object.fromEntries((await cdp.send("Performance.getMetrics")).metrics.map((m) => [m.name, m.value]));
  const before = await busy();
  await page.waitForTimeout(3000);
  const after = await busy();
  const wall = after.Timestamp - before.Timestamp;
  out.idle = Math.min(...["TaskDuration", "ThreadTime"].filter((k) => k in before && k in after).map((k) => (after[k] - before[k]) / wall));
  // a read through the page: late shifts, and animations that start on sight
  await page.evaluate(async () => {
    const end = Math.min(document.documentElement.scrollHeight, 9000);
    for (let y = 0; y < end; y += 600) {
      window.scrollTo({ top: y, behavior: "instant" });
      await new Promise((resolve) => setTimeout(resolve, 150));
    }
  });
  await page.waitForTimeout(500);
  Object.assign(out, await page.evaluate(() => ({
    cls: window.__vitals.cls,
    animations: [...new Set(document.getAnimations().filter((a) => a.playState === "running" && a.effect?.getTiming().iterations === Infinity).flatMap((a) => {
      const props = new Set(a.effect.getKeyframes().flatMap((k) => Object.keys(k)));
      for (const k of ["offset", "computedOffset", "easing", "composite", "transform", "opacity", "translate", "scale", "rotate"]) props.delete(k);
      const el = a.effect.target;
      return props.size ? [`${a.animationName || "script"} on ${el?.tagName}${a.effect.pseudoElement || ""}.${String(el?.className?.baseVal ?? el?.className ?? "").slice(0, 40)}: ${[...props].join(", ")}`] : [];
    }))],
  })));
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  out.inp = 0;
  out.tap = taps.length ? "none over 16 ms" : "no taps";
  for (const t of taps) {
    const worst = await runTap(page, t);
    if (worst > out.inp) { out.inp = worst; out.tap = t.tap; }
  }
  return out;
}

// Taps while the page starts up, in its own load: input ends LCP. They begin at
// the first paint (Chromium drops input before it) and are sent without asking
// the page anything, so each waits behind whatever the main thread is doing.
async function measureEarly(page, { path: route, prepare }) {
  await prepare?.(page);
  await open(page, route, "commit");
  await page.waitForFunction(() => performance.getEntriesByName("first-contentful-paint").length > 0, null, { timeout: 60_000, polling: 50 });
  for (let i = 0; i < 12; i++) {
    await page.touchscreen.tap(196, 420);
    await sleep(300);
  }
  await settle(page);
  const { taps, worst } = await page.evaluate(() => ({ taps: window.__vitals.taps, worst: Math.max(0, ...window.__vitals.events.map((e) => e.ms)) }));
  if (!taps) throw new Error("the page received no tap while loading");
  return worst;
}

async function measure(route) {
  const rate = await cpuRate();
  const scale = await idleScale();
  const out = await slowPhone(rate, (page, cdp) => measurePage(page, cdp, route));
  out.early = await slowPhone(rate, (page) => measureEarly(page, route));
  out.idle *= scale;
  out.rate = rate;
  return out;
}

// every stylesheet link in the head blocks the first paint
function blockingCss(route) {
  const page = resolveFile(route);
  if (!page) throw new Error("the page is not in the build");
  let bytes = 0;
  const hrefs = blockingStylesheets(fs.readFileSync(page, "utf8"));
  for (const href of hrefs) {
    const file = href.startsWith("/") && resolveFile(href.split("?")[0]);
    if (!file) throw new Error(`stylesheet ${href} is not in the build`);
    bytes += body(file).data.length;
  }
  return { bytes, count: hrefs.length };
}

const failures = [];
let current = "";
setTimeout(() => {
  console.error(`web-vitals: not finished after ${TOTAL_LIMIT_MS / 60_000} minutes, at ${current}`);
  process.exit(1);
}, TOTAL_LIMIT_MS).unref();
console.log(`Core Web Vitals: slow phone (CPU ${CPU_SLOWDOWN}x, slow 4G), ${DIST}`);
try {
  for (const route of routes) {
    current = route.path;
    const budget = { ...BUDGETS, ...route.budgets };
    let css;
    try {
      css = blockingCss(route.path);
    } catch (error) {
      console.log(`FAIL ${route.path}: ${error.message}`);
      failures.push(route.path);
      continue;
    }
    let best = null;
    let problems = [];
    const attempts = failures.length ? ATTEMPTS_AFTER_FAILURE : ATTEMPTS;
    for (let i = 0; i < attempts; i++) {
      if (i > 0) await sleep(RETRY_PAUSE_MS);
      try {
        best = merge(best, await withTimeout(measure(route), ATTEMPT_LIMIT_MS, route.path));
      } catch (error) {
        problems = [`measurement failed: ${error.message.split("\n")[0]}`];
        // a hung or crashed browser must not fail the next try
        await withTimeout(browser.close(), 15_000, "closing the browser").catch(() => {});
        browser = await launch();
        continue;
      }
      problems = overBudget(best, budget);
      if (!problems.length) break;
    }
    if (!(css.bytes <= budget.cssBytes)) problems.push(`render-blocking CSS ${Math.round(css.bytes / 1024)} KB in ${css.count} files > ${Math.round(budget.cssBytes / 1024)} KB`);
    for (const a of best?.animations || []) if (!ANIMATION_ALLOW.some((re) => re.test(a))) problems.push(`endless animation that is not transform/opacity: ${a}`);
    console.log(`${problems.length ? "FAIL" : "ok  "} ${route.path.padEnd(22)} ${best ? `LCP ${best.lcp.ms} INP ${best.inp} loading ${best.early} CLS ${best.cls.toFixed(3)} idle ${Math.round(best.idle * 100)}%` : ""} css ${Math.round(css.bytes / 1024)} KB/${css.count} cpu ${best?.rate.toFixed(1) ?? "-"}x`);
    for (const p of problems) console.log(`       ${p}`);
    if (problems.length) failures.push(route.path);
  }
} finally {
  await withTimeout(browser.close(), 15_000, "closing the browser").catch(() => {});
  server.close();
}
if (failures.length) {
  console.error(`web-vitals: ${failures.length} page(s) over budget: ${failures.join(", ")}`);
  process.exit(1);
}
console.log("web-vitals: every page is inside its budget");
process.exit(0);
