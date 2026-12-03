// The pure parts of the Core Web Vitals gate (web-vitals.mjs), tested by
// web-vitals.test.mjs. The same file in mmm/ur.io and web/ur.xyz.

// hrefs of the stylesheets in the head that block the first paint
export function blockingStylesheets(html) {
  const end = html.indexOf("</head>");
  if (end < 0) throw new Error("no </head> in the page");
  const head = html.slice(0, end).replace(/<!--[\s\S]*?-->/g, "").replace(/<noscript\b[\s\S]*?<\/noscript>/g, "");
  return [...head.matchAll(/<link\b[^>]*>/g)].map((m) => m[0])
    .filter((l) => /\brel=["']?stylesheet\b/.test(l) && !/\bmedia=["']?print\b/.test(l))
    .map((l) => {
      const m = l.match(/\bhref=(?:"([^"]*)"|'([^']*)'|([^"'\s>]+))/);
      if (!m) throw new Error(`stylesheet without href: ${l}`);
      return m[1] ?? m[2] ?? m[3];
    });
}

// The CPU slowdown for a machine whose benchmark took ms. Never under MIN: a
// busy moment must not turn the slow phone off.
const MIN_SLOWDOWN = 2;
export function cpuSlowdown(ms, referenceMs, slowdown) {
  return Math.max(MIN_SLOWDOWN, Math.min(slowdown, slowdown * (referenceMs / ms)));
}

// the best of two tries, value by value
export function merge(best, next) {
  if (!best) return { ...next };
  const out = { ...best, animations: next.animations };
  if (next.lcp.ms < best.lcp.ms) out.lcp = next.lcp;
  if (next.inp < best.inp) { out.inp = next.inp; out.tap = next.tap; }
  out.early = Math.min(best.early, next.early);
  out.cls = Math.min(best.cls, next.cls);
  out.idle = Math.min(best.idle, next.idle);
  return out;
}

const percent = (x) => Math.round(x * 100);
// a value that is not a number is a failure, not a pass
export function overBudget(m, b) {
  const problems = [];
  const check = (value, limit, text) => { if (!(value <= limit)) problems.push(text); };
  check(m.lcp.ms, b.lcpMs, `LCP ${m.lcp.ms} ms > ${b.lcpMs} (${m.lcp.el})`);
  check(m.inp, b.inpMs, `INP ${m.inp} ms > ${b.inpMs} (${m.tap})`);
  check(m.early, b.earlyInpMs, `INP while loading ${m.early} ms > ${b.earlyInpMs}`);
  check(m.cls, b.cls, `CLS ${m.cls?.toFixed(3)} > ${b.cls}`);
  check(m.idle, b.idle, `idle main thread ${percent(m.idle)}% > ${percent(b.idle)}%`);
  return problems;
}

// the routes to run; an empty or misspelled list never passes
export function selectRoutes(routes, only) {
  const paths = routes.map((r) => r.path);
  if (new Set(paths).size !== paths.length) throw new Error("a page is listed twice");
  for (const p of only) if (!paths.includes(p)) throw new Error(`not in web-vitals.config.mjs: ${p}`);
  const picked = only.length ? routes.filter((r) => only.includes(r.path)) : routes;
  if (!picked.length) throw new Error("no pages to check");
  return picked;
}
