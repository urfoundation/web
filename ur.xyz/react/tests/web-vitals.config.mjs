import { dashboardGrafana } from './dashboard-fixture.mjs';
// The pages and budgets of the Core Web Vitals gate (web-vitals.mjs): the home
// page, every top section page and the right-to-left home. `taps` are real
// taps, in order: `tap` a selector (the first visible match), optionally `type`
// into it, then wait for `expect` to show or `gone` to go. A tap with no effect
// fails.
const OPEN = '.nav-menu-toggle[aria-controls="nav-drawer"]';
const DRAWER = '#nav-drawer.is-open';
const menu = [
  { tap: OPEN, expect: DRAWER },
  // the drawer covers the header's own button
  { tap: '#nav-drawer .nav-menu-toggle', gone: DRAWER },
];
const page = (path, ...taps) => ({ path, taps: [...menu, ...taps] });
// the launch film opens over the home page on a first visit
const home = (path) => ({ path, taps: [{ tap: '.lv-close', gone: '.lv-overlay' }, ...menu] });
const docsSearch = [
  { tap: '.explorer-sidebar-toggle', expect: '.explorer-sidebar-toggle[aria-expanded="true"]' },
  { tap: '.explorer-search-input', type: 'provider', expect: '.explorer-result' },
];
export const ROUTES = [
  home('/'),
  home('/ar'),
  ...['/operators', '/miners', '/validators', '/investors', '/about', '/price'].map((p) => page(p)),
  page('/research', { tap: '.research-area-summary', expect: '.research-area[open]' }),
  page('/build', { tap: '.op-tabs button:nth-child(2)', expect: '.op-tabs button:nth-child(2)[aria-selected="true"]' }),
  page('/docs', ...docsSearch),
  page('/docs/operator', ...docsSearch),
  page('/reserve', { tap: '.reserve-table summary', expect: '.reserve-table[open]' }),
  page('/mainnet', { tap: '.mainnet-notice-toggle', expect: '.mainnet-notice[data-open]' }),
  page('/ctf', { tap: '.ctf-seg button:nth-child(2)', expect: '.ctf-seg button:nth-child(2)[aria-pressed="true"]' }),
  // standalone: no site navigation; its figures come from the stats feed, answered
  // by a fixture
  { path: '/dashboard', taps: [{ tap: '.nav button[data-t="network"]', expect: 'section[data-tab="network"]' }], prepare: (p) => p.route('**/__grafana/**', dashboardGrafana()) },
  // the same page with its feed blocked (no fixture)
  { path: '/de/dashboard', taps: [] },
];
export const BUDGETS = { lcpMs: 2500, inpMs: 200, earlyInpMs: 200, cls: 0.1, idle: 0.3, cssBytes: 70 * 1024 };
export const ANIMATION_ALLOW = [];
