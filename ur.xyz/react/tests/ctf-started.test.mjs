// The country page before and after capture the flag starts, as the site renders
// it (astro/scripts/ctf-render.mjs), over made-up snapshots of every phase, so
// the result never depends on the day's own (react/src/data/ctf-epoch.json):
//
// - before the start (its first epoch announced or not) the page says it has
//   not started and gives no amount, and nothing links the operators' JSON,
//   whose routes answer 503 until then;
// - from the first epoch on the page gives the country's own answer, and the
//   links are back.
//
// In every phase the page counts the providers online without ranking the
// country (owner approved 2026-12-24).
//
// Usage: node --test tests/ctf-started.test.mjs   (no network)
import assert from 'node:assert/strict';
import test from 'node:test';

import { ctfRenderer } from '../../astro/scripts/ctf-render.mjs';
import { buildModel, countryStateUrl, localModel, stateUrls } from '../src/components/pages/ctf/model.js';
import { ctfCopy } from '../src/components/pages/ctf/i18n.js';
import { OP, SNAPSHOT, combined, drawnAnswer, firstAnswer } from './ctf-fixtures.mjs';

const LANGS = ['en', 'ar', 'de', 'es', 'ru', 'zh'];
const DAY = '2026-12-23';
const presence = { source: 'https://ur.xyz/dashboard', day: DAY, days: 90 };
const BEFORE = {
    ...SNAPSHOT,
    first_epoch: null,
    prelaunch: {},
    current_epoch: null,
    last_epoch: null,
    pending_draw: null,
    operators: [{ ...OP, no: null, pool_id: null, status: 'prelaunch', reason: null, as_of: null, drawn: null, slot: null }],
};
const PHASES = {
    unannounced: BEFORE,
    prelaunch: {
        ...BEFORE,
        first_epoch: 8,
        prelaunch: { start_block: 9_600_028, starts_at: '2026-11-27T18:33:24Z' },
        current_epoch: { epoch: 8, start_block: 9_600_028, end_block: 9_650_427, draw_at: '2026-12-04T18:33:24Z' },
    },
    first: combined(firstAnswer()),
    drawing: combined(firstAnswer({ pending: true })),
    drawn: combined(drawnAnswer()),
    undrawn: combined(drawnAnswer({ drawn: false })),
};
const NOT_STARTED = ['unannounced', 'prelaunch'];
// each phase with one country's dashboard counts, the same in all
const online = { online: 84, seen_days: 90, last_seen: DAY, first_seen: '2026-09-25', peak: 1336, peak_day: '2026-10-02', weekly: [80, 81, 82, 83, 84, 85, 86, 87, 84] };
const snapshots = Object.fromEntries(Object.entries(PHASES).map(([phase, s]) => [phase, {
    ...s,
    presence,
    countries: s.countries.map((c) => (c.code === 'vn' ? { ...c, ...online } : c)),
}]));

const text = (html) => html.replace(/<[^>]+>/g, '').replace(/&#x27;/g, "'").replace(/&amp;/g, '&').replace(/\s+/g, ' ');
// the words of a sentence before its first placeholder or tag
const opening = (s) => s.split(/[{<]/)[0].trim();

test('the operators\' JSON is linked from the first epoch on, never before', () => {
    for (const [phase, s] of Object.entries(snapshots)) {
        const m = buildModel(s);
        assert.equal(m.phase, phase);
        assert.equal(m.started, !NOT_STARTED.includes(phase), phase);
        assert.deepEqual(stateUrls(m), m.started ? ['https://api.bringyour.com/sn/ctf'] : [], phase);
        assert.equal(countryStateUrl(m, 'vn'), m.started ? 'https://api.bringyour.com/sn/ctf/country/vn' : null, phase);
    }
});

test('a country page says it has not started until it has, and then gives the country\'s own answer, in every language', async () => {
    const { render, close } = await ctfRenderer();
    try {
        for (const [phase, s] of Object.entries(snapshots)) {
            const model = buildModel(s);
            for (const lang of LANGS) {
                const where = `${lang} ${phase}`;
                const html = render({ code: 'vn', lang, model });
                const said = text(html);
                const copy = ctfCopy(lang);
                const t = copy.countryFaq;
                const c = localModel(model, lang).byCode.get('vn');
                assert.ok(!/null|undefined|NaN|\{[A-Za-z]/.test(said), `${where}: a hole in the text`);
                const place = (x) => x.replace(/\{(the|in|name)\}/g, (_, k) => c[k]);
                const notStarted = place(t.earnNotStarted);
                assert.equal(said.includes(notStarted), !model.started, `${where}: "${notStarted}"`);
                const own = { first: t.earnSoon, drawing: t.earnSoon, drawn: t.earnDrawn, undrawn: t.earnUndrawn }[phase];
                if (own) assert.ok(said.includes(opening(own)), `${where}: "${opening(own)}"`);
                if (!model.started) assert.doesNotMatch(html, /href="[^"]*\/sn\/ctf/, `${where}: links the JSON that answers 503`);
                // the count of the day, with no place among the countries
                assert.ok(!('rank' in copy.network) && copy.network.counted, where);
                assert.match(said, /84/, `${where}: the count`);
            }
        }
    } finally {
        await close();
    }
});
