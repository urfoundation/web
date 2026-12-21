// The disclaimer bar above the nav, checked in a browser against the Astro
// build: it has ur.io's design (mmm ur.io/react/src/components/
// ClarificationHeader.module.css).
//
//   - the whole bar is one link, to ur.io in a new tab, named by the bar's
//     whole message: no other control inside it, the link fills the bar, and
//     any point of the bar lands on it
//   - the message is 14px / 400 / line-height 1.5 in rgba(214, 230, 244, 0.7)
//     on #0a0a0a; 13px to 780px wide and 12px to 480px, with ur.io's padding
//     (11px below 360px, where ur.io's bar grows and this fixed one cannot)
//   - the message fits inside the bar at every width, in every language
//   - hovering lightens the bar and the message as on ur.io; the link is
//     reached from the keyboard and shows its focus ring inside the bar
//   - the same in a light and a dark colour scheme (the site has one theme)
//
// Every page draws the bar with astro/src/components/DisclaimerStatic.astro,
// so the home page of each language and a few other pages are enough.
//
// Usage (from astro/, after a build):  node ../react/tests/disclaimer-bar.mjs
// DISCLAIMER_SHOTS=<dir> also saves a screenshot of the top of each page.
import { chromium } from 'playwright-core';
import fs from 'node:fs';
import http from 'node:http';
import net from 'node:net';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { OFFLINE_CHROMIUM_ARGS } from './offline-chromium.mjs';
import { DISCLAIMER_HREF, getDisclaimerCopy } from '../src/i18n/disclaimer.js';
import { SITE_LANG_CODES } from '../../astro/src/lib/route-localization.js';
import { DISMISS_KEY } from '../src/lib/launch-video.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const UR_ENV = process.env.UR_ENV || 'main';
const ROOT = path.resolve(__dirname, '../../astro/build', UR_ENV);
const SHOTS = process.env.DISCLAIMER_SHOTS || '';

// ur.io's values, by the widest viewport each applies to (ClarificationHeader.module.css)
const DESIGN = [
    { name: 'desktop', width: 1280, height: 800, fontSize: 14, padding: '8px 24px' },
    { name: 'tablet', width: 768, height: 1024, fontSize: 13, padding: '6px 16px' },
    { name: 'phone', width: 390, height: 844, fontSize: 12, padding: '6px 12px' },
    { name: 'narrow-phone', width: 360, height: 780, fontSize: 12, padding: '6px 12px' },
    // below 360px, one pixel less than ur.io keeps the longest translations to three lines (Disclaimer.css)
    { name: 'small-phone', width: 320, height: 640, fontSize: 11, padding: '6px 12px' },
];
const MESSAGE_COLOR = 'rgba(214, 230, 244, 0.7)';
const MESSAGE_HOVER_COLOR = 'rgba(214, 230, 244, 0.95)';
const BAR_BACKGROUND = 'rgb(10, 10, 10)';
const LINK_HOVER_BACKGROUND = 'rgba(255, 255, 255, 0.04)';

const prefix = (lang) => (lang === 'en' ? '' : `/${lang}`);
// the home page in every language, a section page, and the other page shells
const PAGES = [
    ...SITE_LANG_CODES.map((lang) => ({ lang, path: prefix(lang) || '/' })),
    { lang: 'en', path: '/operators' },
    { lang: 'ar', path: '/ar/operators' },
    { lang: 'en', path: '/about' },
    { lang: 'en', path: '/docs' },
    { lang: 'en', path: '/terms' },
];

const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.png': 'image/png', '.woff2': 'font/woff2', '.woff': 'font/woff', '.mp4': 'video/mp4' };

