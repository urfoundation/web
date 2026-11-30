import { useEffect, useState } from 'react';

import { hasLocalizedVersion } from '../../astro/src/lib/route-localization.js';

/**
 * Tiny client-side router for ur.xyz.
 *
 * Each content section (operators, miners, validators, research) lives
 * at its own top-level path. The whitepaper section remains on the home
 * page below the simulation hero. The docs explorer also has its own
 * routes. The optional `/<lang>`
 * prefix used by the i18n layer is stripped before route detection so
 * a Chinese visitor at `/zh/providers` still resolves correctly.
 *
 * A route is translated when the static build publishes its /<lang>/ pages
 * (astro/src/lib/route-localization.js: the home page, the sections and the
 * localized page groups). Every other route is English-only: buildPath never
 * gives it a language prefix, and a prefixed URL still resolves to it
 * (/de/about is /about while the about group is English-only), which is where
 * the static host redirects those URLs.
 *
 * State is just `window.location.pathname`. We push it with
 * pushState/popstate so back/forward work, and re-emit a popstate
 * synthetic event from `navigate` so subscribers (this router and the
 * LanguageProvider) re-read the URL on the same tick.
 */

export const SUPPORTED_LANGS = ['en', 'ru', 'ar', 'zh', 'de', 'es'];

const SUPPORTED_LANG_SET = new Set(SUPPORTED_LANGS);
const LANG_RE = /^\/([a-z]{2})(?=\/|$)/i;

export function splitPath(pathname) {
    const p = pathname || '/';
    const m = p.match(LANG_RE);
    if (m && SUPPORTED_LANG_SET.has(m[1].toLowerCase())) {
        const rest = p.slice(m[0].length);
        return { lang: m[1].toLowerCase(), rest: rest || '/' };
    }
    return { lang: 'en', rest: p };
}

/** Section names that map 1:1 to top-level paths (e.g. /providers). */
export const SECTION_ROUTES = ['operators', 'miners', 'validators', 'research'];

/**
 * Legal documents — top-level paths, linked from the footer only. Pages of
 * the docs group (react/src/i18n/pages/docs/group.js), English-only until that
 * group is localized.
 */
export const LEGAL_ROUTES = ['terms', 'privacy', 'vdp'];

/**
 * The page groups' pages (components/pages): each routes 1:1 to its path,
 * and the Investor Centre's documents live under /investors/<slug>. Each is
 * English-only, at its bare path, until its group (react/src/i18n/pages/) is
 * localized. /reserve is the Network Capacity Reserve dashboard and /mainnet
 * the SN25 mainnet launch timeline, both linked from the footer. /dashboard is
 * the live stats page, standalone. /ctf is capture the flag, with a page per
 * country at /ctf/<cc> (the route's slug, a lowercase ISO 3166-1 alpha-2 code).
 */
export const PAGE_ROUTES = ['about', 'investors', 'build', 'reserve', 'mainnet', 'dashboard', 'ctf'];

/**
 * The research reports: documents under the research section, each at
 * /research/<slug> (the route name is 'research-report'), as the Investor
 * Centre's documents are under /investors. The slug is the report's data
 * file's (data/research-report-*.json, checked by
 * tests/research-report.test.mjs).
 */
export const RESEARCH_REPORT_SLUGS = ['2026-q3-report'];

/**
 * The research methodology (/research/methodology): how the research works,
 * under the research section. Its route name is 'research-methodology'.
 */
export const RESEARCH_METHODOLOGY_PATH = '/research/methodology';

/**
 * The security audit release (/research/audit): Cure53's audit of URnetwork,
 * with the report PDF, under the research section. Its route name is
 * 'research-audit'.
 */
export const RESEARCH_AUDIT_PATH = '/research/audit';

const SECTION_SET = new Set(SECTION_ROUTES);
const LEGAL_SET = new Set(LEGAL_ROUTES);
const PAGE_SET = new Set(PAGE_ROUTES);
const REPORT_SET = new Set(RESEARCH_REPORT_SLUGS);

