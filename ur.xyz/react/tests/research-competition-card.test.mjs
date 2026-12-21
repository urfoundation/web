// The research page's competition card as the site renders it: ResearchCompetition
// (src/components/ResearchExtras.jsx) loaded through Vite's SSR, as
// astro/scripts/ctf-render.mjs loads its page, and drawn with React's server
// renderer. The competition on Apex has ended, so on any day and in every
// language the card says it has ended, has no button, countdown or progress,
// links neither to the competition nor anywhere to enter it, and keeps the
// published results. The card used to follow the clock (a countdown, then
// "Live now"), so it is drawn here with the clock set before the start, while
// it ran and after it. Run with `node --test tests/research-competition-card.test.mjs`.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const REACT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const require = createRequire(path.join(REACT, 'package.json'));
const LANGS = ['en', 'ar', 'de', 'es', 'ru', 'zh'];
// before the start, while the planned rounds ran, the day it was declared over, and long after
const DAYS = ['2026-10-01T00:00:00Z', '2026-11-01T00:00:00Z', '2026-12-21T12:00:00Z', '2030-01-01T00:00:00Z'];
const escapeHtml = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#x27;');
const textOf = (html) => html.replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/&#x27;/g, '\'').replace(/\s+/g, ' ');

test('the card says the competition has ended, with no button, countdown, progress or link to the competition, on any day and in every language', async () => {
    const { createServer } = await import(pathToFileURL(require.resolve('vite')).href);
    const React = require('react');
    const { renderToStaticMarkup } = require('react-dom/server');
    const server = await createServer({
        root: REACT,
        configFile: path.join(REACT, 'vite.config.js'),
        logLevel: 'error',
        appType: 'custom',
        server: { middlewareMode: true, hmr: false, watch: null },
    });
    const realNow = Date.now;
    try {
        const { ResearchCompetition } = await server.ssrLoadModule('/src/components/ResearchExtras.jsx');
        const { APEX_RESULTS } = await server.ssrLoadModule('/src/components/research-competition.js');
        const newest = APEX_RESULTS.epochs[APEX_RESULTS.epochs.length - 1].result;
        for (const lang of LANGS) {
            const c = (await import(`../src/i18n/${lang}.js`)).default.research.competition;
            let first = null;
            for (const day of DAYS) {
                const where = `${lang} on ${day}`;
                Date.now = () => Date.parse(day);
                let html;
                try {
                    html = renderToStaticMarkup(React.createElement(ResearchCompetition, { copy: c, lang }));
                } finally {
                    Date.now = realNow;
                }
                // the same card whatever the date
                if (first === null) first = html;
                else assert.equal(html, first, `${where}: the card changes with the date`);
                // it says the competition has ended
                assert.ok(c.statusEnded && html.includes(`>${escapeHtml(c.statusEnded)}<`), `${where}: the ended status "${c.statusEnded}"`);
                // its only links are the code it optimized and the newest epoch's public result:
                // the art, the title and no button lead to the competition
                const hrefs = [...html.matchAll(/\bhref="([^"]*)"/g)].map((m) => m[1].replace(/&amp;/g, '&'));
                assert.deepEqual(hrefs, ['https://github.com/urnetwork', newest], `${where}: the card's links`);
                assert.doesNotMatch(html, /apex\.macrocosmos/i, `${where}: a link to the competition`);
                // no button, no countdown, no live pulse and no progress toward the planned rounds
                assert.doesNotMatch(html, /research-competition-cta|research-competition-pulse|role="timer"|role="progressbar"|data-volatile/, `${where}: a button, clock or progress bar`);
                // the published results stay
                assert.match(html, /research-competition-results/, `${where}: the results`);
                assert.ok(html.includes(escapeHtml(c.results.title)), `${where}: the net improvement`);
                if (lang === 'en') assert.doesNotMatch(textOf(html), /\bjoin\b|live now|starts in|let's go|\b\d+ of \d+ epochs\b/i, `${where}: copy that invites entries or counts rounds`);
            }
        }
    } finally {
        Date.now = realNow;
        await server.close();
    }
});