function staticServer(root) {
    return http.createServer((request, response) => {
        const pathname = decodeURIComponent(new URL(request.url, 'http://localhost').pathname);
        const relative = pathname === '/' ? 'index.html' : pathname.replace(/^\/+/, '');
        const candidates = path.extname(relative) ? [relative] : [`${relative}.html`, path.join(relative, 'index.html')];
        const file = candidates.map((c) => path.resolve(root, c)).find((c) => c.startsWith(root + path.sep) && fs.existsSync(c) && fs.statSync(c).isFile());
        if (!file) {
            response.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' });
            response.end('Not found');
            return;
        }
        response.writeHead(200, { 'content-type': TYPES[path.extname(file).toLowerCase()] || 'application/octet-stream' });
        fs.createReadStream(file).pipe(response);
    });
}

async function freePort() {
    return new Promise((resolve, reject) => {
        const probe = net.createServer();
        probe.unref();
        probe.on('error', reject);
        probe.listen(0, '127.0.0.1', () => {
            const { port } = probe.address();
            probe.close(() => resolve(port));
        });
    });
}

async function expectedText(lang) {
    const { default: t } = await import(`../src/i18n/${lang}.js`);
    return getDisclaimerCopy(t.disclaimer).text;
}

// everything the checks read from the page, in one pass
async function readBar(page) {
    return page.evaluate(() => {
        const bar = document.getElementById('disclaimer-bar');
        if (!bar) return null;
        const links = [...bar.querySelectorAll('a')];
        const controls = bar.querySelectorAll('a, button, input, select, textarea, [tabindex]');
        const link = links[0] || null;
        const message = bar.querySelector('.disclaimer-copy');
        const rect = (el) => { const r = el.getBoundingClientRect(); return { top: r.top, left: r.left, right: r.right, bottom: r.bottom, width: r.width, height: r.height }; };
        const barRect = rect(bar);
        const barStyle = getComputedStyle(bar);
        // points across the bar's face (inside its bottom border): each must land on the link
        const inset = 2;
        const bottom = barRect.bottom - parseFloat(barStyle.borderBottomWidth) - inset;
        const points = [
            [barRect.left + inset, barRect.top + inset], [barRect.right - inset, barRect.top + inset],
            [barRect.left + inset, bottom], [barRect.right - inset, bottom],
            [(barRect.left + barRect.right) / 2, (barRect.top + bottom) / 2],
        ];
        const pointsOnLink = link ? points.filter(([x, y]) => document.elementFromPoint(x, y)?.closest('a') === link).length : 0;
        const ms = message ? getComputedStyle(message) : null;
        const ls = link ? getComputedStyle(link) : null;
        return {
            linkCount: links.length,
            controlCount: controls.length,
            href: link?.getAttribute('href') ?? null,
            target: link?.getAttribute('target') ?? null,
            rel: link?.getAttribute('rel') ?? null,
            messageInLink: !!(link && message && link.contains(message)),
            bar: barRect,
            barBackground: barStyle.backgroundColor,
            link: link ? rect(link) : null,
            linkPadding: ls?.padding ?? null,
            linkCursor: ls?.cursor ?? null,
            message: message ? rect(message) : null,
            fontSize: ms?.fontSize ?? null,
            fontWeight: ms?.fontWeight ?? null,
            lineHeight: ms?.lineHeight ?? null,
            color: ms?.color ?? null,
            textAlign: ms?.textAlign ?? null,
            pointsOnLink,
            points: points.length,
        };
    });
}