/** A route's English URL: its path without a language prefix. */
function englishPath(route) {
    if (!route || route.name === 'home') return '/';
    if (SECTION_SET.has(route.name)) return `/${route.name}`;
    if (route.name === 'research-report') return `/research/${route.slug}`;
    if (route.name === 'research-methodology') return RESEARCH_METHODOLOGY_PATH;
    if (route.name === 'research-audit') return RESEARCH_AUDIT_PATH;
    if (route.name === 'docs') {
        return route.slug ? `/docs/${route.slug}` : '/docs';
    }
    if (route.name === 'price') return '/price';
    if (LEGAL_SET.has(route.name)) return `/${route.name}`;
    if (PAGE_SET.has(route.name)) {
        return route.slug ? `/${route.name}/${route.slug}` : `/${route.name}`;
    }
    return '/';
}

/** Whether a route has translated pages (a `/<lang>/…` URL of its own). */
export function isTranslatedRoute(route) {
    return hasLocalizedVersion(englishPath(route));
}

export function parseRoute(pathname) {
    const { rest } = splitPath(pathname);
    if (rest === '/' || rest === '') return { name: 'home', slug: null };

    // Strip leading slash and trailing slash for matching.
    const bare = rest.replace(/^\//, '').replace(/\/$/, '');
    if (SECTION_SET.has(bare)) return { name: bare, slug: null };
    if (`/${bare}` === RESEARCH_METHODOLOGY_PATH) return { name: 'research-methodology', slug: null };
    if (`/${bare}` === RESEARCH_AUDIT_PATH) return { name: 'research-audit', slug: null };
    if (bare.startsWith('research/') && REPORT_SET.has(bare.slice('research/'.length))) {
        return { name: 'research-report', slug: bare.slice('research/'.length) };
    }

    // English-only pages resolve under a language prefix too, like the docs:
    // /de/about is the English /about.
    if (PAGE_SET.has(bare)) return { name: bare, slug: null };
    if (bare.startsWith('investors/')) {
        return { name: 'investors', slug: bare.slice('investors/'.length) };
    }
    if (/^ctf\/[a-z]{2}$/.test(bare)) return { name: 'ctf', slug: bare.slice('ctf/'.length) };

    if (bare === 'docs') return { name: 'docs', slug: null };
    if (bare.startsWith('docs/')) {
        return { name: 'docs', slug: bare.slice('docs/'.length) };
    }
    if (bare === 'price') return { name: 'price', slug: null };
    if (LEGAL_SET.has(bare)) return { name: bare, slug: null };
    return { name: 'home', slug: null };
}

/**
 * Build a URL for a given route under a given language. English lives
 * at the bare path; a translated route (home, the sections, a localized
 * page group's pages) carries the `/<lang>` prefix of any other language. An
 * English-only route is always its bare path: a prefixed link to it would
 * only bounce through a redirect.
 */
export function buildPath(route, lang) {
    const path = englishPath(route);
    if (!lang || lang === 'en' || !hasLocalizedVersion(path)) return path;
    return path === '/' ? `/${lang}` : `/${lang}${path}`;
}

export function useRoute() {
    const [route, setRoute] = useState(() =>
        parseRoute(typeof window !== 'undefined' ? window.location.pathname : '/')
    );
    useEffect(() => {
        // Sync with the real pathname on mount — during SSR the initial
        // state falls back to '/' so hydration may carry a stale value.
        setRoute(parseRoute(window.location.pathname));
        const onPop = () => setRoute(parseRoute(window.location.pathname));
        window.addEventListener('popstate', onPop);
        return () => window.removeEventListener('popstate', onPop);
    }, []);
    return route;
}

/**
 * Navigate to a path. Pushes onto history (so back works), then fires a
 * synthetic popstate so every subscriber that listens for URL changes —
 * this router *and* the LanguageProvider — picks the change up on the
 * same tick.
 */
export function navigate(to) {
    if (typeof window === 'undefined') return;
    if (window.location.pathname === to) return;

    // In the Astro static build, do a full page load instead of pushState
    // so the browser fetches the pre-rendered HTML for the target route.
    if (window.__ASTRO_STATIC__) {
        window.location.href = to;
        return;
    }

    window.history.pushState(null, '', to);
    window.dispatchEvent(new PopStateEvent('popstate'));
    // Routes outside the home page should always start at the top.
    window.scrollTo(0, 0);
}
