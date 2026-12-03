import test from "node:test";
import assert from "node:assert/strict";
import { blockingStylesheets, cpuSlowdown, merge, overBudget, selectRoutes } from "./web-vitals-lib.mjs";
import { ROUTES, BUDGETS } from "./web-vitals.config.mjs";

test("blocking stylesheets, any quoting; not preload, print, noscript or the body", () => {
  const html = `<head><link rel="stylesheet" href="/a.css"><link href=/b.css rel=stylesheet><link rel='stylesheet' href='/c.css'>
    <link rel="preload" as="style" href="/x.css"><link rel="stylesheet" media="print" href="/x.css">
    <noscript><link rel="stylesheet" href="/x.css"></noscript></head><body><link rel="stylesheet" href="/x.css">`;
  assert.deepEqual(blockingStylesheets(html), ["/a.css", "/b.css", "/c.css"]);
  assert.throws(() => blockingStylesheets("<p>"));
});

test("CPU slowdown follows the benchmark inside its limits", () => {
  assert.equal(cpuSlowdown(25, 25, 4), 4);
  assert.equal(cpuSlowdown(10, 25, 4), 4);
  assert.equal(cpuSlowdown(40, 25, 4), 2.5);
  assert.equal(cpuSlowdown(1000, 25, 4), 2);
});

const good = { lcp: { ms: 1500, el: "H1" }, inp: 100, tap: "menu", early: 120, cls: 0.01, idle: 0.02, animations: [] };

test("budgets: in, over, and not a number", () => {
  assert.deepEqual(overBudget(good, BUDGETS), []);
  assert.equal(overBudget({ ...good, lcp: { ms: 2501, el: "H1" }, inp: 208, early: 208, cls: 0.2, idle: 0.47 }, BUDGETS).length, 5);
  assert.equal(overBudget({ ...good, inp: NaN }, BUDGETS).length, 1);
  assert.equal(overBudget(good, {}).length, 5);
});

test("merge keeps the best values and leaves its inputs alone", () => {
  const slow = { ...good, lcp: { ms: 3000, el: "P" }, inp: 300, tap: "x", cls: 0.2 };
  const m = merge(slow, good);
  assert.deepEqual([m.lcp.ms, m.inp, m.tap, m.cls], [1500, 100, "menu", 0.01]);
  assert.equal(slow.lcp.ms, 3000);
});

test("routes", () => {
  assert.equal(selectRoutes(ROUTES, []).length, ROUTES.length);
  assert.throws(() => selectRoutes(ROUTES, ["/nope"]));
  assert.throws(() => selectRoutes([], []));
  assert.throws(() => selectRoutes([{ path: "/" }, { path: "/" }], []));
  for (const r of ROUTES) for (const t of r.taps || []) assert.ok(t.tap && (t.expect || t.gone || t.type), `${r.path}: each tap checks its effect`);
});