async function main() {
    if (!fs.existsSync(path.join(ROOT, 'index.html'))) {
        console.error(`disclaimer-bar: missing build output at ${ROOT}`);
        process.exit(1);
    }
    if (SHOTS) fs.mkdirSync(SHOTS, { recursive: true });
    const failures = [];
    let passes = 0;
    const check = (ok, label) => {
        if (ok) passes += 1;
        else { failures.push(label); console.error(`FAIL ${label}`); }
    };
    const near = (a, b, tolerance = 1) => Math.abs(a - b) <= tolerance;

    const server = staticServer(ROOT);
    const port = await freePort();
    await new Promise((resolve) => server.listen(port, '127.0.0.1', resolve));
    const base = `http://127.0.0.1:${port}`;
    const browser = await chromium.launch({ args: OFFLINE_CHROMIUM_ARGS, headless: true });
    try {
        for (const colorScheme of ['dark', 'light']) {
            for (const view of DESIGN) {
                // the scheme changes nothing, so the light pass checks the home pages only
                const pages = colorScheme === 'dark' ? PAGES : PAGES.filter((p) => !['/operators', '/ar/operators', '/about', '/docs', '/terms'].includes(p.path));
                const context = await browser.newContext({ viewport: { width: view.width, height: view.height }, colorScheme, reducedMotion: 'reduce' });
                await context.route((url) => !/^(127\.0\.0\.1|localhost)(:\d+)?$/.test(url.host), (r) => r.abort());
                // the launch film's overlay would cover the bar on a first visit to the home page
                await context.addInitScript((key) => { try { localStorage.setItem(key, '1'); } catch (e) { /* storage off */ } }, DISMISS_KEY);
                for (const { lang, path: pagePath } of pages) {
                    const where = `${pagePath} ${view.name} ${colorScheme}`;
                    const page = await context.newPage();
                    const response = await page.goto(`${base}${pagePath}`, { waitUntil: 'load' });
                    check(response?.status() === 200, `${where}: the page is built`);
                    await page.evaluate(() => document.fonts.ready);
                    const bar = await readBar(page);
                    if (!bar) { check(false, `${where}: the disclaimer bar is on the page`); await page.close(); continue; }
                    const text = await expectedText(lang);

                    check(bar.linkCount === 1 && bar.controlCount === 1, `${where}: the bar is a single link and nothing else (${bar.linkCount} links, ${bar.controlCount} controls)`);
                    check(bar.href === DISCLAIMER_HREF && bar.target === '_blank' && /\bnoopener\b/.test(bar.rel || '') && /\bnoreferrer\b/.test(bar.rel || ''), `${where}: the link opens ${DISCLAIMER_HREF} in a new tab (href=${bar.href} target=${bar.target} rel=${bar.rel})`);
                    check(bar.messageInLink, `${where}: the message is inside the link`);
                    const named = await page.locator('#disclaimer-bar').getByRole('link', { name: text, exact: true }).count();
                    check(named === 1, `${where}: the link's accessible name is the whole message: ${JSON.stringify(text)}`);
                    check(bar.link && near(bar.link.left, bar.bar.left) && near(bar.link.right, bar.bar.right) && near(bar.link.top, bar.bar.top) && bar.link.height >= bar.bar.height - 2, `${where}: the link fills the bar (link ${JSON.stringify(bar.link)}, bar ${JSON.stringify(bar.bar)})`);
                    check(bar.pointsOnLink === bar.points, `${where}: every point of the bar lands on the link (${bar.pointsOnLink} of ${bar.points})`);
                    check(bar.linkCursor === 'pointer', `${where}: the bar shows a pointer (${bar.linkCursor})`);

                    check(bar.fontSize === `${view.fontSize}px`, `${where}: the message is ${view.fontSize}px as on ur.io (${bar.fontSize})`);
                    check(bar.fontWeight === '400', `${where}: the message's weight is 400 (${bar.fontWeight})`);
                    check(bar.lineHeight === `${view.fontSize * 1.5}px`, `${where}: the message's line height is 1.5 (${bar.lineHeight})`);
                    check(bar.color === MESSAGE_COLOR, `${where}: the message is ${MESSAGE_COLOR} (${bar.color})`);
                    check(bar.textAlign === 'center', `${where}: the message is centred (${bar.textAlign})`);
                    check(bar.barBackground === BAR_BACKGROUND, `${where}: the bar is #0a0a0a (${bar.barBackground})`);
                    check(bar.linkPadding === view.padding, `${where}: the bar's padding is ${view.padding} (${bar.linkPadding})`);
                    check(bar.message && bar.message.top >= bar.bar.top - 0.5 && bar.message.bottom <= bar.bar.bottom + 0.5 && bar.message.left >= bar.bar.left - 0.5 && bar.message.right <= bar.bar.right + 0.5, `${where}: the message fits inside the bar (message ${JSON.stringify(bar.message)}, bar ${JSON.stringify(bar.bar)})`);

                    if (SHOTS) await page.screenshot({ path: path.join(SHOTS, `${(pagePath.replace(/\//g, '_') || '_').replace(/^_/, '') || 'en'}.${view.name}.${colorScheme}.png`), clip: { x: 0, y: 0, width: view.width, height: Math.min(view.height, 200) } });

                    const homePage = SITE_LANG_CODES.includes(lang) && pagePath === (prefix(lang) || '/');
                    const linkDrawn = await page.locator('#disclaimer-bar .disclaimer-link').count() === 1;
                    if (view.name === 'desktop' && colorScheme === 'dark' && homePage && !linkDrawn) {
                        check(false, `${where}: the bar's link (.disclaimer-link) is drawn, to hover and focus`);
                    }
                    if (view.name === 'desktop' && colorScheme === 'dark' && homePage && linkDrawn) {
                        // hover, as on ur.io
                        await page.hover('#disclaimer-bar .disclaimer-link');
                        // past the 0.2s transitions
                        await page.waitForFunction(([color, background]) => getComputedStyle(document.querySelector('#disclaimer-bar .disclaimer-copy')).color === color
                            && getComputedStyle(document.querySelector('#disclaimer-bar .disclaimer-link')).backgroundColor === background, [MESSAGE_HOVER_COLOR, LINK_HOVER_BACKGROUND], { timeout: 3000 }).catch(() => {});
                        const hover = await page.evaluate(() => ({
                            background: getComputedStyle(document.querySelector('#disclaimer-bar .disclaimer-link')).backgroundColor,
                            color: getComputedStyle(document.querySelector('#disclaimer-bar .disclaimer-copy')).color,
                        }));
                        check(hover.background === LINK_HOVER_BACKGROUND && hover.color === MESSAGE_HOVER_COLOR, `${where}: hovering lightens the bar and the message (${hover.background}, ${hover.color})`);
                        if (SHOTS) await page.screenshot({ path: path.join(SHOTS, `${lang}.desktop.hover.png`), clip: { x: 0, y: 0, width: view.width, height: 140 } });
                        await page.mouse.move(view.width / 2, view.height - 10);

                        // the keyboard reaches it, and its focus ring shows inside the bar
                        let focused = false;
                        for (let i = 0; i < 6 && !focused; i += 1) {
                            await page.keyboard.press('Tab');
                            focused = await page.evaluate(() => document.activeElement === document.querySelector('#disclaimer-bar .disclaimer-link'));
                        }
                        check(focused, `${where}: Tab reaches the link`);
                        const ring = await page.evaluate(() => {
                            const link = document.querySelector('#disclaimer-bar .disclaimer-link');
                            const s = getComputedStyle(link);
                            return { visible: link.matches(':focus-visible'), style: s.outlineStyle, offset: parseFloat(s.outlineOffset), width: parseFloat(s.outlineWidth) };
                        });
                        check(ring.visible && ring.style !== 'none' && ring.offset + ring.width <= 0, `${where}: the focus ring is drawn inside the bar (${JSON.stringify(ring)})`);
                        if (SHOTS) await page.screenshot({ path: path.join(SHOTS, `${lang}.desktop.focus.png`), clip: { x: 0, y: 0, width: view.width, height: 140 } });
                    }
                    await page.close();
                }
                await context.close();
            }
        }
    } finally {
        await browser.close();
        await new Promise((resolve) => server.close(resolve));
    }
    if (failures.length) {
        console.error(`\ndisclaimer-bar: ${failures.length} failure(s), ${passes} passed`);
        process.exit(1);
    }
    console.log(`disclaimer-bar: OK (${passes} checks)`);
}

main().catch((error) => {
    console.error(`disclaimer-bar: ${error.message}`);
    process.exit(1);
});
