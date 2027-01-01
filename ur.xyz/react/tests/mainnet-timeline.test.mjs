// The /mainnet timeline's data (src/data/mainnet-timeline.json, the epochs in
// src/data/mainnet.js) and the helpers that render it
// (src/components/pages/mainnet/timeline.js). The milestones are edited by
// hand and their transaction hashes merged in as they are verified, so this
// checks what a careless edit would break: every milestone has a readable
// date, a known status and a unique id, they run in order, and every source
// the page would link has a well-formed ref and an explorer to link it with.
// A source whose ref is still empty is allowed: the page leaves it out. Besides
// the fields every milestone has, one may say whether its time is approximate
// (`approximate`), where the default for its status is wrong, and a key
// milestone says so (`key: true`): the summary timeline under the page's title
// marks it (tests/mainnet-summary.test.mjs).
//
// Usage: node --test tests/mainnet-timeline.test.mjs   (no network)
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

import { mainnetActions, mainnetEpochs, mainnetNotices, newestFirst, noticeDay, SECONDS_PER_BLOCK } from '../src/data/mainnet.js';
import {
    EXPLORER_PLACEHOLDERS,
    REF_FORMATS,
    SETTLEMENT_LABEL,
    SOURCE_KINDS,
    STATUS_LABEL,
    amountText,
    epochBlocks,
    epochWhen,
    groupByEpoch,
    isApproximate,
    parseWhen,
    sourceLink,
    sourceRows,
    thousands,
    whenText,
} from '../src/components/pages/mainnet/timeline.js';
import { noticeClick } from '../src/components/pages/mainnet/notices.js';
import { BLOCK_ANCHORS } from '../src/lib/block-anchors.js';
import { FIRST_EPOCH } from '../../scripts/ctf-import.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA = path.join(__dirname, '../src/data/mainnet-timeline.json');
const timeline = JSON.parse(fs.readFileSync(DATA, 'utf8'));
const { explorers, events } = timeline;

// a day and a time as the page's sentences write them: "December 25", "December 25 at 18:40 UTC", to the nearest minute
const dayText = (date) => date.toLocaleDateString('en-US', { month: 'long', day: 'numeric', timeZone: 'UTC' });
// Epoch 13's first block, 12 epochs of 50,400 blocks after epoch 1's, and its time as the chain projects it: from the
// newest block anchor before it (src/lib/block-anchors.js, read from the chain), at 12 seconds a block. Every sentence
// that gives its day or time is held to this, so when the chain runs late and a newer anchor moves the projection, the
// texts have to move with it. at(n) is the time n blocks later
const EPOCH_13 = (() => {
    const start = 9_247_228 + (13 - 1) * 50_400;
    const anchor = BLOCK_ANCHORS.filter((a) => a.block < start).at(-1);
    const at = (blocks) => {
        const ms = Date.parse(anchor.time) + (start + blocks - anchor.block) * SECONDS_PER_BLOCK * 1000;
        const date = new Date(Math.round(ms / 60_000) * 60_000);
        const day = dayText(date);
        return { date, day, text: `${day} at ${date.toISOString().slice(11, 16)} UTC` };
    };
    return { start, at };
})();
// the day the notice of its start was posted
const POSTED = new Date(noticeDay(mainnetNotices.find((n) => n.id === 'notice-capture-the-flag-starts')));

test('an amount in a notice\'s table is written as the page writes figures, and one it cannot read is not written', () => {
    // English, Arabic and Chinese keep the English's digits and separators
    for (const lang of ['en', 'ar', 'zh']) {
        assert.deepEqual(['3,000', '1,292.29', '0.1', '0', '750.65'].map((a) => amountText(a, lang)), ['3,000', '1,292.29', '0.1', '0', '750.65'], lang);
    }
    // Spanish, German and Russian as Intl writes them for the page, with the English's decimals (Spanish groups from
    // five digits, Russian with no-break spaces)
    assert.deepEqual(['3,000', '1,292.29', '0.1', '12,345.60'].map((a) => amountText(a, 'de')), ['3.000', '1.292,29', '0,1', '12.345,60']);
    assert.deepEqual(['3,000', '1,292.29', '0.1', '12,345.60'].map((a) => amountText(a, 'es')), ['3000', '1292,29', '0,1', '12.345,60']);
    assert.deepEqual(['3,000', '1,292.29', '0.1'].map((a) => amountText(a, 'ru')), ['3 000', '1 292,29', '0,1']);
    // not an amount as the data writes it: nothing
    for (const bad of ['', '3000.', '1,29', '12,3456', ',300', '1.292,29', '-5', '3,000 α', undefined, null, 3000]) {
        assert.equal(amountText(bad), null, String(bad));
    }
});

test('a notice\'s table: one row per epoch, in order, and every cell an amount, a day, words or transactions the page links', () => {
    const tables = mainnetNotices.filter((n) => n.table);
    assert.ok(tables.length > 0, 'a notice has a table');
    const CELL = new Set(['alpha', 'date', 'text', 'sources']);
    for (const notice of tables) {
        const { caption, columns, rows, ...rest } = notice.table;
        assert.deepEqual(rest, {}, `${notice.id}: a table has a caption, columns and rows`);
        assert.ok(typeof caption === 'string' && caption.trim() === caption && caption.length > 0, notice.id);
        // the epoch heads each row; every column has a heading
        assert.equal(Object.keys(columns)[0], 'epoch', notice.id);
        for (const heading of Object.values(columns)) assert.ok(typeof heading === 'string' && heading.length > 0, notice.id);
        const numbers = rows.map((row) => row.epoch);
        assert.ok(numbers.length > 0 && numbers.every(Number.isInteger), notice.id);
        numbers.slice(1).forEach((n, i) => assert.equal(n, numbers[i] + 1, `${notice.id}: one row per epoch, in order`));
        for (const row of rows) {
            const where = `${notice.id}: epoch ${row.epoch}`;
            for (const key of Object.keys(row)) assert.ok(key in columns, `${where}: ${key} is not one of the columns`);
            for (const [key, cell] of Object.entries(row).filter(([key]) => key !== 'epoch')) {
                for (const part of Object.keys(cell)) assert.ok(CELL.has(part), `${where}: ${key}.${part}`);
                assert.ok(Object.keys(cell).length > 0, `${where}: ${key} is empty: leave it out for a dash`);
                if ('alpha' in cell) assert.notEqual(amountText(cell.alpha), null, `${where}: ${key}: "${cell.alpha}" is not an amount`);
                if ('date' in cell) {
                    assert.match(cell.date, /^\d{4}-\d{2}-\d{2}(?:T\d{2}:\d{2}(?::\d{2})?Z)?$/, `${where}: ${key}`);
                    assert.ok(Number.isFinite(Date.parse(cell.date)), `${where}: ${key}`);
                }
                if ('text' in cell) assert.ok(typeof cell.text === 'string' && cell.text.length > 0, `${where}: ${key}`);
                for (const source of cell.sources || []) {
                    assert.deepEqual(Object.keys(source).sort(), ['kind', 'ref'], `${where}: ${key}: a source is its kind and ref`);
                    const link = sourceLink(source, explorers);
                    assert.ok(link && link.href.startsWith('https://'), `${where}: ${key}: ${source.ref} links its explorer`);
                }
            }
        }
    }
});

test('a notice\'s links: each {name} its paragraphs give is one of its transactions, each used, each linked to its explorer', () => {
    const NAME = /\{([A-Za-z][A-Za-z0-9_]*)\}/g;
    const withLinks = mainnetNotices.filter((n) => n.links);
    assert.ok(withLinks.length > 0, 'a notice has links');
    for (const notice of mainnetNotices) {
        const named = new Set(notice.paragraphs.flatMap((p) => [...p.matchAll(NAME)].map((m) => m[1])));
        if (!notice.links) {
            assert.deepEqual([...named], [], `${notice.id}: a {name} with no links`);
            continue;
        }
        assert.deepEqual([...named].sort(), Object.keys(notice.links).sort(), `${notice.id}: every link named once at least, and every name a link`);
        for (const [name, source] of Object.entries(notice.links)) {
            assert.deepEqual(Object.keys(source).sort(), ['kind', 'ref'], `${notice.id}: ${name}`);
            assert.ok(['evm_tx', 'solana_tx'].includes(source.kind), `${notice.id}: ${name} is a transaction`);
            const link = sourceLink(source, explorers);
            assert.ok(link && link.href.startsWith('https://'), `${notice.id}: ${name} links its explorer`);
        }
    }
    // a Solana signature links the Solana explorer the site links already (/reserve), and only a well-formed one
    const sig = '4marez2LADu532FQ3b5D74crB5YS7DUPcgW98adrF6GA33tGu8pzzmZqJcxN34DC4FDzZoxGiV7yUWBNHVkZx6Df';
    assert.equal(sourceLink({ kind: 'solana_tx', ref: sig }, explorers).href, `https://explorer.solana.com/tx/${sig}`);
    for (const bad of ['', '0x1a006a16b16c027a80e63b4ffda70ead4fcfaa407ad511fe62619f59c0c4e1ca', sig.slice(0, 40), `${sig.slice(0, 80)}0OIl0OIl`]) {
        assert.equal(sourceLink({ kind: 'solana_tx', ref: bad }, explorers), null, bad);
    }
});

test('a tap on a notice\'s table leaves the notice open; a tap on its text closes it after a moment', () => {
    // the card's click handler (notices.js noticeClick), with the element tapped as `closest` finds it
    const tapOn = (...inside) => noticeClick({
        currentTarget: {},
        target: { closest: (selector) => (selector.split(',').map((s) => s.trim()).some((s) => inside.includes(s)) ? {} : null) },
    });
    assert.equal(tapOn('.mainnet-notice-table', '.mainnet-notice-text'), null);
    assert.equal(tapOn('a[href]', '.mainnet-notice-table', '.mainnet-notice-text'), null);
    assert.equal(tapOn('.mainnet-notice-text'), 'later');
    assert.equal(tapOn('.mainnet-notice-toggle'), 'toggle');
});

test('the file has the explorers and the events, and nothing else', () => {
    assert.deepEqual(Object.keys(timeline).sort(), ['events', 'explorers']);
    assert.ok(Array.isArray(events) && events.length > 0);
    for (const [kind, placeholders] of Object.entries(EXPLORER_PLACEHOLDERS)) {
        const template = explorers[kind];
        assert.equal(typeof template, 'string', `explorers.${kind}`);
        assert.match(template, /^https:\/\/[^\s/]+\//, `explorers.${kind} is an https URL`);
        for (const placeholder of placeholders) assert.ok(template.includes(placeholder), `explorers.${kind} carries ${placeholder}`);
    }
    for (const kind of Object.keys(explorers)) assert.ok(Object.hasOwn(EXPLORER_PLACEHOLDERS, kind), `explorers.${kind} is no source kind`);
});

test('every milestone has a unique id, a readable date, a known status, a title and a detail', () => {
    const ids = new Set();
    // ids the page itself uses: the notices (with their titles and texts), the sections and the epoch groups
    const reserved = new Set([...mainnetNotices.flatMap((n) => [n.id, `${n.id}-heading`, `${n.id}-text`]), 'actions', 'mainnet', 'settlement', 'milestones', 'before-launch', ...mainnetEpochs.map((e) => `epoch-${e.number}`), `after-epoch-${mainnetEpochs.at(-1).number}`]);
    for (const event of events) {
        const fields = Object.keys(event).filter((key) => key !== 'approximate' && key !== 'key').sort();
        assert.deepEqual(fields, ['date', 'detail', 'id', 'sources', 'status', 'title'], `${event.id}: fields`);
        if ('approximate' in event) assert.equal(typeof event.approximate, 'boolean', `${event.id}: approximate is true or false`);
        if ('key' in event) assert.equal(event.key, true, `${event.id}: key is true, or left out`);
        assert.match(event.id, /^[a-z0-9]+(?:-[a-z0-9]+)*$/, `${event.id}: a lowercase slug`);
        assert.ok(!ids.has(event.id), `${event.id}: duplicate id`);
        assert.ok(!reserved.has(event.id) && !event.id.endsWith('-heading'), `${event.id}: an id the page uses`);
        ids.add(event.id);
        assert.ok(parseWhen(event.date), `${event.id}: unreadable date ${event.date}`);
        assert.ok(Object.hasOwn(STATUS_LABEL, event.status), `${event.id}: unknown status ${event.status}`);
        for (const field of ['title', 'detail']) {
            assert.equal(typeof event[field], 'string', `${event.id}: ${field}`);
            assert.ok(event[field].trim().length > 0, `${event.id}: empty ${field}`);
            assert.equal(event[field], event[field].trim(), `${event.id}: ${field} has surrounding space`);
        }
    }
});

test('the milestones run in date order', () => {
    // a date without a time is the whole day: it orders against its day only
    let previous = null;
    for (const event of events) {
        const { start } = parseWhen(event.date);
        if (previous) {
            const coarse = !start.hasTime || !previous.start.hasTime;
            const day = (ms) => Math.floor(ms / 86400000);
            const ok = coarse ? day(start.ms) >= day(previous.start.ms) : start.ms >= previous.start.ms;
            assert.ok(ok, `${event.id} (${event.date}) comes before ${previous.id} (${previous.date})`);
        }
        previous = { id: event.id, date: event.date, start };
    }
});

test('every source has a label and a known kind, and a ref that is empty or well formed', () => {
    for (const event of events) {
        assert.ok(Array.isArray(event.sources), `${event.id}: sources`);
        const linked = new Set();
        for (const source of event.sources) {
            const where = `${event.id}: source "${source.label}"`;
            assert.deepEqual(Object.keys(source).sort(), ['kind', 'label', 'ref'], `${where}: fields`);
            assert.ok(typeof source.label === 'string' && source.label.trim(), `${where}: no label`);
            assert.ok(SOURCE_KINDS.includes(source.kind), `${where}: unknown kind ${source.kind}`);
            assert.equal(typeof source.ref, 'string', `${where}: ref is not a string`);
            if (source.ref === '') continue;
            assert.match(source.ref, REF_FORMATS[source.kind], `${where}: ref ${source.ref} is not a ${source.kind}`);
            const key = `${source.kind}:${source.ref.toLowerCase()}`;
            assert.ok(!linked.has(key), `${where}: the same ${source.kind} twice`);
            linked.add(key);
            const link = sourceLink(source, explorers);
            assert.ok(link, `${where}: no link`);
            // one of this site's pages first: new URL() throws on a path with no origin
            assert.ok(link.href.startsWith('/') || new URL(link.href).protocol === 'https:', `${where}: ${link.href}`);
            assert.ok(!/[{}]/.test(link.href), `${where}: a placeholder is left in ${link.href}`);
        }
    }
});

test('a source becomes a link only with a well-formed ref', () => {
    const hash = `0x${'ab'.repeat(32)}`;
    const address = '0xC18925925E2B7bb9059b7d696b8c92762AE86406';
    assert.equal(sourceLink({ label: 'Pending', kind: 'evm_tx', ref: '' }, explorers), null);
    assert.equal(sourceLink({ label: 'Pending', kind: 'evm_tx', ref: '   ' }, explorers), null);
    assert.equal(sourceLink({ label: 'Short', kind: 'evm_tx', ref: '0x1234' }, explorers), null);
    assert.equal(sourceLink({ label: 'Address as a tx', kind: 'evm_tx', ref: address }, explorers), null);
    assert.equal(sourceLink({ label: 'Unknown', kind: 'solana_tx', ref: hash }, explorers), null);
    assert.equal(sourceLink({ label: 'No template', kind: 'evm_tx', ref: hash }, {}), null);
    assert.equal(sourceLink({ label: 'Plain http', kind: 'doc', ref: 'http://example.com/x' }, explorers), null);
    assert.equal(sourceLink({ label: 'Not a block', kind: 'evm_block', ref: '9,247,228' }, explorers), null);
    assert.equal(sourceLink({ label: 'Index too long', kind: 'substrate_extrinsic', ref: '9276925-10000' }, explorers), null);

    const test = {
        evm_tx: 'https://explorer.test/tx/{hash}',
        substrate_extrinsic: 'https://explorer.test/extrinsic/{block}-{index}',
        evm_address: 'https://explorer.test/address/{address}',
        evm_block: 'https://explorer.test/block/{number}',
        substrate_block: 'https://explorer.test/block/{number}/extrinsics',
    };
    assert.deepEqual(sourceLink({ label: 'Close', kind: 'evm_tx', ref: hash }, test), { href: `https://explorer.test/tx/${hash}`, text: 'View transaction', value: null });
    assert.deepEqual(sourceLink({ label: 'Coordinator', kind: 'evm_address', ref: address }, test), { href: `https://explorer.test/address/${address}`, text: 'View contract', value: address });
    assert.deepEqual(sourceLink({ label: 'Epoch start', kind: 'evm_block', ref: '9247228' }, test), { href: 'https://explorer.test/block/9247228', text: 'View block', value: null });
    assert.deepEqual(sourceLink({ label: 'Upgrade', kind: 'substrate_block', ref: '9276925' }, test), { href: 'https://explorer.test/block/9276925/extrinsics', text: 'View block', value: null });
    // an extrinsic id is built from its numbers, the index padded to 4 digits:
    // the explorer answers an unpadded id with an empty page
    for (const ref of ['9248148-5', '9248148-0005', '9248148-005']) {
        const extrinsic = sourceLink({ label: 'Commit', kind: 'substrate_extrinsic', ref }, test);
        assert.deepEqual(extrinsic, { href: 'https://explorer.test/extrinsic/9248148-0005', text: 'View transaction', value: null }, ref);
    }
    assert.equal(sourceLink({ label: 'Commit', kind: 'substrate_extrinsic', ref: '9248148-5' }, explorers).href, 'https://taostats.io/extrinsic/9248148-0005');
    const doc = sourceLink({ label: 'Miner guide', kind: 'doc', ref: '/docs/miner' }, {});
    assert.deepEqual(doc, { href: '/docs/miner', text: 'Miner guide', value: null });
});

test('a run of more than three transactions is listed apart from the contracts', () => {
    const tx = (n) => ({ label: `Step ${n}`, kind: 'evm_tx', ref: `0x${String(n).repeat(64).slice(0, 64)}` });
    const contract = { label: 'Coordinator', kind: 'evm_address', ref: '0xC18925925E2B7bb9059b7d696b8c92762AE86406' };
    const pending = { label: 'Pending', kind: 'evm_tx', ref: '' };
    const few = sourceRows([contract, tx(1), tx(2), pending, tx(3)], explorers);
    assert.deepEqual(few.rows.map((r) => r.source.label), ['Coordinator', 'Step 1', 'Step 2', 'Step 3']);
    assert.equal(few.folded.length, 0);
    const many = sourceRows([contract, tx(1), tx(2), tx(3), tx(4), pending], explorers);
    assert.deepEqual(many.rows.map((r) => r.source.label), ['Coordinator']);
    assert.deepEqual(many.folded.map((r) => r.source.label), ['Step 1', 'Step 2', 'Step 3', 'Step 4']);
    // the deployment shows its contracts, and its 8 transactions apart
    const deployment = sourceRows(events.find((e) => e.id === 'v1-contracts-deployed')?.sources, explorers);
    assert.ok(deployment.rows.every((r) => r.source.kind === 'evm_address'));
    assert.equal(deployment.folded.length, 8);
});

test('dates are written in UTC, with ≈ on the times that are projections', () => {
    const at = (value, options) => whenText(parseWhen(value), options);
    assert.equal(at('2026-10-08T18:36:12Z'), 'Thu Oct 8 · 18:36 UTC');
    assert.equal(at('2026-10-08T17:59:12Z/2026-10-08T18:16:00Z'), 'Thu Oct 8 · 17:59–18:16 UTC');
    assert.equal(at('2026-10-17T15:48:00Z/2026-10-17T16:08:00Z', { approxStart: true }), 'Sat Oct 17 · ≈15:48–16:08 UTC');
    assert.equal(at('2026-10-21T18:09:00Z/2026-10-22T18:09:00Z', { approxStart: true }), 'Wed Oct 21 · ≈18:09 → Thu Oct 22 · ≈18:09 UTC');
    assert.equal(at('2026-10-09T18:09:00Z/2026-10-16T18:09:00Z', { approxStart: false, approxEnd: true }), 'Fri Oct 9 · 18:09 → Fri Oct 16 · ≈18:09 UTC');
    assert.equal(at('2026-10-11'), 'Sun Oct 11');
    assert.equal(at('2026-10-18/2026-10-19'), 'Sun Oct 18 – Mon Oct 19');
    assert.equal(at('2026-10-18/2026-10-19', { approxStart: true }), '≈ Sun Oct 18 – Mon Oct 19');
    // an offset is read as the instant it names, and written in UTC
    assert.equal(at('2026-10-09T20:09:00+02:00'), 'Fri Oct 9 · 18:09 UTC');

    assert.equal(at('2026-10-17', { approxStart: true }), '≈ Sat Oct 17');

    // a scheduled or planned time is a projection (≈) unless set exactly; a
    // past time, or a bare day, is exact unless the milestone says otherwise
    const shown = (event) => whenText(parseWhen(event.date), { approxStart: isApproximate(event) });
    assert.deepEqual(Object.keys(STATUS_LABEL).filter((status) => isApproximate({ status, date: '2026-10-21T00:00:00Z' })), ['scheduled', 'planned']);
    assert.equal(shown({ status: 'scheduled', date: '2026-10-21T00:00:00Z', approximate: false }), 'Wed Oct 21 · 00:00 UTC');
    assert.equal(shown({ status: 'scheduled', date: '2026-10-23T18:09:00Z' }), 'Fri Oct 23 · ≈18:09 UTC');
    assert.equal(shown({ status: 'done', date: '2026-10-09T17:55:00Z', approximate: true }), 'Fri Oct 9 · ≈17:55 UTC');
    assert.equal(shown({ status: 'done', date: '2026-10-09T18:09:00Z' }), 'Fri Oct 9 · 18:09 UTC');
    assert.equal(shown({ status: 'planned', date: '2026-10-16' }), 'Fri Oct 16');
    assert.equal(shown({ status: 'planned', date: '2026-10-17', approximate: true }), '≈ Sat Oct 17');

    for (const bad of ['', 'October 8', '2026-10-32', '2026-02-30', '2026-10-08T18:36', '2026-10-09/2026-10-08', '2026-10-08/2026-10-09T00:00:00Z', 'a/b/c']) {
        assert.equal(parseWhen(bad), null, `"${bad}" should not parse`);
    }
});

test('the epochs are contiguous, and each lasts its number of blocks', () => {
    mainnetEpochs.forEach((epoch, index) => {
        assert.equal(epoch.number, index);
        assert.ok(Object.hasOwn(SETTLEMENT_LABEL, epoch.settlement), `epoch ${epoch.number}: settlement ${epoch.settlement}`);
        const blocks = epoch.end.block - epoch.start.block;
        assert.equal(blocks, index === 0 ? 7200 : 50400, `epoch ${epoch.number}: ${blocks} blocks`);
        const start = Date.parse(epoch.start.time);
        const end = Date.parse(epoch.end.time);
        assert.ok(Number.isFinite(start) && Number.isFinite(end) && end > start, `epoch ${epoch.number}: times`);
        // block times wander: within twenty minutes of 12 s a block (epoch 3 ran about 16 minutes long)
        assert.ok(Math.abs((end - start) / 1000 - blocks * SECONDS_PER_BLOCK) <= 1200, `epoch ${epoch.number}: ${blocks} blocks in ${(end - start) / 1000} s`);
        if (index > 0) {
            const previous = mainnetEpochs[index - 1];
            assert.equal(epoch.start.block, previous.end.block, `epoch ${epoch.number} starts where ${previous.number} ends`);
            assert.equal(epoch.start.time, previous.end.time, `epoch ${epoch.number} starts when ${previous.number} ends`);
        }
    });
    // epoch 8 began at block 9,600,028's own timestamp (the chain's), and ended at block 9,650,428's, 18:35:24 UTC on
    // December 4 (Bittensor EVM, chain 964, read 2026-12-05): two minutes after 50,400 blocks of 12 seconds
    const epoch8 = mainnetEpochs.find((e) => e.number === 8);
    assert.deepEqual(epoch8.start, { block: 9600028, time: '2026-11-27T18:33:24Z' });
    assert.deepEqual(epoch8.end, { block: 9650428, time: '2026-12-04T18:35:24Z' });
    assert.equal(whenText(epochWhen(epoch8), { approxStart: Boolean(epoch8.start.projected), approxEnd: Boolean(epoch8.end.projected) }), 'Fri Nov 27 · 18:33 → Fri Dec 4 · 18:35 UTC');
    assert.equal(epochBlocks(mainnetEpochs[1]), 'Blocks 9,247,228 → 9,297,628 · 50,400 blocks, 7 days');
    assert.equal(epochBlocks(mainnetEpochs[0]), 'Blocks 9,240,028 → 9,247,228 · 7,200 blocks, 1 day');
});

test('a milestone is grouped by the epoch it ends in, a day counting from its start', () => {
    const epochs = mainnetEpochs;
    const fixture = [
        { id: 'a', date: '2026-10-06T00:00:00Z' },
        // starts before epoch 0, ends in it
        { id: 'b', date: '2026-10-08T17:59:12Z/2026-10-08T18:16:00Z' },
        // a day on which epoch 0 ends at 18:09: the day counts from 00:00
        { id: 'c', date: '2026-10-09' },
        { id: 'd', date: '2026-10-09T18:09:00Z' },
        { id: 'e', date: '2026-10-16T18:09:00Z/2026-10-16T18:33:00Z' },
        { id: 'f', date: '2026-10-23T18:09:00Z' },
        { id: 'g', date: '2026-10-30T18:25:00Z/2026-10-30T22:25:00Z' },
        { id: 'i', date: '2026-11-06T18:25:00Z/2026-11-06T22:25:00Z' },
        // after the last epoch listed, epoch 8
        { id: 'j', date: '2026-12-04T18:25:00Z/2026-12-04T22:25:00Z' },
        { id: 'h', date: 'not a date' },
    ];
    const groups = groupByEpoch(fixture, epochs, { before: { title: 'Before launch' }, after: { summary: 'After' } });
    const where = Object.fromEntries(groups.flatMap((g) => g.events.map((e) => [e.id, g.id])));
    assert.deepEqual(where, { a: 'before-launch', b: 'epoch-0', c: 'epoch-0', d: 'epoch-1', e: 'epoch-2', f: 'epoch-3', g: 'epoch-4', i: 'epoch-5', j: 'after-epoch-8' });
    assert.deepEqual(groups.map((g) => g.title), ['Before launch', 'Epoch 0', 'Epoch 1', 'Epoch 2', 'Epoch 3', 'Epoch 4', 'Epoch 5', 'After epoch 8']);

    // the real milestones all land in a group, in the order the data lists them
    const real = groupByEpoch(events, epochs);
    assert.deepEqual(real.flatMap((g) => g.events.map((e) => e.id)), events.map((e) => e.id));
    // the first priced demand deposits begin epoch 7: its first block, at its projected time
    const priced = events.find((e) => e.id === 'demand-deposits-priced');
    const epoch7 = epochs.find((e) => e.number === 7);
    assert.equal(real.find((g) => g.events.some((e) => e.id === priced.id)).id, 'epoch-7');
    assert.equal(priced.date, epoch7.start.time);
    assert.equal(epoch7.start.block, 9549628);
    // epoch 7's own deposit did not land and was made up from the operator's funds on November 30 (the notice of
    // December 5), epoch 8 was at zero price, and the coordinator's first deposit is epoch 9's
    assert.deepEqual([priced.status, priced.approximate], ['done', true]);
    assert.equal(priced.detail, "From epoch 7, which began at block 9,549,628, the signed price applies: 0.010437 α per GiB and 0.005218 α per active user of the epoch before, capped at 3,000 α per operator per epoch. The network operator's deposit for epoch 7 was made up on November 30, and epoch 8 was at zero price. Epoch 9's deposit, on December 4, was the first priced one made in its own epoch.");
    assert.equal(priced.sources.find((s) => s.kind === 'evm_block').ref, String(epoch7.start.block));
    assert.equal(priced.sources.find((s) => s.label === 'First priced deposit').ref, '0xbf6e953dd450387b761ef95f24a58a243be04c7f39e2f8c7ff64db54c39fffdf');
    assert.ok(priced.sources.some((s) => s.kind === 'evm_block' && s.label === "Epoch 7's first block, 9,549,628"));
});

test('the box at the top gives the timeline\'s dates, and links only pages the site has', () => {
    const text = (step) => `${step.title} ${step.detail}`;
    const [install, wallet, payments] = mainnetActions.steps;
    assert.equal(mainnetActions.headline, 'Mainnet is live!');
    assert.equal(mainnetActions.steps.length, 3);
    // the old miner has been deprioritized since October 28, when priority replaced the modern provider
    // gate: the gate's milestone keeps the instant it was due, and says it never turned on
    const gate = events.find((e) => e.id === 'fp2-modern-provider-gate');
    assert.equal(gate.date, '2026-11-11T00:00:00Z');
    assert.equal(gate.status, 'done');
    assert.match(gate.detail, /did not turn on: on October 28 the subnet owner replaced it with priority\./);
    assert.equal(install.title, 'Install the new miner.');
    assert.match(text(install), /Since October 28, providers verified as modern are drawn first in Quality and Speed/);
    assert.doesNotMatch(text(install), /November 11|will be deprioritized/);
    // epoch 3 stayed on version 1; settlement v2 started with epoch 4, at about 18:25 on October 30
    const [, , , epoch3, epoch4] = mainnetEpochs;
    assert.equal(epoch3.settlement, 'v1');
    // the epoch 3 notice is one of the notices at the top, and the box names it, as the milestones do
    assert.ok(mainnetNotices.some((n) => n.id === 'notice'));
    assert.match(text(payments), /Epoch 3's funding is recovered, as the epoch 3 notice at the top explains\./);
    assert.doesNotMatch(text(payments), /paid with epoch 5/);
    assert.equal(epoch4.settlement, 'v2');
    assert.equal(epoch4.start.time, '2026-10-30T18:25:00Z');
    assert.match(text(payments), /epoch 4, from about October 30, 18:25 UTC/);
    assert.equal(events.find((e) => e.id === 'settlement-v2-active').date, epoch4.start.time);
    // its first claims opened when the first v2 root finalized, at 19:10 UTC on November 8
    assert.equal(events.find((e) => e.id === 'first-v2-claim').date.split('/')[0], '2026-11-08T19:10:00Z');
    assert.match(text(payments), /Its first claims opened on November 8, at 19:10 UTC\./);
    // links: the miner guide's own sections, and the operators' apps
    const guide = fs.readFileSync(path.join(__dirname, '../../docs/miner/README.md'), 'utf8');
    const slug = (heading) => heading.toLowerCase().replace(/[^a-z0-9 -]/g, '').trim().replace(/\s+/g, '-');
    const anchors = new Set([...guide.matchAll(/^#{2,3} (.+)$/gm)].map((m) => slug(m[1])));
    for (const step of [install, wallet]) {
        const [route, anchor] = step.link.href.split('#');
        assert.equal(route, '/docs/miner');
        assert.ok(anchors.has(anchor), `the miner guide has no section #${anchor}`);
    }
    assert.equal(payments.link, undefined);
    assert.deepEqual(mainnetActions.closing.filter((run) => run.href).map((run) => [run.text, run.href]), [['the apps', '/operators']]);
    assert.match(mainnetActions.closing.map((run) => run.text).join(''), /^With settlement v2 active, the subnet is set up to run itself and scale to millions of miners\. New miners can participate in Bittensor from the apps with zero Bittensor experience\.$/);
});

test('the epoch 3 notice gives the epochs\' dates, and links to its full text in the sn repo', () => {
    // epoch 3's notice, at the top of the page under the newer notices
    const mainnetNotice = mainnetNotices.find((n) => n.id === 'notice');
    assert.ok(mainnetNotice, 'the epoch 3 notice is listed');
    assert.equal(mainnetNotice.title, 'Epoch 3 payout delayed. Funds are safe.');
    const text = mainnetNotice.paragraphs.join(' ');
    // dated the day it was posted, the day its full text's file name starts with
    assert.equal(mainnetNotice.date, 'October 31, 2026');
    assert.match(mainnetNotice.link.href, /^https:\/\/github\.com\/urfoundation\/sn\/blob\/main\/mainnet\/notices\/2026-10-31-[a-z0-9-]+\.md$/);
    // the recovery root goes in at the end of epoch 4, at about 18:25 on November 6
    const epoch4 = mainnetEpochs[4];
    assert.equal(epoch4.end.time, '2026-11-06T18:25:00Z');
    assert.match(text, /end of epoch 4 \(around November 6, 18:25 UTC\)/);
    // as first posted, it paid with epoch 5, whose claims open 14,400 blocks after it ends
    const claims = new Date(Date.parse(epoch4.end.time) + (50400 + 14400) * SECONDS_PER_BLOCK * 1000);
    assert.equal(claims.toISOString().slice(0, 10), '2026-11-15');
    assert.match(text, /paid out with epoch 5/);
    assert.match(text, /Claims are expected from around November 15\./);
    // the amounts are the full text's, to the hundredth of an alpha
    assert.match(text, /3,482\.26 α for epoch 1 and 4,132\.72 α for epoch 3/);

    // the update of November 11: adding the recovery to epoch 5 was not scheduled in time
    const update = mainnetNotice.paragraphs.at(-2);
    assert.match(update, /^Update, November 11: the recovered funds reached the v2 vault on November 8, at 18:30 UTC\. /);
    assert.match(update, /Adding them to epoch 5's payout was not scheduled by November 10, 18:25 UTC, /);
    assert.match(update, /so they are not paid with epoch 5\./);
    assert.match(update, /Epoch 5's regular payout is unaffected\.$/);
    // the update of December 3, last, in the owner's words: the recovery is in epoch 8's funding, with the transaction
    // that added it and each epoch's amount as the notice gives it above
    const added = mainnetNotice.paragraphs.at(-1);
    assert.equal(added, "Update, December 3: the recovered funds were added to epoch 8's funding (transaction 0xc11a55285a3c05dca683a06d34353f1bbc573dfb216d043e9a36234433f0c88c). Epoch 3's 4,132.72 α goes to the providers who did epoch 3's work, by epoch 3's own usage, and epoch 1's 3,482.26 α is paid with epoch 8's payout, by epoch 8's usage.");
    assert.match(/\(transaction (\S+)\)/.exec(added)[1], REF_FORMATS.evm_tx);
    // the hash is wider than a phone, where the notice's clip would cut off its end: a notice's text breaks it
    const css = fs.readFileSync(path.join(__dirname, '../src/components/pages/Mainnet.css'), 'utf8');
    assert.match(css, /\.mainnet-notice-body \{[^}]*overflow-wrap: anywhere;/);
    // the timeline says the same, and no milestone still has the recovery paid with epoch 5
    const recovery = events.find((e) => e.id === 'epoch-3-recovery-scheduled');
    assert.equal(recovery.status, 'done');
    assert.equal(recovery.title, 'Recovered funds not scheduled');
    assert.equal(recovery.date, '2026-11-10T18:25:00Z');
    assert.equal(whenText(parseWhen(recovery.date), { approxStart: isApproximate(recovery) }), 'Tue Nov 10 · ≈18:25 UTC');
    assert.match(recovery.detail, /^The recovery reached the v2 vault on November 8 at 18:30 UTC\. /);
    assert.match(recovery.detail, /It was not scheduled, so the recovered funds are not paid with epoch 5/);
    assert.ok(recovery.sources.every((s) => s.ref !== ''), 'the recovery lists only transactions that exist');
    const epoch5 = events.find((e) => e.id === 'epoch-5-claims-with-recovery');
    // done once its root finalized, at block 9,513,759 (tx 0x0bc5113a…), 14,406 blocks after its commit at block 9,499,353
    assert.deepEqual([epoch5.status, epoch5.date], ['done', '2026-11-15T18:54:12Z']);
    assert.equal(whenText(parseWhen(epoch5.date), { approxStart: isApproximate(epoch5) }), 'Sun Nov 15 · 18:54 UTC');
    assert.deepEqual(epoch5.sources, [{ label: 'Epoch 5 ledger root', kind: 'evm_tx', ref: '0x6ec8f2e3c126f803e3d3ebd9a5eb6befae800c79b5642fd1dafe762f5be83c15' }]);
    assert.equal(epoch5.title, 'Epoch 5 claims');
    assert.match(epoch5.detail, /The recovered epoch 1 and 3 funding is not part of epoch 5's payout/);
    for (const event of events) {
        assert.doesNotMatch(`${event.title} ${event.detail}`, /recovered and paid with epoch 5|with the recovered epoch 1 and 3 funding|Its root pays epoch 3's recovered funding/, event.id);
    }
});

test('no milestone that ended before November 11, 2026, 12:00 UTC is still scheduled or planned', () => {
    // brought up to date on November 11 from the chain and the rollout records
    const cutoff = Date.parse('2026-11-11T12:00:00Z');
    for (const event of events) {
        const { start, end } = parseWhen(event.date);
        const last = end || start;
        const lastMs = last.hasTime ? last.ms : last.ms + 86400000;
        if (lastMs <= cutoff) assert.equal(event.status, 'done', `${event.id} (${event.date}) is still ${event.status}`);
    }
});

test('the version 1 epochs as the chain recorded them: epochs 1 to 3 finalized without a payout root', () => {
    const byId = (id) => events.find((e) => e.id === id);
    const close = byId('epoch-1-closes');
    assert.equal(close.status, 'done');
    assert.equal(close.date, '2026-10-16T18:09:48Z');
    assert.match(close.detail, /^Epoch 1 closed at block 9,297,631, within its 120-block close window, /);
    assert.match(close.detail, /no payout root was committed by block 9,298,828/);
    assert.deepEqual(close.sources.map((s) => [s.label, s.ref.slice(0, 10)]), [['Epoch 1 close, block 9,297,631', '0xa57407ac']]);
    // the ids keep the names they were published with, so links to them still land on them
    for (const [id, epoch, date, block] of [
        ['first-v1-claims', 1, '2026-10-18T18:09:48Z', '9,312,031'],
        ['last-v1-claims', 2, '2026-10-25T18:26:00Z', '9,362,431'],
        ['last-v1-claims-epoch-3', 3, '2026-11-01T18:26:00Z', '9,412,831'],
    ]) {
        const event = byId(id);
        assert.equal(event.status, 'done', id);
        assert.equal(event.title, `Epoch ${epoch} without root`, id);
        assert.equal(event.date, date, id);
        assert.equal(event.approximate, undefined, `${id}: a block time, exact`);
        assert.match(event.detail, /had no version 1 claims/, id);
        assert.deepEqual(event.sources.map((s) => s.label), [`Epoch ${epoch} finalized, block ${block}`], id);
        assert.match(event.sources[0].ref, /^0x[0-9a-f]{64}$/, id);
    }
    // epoch 2 was not closed in its window: its emission was deferred, and epoch 3's close took it in
    const epoch3 = byId('epoch-3-begins-on-v1');
    assert.match(epoch3.detail, /Epoch 2 was not closed in its 120-block close window, so its emission was deferred to epoch 3's close\.$/);
    assert.deepEqual(epoch3.sources.map((s) => s.label), ["Epoch 3's first block, 9,348,028", "Epoch 2's emission deferred, block 9,348,551"]);
    assert.match(byId('last-v1-claims').detail, /epoch 3's 4,132\.72 α covers about two weeks/);
});

test('the settlement v2 rollout as it happened: from October 22 to 25, with the contracts on October 23', () => {
    const byId = (id) => events.find((e) => e.id === id);
    const checks = byId('settlement-v2-release-checks');
    assert.equal(checks.status, 'done');
    assert.equal(checks.title, 'Settlement v2 not ready');
    assert.match(checks.detail, /The release went out from October 22 to 25, too late for epoch 3\.$/);
    // in the order they happened, each a day or a time that the page shows exactly
    const steps = [
        ['v2-validator-starts', '2026-10-22T20:48:38Z', 'Thu Oct 22 · 20:48 UTC'],
        ['v2-contracts-deployed', '2026-10-23T05:55:24Z/2026-10-23T07:51:36Z', 'Fri Oct 23 · 05:55–07:51 UTC'],
        ['validator-adopts-v2-settings', '2026-10-23T09:03:57Z', 'Fri Oct 23 · 09:03 UTC'],
        ['operator-services-updated', '2026-10-23/2026-10-24', 'Fri Oct 23 – Sat Oct 24'],
        ['connect-service-updated', '2026-10-24', 'Sat Oct 24'],
        ['operator-switches-to-v2-contracts', '2026-10-25', 'Sun Oct 25'],
    ];
    for (const [id, date, shown] of steps) {
        const event = byId(id);
        assert.equal(event.status, 'done', id);
        assert.equal(event.date, date, id);
        assert.equal(whenText(parseWhen(event.date), { approxStart: isApproximate(event) }), shown, id);
    }
    const ids = events.map((e) => e.id);
    assert.deepEqual(steps.map(([id]) => ids.indexOf(id)), steps.map(([id]) => ids.indexOf(id)).slice().sort((a, b) => a - b));
    // the deployment's six steps, each with its transaction, and its three contracts and the claim batcher
    const contracts = byId('v2-contracts-deployed');
    assert.equal(contracts.key, true);
    assert.match(contracts.detail, /^Six deployment steps on Bittensor's EVM, in blocks 9,344,278 to 9,344,859, /);
    assert.ok(contracts.sources.every((s) => s.ref !== ''), 'every source of the deployment exists');
    assert.deepEqual(contracts.sources.filter((s) => s.kind === 'evm_tx').map((s) => s.label.replace(/, block [\d,]+$/, '')), [
        'vault2 created', 'Escrow registered', 'STSettlement2 implementation created', 'STSettlement2 created', 'vault2 linked to STSettlement2', 'Claim batcher created',
    ]);
    assert.equal(sourceRows(contracts.sources, explorers).folded.length, 6);
    // the pool registration through the governance Safe, on October 29
    const registered = byId('v2-pool-registered');
    assert.match(registered.detail, /in the v2 vault on October 29 at 03:11 UTC, before epoch 4 began,/);
    assert.deepEqual(registered.sources.map((s) => s.label), ['Registration through the governance Safe, block 9,386,659']);
    assert.match(registered.sources[0].ref, /^0x[0-9a-f]{64}$/);
});

test('the first settlement v2 claims: epoch 4\'s root finalized at 19:10 UTC on November 8', () => {
    const claims = events.find((e) => e.id === 'first-v2-claim');
    assert.equal(claims.status, 'done');
    assert.equal(claims.key, true);
    assert.equal(claims.title, 'First settlement v2 claims');
    assert.equal(claims.date, '2026-11-08T19:10:00Z/2026-11-08T19:11:48Z');
    assert.equal(whenText(parseWhen(claims.date), { approxStart: isApproximate(claims) }), 'Sun Nov 8 · 19:10–19:11 UTC');
    assert.match(claims.detail, /finalized at block 9,463,438, 14,404 blocks after its commit, and the first claims followed at block 9,463,447\.$/);
    assert.deepEqual(claims.sources.map((s) => s.label), ['First v2 root finalized, block 9,463,438', 'First v2 claims, block 9,463,447']);
    assert.ok(claims.sources.every((s) => /^0x[0-9a-f]{64}$/.test(s.ref)));
    // nothing of the plan is left
    assert.doesNotMatch(`${claims.title} ${claims.detail}`, /earliest|can finalize|can push/);
});

test('the extender amendment: the pool begins epoch 9, and the billing change is live since November 11', () => {
    // approved on November 10 (the sn whitepaper's §8.6). Its signed amendment entry starts it with epoch 9, not epoch 8
    // as the notices before December 1 said (the notice of December 1, "Correction"): from epoch 9's first block,
    // 9,650,428, the end of epoch 8, which the chain dates December 4, 18:35:24 UTC. Done: the block exists and the
    // signed entry is published. The list shows it after epoch 8, the last epoch it lists, and the id keeps the name it
    // was published with, so links to it still land on it
    const pool = events.find((e) => e.id === 'extender-pool-epoch-8');
    const epoch8 = mainnetEpochs.find((e) => e.number === 8);
    assert.equal(epoch8, mainnetEpochs.at(-1));
    assert.equal(epoch8.end.block, 9650428);
    assert.equal(pool.status, 'done');
    assert.equal(pool.date, epoch8.end.time);
    assert.equal(whenText(parseWhen(pool.date), { approxStart: isApproximate(pool) }), 'Fri Dec 4 · 18:35 UTC');
    assert.match(pool.detail, /^From block 9,650,428, the first of epoch 9, and not from epoch 8 as first announced, /);
    assert.match(pool.detail, /at most half of a pool/);
    assert.match(pool.detail, / Approved by the subnet owner on November 10\. Its signed amendment entry starts it with epoch 9\.$/);
    // the entry as published (amendments/amendments.yml, which ur.xyz serves at /amendments.yml): from epoch 9
    const amendments = fs.readFileSync(path.join(__dirname, '../../amendments/amendments.yml'), 'utf8');
    assert.match(amendments, /"UR settlement amendment v1: chain 964, sn 25, no 1, from epoch 9, intra-platform and intra-network extenders, /);
    // no start in epoch 8 is left, but for the correction itself
    assert.doesNotMatch(pool.detail.replace('not from epoch 8 as first announced', ''), /epoch 8/);
    // Q7, answered on November 11 (§8.6.2, decision 16): only the part of a contract that no provider earns
    // goes to the pool, and an extender on a contract keeps its own hop share of it
    assert.match(pool.detail, /the part of each contract's traffic that no provider earns counts for extenders instead\./);
    assert.match(pool.detail, /An extender that carries a contract keeps its own share of it, as one of the contract's hops, as the subnet owner decided on November 11\./);
    assert.doesNotMatch(pool.detail, /bytes that no provider carries/);
    assert.equal(groupByEpoch(events, mainnetEpochs).find((g) => g.events.some((e) => e.id === pool.id)).id, 'after-epoch-8');
    // listed after epoch 8's close, and before epoch 8's root, epoch 9's demand deposit, the claims of epochs 7 and 8,
    // the modern provider gate of December 9, epoch 9's missed root of December 11, epoch 10's zero price of
    // December 14 and its make-up, scheduled on December 14 and executed on December 18, with the validator
    // release that reads amendment version 4, of December 15, between, epoch 10's root, epoch 11's price and deposit,
    // the latency split of shared subnets, of December 22, the egress hash scheme postponed, of December 31, capture
    // the flag's pool registered, and, with epoch 13, its start
    assert.deepEqual(events.slice(-21).map((e) => e.id), ['extender-pool-epoch-8', 'epoch-8-root', 'epoch-9-demand-deposit', 'epoch-8-claims', 'modern-provider-gate', 'epoch-9-root-missed', 'epoch-10-zero-price', 'epoch-10-makeup-scheduled', 'validator-release-v4', 'epoch-10-makeup-funding', 'epoch-10-root', 'epoch-11-price', 'epoch-11-demand-deposit', 'validator-outage-2026-12-21', 'subnet-latency-split', 'payout-root-window-epoch-12', 'cap-safe-harbor-epoch-12', 'egress-hash-scheme-epoch-12', 'capture-the-flag-pool-registered', 'providers-drawn-by-measured-speed', 'capture-the-flag-starts']);
    // the signed entry is published in amendments.yml, at ur.xyz beside the price sheet and in the sn repo; epoch 9's
    // first block exists, and its source links it
    assert.deepEqual(pool.sources.map((s) => [s.label, s.ref]), [
        ['The amendment, WHITEPAPER.md §8.6', 'https://github.com/urfoundation/sn/blob/main/WHITEPAPER.md'],
        ['Signed amendment entry', 'https://ur.xyz/amendments.yml'],
        ['The amendments file in the sn repo', 'https://github.com/urfoundation/sn/blob/main/amendments.yml'],
        ["Epoch 9's first block, 9,650,428", '9650428'],
    ]);
    // the same-network rule (§8.6.2): a hop on the origin's network earns no share from epoch 9, free or paid, and only
    // its share moves; funded traffic only, never measurement traffic; earlier credit stays
    assert.match(pool.detail, / a provider, intermediary or extender on the network of the device that opened a contract is no longer credited its share of that contract, on the free plan or a paid one, and the share goes to the extender pool, while the contract's other hops keep theirs\. /);
    assert.match(pool.detail, / Only traffic that a data balance funded counts, never the network operator's own measurement and test traffic, and same-network credit earned before epoch 9 is kept\. /);
    // with no eligible extender, Z is dropped (decision 4)
    assert.match(pool.detail, /so extenders earn at most half of a pool; with no eligible extender, it is dropped, and with none that relayed, all of it goes by block\. /);
    // half by block and half by relay bytes, the subnet owner's decision of November 16 (sn WHITEPAPER.md §8.6.8, decision 17)
    assert.match(pool.detail, / Each operator's pool spreads half of it evenly over each \/29 IPv4 or \/48 IPv6 block that holds an eligible extender, then evenly over the extenders in it, and the other half over the eligible extenders in proportion to the bytes each relayed in the epoch, as the subnet owner decided on November 16, /);
    // who counts: E1, E4, E5 and E3
    assert.match(pool.detail, / An extender is eligible when, at the end of the epoch, it is active with at least one address that passes the operator's five-minute challenge, has a payout wallet, is not bound to a top-level miner's fleet and is not on one of the operator's own networks, and records that share a provider client, an IPv4 address or an IPv6 \/64 count once\. /);
    // what is published (§8.6.4), from epoch 9: the header's component, never an address, and statement v2. The shadow
    // runs of epochs 6 and 7 were a plan, and the milestone no longer gives them
    assert.match(pool.detail, / From epoch 9, each epoch's ledger header lists the pool's bytes, the census of the operator's extenders, by keyed \/29 or \/48 prefix hash and never by address, the bytes each relayed, and their shares, /);
    assert.doesNotMatch(pool.detail, /shadow/);
    // not a key milestone, so the summary's axis ends with epoch 8 (tests/mainnet-summary.test.mjs)
    assert.equal(pool.key, undefined);

    // the billing change (§8.6.7, step 0): done, dated by its deploy on November 11, which reached the network
    // operator's services in stages from 05:43 to 11:39 UTC, so it is listed after the 00:00 UTC provider gate.
    // The id keeps the name it was published with, so links to it still land on it.
    const billing = events.find((e) => e.id === 'intra-traffic-billing-planned');
    assert.equal(billing.status, 'done');
    assert.equal(billing.date, '2026-11-11T05:43:00Z/2026-11-11T11:39:00Z');
    assert.equal(whenText(parseWhen(billing.date), { approxStart: isApproximate(billing) }), 'Wed Nov 11 · 05:43–11:39 UTC');
    assert.equal(groupByEpoch(events, mainnetEpochs).find((g) => g.events.some((e) => e.id === billing.id)).id, 'epoch-5');
    assert.equal(billing.title, 'Same-network traffic uses balance');
    assert.match(billing.detail, /^Traffic between devices of one network and traffic to a provider in friends-and-family mode now draw on the sending network's data balance, as other traffic does, on the free plan or a paid one\. /);
    assert.match(billing.detail, /The billing change, approved by the subnet owner on November 10, reached the network operator's services in stages from 05:43 UTC, and all of them by 11:39 UTC\./);
    // only who pays changes: a friends-and-family provider's credit does not depend on the plan (§8.6.3)
    assert.match(billing.detail, /Friends-and-family providers are credited for it as before: paid and free traffic count alike\./);
    assert.match(billing.detail, /Contracts opened before the change are not charged\.$/);
    // nothing of the plan is left
    assert.doesNotMatch(`${billing.title} ${billing.detail}`, /\bto draw\b|\bonce the billing change deploys\b|\bplanned\b|\bwill be added\b/i);
    assert.equal(billing.key, undefined);
});

test('Pro data on each network\'s own cycle: a milestone and a notice for the subsidy\'s revenue, with SN25 rewards counted as before', () => {
    // the network operator's server release of November 11 (server d96add0d6, PRO-GRANT-CYCLE.md, "Accounting
    // notes" and "Cutover"), which rolled out that day
    const cycle = events.find((e) => e.id === 'pro-grant-per-cycle');
    assert.ok(cycle, 'the milestone is listed');
    assert.equal(cycle.status, 'done');
    assert.equal(cycle.date, '2026-11-11');
    assert.equal(whenText(parseWhen(cycle.date), { approxStart: isApproximate(cycle) }), 'Wed Nov 11');
    assert.equal(groupByEpoch(events, mainnetEpochs).find((g) => g.events.some((e) => e.id === cycle.id)).id, 'epoch-5');
    // after the billing change of the same morning, before epoch 5's claims
    const ids = events.map((e) => e.id);
    assert.equal(ids.indexOf(cycle.id), ids.indexOf('intra-traffic-billing-planned') + 1);
    assert.equal(cycle.key, undefined);
    // the miner guide's rule for SN25 rewards, and the notice's full text, which is on sn's main branch
    const fullText = 'https://github.com/urfoundation/sn/blob/main/mainnet/notices/2026-11-11-pro-data-per-cycle.md';
    assert.deepEqual(cycle.sources, [
        { label: 'How rewards are counted, in the miner guide', kind: 'doc', ref: '/docs/miner/rewards#how-rewards-are-counted' },
        { label: 'The full notice in the sn repo', kind: 'doc', ref: fullText },
    ]);
    assert.equal(cycle.title, "Pro data by cycle");
    assert.match(cycle.detail, /^From the network operator's server release of November 11, a Pro network gets its full monthly data on its own monthly cycle, counted from the day its subscription started or last renewed, and each cycle's grant carries that cycle's share of the subscription's revenue\. /);
    // the subsidy counts a balance's revenue only for the settled traffic it funded, and the period's own
    // balance now holds no data, so the period's revenue counts once, through its cycle grants
    assert.match(cycle.detail, / The network operator's provider subsidy counts that revenue once, as the traffic the grant funds is settled\. /);
    // before: the 600 GiB credit carried the period's full revenue and the monthly grant a share of it, and a
    // Play renewal's window starts at the subscription's first start, which spread one period's revenue thin
    assert.match(cycle.detail, / Before, a paid period's revenue could count twice, in full through its 600 GiB credit and again as a share through the monthly grant on the 1st, and a long-running Google Play subscription counted only a share spread over the months since it began\. /);
    // the SN25 pool weighs completed work only (server model/st_provider_usage.go), as the miner guide says
    assert.match(cycle.detail, / SN25 pool rewards are counted as before: the pool is split by completed usage, and subscription payments are not an input\. /);
    const rewards = fs.readFileSync(path.join(__dirname, '../../docs/miner/rewards.md'), 'utf8');
    assert.match(rewards, /^## How rewards are counted$/m);
    assert.match(rewards, /\*\*Paid and free traffic of the same size earn the same credit\.\*\* Account balances, reservations, subscription payments and unfinished contracts are not proof of work\./);
    // past the provider earning cutoff, the subsidy only weighs the operator block points
    // (server model/operator_block_points.go); the cutoff is the timeline's own first milestone
    assert.match(cycle.detail, / For traffic since the October 6 cutoff, the provider subsidy pays no USDC and only counts toward the weekly points the network operator awards\. /);
    assert.equal(events.find((e) => e.id === 'provider-earnings-move-to-sn25').date, '2026-10-06T00:00:00Z');
    // the cutover: a network holding the calendar grant of November 1 starts its chain when that grant's month ends
    assert.match(cycle.detail, / A Pro network that holds the November 1 grant gets its first cycle grant on December 1 at 00:00 UTC, and nothing granted before the release changes\. Customers pay the same\.$/);
    // it does not say the release has rolled out, and it publishes no subsidy setting or wider plan
    assert.doesNotMatch(`${cycle.title} ${cycle.detail}`, /\bnow\b|\blive\b|since November 11|remov|\$\s?\d|\d\s?%|\bfifth\b/i);

    // the notice, one of those at the top (their order is the next test's)
    assert.equal(new Set(mainnetNotices.map((n) => n.id)).size, mainnetNotices.length);
    for (const notice of mainnetNotices) {
        // a notice may also have a table, after its paragraphs, and links its paragraphs name (their own tests, above)
        assert.deepEqual(Object.keys(notice).filter((key) => key !== 'table' && key !== 'links').sort(), ['date', 'id', 'link', 'paragraphs', 'title'], `${notice.id}: fields`);
        assert.match(notice.id, /^notice(?:-[a-z0-9]+)*$/, `${notice.id}: a slug that starts with notice`);
        assert.ok(!ids.includes(notice.id), `${notice.id}: a milestone's id`);
    }
    const notice = mainnetNotices.find((n) => n.id === 'notice-pro-grant-cycle');
    assert.ok(notice, 'the notice is listed');
    // dated the day of the release
    assert.equal(notice.date, 'November 11, 2026');
    assert.equal(notice.title, "Pro data moves to each network's own cycle. SN25 rewards are counted as before.");
    const [what, sn25, subsidy, effect, when] = notice.paragraphs;
    assert.equal(notice.paragraphs.length, 5);
    assert.match(what, /^With the network operator's server release of November 11, a Pro network gets its full monthly data on its own monthly cycle, counted from the day its subscription started or last renewed, instead of on the 1st of the month\. /);
    assert.match(what, / a payment no longer adds a separate 600 GiB credit\.$/);
    assert.equal(sn25, 'SN25 pool rewards are counted as before. Each operator\'s pool is split by completed usage, and subscription payments are not an input to it.');
    assert.match(subsidy, /^What changes is the subscription revenue counted by the network operator's provider subsidy, which for traffic since the October 6 cutoff pays no USDC and only counts toward the weekly points the network operator awards\. /);
    assert.match(subsidy, / From the release, each period's revenue counts once, through its cycle grants\.$/);
    // for providers: less where revenue counted twice, more for long-running Play, on each network's own cycle;
    // a period credited inside a running cycle adds its revenue only to the cycles after it
    assert.match(effect, /^So the subsidy counts less where revenue counted twice, as in a new subscription's first month, and more for long-running Google Play subscriptions\. /);
    assert.match(effect, / Its timing follows each network's own cycle rather than the 1st\. /);
    assert.match(effect, / A payment credited during a running cycle, such as a second subscription, adds its revenue to the cycles after it, and the part that overlaps the running cycle is not counted\.$/);
    // the milestone's cutover, in the same words
    assert.match(when, /^Nothing granted before the release changes\. A Pro network that holds the November 1 grant gets its first cycle grant on December 1 at 00:00 UTC, when that grant's month ends\. /);
    assert.match(when, / Customers pay the same, and there is nothing you need to do\.$/);
    assert.doesNotMatch(`${notice.title} ${notice.paragraphs.join(' ')}`, /\bnow\b|\blive\b|since November 11|remov|\$\s?\d|\d\s?%|\bfifth\b/i);
    // its full text is in the sn repo (sn 943d77a9, on its main branch), so the notice links to it, as the
    // milestone does
    assert.deepEqual(notice.link, { label: 'Read the full notice', href: fullText });
});

test('the extenders\' share on the contracts they can relay: a milestone and a notice, with SN25 rewards still split by completed usage', () => {
    // the network operator's server change of November 11 (server a83f0883c, the merge of
    // fix/extender-attribution-1111: model contractExtenderInsertSql and network_extender_address_cache.go),
    // rolled out with its server release of November 12: done, and dated by that rollout, to the day
    const share = events.find((e) => e.id === 'extender-relay-share');
    assert.ok(share, 'the milestone is listed');
    assert.equal(share.status, 'done');
    assert.equal(share.approximate, undefined);
    assert.equal(isApproximate(share), false);
    assert.equal(share.date, '2026-11-12');
    assert.equal(whenText(parseWhen(share.date), { approxStart: isApproximate(share) }), 'Thu Nov 12');
    assert.equal(groupByEpoch(events, mainnetEpochs).find((g) => g.events.some((e) => e.id === share.id)).id, 'epoch-5');
    // after the milestones of November 11, the last of them Gamma's, before epoch 5's claims
    const ids = events.map((e) => e.id);
    assert.equal(ids.indexOf(share.id), ids.indexOf('sn25-gamma-payments') + 1);
    assert.equal(ids.indexOf('sn25-gamma-payments'), ids.indexOf('pro-grant-per-cycle') + 1);
    assert.equal(share.key, undefined);
    // the notice's full text, dated the day of the rollout (sn mainnet/notices, on its main branch)
    const fullText = 'https://github.com/urfoundation/sn/blob/main/mainnet/notices/2026-11-12-extender-relay-share.md';
    assert.deepEqual(share.sources, [{ label: 'The full notice in the sn repo', kind: 'doc', ref: fullText }]);
    assert.equal(share.title, 'Extenders earn their share only on contracts they can relay');
    // the subnet owner's rule of November 11: an extender is one of a contract's n hops only where it relays
    assert.match(share.detail, /^From the network operator's server release of November 12, an extender is one of a contract's hops, and earns its share of the contract's usage, only when it can have relayed the contract, as the subnet owner decided on November 11\. /);
    // the three tags that relay nothing: the extender's own client, its own network's, and a public
    // provider's, which dials the platform directly (connect EXTENDER.md J4)
    assert.match(share.detail, / three kinds come from that address without being relayed: the extender host's own connection, other devices of the extender's own network that share its address, and providers of other networks that share it while providing publicly, which always connect to the platform directly\. /);
    assert.match(share.detail, / These no longer make the extender a hop, so their providers are credited the whole of their contracts' usage, where an extender was credited a share of it\. /);
    // the ipv6 /64, as the camouflage report already decides a relay
    assert.match(share.detail, / A connection from another address of an extender's IPv6 \/64, which hosts commonly send from, now counts as relayed by it\. /);
    assert.match(share.detail, / Contracts created before the release keep their hops, and SN25 pool rewards are still split by completed usage\.$/);
    // it names the release by its day, no longer as one still to come, and it gives no figure
    assert.doesNotMatch(`${share.title} ${share.detail}`, /\bnext (?:server )?release\b|\d\s?%|\$\s?\d|\bGB\b/i);

    const notice = mainnetNotices.find((n) => n.id === 'notice-extender-relay-share');
    assert.ok(notice, 'the notice is listed');
    // dated the day of the rollout, as the milestone is
    assert.equal(notice.date, 'November 12, 2026');
    assert.equal(notice.title, "Extenders earn their share only on contracts they can relay. Providers on an extender's address are credited in full.");
    assert.equal(notice.paragraphs.length, 5);
    const [rule, tags, effect, prefix, sn25] = notice.paragraphs;
    assert.match(rule, /^From the network operator's server release of November 12, an extender is one of a contract's hops, and earns its share of the contract's usage, only when it can have relayed the contract\. /);
    assert.match(rule, / a contract that comes through an extender counts the extender as one of its n hops, each credited 1\/n of the usage\.$/);
    assert.match(tags, /^The network operator counts a connection as relayed when it comes from an extender's address\. /);
    assert.match(tags, / the extender host's own connection, other devices of the extender's own network that share its address, and providers of other networks that share its address while providing publicly, since a public provider always connects to the platform directly\.$/);
    // who is credited what: the provider in full where a tag relayed nothing; a network's own total unchanged
    assert.match(effect, /^So a provider of another network on an extender's address is credited the whole of its contracts' usage, where the extender's network was credited a share of it, usually half\. /);
    assert.match(effect, / So is a provider serving a device that connects from an extender of the device's own network, where the device's own network was credited a share\. /);
    assert.match(effect, / Within one network, a fleet's providers on its own extender's address are credited the usage they serve, and the network's total is unchanged\. An extender host's own contracts are unchanged\.$/);
    assert.match(prefix, /^One kind of relay counts that did not: a connection from another address of an extender's IPv6 \/64\. /);
    assert.match(prefix, / On those contracts the extender is now one of the hops, beside the provider\.$/);
    assert.match(sn25, /^SN25 pool rewards are still split by completed usage, and the network operator's provider subsidy, which for traffic since the October 6 cutoff only counts toward the weekly points it awards, follows the same hops\. /);
    assert.match(sn25, / Contracts created before the release keep their hops\. There is nothing you need to do\.$/);
    assert.doesNotMatch(`${notice.title} ${notice.paragraphs.join(' ')}`, /\bnext (?:server )?release\b|\d\s?%|\$\s?\d|\bGB\b/i);
    // its full text is in the sn repo, as the milestone's is
    assert.deepEqual(notice.link, { label: 'Read the full notice', href: fullText });
});

test('the extender pool from epoch 9: a notice beside its milestone, updated on December 3, with the rule, who counts, what is published and the signed entry', () => {
    // the sn whitepaper's §8.6, approved on November 10, with Q7 of November 11; the notice's full text is in the
    // sn repo (mainnet/notices/2026-11-12-extender-pool.md), on its main branch since November 12. Posted for a start
    // with epoch 8, it starts with epoch 9 (the notice of December 1): its update of December 3, first, says so, and
    // the rest stays the dated record it is
    const epoch8 = mainnetEpochs.find((e) => e.number === 8);
    const pool = events.find((e) => e.id === 'extender-pool-epoch-8');
    const notice = mainnetNotices.find((n) => n.id === 'notice-extender-pool');
    assert.ok(notice, 'the notice is listed');
    assert.equal(notice.date, 'November 12, 2026');
    assert.equal(notice.title, 'The extender pool starts with epoch 9. Bytes served within one network count for extenders, not providers.');
    assert.equal(notice.paragraphs.length, 6);
    const [update, rule, split, who, published, entry] = notice.paragraphs;
    // the update: the start at the milestone's block and time, epoch 8's last block's successor
    assert.equal(update, 'Update, December 3: the extender pool starts with epoch 9, at block 9,650,428, due on December 4 at 18:33 UTC, and not with epoch 8. Where this notice gives epoch 8 as the start, read epoch 9.');
    assert.ok(update.includes(` at block ${thousands(epoch8.end.block)}, `));
    // the update kept the time projected on December 3; the block came two minutes later, and the milestone has its time
    assert.equal(pool.date, '2026-12-04T18:35:24Z');
    assert.ok(update.includes(' due on December 4 at 18:33 UTC, '));
    // as posted on November 12
    assert.ok(rule.startsWith("From epoch 8, which starts at block 9,600,028 around November 27, 18:25 UTC, the part of each contract's usage that no provider earns counts for extenders instead, "));
    // the same-network rule: a hop on the origin's network earns no share, free or paid, and only its share moves
    assert.match(rule, / A provider, intermediary or extender on the network of the device that opened a contract is no longer credited its share of that contract, on the free plan or a paid one: the share goes to the extender pool, and the contract's other hops keep theirs\. /);
    // platform endpoints are sidecar's edges, which have not shipped, so epoch 8's pool is same-network traffic
    assert.match(rule, / sidecar has not shipped, so until it does, the pool's bytes come from same-network traffic alone\. /);
    assert.match(rule, / Same-network credit earned before epoch 8 is kept\.$/);
    // funded traffic only, never measurement; units, then extenders; the cap; an empty set drops the bytes; Q7
    assert.match(split, /^Only contracts that a data balance funded count, on the free plan or a paid one, and never the network operator's own measurement and test traffic, which keeps paying the providers that carry it\. /);
    assert.match(split, / half of the pool's bytes is spread evenly over each \/29 IPv4 or \/48 IPv6 block that holds an eligible extender, then evenly over the extenders in it, /);
    // the other half by relay bytes (the subnet owner's decision of November 16, sn WHITEPAPER.md §8.6.8, decision 17)
    assert.match(split, / and the other half goes to the eligible extenders in proportion to the bytes each relayed in the epoch, as the subnet owner decided on November 16; with none that relayed, all of it goes by block\. /);
    assert.match(split, / so extenders take at most half of a pool\. With no eligible extender, the bytes are dropped\. /);
    assert.match(split, / keeps its own share of it, as one of the contract's n hops, unless it is on the network of the device that opened the contract\.$/);
    // who counts: E1, E4, E5, then E3
    assert.match(who, /^An extender counts when, at the end of the epoch, it is in the active pool, with at least one address that passes the network operator's five-minute challenge; /);
    assert.match(who, / it has a payout wallet and is not bound to a top-level miner's fleet; and it is not on one of the network operator's own networks\. /);
    assert.match(who, / Records that share a provider client, an IPv4 address or an IPv6 \/64 count once\.$/);
    // what is published: the header's component, never an address, statement v2, and the shadow runs
    assert.match(published, /^From epoch 8, each epoch's ledger header lists the pool's bytes, the census of the network operator's extenders, by keyed \/29 or \/48 prefix hash and never by address, the bytes each relayed, and their shares, /);
    assert.match(published, / the epoch's usage statement, version 2, adds the pool's two parts, its weight after the cap and the contracts and payer networks behind it\. /);
    assert.match(published, / Epochs 6 and 7 run in shadow first: after each, the operator publishes an unsigned report of what the pool would have paid, which the validator's checks run on and which is never paid\.$/);
    // the signed entry, beside capture the flag's, where the milestone links it
    assert.match(entry, /^The subnet owner signs the amendment entry that starts the pool during epoch 7, beside capture the flag's, and it takes effect once it is published at ur\.xyz\/amendments\.yml before epoch 8 starts\. /);
    assert.equal(pool.sources.find((s) => s.label === 'Signed amendment entry').ref, 'https://ur.xyz/amendments.yml');
    assert.match(entry, / Rewards are paid in alpha, whose value changes and can fall\. /);
    assert.match(entry, / claimed with its pool account, in the same claim flow\. There is nothing you need to do\.$/);
    // its full text is on sn's main branch, so the notice links it, as the other notices link theirs (NOTICES, src/data/mainnet.js)
    assert.deepEqual(notice.link, { label: 'Read the full notice', href: 'https://github.com/urfoundation/sn/blob/main/mainnet/notices/2026-11-12-extender-pool.md' });
    // plain words and no earnings promises, as for capture the flag
    const avoid = /guarantee|risk-free|\breturns?\b|\byield|\bAPY\b|lottery|jackpot|\bbet\b|invest|passive income|get rich|easy money|financial freedom|quit your job|\bjobs?\b|hiring|salary|wage|\$\s?\d/i;
    for (const words of [`${notice.title} ${notice.paragraphs.join(' ')}`, `${pool.title} ${pool.detail}`]) assert.doesNotMatch(words, avoid);
});

test('providers without UDP or IPv6: live since the app releases of November 19, a milestone and a notice with its update, with SN25 rewards counted as before', () => {
    // the network operator's FP2-PROTOCOL.md (server), D11.7: a /mainnet note for the change, posted on November 13
    // (owner, 2026-11-13) while it rolls out: its code is merged, and it takes effect with the network operator's
    // next server release and the next app releases, so its paragraphs say it is rolling out. It went live
    // with the app releases of November 19, and the milestone and the notice's update say so
    const milestone = events.find((e) => e.id === 'providers-without-udp-or-ipv6');
    assert.ok(milestone, 'the milestone is listed');
    assert.equal(milestone.status, 'done');
    assert.equal(milestone.approximate, undefined);
    assert.equal(milestone.date, '2026-11-19');
    assert.equal(whenText(parseWhen(milestone.date), { approxStart: isApproximate(milestone) }), 'Thu Nov 19');
    assert.equal(milestone.key, undefined);
    // the full text in the sn repo is named by the day the note was posted
    const fullText = 'https://github.com/urfoundation/sn/blob/main/mainnet/notices/2026-11-13-providers-without-udp-or-ipv6.md';
    assert.deepEqual(milestone.sources, [{ label: 'The full notice in the sn repo', kind: 'doc', ref: fullText }]);
    assert.equal(milestone.title, 'Providers without UDP or IPv6 are offered for the traffic they carry');
    assert.ok(milestone.detail.startsWith("From the app releases of November 19, clients are offered a provider whose quality-probe checks failed only over HTTP/3 (UDP) for TCP traffic, and one whose checks failed only over IPv6 for IPv4 traffic. "));
    // the providers the hard UDP gate kept out (FP2-PROTOCOL.md §1), with no count of ours
    assert.match(milestone.detail, / Before, such a provider failed its checks, and clients were offered it rarely, if at all, even for the traffic it carries\. /);
    // compatible placement (§7.2), the limited window and its merged races (§7.4-7.5), overflow (§6.3)
    assert.match(milestone.detail, / Clients never send UDP to a provider that does not carry it\. /);
    assert.match(milestone.detail, / Each app keeps a few of these providers beside its usual ones and races them for the TCP connections they can carry, and turns to them where a location has too few providers that carry UDP\. /);
    // old clients keep the hard gate (§5.4)
    assert.match(milestone.detail, / Apps from before these releases keep the old selection\. /);
    // §1 non-goals: SN25 reads no URL outcome (qualityprobe/H3.md, "SN25")
    assert.match(milestone.detail, / SN25 scoring, weights and payouts read none of the quality probe's checks and did not change: pool rewards are still split by completed usage, so these providers earn more only through the traffic they carry\.$/);
    // in date order: after Top 200 binding, of November 17, and before the proxy-slot rule of the same day
    const ids = events.map((e) => e.id);
    assert.equal(ids.indexOf(milestone.id), ids.indexOf('top200-binding-open') + 1);
    assert.equal(ids.indexOf(milestone.id) + 1, ids.indexOf('proxy-slots-no-unit'));

    const notice = mainnetNotices.find((n) => n.id === 'notice-providers-without-udp-or-ipv6');
    assert.ok(notice, 'the notice is listed');
    // posted on November 13, before the releases
    assert.equal(notice.date, 'November 13, 2026');
    assert.equal(noticeDay(notice), Date.UTC(2026, 10, 13));
    assert.equal(notice.title, 'Providers without UDP or IPv6 are offered for the traffic they carry. SN25 rewards are counted as before.');
    assert.equal(notice.paragraphs.length, 6);
    const [today, change, evidence, sn25, status, update] = notice.paragraphs;
    assert.match(today, /^The network operator's quality probe loads test sites through every provider over HTTPS \(TCP\), over HTTP\/3 \(QUIC, which runs over UDP\) where a site serves it, and over IPv6 where a provider's connections prove it\. A check passes only when every load passes\. /);
    assert.match(today, / So a provider that carries no UDP, or whose IPv6 fails, fails its checks, and clients are offered it rarely, if at all, even for the traffic it carries\. On November 12, about 20,700 providers failed their checks only because of their HTTP\/3 loads\.$/);
    assert.ok(change.startsWith("A change that offers these providers for the traffic they carry is rolling out with the network operator's next server release and the next app releases. With both, clients are offered a provider whose checks failed only over HTTP/3 (UDP) for TCP traffic, and one whose checks failed only over IPv6 for IPv4 traffic. Clients never send UDP to a provider that does not carry it. "));
    assert.match(change, / Each app keeps a few of these providers beside its usual ones, and they join the race for every TCP connection they can carry\. The apps also turn to them where a location has too few providers that carry UDP\.$/);
    // no negative evidence means capable (D7.4), and labels follow the 8-hour window (§3.5)
    assert.match(evidence, /^Only failed checks count against a provider: one with no failed check over UDP or IPv6 is offered for both, as before, and one that regains UDP or IPv6 is offered for it again within 8 hours\. /);
    assert.match(evidence, / The network operator's hosted proxies take the same change with their next release, and apps from before these releases keep the old selection\.$/);
    assert.match(sn25, /^SN25 scoring, weights and payouts read none of the quality probe's checks, and none of it changes: pool rewards are still split by completed usage\. /);
    // the provider status's reason (D11.6, §5.5) comes with the same releases, and there is nothing to do
    assert.match(status, /^With the same releases, a provider's status in the apps says how many of its checks failed only over HTTP\/3 \(UDP\), or only over IPv6, and what it is offered for\. There is nothing you need to do\. /);
    assert.equal(update, 'Update, December 30: the change is live. Clients on the app releases of November 19 or later are offered these providers for the traffic they carry. Older apps keep the old selection.');
    // the published paragraphs never say it is live, and nothing gives a figure of a reward
    const words = [milestone.title, milestone.detail, notice.title, ...notice.paragraphs].join(' ');
    assert.doesNotMatch(notice.paragraphs.slice(0, 5).join(' '), /\blive\b|\breleases? of November\b/i);
    assert.doesNotMatch(words, /\d\s?%|\$\s?\d|\bGB\b|\d\s?α|\balpha\b/i);
    // its full text is in the sn repo, as the milestone's is
    assert.deepEqual(notice.link, { label: 'Read the full notice', href: fullText });
});

test('extenders reached only over WebRTC: live since the server release of November 17, a milestone and a notice with its update, with SN25 rewards still split by completed usage', () => {
    // the network operator's server change of November 16 (server ff4b49d56, the merge 6bef7cf29 of
    // fix/extender-signaled-relay-tag-1116: model contractExtenderInsertSql), which the release of November 16
    // does not carry: the notice is worded to be true from the first server release after it, of November 17,
    // and the milestone and the notice's update name that release
    const milestone = events.find((e) => e.id === 'extender-webrtc-relay-share');
    assert.ok(milestone, 'the milestone is listed');
    assert.equal(milestone.status, 'done');
    assert.equal(milestone.approximate, undefined);
    assert.equal(milestone.date, '2026-11-17');
    assert.equal(whenText(parseWhen(milestone.date), { approxStart: isApproximate(milestone) }), 'Tue Nov 17');
    assert.equal(groupByEpoch(events, mainnetEpochs).find((g) => g.events.some((e) => e.id === milestone.id)).id, 'epoch-6');
    assert.equal(milestone.key, undefined);
    // in date order: after epoch 5's claims, before capture the flag's presence sampling
    const ids = events.map((e) => e.id);
    assert.equal(ids.indexOf(milestone.id), ids.indexOf('epoch-5-claims-with-recovery') + 1);
    assert.equal(ids.indexOf(milestone.id) + 1, ids.indexOf('top200-binding-open'));
    // the full text in the sn repo, on its main branch (sn 5236bf40), named by the day the note was posted
    const fullText = 'https://github.com/urfoundation/sn/blob/main/mainnet/notices/2026-11-16-webrtc-extender-relay-share.md';
    assert.deepEqual(milestone.sources, [{ label: 'The full notice in the sn repo', kind: 'doc', ref: fullText }]);
    assert.equal(milestone.title, 'Extenders reached only over WebRTC earn their share only on contracts they relay');
    assert.ok(milestone.detail.startsWith("From the network operator's server release of November 17, an extender that can be reached only over WebRTC is one of a contract's hops, and earns its share of the contract's usage, only when the contract's device also holds a connection to the platform that does not come through that extender. "));
    // why the rule holds: the WebRTC carrier signals through the dialer's own connection (connect EXTENDER.md S8)
    assert.match(milestone.detail, / A device reaches such an extender only by signaling it through its own connection to the platform, so every device it relays holds one, while a device behind the same router or carrier-grade NAT connects directly from the address it shares with the extender and holds none\. /);
    assert.match(milestone.detail, / Those devices no longer make the extender a hop, so their providers are credited the whole of their contracts' usage, where the extender was credited a share of it\. /);
    // the case that was measured on Main on November 16
    assert.match(milestone.detail, / On November 16, one such extender was a hop on every contract of 84 devices of two other networks behind its address\. /);
    assert.match(milestone.detail, / Extenders that can be reached over TCP, QUIC or DNS are judged as before, contracts created before the release keep their hops, and SN25 pool rewards are still split by completed usage\.$/);

    const notice = mainnetNotices.find((n) => n.id === 'notice-extender-webrtc-relay-share');
    assert.ok(notice, 'the notice is listed');
    // posted the day before the release
    assert.equal(notice.date, 'November 16, 2026');
    assert.equal(noticeDay(notice), Date.UTC(2026, 10, 16));
    assert.equal(notice.title, 'Extenders reached only over WebRTC earn their share only on contracts they relay. Devices that share their address are not relayed.');
    assert.equal(notice.paragraphs.length, 6);
    const [rule, why, effect, unchanged, sn25, update] = notice.paragraphs;
    assert.ok(rule.startsWith("From the network operator's first server release after November 16, an extender that can be reached only over WebRTC is one of a contract's hops, and earns its share of the contract's usage, only when the contract's device also holds a connection to the platform that does not come through that extender. "));
    assert.match(rule, / This follows the subnet owner's rule of November 11: only contracts actually relayed through an extender earn its share\.$/);
    assert.match(why, /^WebRTC lets a host behind a home router or a carrier-grade NAT relay\. A device reaches such an extender only by signaling it through the device's own connection to the platform, /);
    assert.match(why, / A device behind the same router or NAT as the extender holds none: it connects to the platform directly, from the address it shares with the extender\.$/);
    assert.match(effect, /^So such a device no longer makes the extender a hop, and its provider is credited the whole of the contract's usage, where the extender was credited a share of it, usually half\. /);
    assert.match(effect, / On November 16, one such extender was a hop on every contract of 84 devices of two other networks behind its address, none of which held a connection anywhere else\. /);
    assert.match(effect, / A device the extender relays keeps it as one of its contracts' hops, as before\.$/);
    assert.equal(unchanged, 'Extenders that can be reached over TCP, QUIC or DNS are judged as before. Contracts created before the release keep their hops.');
    assert.match(sn25, /^SN25 pool rewards are still split by completed usage, /);
    assert.match(sn25, / There is nothing you need to do\.$/);
    assert.equal(update, "Update, December 30: the change has been live since the network operator's server release of November 17. Contracts created before that release keep their hops.");
    // the published paragraphs never say it is live, and nothing gives a figure of a reward
    const words = [milestone.title, milestone.detail, notice.title, ...notice.paragraphs].join(' ');
    assert.doesNotMatch(notice.paragraphs.slice(0, 5).join(' '), /\blive\b|\breleases? of November\b/i);
    assert.doesNotMatch(words, /\d\s?%|\$\s?\d|\bGB\b|\bMB\b|\d\s?α|\balpha\b/i);
    // its full text is in the sn repo, as the milestone's is
    assert.deepEqual(notice.link, { label: 'Read the full notice', href: fullText });
});

test('the notices at the top run newest first, by the day each was posted', () => {
    // the page shows mainnetNotices in order (components/pages/Mainnet.jsx): the fleet document for runtimes
    // 604, 607 and 608, of January 1, 2027, then capture the flag's start with epoch 13,
    // of December 31, 2026, then the fleet document for runtimes 604 and 607, of December 31 too, then the one for
    // runtime 604, of December 30, then the validator build that
    // runtime 602 and epoch 12 need, of December 25, then the latency split of shared subnets, of
    // December 21, then the validator upgrade by December 22 for
    // settlement amendment version 4 from epoch 12, of December 15, then epoch 10 without pool weight, at zero
    // price as a bridge and made up, of December 14, then epoch 9's missed settlement root, of
    // December 11, then the epoch 8 late-binding window's validator release and a window device's pool share, of
    // December 7, then the demand deposits and payouts of epochs
    // 7 to 9, of December 5, then epoch 7's missed root and epoch 8 at
    // zero price as a bridge, of December 1, then Top 200 bindings that land by November
    // 29 counting for epoch 8, of November 27, then proxy slots counting like any other provider again, of
    // November 21, then Top 200 binding, of November 17, then the share of extenders reached
    // only over WebRTC, of November 16, then the providers without UDP or IPv6, of November 13, then the extender
    // pool and the extenders' share, both of November 12, then capture the flag and Pro data, both of November 11,
    // the later-posted first, then epoch 3's of October 31. The data lists them in the order they were posted, the
    // other way round, so this order is the sort's. The notice of November 19, that a proxy slot showed no unit,
    // came off the top when it was withdrawn on November 21; its milestone keeps the record
    assert.deepEqual(mainnetNotices.map((n) => [n.id, n.date]), [
        ['notice-fleet-document-runtimes-604-607-608', 'January 1, 2027'],
        ['notice-capture-the-flag-starts', `${dayText(POSTED)}, ${POSTED.getUTCFullYear()}`],
        ['notice-fleet-document-runtimes-604-607', 'December 31, 2026'],
        ['notice-fleet-document-runtime-604', 'December 30, 2026'],
        ['notice-validator-build-runtime-602', 'December 25, 2026'],
        ['notice-subnet-latency-split', 'December 21, 2026'],
        ['notice-validator-upgrade-v4', 'December 15, 2026'],
        ['notice-epoch-10-zero-price', 'December 14, 2026'],
        ['notice-epoch-9-root-missed', 'December 11, 2026'],
        ['notice-epoch-8-late-binding-release', 'December 7, 2026'],
        ['notice-epochs-7-9-payouts', 'December 5, 2026'],
        ['notice-epoch-7-root-epoch-8-zero-price', 'December 1, 2026'],
        ['notice-epoch-8-late-binding', 'November 27, 2026'],
        ['notice-proxy-slots-count-again', 'November 21, 2026'],
        ['notice-top200-binding-open', 'November 17, 2026'],
        ['notice-extender-webrtc-relay-share', 'November 16, 2026'],
        ['notice-providers-without-udp-or-ipv6', 'November 13, 2026'],
        ['notice-extender-pool', 'November 12, 2026'],
        ['notice-extender-relay-share', 'November 12, 2026'],
        ['notice-capture-the-flag', 'November 11, 2026'],
        ['notice-pro-grant-cycle', 'November 11, 2026'],
        ['notice', 'October 31, 2026'],
    ]);
    const days = mainnetNotices.map(noticeDay);
    assert.ok(days.every(Number.isFinite), 'every notice has a readable date');
    days.slice(1).forEach((day, i) => assert.ok(day <= days[i], `${mainnetNotices[i + 1].id} is newer than ${mainnetNotices[i].id}, above it`));
    // listed in posting order, they come out as the page shows them; listed in any other order, still by day
    assert.deepEqual(newestFirst([...mainnetNotices].reverse()), mainnetNotices);
    for (let turn = 1; turn < mainnetNotices.length; turn += 1) {
        const listed = [...mainnetNotices.slice(turn), ...mainnetNotices.slice(0, turn)];
        assert.deepEqual(newestFirst(listed).map(noticeDay), days, `rotated by ${turn}`);
    }
    // within a day the later-listed, the later-posted, comes first; the list itself is left as it was
    const posted = (id, date) => ({ id, date });
    const listed = [posted('a', 'October 31, 2026'), posted('b', 'November 11, 2026'), posted('c', 'November 2, 2026'), posted('d', 'November 11, 2026'), posted('e', 'December 1, 2026')];
    assert.deepEqual(newestFirst(listed).map((n) => n.id), ['e', 'd', 'b', 'c', 'a']);
    assert.deepEqual(listed.map((n) => n.id), ['a', 'b', 'c', 'd', 'e']);
    // a date that is not a real day written as "November 11, 2026" stops the build instead of taking a place
    assert.equal(noticeDay(posted('x', 'November 11, 2026')), Date.UTC(2026, 10, 11));
    for (const date of ['Nov 11, 2026', 'november 11, 2026', '2026-11-11', 'November 31, 2026', 'November 011, 2026', '11 November 2026', '']) {
        assert.ok(Number.isNaN(noticeDay(posted('x', date))), `"${date}" should not read`);
        assert.throws(() => newestFirst([posted('x', date)]), /is not a day such as "November 11, 2026"/, `"${date}"`);
    }
    // with seven notices at the top, the milestones and the box name the one they point to
    const pointers = [...events.map((e) => e.detail), ...mainnetActions.steps.map((s) => s.detail)];
    for (const text of pointers) assert.doesNotMatch(text, /\bthe notice at the top\b/);
    assert.equal(pointers.filter((text) => text.includes('the epoch 3 notice at the top')).length, 7);
});

test('capture the flag is postponed: a milestone of December 1, and the notice of November 11 with its update of December 3', () => {
    // the notice of December 1 (sn mainnet/notices/2026-12-01-epoch-7-root-and-epoch-8-zero-price.md, "Correction"):
    // capture the flag does not start with epoch 8 or 9, and its first epoch will be announced once its pool is
    // registered on chain. The five milestones of its deployment for epoch 8 (presence sampling, the pool's
    // registration, the start, the first draw and the first claims) were a plan, and are gone; one milestone, dated
    // the day of that notice, says so
    const fullText = 'https://github.com/urfoundation/sn/blob/main/mainnet/notices/2026-12-01-epoch-7-root-and-epoch-8-zero-price.md';
    const ids = events.map((e) => e.id);
    // the milestone keeps the id of the start it replaces, so a link to that start (the sn notice of November 11 links
    // /mainnet#capture-the-flag-epoch-8) lands on the postponement
    assert.deepEqual(ids.filter((id) => id.startsWith('capture-the-flag')), ['capture-the-flag-epoch-8', 'capture-the-flag-pool-registered', 'capture-the-flag-starts']);
    const postponed = events.find((e) => e.id === 'capture-the-flag-epoch-8');
    assert.equal(postponed.status, 'done');
    assert.equal(postponed.date, '2026-12-01');
    assert.equal(postponed.approximate, undefined);
    assert.equal(postponed.key, undefined);
    assert.equal(whenText(parseWhen(postponed.date), { approxStart: isApproximate(postponed) }), 'Tue Dec 1');
    assert.equal(postponed.title, 'Capture the flag postponed');
    assert.equal(postponed.detail, 'Capture the flag does not start with epoch 8, as earlier notices said, or with epoch 9. Its first epoch will be announced once its pool is registered on chain.');
    assert.deepEqual(postponed.sources, [
        { label: 'The full notice in the sn repo', kind: 'doc', ref: fullText },
        { label: 'The design, CAPTURETHEFLAG.md', kind: 'doc', ref: 'https://github.com/urfoundation/sn/blob/main/CAPTURETHEFLAG.md' },
    ]);
    // in date order, in epoch 8: after the zero price of the same day, before the compensation in the vault
    assert.equal(ids.indexOf(postponed.id), ids.indexOf('epoch-8-zero-price') + 1);
    assert.equal(ids.indexOf(postponed.id) + 1, ids.indexOf('compensation-in-v2-vault'));
    assert.equal(groupByEpoch(events, mainnetEpochs).find((g) => g.events.some((e) => e.id === postponed.id)).id, 'epoch-8');
    // the notice of December 1 says it in the owner's words
    const december1 = mainnetNotices.find((n) => n.id === 'notice-epoch-7-root-epoch-8-zero-price');
    assert.ok(december1.paragraphs.includes('Correction: the extender pool (WHITEPAPER.md §8.6) starts with epoch 9, not epoch 8 as earlier notices said. Capture the flag does not start with epoch 8 or 9: its first epoch will be announced once its pool is registered on chain.'));
    // no epoch is a capture the flag epoch yet: the flag beside an epoch's settlement waits for the first one
    assert.deepEqual(mainnetEpochs.filter((e) => 'captureTheFlag' in e), []);
    assert.equal(mainnetEpochs.find((e) => e.number === 8).summary, 'Zero price as a bridge; its root also pays epoch 7');
    // and no milestone but the two of its start gives capture the flag a start, a draw or claims
    for (const event of events.filter((e) => !['capture-the-flag-pool-registered', 'capture-the-flag-starts'].includes(e.id))) {
        assert.doesNotMatch(`${event.title} ${event.detail}`, /capture the flag (?:starts|pays) |first capture the flag|flag draw|draws? the winners/i, event.id);
    }

    // the notice of November 11, newest at the top of its day, under its update of December 3; the rest is the dated
    // record it is, as posted, with its full text in the sn repo
    const notice = mainnetNotices.find((n) => n.id === 'notice-capture-the-flag');
    assert.equal(notice.date, 'November 11, 2026');
    assert.equal(notice.title, 'Capture the flag: ten slots in every country, beside the provider pool. Its start is postponed.');
    assert.deepEqual(notice.link, { label: 'Read the full notice', href: 'https://github.com/urfoundation/sn/blob/main/mainnet/notices/2026-11-11-capture-the-flag.md' });
    assert.equal(notice.paragraphs.length, 7);
    assert.equal(notice.paragraphs[0], `Update, ${dayText(POSTED)}: capture the flag starts with epoch 13, at block 9,852,028, about ${EPOCH_13.at(0).text} (the notice of ${dayText(POSTED)}). Its draw mixes the drand round with each operator's own secret, and each award is at most 5 α.`);
    assert.equal(notice.paragraphs[1], 'Update, December 3: capture the flag does not start with epoch 8, as earlier notices said, or with epoch 9. Its first epoch will be announced once its pool is registered on chain. The dates below no longer hold.');
    const text = notice.paragraphs.slice(2).join(' ');
    const slots = 249 * (5 + 5);
    assert.ok(text.startsWith('From epoch 8, which starts at block 9,600,028 around November 27, 18:25 UTC, '));
    assert.ok(text.includes(` Each of the 249 ISO 3166-1 countries has ten slots each epoch (one week), five for providers and five for extenders, and every slot is worth the same: the pool's new funding for the epoch divided by ${thousands(slots)}. `));
    assert.match(text, / when it was online, passing its network operator's checks and in that country for at least half of the epoch, and is active at its end\. /);
    // every operator draws its own: each commits its list, as each has its pool (the owner's rule: every operator is part of the protocol)
    assert.match(text, / Each operator commits its list of entries on chain, /);
    // the draw's exact odds (§12.1, item 15)
    assert.match(text, / With five entries or fewer, each wins a slot; with more, each entry's chance is 5 in the number of entries\. /);
    assert.match(text, / Each winner takes its own slot and a fifth of that pot, /);
    // the providers' share was 1,195.84 α in epoch 4: the provider pool takes 9/10 of it while no fleet is weighted, the
    // flag pools 1/10, and the pool 4/10 after
    const share = 119584;
    const alpha = (hundredths) => {
        const h = Math.round(hundredths);
        return `${thousands(Math.floor(h / 100))}.${String(h % 100).padStart(2, '0')} α`;
    };
    assert.ok(text.includes(` In epoch 4 that share was ${alpha(share)}; at that scale the provider pool would get ${alpha(share * 9 / 10)} and capture the flag ${alpha(share / 10)}. Once top-level fleets are weighted, the provider pool gets 4/10. `));
    assert.match(text, / Winners are paid to the payout wallet the provider pool already uses, so there is nothing new to sign\. /);
    // plain words and no earnings promises (sn design/ctf/SEO.md §2.3): the figures are at epoch 4's scale, not a
    // forecast, beside what a reward depends on
    assert.match(text, / These figures are at epoch 4's scale, not a forecast\. Rewards are paid in alpha, whose value changes and can fall, and what a miner receives depends on its uptime, on how many others are eligible in its country and on the network's emission\. /);

    const avoid = /guarantee|risk-free|\breturns?\b|\byield|\bAPY\b|lottery|jackpot|\bbet\b|invest|passive income|get rich|easy money|financial freedom|quit your job|\bjobs?\b|hiring|salary|wage|\$\s?\d/i;
    for (const words of [`${notice.title} ${notice.paragraphs.join(' ')}`, `${postponed.title} ${postponed.detail}`]) {
        assert.doesNotMatch(words, avoid);
    }
});

test('Gamma payments on SN25: done at the block the subnet owner switched them on, as a fact of the subnet', () => {
    // read from the chain (snow's archive, read-only) on November 12: at block 9,483,859, 15:14:12 UTC on November
    // 11, extrinsic 21, the ur-owner multisig's second approval executed the batch that published SN25's first Gamma
    // service (ServiceSet: the owner hotkey, the services document, the spender) and switched on SN25's gamma
    // (SubnetGammaEnabledSet: netuid 25, enabled), the batch mmm BTCPAY.md §18.7 gives. Gamma itself was switched on
    // network-wide on November 9 (GammaEnabled first true at block 9,471,027)
    const gamma = events.find((e) => e.id === 'sn25-gamma-payments');
    assert.equal(gamma.status, 'done');
    assert.equal(gamma.date, '2026-11-11T15:14:12Z');
    assert.equal(whenText(parseWhen(gamma.date), { approxStart: isApproximate(gamma) }), 'Wed Nov 11 · 15:14 UTC');
    assert.equal(groupByEpoch(events, mainnetEpochs).find((g) => g.events.some((e) => e.id === gamma.id)).id, 'epoch-5');
    assert.equal(gamma.title, 'Gamma payments available');
    assert.ok(gamma.detail.startsWith('At block 9,483,859, the subnet owner\'s multisig published the first Gamma service on SN25 and switched on Gamma for SN25, in one call. '));
    assert.match(gamma.detail, / switched on network-wide on November 9, /);
    assert.match(gamma.detail, / Every mint burns SN25 alpha\. /);
    // a fact of the subnet: URnetwork is named only as one place to pay with it, and no operator is "the" one
    assert.match(gamma.detail, / The first is URnetwork's, one place to pay with it: /);
    assert.doesNotMatch(gamma.detail, /the network operator|bringyour/i);
    // the switch-on links its extrinsic, and ur.io's page on paying with Gamma is linked (it answered 200 at 01:06 UTC on
    // November 13)
    const [switchOn, page] = gamma.sources;
    assert.deepEqual(switchOn, { label: "Published and switched on by the subnet owner's multisig, extrinsic 9483859-0021", kind: 'substrate_extrinsic', ref: '9483859-21' });
    assert.equal(sourceLink(switchOn, explorers).href, 'https://taostats.io/extrinsic/9483859-0021');
    assert.deepEqual(page, { label: 'Paying with Gamma, on ur.io', kind: 'doc', ref: 'https://ur.io/gamma' });
    assert.equal(sourceLink(page, explorers).href, 'https://ur.io/gamma');
    assert.deepEqual(sourceRows(gamma.sources, explorers).rows.map(({ link }) => link.href), ['https://taostats.io/extrinsic/9483859-0021', 'https://ur.io/gamma']);
    assert.equal(gamma.key, undefined);
});

test('USDC provider payouts end: done on November 12, after which no USDC payout is sent', () => {
    // the owner closed out USDC on November 12: the unsent USDC payouts were closed and the weekly payout run
    // was turned off; provider earnings are paid through SN25
    const end = events.find((e) => e.id === 'usdc-payouts-end');
    assert.equal(end.status, 'done');
    assert.equal(end.date, '2026-11-12');
    assert.equal(whenText(parseWhen(end.date), { approxStart: isApproximate(end) }), 'Thu Nov 12');
    assert.equal(end.title, 'USDC provider payouts end');
    assert.equal(end.detail, 'Legacy USDC provider payouts have ended, and no further USDC payouts will be sent. Provider earnings are paid through SN25.');
    assert.deepEqual(end.sources, []);
    assert.equal(end.key, undefined);
    // it follows the last weekly USDC batch
    const ids = events.map((e) => e.id);
    assert.ok(ids.indexOf('last-usdc-payout-batch') < ids.indexOf(end.id));
});

test('Top 200 fleet binding is open: a milestone and a notice, with the limits a claim meets and no reward figure', () => {
    // the open-binding runbook's step 13 flips GET /sn/top to binding_open: true; this note is posted once that
    // has rolled out and a binding has worked on mainnet, dated the day binding opened
    const milestone = events.find((e) => e.id === 'top200-binding-open');
    assert.ok(milestone, 'the milestone is listed');
    assert.equal(milestone.status, 'done');
    assert.equal(milestone.date, '2026-11-17');
    assert.equal(milestone.key, undefined);
    const fullText = 'https://github.com/urfoundation/sn/blob/main/mainnet/notices/2026-11-17-top200-binding-open.md';
    assert.deepEqual(milestone.sources, [{ label: 'The full notice in the sn repo', kind: 'doc', ref: fullText }]);
    assert.equal(milestone.title, 'Top 200 fleet binding is open on SN25');
    // the three steps, with the coordinator's limits (policy: maximumBindingValidityEpochs 12, a binding's first
    // epoch after the current one) and the oracle that mirrors a published manifest (sn commitmentoracle)
    assert.ok(milestone.detail.startsWith("A network projected to rank inside SN25's head of 200 top-level seats can claim its spot: register a hotkey on SN25, publish the fleet's manifest from it, which the network operator's commitment oracle mirrors to the coordinator on chain 964, and bind each device for up to 12 epochs, starting after the current epoch. "));
    assert.match(milestone.detail, / a bound device leaves the provider pool while its binding is active\. Nothing changes for a provider that doesn't claim\.$/);
    // in date order: after the WebRTC extenders' share, of the same day, before the providers without UDP or IPv6, of November 19
    const ids = events.map((e) => e.id);
    assert.equal(ids.indexOf(milestone.id), ids.indexOf('extender-webrtc-relay-share') + 1);
    assert.equal(ids.indexOf(milestone.id) + 1, ids.indexOf('providers-without-udp-or-ipv6'));

    const notice = mainnetNotices.find((n) => n.id === 'notice-top200-binding-open');
    assert.ok(notice, 'the notice is listed');
    // posted the day of the milestone, and the full text in the sn repo is named by that day
    assert.equal(notice.date, 'November 17, 2026');
    assert.equal(noticeDay(notice), Date.UTC(2026, 10, 17));
    assert.equal(notice.title, 'Top 200 fleet binding is open on SN25. A network in the head can claim its spot.');
    assert.equal(notice.paragraphs.length, 5);
    const [open, steps, pay, pool, publish] = notice.paragraphs;
    assert.match(open, / Claiming is optional, and nothing changes for a provider that doesn't claim\.$/);
    assert.match(steps, /registering burns TAO from your coldkey, and the burn is not refunded\./);
    assert.match(steps, / the network operator's commitment oracle mirrors it to the coordinator on chain 964 by itself\. Then bind each device to the fleet, for up to 12 epochs, starting after the current epoch\. /);
    assert.match(steps, / nothing in a claim asks for a recovery phrase\.$/);
    // paid by score while the validator steers; the cohort's per-fleet priority is its size over the 200 seats
    // (server model/verify_cohort_model.go, VerifyCohortPriorityPerFleet: 1,500 / 200)
    assert.match(pay, /^The SN25 validator weights the head's selected fleets in proportion to each fleet's score, not its rank, and a spot pays only while the validator steers its weights\. /);
    // From epoch 8 the cohort rotates (sn VERIFY-COHORT-V2.md; the milestone at epoch 8's first block says how)
    assert.match(pay, / at most 7 devices of each fleet draw ahead of other providers into the measured cohort, so bind at most 7 unless the others are already measured\. From epoch 8 the cohort counts a device only until two epochs after it was last measured, and each unclaimed network ranked in the top 400 has one device measured\. Rewards are paid in alpha, whose value changes and can fall\.$/);
    // the line of November 19, bind direct devices only, went with its rule on November 21, as it did from the
    // full notice on sn main (mainnet/notices/2026-11-17-top200-binding-open.md): a proxy slot counts like any device
    assert.doesNotMatch(notice.paragraphs.join(' '), /direct devices|proxy slot|head-breadth/i);
    // a device earns in one tier at a time (server controller/st_head_exclusion.go); immunity is 21,600 blocks
    assert.match(pool, /^A bound device leaves the provider pool: while its binding is active at either boundary of an epoch, it earns no pool share for that epoch, whether or not its fleet earns\. /);
    assert.match(pool, / so register in the 3 days before the epoch your binding starts\.$/);
    // the coordinator's commitmentMaxAgeBlocks, and the oracle mirrors only tagged commitments
    assert.match(publish, /^A commitment older than 100,800 blocks \(14 days\) can't bind new devices, and commitments in the older format are not mirrored, /);
    // the authority document is runtime 491's, the chain's runtime since block 9,520,960 (sn
    // mainnet/fleet-runtime-authority/runtime-491.json, approved and published on sn main 8c14d437)
    assert.match(publish, / the reviewed fleet runtime authority document for the chain's current runtime, 491, published in the sn repo with its SHA-256, and a new chain runtime needs a new document\.$/);
    // facts of the opening only: no reward figure, no share of emission, no calendar date in the text
    const words = [milestone.title, milestone.detail, notice.title, ...notice.paragraphs].join(' ');
    assert.doesNotMatch(words, /\d\s?%|\$\s?\d|\d\s?α|\b(?:January|February|March|April|May|June|July|August|September|October|November|December)\b/);
    assert.deepEqual(notice.link, { label: 'Read the full notice', href: fullText });
});

test('a proxy slot shows no unit: a milestone dated the day of the server release, withdrawn on November 21, its notice off the top', () => {
    // the network operator's server release of November 19 read the mark connect sends on every transport it
    // dials through a proxy (X-UR-Egress-Proxy: 1), so such a provider's hops recorded the zero egress hash. The
    // rule was withdrawn on November 21 (sn mainnet/notices/2026-11-21-proxy-slots-count-again.md): its notice came
    // off the top, and its milestone keeps the record, marked withdrawn
    const milestone = events.find((e) => e.id === 'proxy-slots-no-unit');
    assert.ok(milestone, 'the milestone is listed');
    assert.equal(milestone.status, 'done');
    assert.equal(milestone.approximate, undefined);
    assert.equal(milestone.date, '2026-11-19');
    assert.equal(milestone.key, undefined);
    const fullText = 'https://github.com/urfoundation/sn/blob/main/mainnet/notices/2026-11-19-proxy-slots-show-no-unit.md';
    assert.deepEqual(milestone.sources, [{ label: 'The full notice in the sn repo', kind: 'doc', ref: fullText }]);
    assert.equal(milestone.title, 'No proxy slot units');
    assert.ok(milestone.detail.startsWith("From the network operator's server release of November 19, a provider whose platform connections say they come through a proxy counts at no address of its own: "));
    assert.match(milestone.detail, / Direct hosts are unchanged, so bind direct devices only\. Withdrawn on November 21, 2026\.$/);
    // in date order: after the providers without UDP or IPv6, of the same day, before the first priced deposits, at epoch 7's first block
    const ids = events.map((e) => e.id);
    assert.equal(ids.indexOf(milestone.id), ids.indexOf('providers-without-udp-or-ipv6') + 1);
    assert.equal(ids.indexOf(milestone.id) + 1, ids.indexOf('demand-deposits-priced'));
    assert.equal(groupByEpoch(events, mainnetEpochs).find((g) => g.events.some((e) => e.id === milestone.id)).id, 'epoch-6');

    // its notice is off the top: no notice is it, or links its full text, which the sn repo keeps under a
    // withdrawal banner
    assert.equal(mainnetNotices.find((n) => n.id === 'notice-proxy-slots-no-unit'), undefined);
    assert.ok(!mainnetNotices.some((n) => n.link.href === fullText));
    // the rule moved units, not amounts: no reward figure
    assert.doesNotMatch(`${milestone.title} ${milestone.detail}`, /\d\s?%|\$\s?\d|\d\s?α|\balpha\b/i);
});

test('proxy slots count like any other provider again: a milestone and a notice, dated the day of the server release that withdrew the rule of November 19', () => {
    // the network operator's server release of November 21 (api and taskworker) reverted the rule of November 19
    // and the exit judging built on it: a provider counts at the address the network sees it at, whether the miner
    // owns it or brings it in through a proxy. The sn notice (mainnet/notices/2026-11-21-proxy-slots-count-again.md,
    // on sn main) says what changes
    const milestone = events.find((e) => e.id === 'proxy-slots-count-again');
    assert.ok(milestone, 'the milestone is listed');
    assert.equal(milestone.status, 'done');
    assert.equal(milestone.approximate, undefined);
    assert.equal(milestone.date, '2026-11-21');
    assert.equal(milestone.key, undefined);
    assert.equal(whenText(parseWhen(milestone.date), { approxStart: isApproximate(milestone) }), 'Sat Nov 21');
    assert.equal(groupByEpoch(events, mainnetEpochs).find((g) => g.events.some((e) => e.id === milestone.id)).id, 'epoch-7');
    const fullText = 'https://github.com/urfoundation/sn/blob/main/mainnet/notices/2026-11-21-proxy-slots-count-again.md';
    assert.deepEqual(milestone.sources, [{ label: 'The full notice in the sn repo', kind: 'doc', ref: fullText }]);
    assert.equal(milestone.title, 'Proxy slots count like any other provider again');
    assert.ok(milestone.detail.startsWith("From the network operator's server release of November 21, a provider counts at the address the network sees it at, whether the miner owns it or brings it in through a proxy. "));
    assert.match(milestone.detail, / A proxy slot's trail hops record its \/29 or \/48 again, it is a capture the flag candidate, and its extender records count as active\. This withdraws the rule of November 19\. /);
    assert.match(milestone.detail, / Clients and the network operators choose providers by latency and speed, so a direct provider still wins where it is faster\.$/);
    // in date order: after the first priced deposits, at epoch 7's first block, before the measured cohort's rotation,
    // at epoch 8's; the milestone it withdraws keeps the record
    const ids = events.map((e) => e.id);
    assert.equal(ids.indexOf(milestone.id), ids.indexOf('demand-deposits-priced') + 1);
    assert.equal(ids.indexOf(milestone.id) + 1, ids.indexOf('measured-cohort-rotates-epoch-8'));
    assert.ok(events.find((e) => e.id === 'proxy-slots-no-unit').detail.endsWith(' Withdrawn on November 21, 2026.'));

    const notice = mainnetNotices.find((n) => n.id === 'notice-proxy-slots-count-again');
    assert.ok(notice, 'the notice is listed');
    // posted the day of the milestone, below the notices of December 21, December 15, December 14, December 11, December 7, December
    // 5, December 1 and November 27, and the full text in the sn repo is named by that day
    assert.equal(mainnetNotices[13], notice);
    assert.equal(notice.date, 'November 21, 2026');
    assert.equal(noticeDay(notice), Date.UTC(2026, 10, 21));
    assert.equal(notice.title, 'Proxy slots count like any other provider again.');
    assert.deepEqual(notice.paragraphs, [
        "From the network operator's server release of November 21, 2026, a proxy slot counts at its proxy's address like any other provider: its trail hops record its /29 or /48, it is a capture the flag candidate, and its extender records count as active.",
        'Nothing to do. You can bind a proxy slot like any other device. Hops a proxy slot confirmed between November 19 and this release recorded no prefix and keep what they recorded.',
    ]);
    assert.deepEqual(notice.link, { label: 'Read the full notice', href: fullText });
    // the sn notice says nothing of the probed exit's brief judging (the owner dropped it), and neither does this;
    // the rule moves units, not amounts: no reward figure
    const words = [milestone.title, milestone.detail, notice.title, ...notice.paragraphs].join(' ');
    assert.doesNotMatch(words, /probed exit|exit IP|\bjudg/i);
    assert.doesNotMatch(words, /\d\s?%|\$\s?\d|\d\s?α|\balpha\b/i);
});

test('the measured cohort rotates from epoch 8: a done milestone at epoch 8\'s first block', () => {
    // verify cohort v2 (sn VERIFY-COHORT-V2.md, approved November 17): with the validator release that ships before
    // epoch 8, the validator retires an idle provider's quality score, and the network operator's measured cohort
    // keeps a device only until two epochs after its last measurement and admits by rank. Done: the first
    // epoch-8 summary shows the validator retiring. The design is its source
    const epoch7 = mainnetEpochs.find((e) => e.number === 7);
    const milestone = events.find((e) => e.id === 'measured-cohort-rotates-epoch-8');
    assert.ok(milestone, 'the milestone is listed');
    assert.equal(milestone.status, 'done');
    assert.equal(milestone.approximate, undefined);
    assert.equal(milestone.key, undefined);
    // epoch 8's first block, at its own timestamp (the chain's, 18:33:24 UTC), no longer a projection
    assert.equal(milestone.date, epoch7.end.time);
    assert.equal(epoch7.end.time, '2026-11-27T18:33:24Z');
    assert.equal(epoch7.end.projected, undefined);
    assert.equal(whenText(parseWhen(milestone.date), { approxStart: isApproximate(milestone) }), 'Fri Nov 27 · 18:33 UTC');
    assert.equal(groupByEpoch(events, mainnetEpochs).find((g) => g.events.some((e) => e.id === milestone.id)).id, 'epoch-8');
    // in date order: after proxy slots counting again, of November 21, before the epoch 8 late-binding window, which
    // opened at epoch 8's first block as the chain timed it
    const ids = events.map((e) => e.id);
    assert.equal(ids.indexOf(milestone.id), ids.indexOf('proxy-slots-count-again') + 1);
    assert.equal(ids.indexOf(milestone.id) + 1, ids.indexOf('epoch-8-late-binding'));
    assert.deepEqual(milestone.sources, [{ label: 'The design in the sn repo', kind: 'doc', ref: 'https://github.com/urfoundation/sn/blob/main/VERIFY-COHORT-V2.md' }]);
    assert.equal(milestone.title, 'Measured cohort rotates');
    // R1, the cohort's expiry and its admission order: claimed fleets' 7 devices each, then one device of each
    // unclaimed network in the board's top 400
    assert.ok(milestone.detail.startsWith(`From block ${thousands(epoch7.end.block)}, the first of epoch 8, the validator drops the quality score of a provider it measured not at all in a whole epoch, `));
    assert.match(milestone.detail, / the network operator counts a device in its measured cohort only until two epochs after it was last measured\. /);
    assert.match(milestone.detail, / Room that frees goes first to claimed fleets, at most 7 devices each, then to one device of each unclaimed network the board ranks in its top 400, so a network ranked inside the head becomes measurable within about two hours of each epoch's start\. /);
    assert.match(milestone.detail, / Quality scores only weigh pools against each other, so no one's pay changes\.$/);
    // the rule moves who is measured, not amounts: no reward figure
    assert.doesNotMatch(`${milestone.title} ${milestone.detail}`, /\d\s?%|\$\s?\d|\d\s?α|\balpha\b/i);
});

test('Top 200 bindings that land by November 29 count for epoch 8: a milestone over the window and a notice, with its blocks and no reward figure', () => {
    // the runtime 497 fleet runtime authority (sn mainnet/fleet-runtime-authority/runtime-497.json) was published at
    // about 20:40 UTC on November 27, after epoch 8 began, so the owner let bindings that land until November 29,
    // 20:40 UTC count from epoch 8 (sn protocol/fleet_late_binding_epoch8.go): blocks 9,600,028 through 9,615,060.
    // Epoch 8's first block carries 18:33:24 UTC, and block 9,615,061 is 14,298 twelve-second slots after block
    // 9,600,763 at 21:00:24 UTC, so it comes no earlier than 20:40:00 UTC
    const milestone = events.find((e) => e.id === 'epoch-8-late-binding');
    assert.ok(milestone, 'the milestone is listed');
    // done: the window closed on November 29, and epoch 8's payout applies it (the notice of December 7)
    assert.equal(milestone.status, 'done');
    assert.equal(milestone.approximate, undefined);
    assert.equal(milestone.key, undefined);
    assert.equal(milestone.date, '2026-11-27T18:33:24Z/2026-11-29T20:40:00Z');
    assert.equal(Date.parse('2026-11-27T21:00:24Z') + (9_615_061 - 9_600_763) * SECONDS_PER_BLOCK * 1000, Date.parse('2026-11-29T20:40:00Z'));
    assert.equal(whenText(parseWhen(milestone.date), { approxStart: isApproximate(milestone) }), 'Fri Nov 27 · 18:33 → Sun Nov 29 · 20:40 UTC');
    assert.equal(groupByEpoch(events, mainnetEpochs).find((g) => g.events.some((e) => e.id === milestone.id)).id, 'epoch-8');
    // in date order: after the milestones at epoch 8's projected first block, before epoch 7's missed root
    const ids = events.map((e) => e.id);
    assert.equal(ids.indexOf(milestone.id), ids.indexOf('measured-cohort-rotates-epoch-8') + 1);
    assert.equal(ids.indexOf(milestone.id) + 1, ids.indexOf('epoch-7-root-missed'));
    const fullText = 'https://github.com/urfoundation/sn/blob/main/mainnet/notices/2026-11-27-epoch-8-late-binding.md';
    const update = 'https://github.com/urfoundation/sn/blob/main/mainnet/notices/2026-12-07-epoch-8-late-binding-release.md';
    assert.deepEqual(milestone.sources, [
        { label: 'The full notice in the sn repo', kind: 'doc', ref: fullText },
        { label: 'The notice of December 7 in the sn repo', kind: 'doc', ref: update },
    ]);
    assert.equal(milestone.title, 'Top 200 bindings that land by November 29 count for epoch 8');
    assert.ok(milestone.detail.startsWith('The fleet runtime authority document for runtime 497 was published on November 27 at about 20:40 UTC, after epoch 8 began at block 9,600,028, so no fleet could bind in time for it. '));
    assert.match(milestone.detail, / Once, for epoch 8 only, a binding signed from epoch 9 that lands in blocks 9,600,028 to 9,615,060 counts for epoch 8 from the block it lands in\. Block 9,615,061 is due on November 29 at 20:40 UTC or a little later, never earlier, and a binding that lands in it or later waits for epoch 9\. /);
    // owner 2026-11-29, "credit pool share until release": the validator release went live after the window closed, so
    // a window device keeps its epoch 8 pool share for its work before that block, and its head score counts from it
    assert.match(milestone.detail, / The validator release that carries the window went live at block 9,617,575 on November 30, later than planned, so a device bound in the window keeps its epoch 8 pool share for its work before that block, and its fleet's head score counts from that block on\. Epoch 8's payout applies it\.$/);
    assert.doesNotMatch(milestone.detail, /leaves the epoch 8 provider pool/);

    const notice = mainnetNotices.find((n) => n.id === 'notice-epoch-8-late-binding');
    assert.ok(notice, 'the notice is listed');
    // below the notices of December 21, December 15, December 14, December 11, December 7, December 5 and December 1:
    // posted the day
    // the window opened, and the full text in the sn repo is named by that day
    assert.equal(mainnetNotices[12], notice);
    assert.equal(notice.date, 'November 27, 2026');
    assert.equal(noticeDay(notice), Date.UTC(2026, 10, 27));
    assert.equal(notice.title, 'Top 200 bindings that land by November 29 count for epoch 8.');
    // as posted, then its update of December 7, which replaces the pool paragraph and names the release's block
    assert.equal(notice.paragraphs.length, 5);
    const [why, window, pool, when, december7] = notice.paragraphs;
    assert.equal(december7, "Update, December 7: the validator release that carries the window went live at block 9,617,575 on November 30 at 05:02 UTC, later than we planned. So a device bound in the window kept its epoch 8 pool share for its work before that block, and its fleet's head score counts from that block on. Epoch 8's payout applies it, and the notice of December 7 has the details.");
    assert.match(why, /^The fleet runtime authority document for runtime 497 was published on November 27 at about 20:40 UTC, after epoch 8 began at block 9,600,028, /);
    assert.match(window, /^Once, for epoch 8 only, a binding signed to start at epoch 9 that lands in any block from 9,600,028 through 9,615,060 counts for epoch 8 as well, from the block it lands in\. Block 9,615,061 /);
    assert.match(pool, / it leaves the provider pool for all of epoch 8, /);
    assert.match(pool, / Bindings made before epoch 8, and every other epoch, are unchanged\.$/);
    assert.match(when, /^It takes effect with the SN25 validator and the network operator's server releases that carry it, /);
    assert.match(when, / bind before block 9,615,061 with --valid_from_epoch 9\.$/);
    assert.deepEqual(notice.link, { label: 'Read the full notice', href: fullText });
    // the rule moves when a binding counts, not amounts: no reward figure
    const words = [milestone.title, milestone.detail, notice.title, ...notice.paragraphs].join(' ');
    assert.doesNotMatch(words, /\d\s?%|\$\s?\d|\d\s?α|\balpha\b/i);
});

test('epoch 7\'s root missed its window, and epoch 8 is at zero price as a bridge: a notice of December 1 and its two milestones', () => {
    // the owner's text of November 30 (zero price for epoch 8 only, the price from epoch 9), posted dated December 1
    // with the sn notice of that day: epoch 7 closed at block 9,600,031 with 175.65 α, and its root window, blocks
    // 9,600,028 to 9,601,228 (November 27, 18:33 to 22:33 UTC), passed without a root
    const fullText = 'https://github.com/urfoundation/sn/blob/main/mainnet/notices/2026-12-01-epoch-7-root-and-epoch-8-zero-price.md';
    const missed = events.find((e) => e.id === 'epoch-7-root-missed');
    assert.ok(missed, 'the missed root is listed');
    assert.equal(missed.status, 'done');
    assert.equal(missed.date, '2026-11-27T22:33:24Z');
    assert.equal(missed.title, "Epoch 7 root missed");
    assert.ok(missed.detail.startsWith('Epoch 7 closed at block 9,600,031, capturing 175.65 α, but its payout root was not committed by block 9,601,228, the end of its window. '));
    assert.deepEqual(missed.sources, [{ label: "Epoch 7's close", kind: 'evm_tx', ref: '0xd05d720c28e16f8425ee951cef825ae9a82846feb38897ff992545c9479e9424' }]);
    const zero = events.find((e) => e.id === 'epoch-8-zero-price');
    assert.ok(zero, 'the zero price is listed');
    assert.equal(zero.status, 'done');
    assert.equal(zero.date, '2026-12-01');
    assert.equal(zero.title, 'Epoch 8 zero price');
    assert.match(zero.detail, / A second signed entry returns the epoch 7 price from epoch 9, and the operator's demand deposits resume from epoch 9\.$/);
    assert.deepEqual(zero.sources, [
        { label: 'The signed price sheet', kind: 'doc', ref: 'https://ur.xyz/price.yml' },
        { label: 'The full notice in the sn repo', kind: 'doc', ref: fullText },
    ]);
    // in date order, in epoch 8: after the late-binding window and its validator release of November 30, before capture
    // the flag's postponement of the same day and the compensation's milestones of December 2 and 3
    const ids = events.map((e) => e.id);
    assert.equal(ids.indexOf('epoch-7-root-missed'), ids.indexOf('epoch-8-late-binding') + 1);
    assert.equal(ids.indexOf('epoch-8-late-binding-validator-release'), ids.indexOf('epoch-7-root-missed') + 1);
    assert.equal(ids.indexOf('epoch-8-zero-price'), ids.indexOf('epoch-8-late-binding-validator-release') + 1);
    assert.equal(ids.indexOf('epoch-8-zero-price') + 1, ids.indexOf('capture-the-flag-epoch-8'));
    for (const id of ['epoch-7-root-missed', 'epoch-8-zero-price']) {
        assert.equal(groupByEpoch(events, mainnetEpochs).find((g) => g.events.some((e) => e.id === id)).id, 'epoch-8', id);
    }

    const notice = mainnetNotices.find((n) => n.id === 'notice-epoch-7-root-epoch-8-zero-price');
    assert.ok(notice, 'the notice is listed');
    // under the notices of December 21, of December 15, of December 14, of December 11, of December 7 and of December 5 on the payouts of
    // epochs 7 to 9, dated the day it was posted; its full text in the sn repo is named by that day
    assert.equal(mainnetNotices[11], notice);
    assert.equal(notice.date, 'December 1, 2026');
    assert.equal(noticeDay(notice), Date.UTC(2026, 11, 1));
    assert.equal(notice.title, "Epoch 7's root missed its window. It is paid with epoch 8's root, and epoch 8 is at zero price as a bridge.");
    // its nine paragraphs as posted, then the updates of December 2 and 3 (the next test)
    assert.equal(notice.paragraphs.length, 11);
    const [missedRoot, unaffected, funding, bridge, price, deposit, compensation, correction, forfeited, update, carriedOut] = notice.paragraphs;
    assert.match(update, /^Update, December 2: /);
    assert.match(carriedOut, /^Update, December 3: /);
    assert.match(missedRoot, /^Epoch 7's payout root was not committed within its window, blocks 9,600,028 to 9,601,228, on November 27 from 18:33 to 22:33 UTC\. /);
    assert.match(unaffected, / 9,513,759 on November 15 and 9,564,411 on November 22, /);
    assert.match(funding, / Epoch 8 ends at block 9,650,428, due on December 4 at 18:33:24 UTC\. Its claims open once the validator has approved that root and the 14,400-block challenge period has passed\.$/);
    assert.match(bridge, /^Epoch 8 is at zero price, as a bridge\. /);
    assert.match(bridge, / A signed zero-price entry for epoch 8 only, published at ur\.xyz\/price\.yml, /);
    assert.equal(price, "The price returns from epoch 9, with the same rates and cap as from epoch 7, in a second signed entry, and the operator's demand deposits resume from epoch 9.");
    assert.match(deposit, /^The operator's demand deposit for epoch 7, the first priced epoch, did not land, /);
    assert.match(compensation, / 3,000 α for each epoch \(the cap\), /);
    assert.match(compensation, / For epoch 7 that is 1,292\.29 α: epoch 6's capture, 1,467\.95 α, less the 175\.65 α epoch 7 captured\. /);
    assert.match(compensation, / This notice will say how each part was paid once it is paid\.$/);
    assert.match(correction, /^Correction: the extender pool \(WHITEPAPER\.md §8\.6\) starts with epoch 9, not epoch 8 as earlier notices said\. /);
    assert.equal(forfeited, 'No captured funding is forfeited: settlement v2 balances never expire, and a missed epoch is paid in a later root.');
    assert.deepEqual(notice.link, { label: 'Read the full notice', href: fullText });
});

test('the compensation for epochs 7 and 8: in the v2 vault on December 2, added to epoch 8\'s funding on December 3 at 22:07 UTC, and the notice\'s updates of December 2 and 3', () => {
    // read on chain (Bittensor EVM, chain 964): the operator's alpha reached vault2 in two transfers, each taken into
    // the vault's escrow, 6,000 α on November 30 and 1,292.39 α on December 2, the last at block 9,630,768 at
    // 01:01:24 UTC; the governance Safe scheduled the change that adds it to epoch 8's funding through the 72-hour
    // timelock at block 9,622,426, at 21:13:00 UTC on November 30, and it was executed at block 9,644,288, at 22:07:12
    // UTC on December 3
    const fullText = 'https://github.com/urfoundation/sn/blob/main/mainnet/notices/2026-12-01-epoch-7-root-and-epoch-8-zero-price.md';
    const byId = (id) => events.find((e) => e.id === id);
    const shown = (event) => whenText(parseWhen(event.date), { approxStart: isApproximate(event) });
    const groupOf = (id) => groupByEpoch(events, mainnetEpochs).find((g) => g.events.some((e) => e.id === id)).id;
    const RAO = 10n ** 9n;
    const alpha = (rao) => `${thousands(Number(rao / RAO))}.${String(rao % RAO).padStart(9, '0').slice(0, 2)} α`;
    // the parts, in rao: the two missed demand deposits at the cap, epoch 7's lost share (epoch 6's capture less
    // epoch 7's) and a margin of 0.1 α for rounding; the transfers moved exactly their sum
    const deposits = 2n * 3_000n * RAO;
    const share7 = 1_292_290_742_999n;
    const margin = RAO / 10n;
    const transfers = [6_000_000_000_000n, 1_292_390_742_999n];
    assert.equal(transfers[0] + transfers[1], deposits + share7 + margin);
    assert.deepEqual([alpha(deposits + share7 + margin), alpha(share7), alpha(transfers[1])], ['7,292.39 α', '1,292.29 α', '1,292.39 α']);

    const vault = byId('compensation-in-v2-vault');
    assert.ok(vault, 'the compensation in the vault is listed');
    assert.equal(vault.status, 'done');
    assert.equal(vault.date, '2026-12-02T01:01:24Z');
    assert.equal(shown(vault), 'Wed Dec 2 · 01:01 UTC');
    assert.equal(vault.title, "Compensation in vault");
    assert.equal(vault.detail, `The network operator moved ${alpha(deposits + share7 + margin)} of its own into the settlement v2 vault on November 30 and December 2: 3,000 α for each missed demand deposit, of epochs 7 and 8, ${alpha(share7)} for epoch 7's lost pool share, and 0.1 α for rounding. Epoch 8's lost share is not fixed yet.`);
    // the vault is the one deployed with settlement v2; the four transactions, listed apart from it
    const vault2 = byId('v2-contracts-deployed').sources.find((s) => s.label === 'vault2');
    assert.deepEqual(vault.sources, [
        vault2,
        { label: '6,000 α transferred to the vault, block 9,622,438', kind: 'evm_tx', ref: '0xf8279936071a3f48acb24de42df24ad2790672415d0ccec292eaab5b34019e22' },
        { label: "6,000 α taken into the vault's escrow, block 9,622,458", kind: 'evm_tx', ref: '0x99b0733970476fa96afc8963a0f427774c5842e6d6740fb2c6f28f82a13029ca' },
        { label: `${alpha(transfers[1])} transferred to the vault, block 9,630,755`, kind: 'evm_tx', ref: '0x5089862801e619f8e1ab038da426bb5549197fda1c2618eff70c9e4464d97786' },
        { label: `${alpha(transfers[1])} taken into the vault's escrow, block 9,630,768`, kind: 'evm_tx', ref: '0xd27dabf5b33171d70928b014ab6b2d2ddfa9c32e315362de78591f952ddbade2' },
        { label: 'The full notice in the sn repo', kind: 'doc', ref: fullText },
    ]);
    assert.equal(sourceRows(vault.sources, explorers).folded.length, 4);

    // done, dated by the block that executed it, so the page shows its time without ≈: once the 72 hours after the
    // schedule were over, and before epoch 8 ends
    const funding = byId('compensation-epoch-8-funding');
    assert.ok(funding, 'the addition to epoch 8 is listed');
    assert.equal(funding.status, 'done');
    assert.equal(funding.approximate, undefined);
    assert.equal(funding.date, '2026-12-03T22:07:12Z');
    assert.equal(shown(funding), 'Thu Dec 3 · 22:07 UTC');
    assert.ok(Date.parse(funding.date) >= Date.parse('2026-11-30T21:13:00Z') + 259_200 * 1000, 'executed once the 72 hours were over');
    assert.ok(Date.parse(funding.date) < Date.parse(mainnetEpochs.at(-1).end.time), 'executed before epoch 8 ends');
    assert.equal(funding.title, "Epoch 8 compensation funding");
    assert.match(funding.detail, /^The governance Safe scheduled this change through the 72-hour public timelock on November 30\. /);
    assert.match(funding.detail, / It was executed on December 3 at 22:07 UTC, before epoch 8 closes\. /);
    assert.match(funding.detail, / Epoch 8's root then pays the missed deposits and epoch 7's share, shared by each provider's measured usage in epoch 8\.$/);
    // it is no longer a change to come
    assert.doesNotMatch(funding.detail, /can be executed|not executed/);
    const timelock = byId('settlement-v2-timelock').sources.find((s) => s.label === 'Timelock');
    const executed = { label: 'Change executed, block 9,644,288', kind: 'evm_tx', ref: '0xc11a55285a3c05dca683a06d34353f1bbc573dfb216d043e9a36234433f0c88c' };
    assert.deepEqual(funding.sources, [
        { label: 'Scheduled through the governance Safe, block 9,622,426', kind: 'evm_tx', ref: '0x157850b0401f87d3e039fc1567f603ba14eaa4afb1e7d05950646580452aa513' },
        timelock,
        executed,
        { label: 'The full notice in the sn repo', kind: 'doc', ref: fullText },
    ]);

    // in date order, in epoch 8: after the zero price and capture the flag's postponement, before the extender pool's
    // start with epoch 9; neither is a key milestone
    const ids = events.map((e) => e.id);
    assert.equal(ids.indexOf('compensation-in-v2-vault'), ids.indexOf('capture-the-flag-epoch-8') + 1);
    // (the dead-hop bench's entry of December 3, a day without an hour, sorts before the funding's 22:07 UTC)
    assert.equal(ids.indexOf('dead-hop-bench'), ids.indexOf('compensation-in-v2-vault') + 1);
    assert.equal(ids.indexOf('compensation-epoch-8-funding'), ids.indexOf('dead-hop-bench') + 1);
    // then epoch 8's close (December 5's notice), then the extender pool's start with epoch 9
    assert.equal(ids.indexOf('compensation-epoch-8-funding') + 1, ids.indexOf('epoch-8-closed'));
    assert.equal(ids.indexOf('epoch-8-closed') + 1, ids.indexOf('extender-pool-epoch-8'));
    for (const id of ['compensation-in-v2-vault', 'compensation-epoch-8-funding']) {
        assert.equal(groupOf(id), 'epoch-8', id);
        assert.equal(byId(id).key, undefined, id);
    }

    // the notice of December 1 says the same in its update of December 2
    const notice = mainnetNotices.find((n) => n.id === 'notice-epoch-7-root-epoch-8-zero-price');
    const update = notice.paragraphs.at(-2);
    assert.ok(update.startsWith(`Update, December 2: the network operator has moved ${alpha(deposits + share7 + margin)} of its own into the settlement v2 vault: the two missed demand deposits, 3,000 α each, epoch 7's share, ${alpha(share7)}, and 0.1 α for rounding. `));
    assert.match(update, / A change through the 72-hour public timelock, executable from December 3 at 21:13 UTC, adds the deposits and epoch 7's share to epoch 8's funding, and epoch 8's root then pays them by each provider's measured usage in epoch 8\. /);
    assert.match(update, / Epoch 8's share is not fixed yet\.$/);

    // and its update of December 3, last, in the owner's words: carried out at the time the milestone shows, in the
    // transaction the milestone links, which the epoch 3 notice's update of the same day names too
    const carriedOut = notice.paragraphs.at(-1);
    assert.equal(carriedOut, `Update, December 3: the change was carried out at ${shown(funding).split(' · ')[1]} (transaction ${executed.ref}). The two missed deposits, 3,000 α each, and epoch 7's share, ${alpha(share7)}, are now part of epoch 8's funding. Epoch 8's root pays them by each provider's measured usage in epoch 8. Epoch 8's share is not fixed yet.`);
    assert.ok(mainnetNotices.find((n) => n.id === 'notice').paragraphs.at(-1).startsWith(`Update, December 3: the recovered funds were added to epoch 8's funding (transaction ${executed.ref}). `));

    // plain words: no cost, no price of alpha and none of the words kept out of public text
    for (const words of [vault.title, vault.detail, funding.title, funding.detail, update, carriedOut, ...vault.sources.map((s) => s.label), ...funding.sources.map((s) => s.label)]) {
        assert.doesNotMatch(words, /\$|USDC|\bUSD\b|\bfarm|\babus|\bpump/i, words);
    }
});

test('the dead-hop bench: planned for December 3, the rule as VALIDATOR.md gives it, and pool pay unchanged', () => {
    // the owner's wording of 2026-12-03 (the short version)
    const bench = events.find((e) => e.id === 'dead-hop-bench');
    assert.ok(bench, 'the bench is listed');
    assert.equal(bench.date, '2026-12-03');
    assert.ok(['planned', 'done'].includes(bench.status), 'the bench is planned until the release serves, then done');
    assert.equal(bench.title, 'Unresponsive providers drawn less');
    assert.ok(bench.title.split(' ').length <= 4, 'a title is at most four words');
    assert.equal(bench.detail, "From the network operator's server release of December 3, a provider that confirms at most one in ten of at least 20 validation hops in 24 hours is left out of the draw of the validators' trails, except for one hop every 8 hours. The first one it confirms returns it to the draw with a fresh count. Hops drawn in an outage count for nobody, and at most half of the epoch's measured cohort is left out at once. Pool pay is by verified usage alone and does not change.");
    assert.deepEqual(bench.sources, [
        { label: 'The rule, VALIDATOR.md §5.1 in the sn repo', kind: 'doc', ref: 'https://github.com/urfoundation/sn/blob/main/VALIDATOR.md' },
    ]);
    assert.equal(bench.key, undefined);
    const group = groupByEpoch(events, mainnetEpochs).find((g) => g.events.some((e) => e.id === 'dead-hop-bench'));
    assert.equal(group.id, 'epoch-8');
});

test('the notice of December 5: epoch 8\'s root pays epochs 7 and 8 with the compensation, their claims open about December 6, epoch 9\'s deposit is in, and each epoch\'s deposit, funding and status in a table', () => {
    // read on chain (Bittensor EVM, chain 964; the network operator's settlement check and an archive node, 2026-12-05):
    // the change carried out on December 3 at block 9,644,288 assigned 15,406,570,157,681 rao to epoch 8's pool, which is
    // the two missed demand deposits, 3,000 α each, epoch 7's lost pool share, epoch 3's recovery, epoch 1's carry and the
    // rest of the vault's surplus; epoch 8 ended at block 9,650,428 at 18:35:24 UTC on December 4, its 750.65 α in the
    // vault by 18:41 UTC; epoch 8's root, committed at block 9,650,447 at 18:39:12 UTC within its window (which ran to
    // block 9,651,628), is cumulative, 16,332.88 α for epochs 7 and 8, and finalizes 14,400 blocks later; claims through
    // epoch 6: 4,290.79 α finalized, 4,253.20 α claimed, 37.58 α still claimable; epoch 9's demand deposit landed at
    // block 9,650,468 at 18:43:24 UTC: 3,000 α, the cap, as epoch 8's usage priced it at 7,526.55 α, bought with
    // 1,767.35 USDC for 3,018.97 α
    const RAO = 10n ** 9n;
    const alpha = (rao) => {
        const hundredths = (rao * 100n + RAO / 2n) / RAO;
        return `${thousands(Number(hundredths / 100n))}.${String(hundredths % 100n).padStart(2, '0')}`;
    };
    const parts = { deposits: 6_000_000_000_000n, share7: 1_292_290_742_999n, epoch3: 4_132_715_621_039n, epoch1: 3_482_257_057_872n, rest: 499_306_735_771n };
    const assigned = Object.values(parts).reduce((sum, part) => sum + part, 0n);
    assert.equal(assigned, 15_406_570_157_681n);
    assert.equal(alpha(assigned), '15,406.57');
    assert.deepEqual(Object.values(parts).map(alpha), ['6,000.00', '1,292.29', '4,132.72', '3,482.26', '499.31']);
    // rounded to the hundredth, the parts add up to 0.01 α more than the total: the notice says each figure is rounded
    const rounded = Object.values(parts).map((rao) => (rao * 100n + RAO / 2n) / RAO).reduce((sum, h) => sum + h, 0n);
    assert.equal(rounded - (assigned * 100n + RAO / 2n) / RAO, 1n);

    const ROOT = { block: 9_650_447, at: '2026-12-04T18:39:12Z', ref: '0x7e4bb5fb8f8b2cefd3458af3f97ed753841caf530e62a21915342778ea867380' };
    const DEPOSIT9 = { block: 9_650_468, at: '2026-12-04T18:43:24Z', ref: '0xbf6e953dd450387b761ef95f24a58a243be04c7f39e2f8c7ff64db54c39fffdf' };
    const CHALLENGE = 14_400;
    // the root came within its window, 1,200 blocks from epoch 8's end, and its claims a challenge period later
    const epoch8 = mainnetEpochs.find((e) => e.number === 8);
    assert.ok(ROOT.block > epoch8.end.block && ROOT.block <= epoch8.end.block + 1200);
    assert.equal(ROOT.block + CHALLENGE, 9_664_847);
    const claimsAt = new Date(Date.parse(ROOT.at) + CHALLENGE * SECONDS_PER_BLOCK * 1000).toISOString();
    assert.equal(claimsAt, '2026-12-06T18:39:12.000Z');
    // block times, 12 seconds apart from epoch 8's last block: the root 19 blocks later, the deposit 40
    assert.equal(Date.parse(ROOT.at) - Date.parse(epoch8.end.time), (ROOT.block - epoch8.end.block) * SECONDS_PER_BLOCK * 1000);
    assert.equal(Date.parse(DEPOSIT9.at) - Date.parse(epoch8.end.time), (DEPOSIT9.block - epoch8.end.block) * SECONDS_PER_BLOCK * 1000);

    const byId = (id) => events.find((e) => e.id === id);
    const transfer = byId('compensation-in-v2-vault').sources.find((s) => s.label === '6,000 α transferred to the vault, block 9,622,438');
    const escrow = byId('compensation-in-v2-vault').sources.find((s) => s.label === "6,000 α taken into the vault's escrow, block 9,622,458");
    const executed = byId('compensation-epoch-8-funding').sources.find((s) => s.label === 'Change executed, block 9,644,288');
    const close7 = byId('epoch-7-root-missed').sources.find((s) => s.label === "Epoch 7's close");
    for (const source of [transfer, escrow, executed, close7]) assert.match(source.ref, REF_FORMATS.evm_tx);
    for (const ref of [ROOT.ref, DEPOSIT9.ref]) assert.match(ref, REF_FORMATS.evm_tx);

    // under the notices of December 14, December 11 and December 7, dated the day it was posted; its full text in the sn
    // repo is named by that day
    const notice = mainnetNotices.find((n) => n.id === 'notice-epochs-7-9-payouts');
    assert.equal(mainnetNotices[10], notice);
    assert.equal(notice.date, 'December 5, 2026');
    assert.equal(notice.link.href, 'https://github.com/urfoundation/sn/blob/main/mainnet/notices/2026-12-05-epochs-7-to-9-deposits-and-funding.md');
    assert.equal(notice.title, "Epoch 8's root pays epochs 7 and 8, with the compensation. Claims open about December 6, and epoch 9's demand deposit is in.");
    const [funding, bought, root, claimsNow, epoch9] = notice.paragraphs;
    assert.equal(notice.paragraphs.length, 5);
    assert.equal(funding, `Epoch 8 ended at block 9,650,428 on December 4 at 18:35 UTC, and its funding, 750.65 α, was in the settlement v2 vault by 18:41 UTC. Epoch 8's pool also holds the ${alpha(assigned)} α assigned to it by the change carried out on December 3 ({assigned}): the demand deposits for epochs 7 and 8, 3,000 α each, which the network operator made from its own funds on November 30; epoch 7's lost pool share, ${alpha(parts.share7)} α; epoch 3's recovered ${alpha(parts.epoch3)} α; epoch 1's carried ${alpha(parts.epoch1)} α; and the rest of the vault's surplus, ${alpha(parts.rest)} α. Each figure is rounded to the hundredth of an alpha.`);
    // every demand deposit's transactions, linked where the text names them (the funder's records, read on chain): each
    // deposit's alpha bought with USDC on Solana and staked on Bittensor, then moved into the payout vault and its escrow
    assert.equal(bought, 'The network operator bought the alpha for the deposits with USDC on Solana and staked it on Bittensor: for epoch 7\'s deposit in {swap7} and {stake7}, block 9,621,670, and for epoch 8\'s in {swap8} and {stake8}, block 9,622,349. Both deposits, 6,000 α, moved into the payout vault in {transfer}, block 9,622,438, and into its escrow in {escrow}, block 9,622,458. Epoch 7\'s lost share followed on December 2: {swapShare} and {stakeShare}, block 9,630,745, then {transferShare}, block 9,630,755, and {escrowShare}, block 9,630,768.');
    const SWAP = {
        epoch7: '4marez2LADu532FQ3b5D74crB5YS7DUPcgW98adrF6GA33tGu8pzzmZqJcxN34DC4FDzZoxGiV7yUWBNHVkZx6Df',
        epoch8: '2AAukK94AySrWk1VEKmcJAHFWbTkdnq9Z6f6GDbiSSTSAsPSLKvq6vyi4feduJUkgDzn9M2rBoVTovqEVszX2eCo',
        share: '5bXhkUYDNdgJQ7G8NstPGHSxhGnHaW3TDDGSVb9dFGytvwrefe2mxQCr9YLuxsvn2hVJxWZCqFnzdWMDqnLkMRtr',
    };
    const STAKE = {
        epoch7: '0x1a006a16b16c027a80e63b4ffda70ead4fcfaa407ad511fe62619f59c0c4e1ca',
        epoch8: '0xf8127748008e9b3d2f0c648c91760c413a1921c0aad3f37f6b0cb14bc1dbb500',
        share: '0x18c667f306d79dbce4784c365fe1b2634fcff4689051105cfdea0a8f377dfe41',
    };
    const shareTransfer = byId('compensation-in-v2-vault').sources.find((s) => s.label === '1,292.39 α transferred to the vault, block 9,630,755');
    const shareEscrow = byId('compensation-in-v2-vault').sources.find((s) => s.label === "1,292.39 α taken into the vault's escrow, block 9,630,768");
    const sol = (ref) => ({ kind: 'solana_tx', ref });
    const evm = (ref) => ({ kind: 'evm_tx', ref });
    assert.deepEqual(notice.links, {
        assigned: evm(executed.ref),
        swap7: sol(SWAP.epoch7),
        stake7: evm(STAKE.epoch7),
        swap8: sol(SWAP.epoch8),
        stake8: evm(STAKE.epoch8),
        transfer: evm(transfer.ref),
        escrow: evm(escrow.ref),
        swapShare: sol(SWAP.share),
        stakeShare: evm(STAKE.share),
        transferShare: evm(shareTransfer.ref),
        escrowShare: evm(shareEscrow.ref),
        root: evm(ROOT.ref),
        deposit9: evm(DEPOSIT9.ref),
    });
    assert.equal(root, `Epoch 8's root was committed within its window on December 4 at 18:39 UTC, at block 9,650,447 ({root}). It pays epochs 7 and 8 together, 16,332.88 α in all, since epoch 7's own root missed its window: epoch 7's own funding, 175.65 α, goes by epoch 7's usage, and epoch 3's recovered funding by epoch 3's; the rest goes by each provider's measured usage in epoch 8. Claims for epochs 7 and 8 open when the root finalizes after its 14,400-block challenge period, from block 9,664,847, about December 6 at 18:39 UTC. Settlement v2 balances never expire.`);
    assert.equal(claimsNow, 'Claims are open for the epochs through epoch 6: 4,290.79 α finalized, of which 4,253.20 α has been claimed and 37.58 α can still be claimed.');
    // epoch 9: from epoch 8's end, 50,400 blocks, at the published price; its deposit at the cap
    assert.equal(new Date(Date.parse(epoch8.end.time) + 50_400 * SECONDS_PER_BLOCK * 1000).toISOString(), '2026-12-11T18:35:24.000Z');
    assert.equal(epoch9, `Epoch 9 began at block 9,650,428 on December 4 at 18:35 UTC, at the published epoch 9 price, and closes at block 9,700,828, about December 11 at 18:35 UTC. The network operator's demand deposit for epoch 9 landed at 18:43 UTC, at block 9,650,468 ({deposit9}): 3,000 α, the cap, since epoch 8's usage priced it at 7,526.55 α. The operator bought it with 1,767.35 USDC, for 3,018.97 α.`);

    // the table: a row for each of epochs 7, 8 and 9, with the transactions the milestones give
    const { caption, columns, rows } = notice.table;
    assert.equal(caption, 'The demand deposit, the funding and the status of each epoch, with the transactions that show them, as of December 5, 2026.');
    assert.deepEqual(columns, { epoch: 'Epoch', deposit: 'Demand deposit', funding: 'Funding', status: 'Status' });
    assert.deepEqual(rows.map((row) => row.epoch), [7, 8, 9]);
    const [seven, eight, nine] = rows;
    const tx = (ref) => ({ kind: 'evm_tx', ref });
    // each deposit with all its transactions: its swap and stake, then the transfer and escrow both deposits share
    assert.deepEqual(seven.deposit, { alpha: '3,000', date: '2026-11-30', text: "From the operator's own funds, in epoch 8's pool", sources: [sol(SWAP.epoch7), tx(STAKE.epoch7), tx(transfer.ref), tx(escrow.ref)] });
    assert.deepEqual(eight.deposit, { alpha: '3,000', date: '2026-11-30', text: "From the operator's own funds, in epoch 8's pool", sources: [sol(SWAP.epoch8), tx(STAKE.epoch8), tx(transfer.ref), tx(escrow.ref)] });
    assert.deepEqual(seven.funding, { alpha: '175.65', date: '2026-11-27', text: 'Captured at its close', sources: [tx(close7.ref)] });
    assert.match(byId('epoch-7-root-missed').detail, /^Epoch 7 closed at block 9,600,031, capturing 175\.65 α, /);
    assert.deepEqual(seven.status, { text: "Paid with epoch 8's root, committed on December 4. Claims open about December 6, 18:39 UTC", sources: [tx(ROOT.ref)] });
    assert.deepEqual(eight.funding, { alpha: '750.65', date: '2026-12-04', text: `Captured at its close, beside the ${alpha(assigned)} α assigned on December 3`, sources: [tx(executed.ref)] });
    assert.deepEqual(eight.status, { text: 'Root committed on December 4. Claims open about December 6, 18:39 UTC', sources: [tx(ROOT.ref)] });
    assert.deepEqual(nine.deposit, { alpha: '3,000', date: '2026-12-04', text: "The cap: epoch 8's usage priced it at 7,526.55 α", sources: [tx(DEPOSIT9.ref)] });
    assert.deepEqual(nine.funding, { text: 'Captured when it closes' });
    assert.deepEqual(nine.status, { text: 'Under way. Closes about December 11, 18:35 UTC' });

    // its milestones: epoch 8's close, in epoch 8; then, after it, epoch 8's root, epoch 9's deposit and, scheduled, the
    // claims of epochs 7 and 8; none is key
    const close8 = byId('epoch-8-closed');
    assert.deepEqual([close8.date, close8.status, close8.title], ['2026-12-04', 'done', 'Epoch 8 closed and funded']);
    assert.equal(close8.detail, `Epoch 8 ended at block 9,650,428, at 18:35 UTC, and its funding, 750.65 α, was in the settlement v2 vault by 18:41 UTC. Its pool also holds the ${alpha(assigned)} α assigned to it on December 3: the demand deposits for epochs 7 and 8, 3,000 α each, epoch 7's lost pool share, the recovered and carried funding of epochs 3 and 1, and the rest of the vault's surplus.`);
    const rootEvent = byId('epoch-8-root');
    assert.deepEqual([rootEvent.date, rootEvent.status, rootEvent.title], [ROOT.at, 'done', 'Epoch 8 root committed']);
    assert.equal(whenText(parseWhen(rootEvent.date), { approxStart: isApproximate(rootEvent) }), 'Fri Dec 4 · 18:39 UTC');
    assert.deepEqual(rootEvent.sources[0], { label: 'Root committed, block 9,650,447', kind: 'evm_tx', ref: ROOT.ref });
    assert.match(rootEvent.detail, /^Epoch 8's root was committed within its window, at block 9,650,447\. It pays epochs 7 and 8 together, 16,332\.88 α, /);
    const deposit9 = byId('epoch-9-demand-deposit');
    assert.deepEqual([deposit9.date, deposit9.status, deposit9.title], [DEPOSIT9.at, 'done', 'Epoch 9 demand deposit']);
    assert.equal(whenText(parseWhen(deposit9.date), { approxStart: isApproximate(deposit9) }), 'Fri Dec 4 · 18:43 UTC');
    assert.deepEqual(deposit9.sources[0], { label: 'Deposit, block 9,650,468', kind: 'evm_tx', ref: DEPOSIT9.ref });
    assert.equal(deposit9.detail, "The network operator's demand deposit for epoch 9 landed at block 9,650,468: 3,000 α, the cap, since epoch 8's usage priced it at 7,526.55 α under the published epoch 9 price. The operator bought it with 1,767.35 USDC, for 3,018.97 α.");
    // the claims opened when the root finalized, at block 9,664,853 at 18:40:24 UTC on December 6 (read on chain on
    // December 7), done: no earlier than its challenge period allowed, 14,400 blocks after the commit
    const FINALIZED = { block: 9_664_853, at: '2026-12-06T18:40:24Z', ref: '0x25bb1efd3a34620b4f28a422c5edcd9eecf1dcfab2fb3fa337b527f2f933f769' };
    assert.ok(FINALIZED.block >= ROOT.block + CHALLENGE && Date.parse(FINALIZED.at) >= Date.parse(claimsAt));
    const claims = byId('epoch-8-claims');
    assert.deepEqual([claims.date, claims.status, claims.title], [FINALIZED.at, 'done', 'Epoch 7 and 8 claims']);
    assert.equal(whenText(parseWhen(claims.date), { approxStart: isApproximate(claims) }), 'Sun Dec 6 · 18:40 UTC');
    assert.deepEqual(claims.sources[0], { label: 'Root finalized, block 9,664,853', kind: 'evm_tx', ref: FINALIZED.ref });
    assert.equal(claims.detail, "Claims for epochs 7 and 8 opened when epoch 8's root finalized after its 14,400-block challenge period, at block 9,664,853.");
    const groupOf = (id) => groupByEpoch(events, mainnetEpochs).find((g) => g.events.some((e) => e.id === id)).id;
    assert.equal(groupOf('epoch-8-closed'), 'epoch-8');
    for (const event of [rootEvent, deposit9, claims]) assert.equal(groupOf(event.id), 'after-epoch-8', event.id);
    for (const event of [close8, rootEvent, deposit9, claims]) {
        assert.equal(event.key, undefined, event.id);
        assert.ok(event.sources.some((s) => s.kind === 'doc' && s.ref === notice.link.href), `${event.id} links the full notice`);
    }

    // plain words: no price of alpha in dollars, and none of the words kept out of public text
    const words = [notice.title, ...notice.paragraphs, caption, ...Object.values(columns), ...rows.flatMap((row) => Object.values(row).filter((cell) => cell?.text).map((cell) => cell.text)), ...[close8, rootEvent, deposit9, claims].flatMap((e) => [e.title, e.detail, ...e.sources.map((s) => s.label)])];
    for (const text of words) assert.doesNotMatch(text, /\$|\bUSD\b|\bfarm|\babus|\bpump/i, text);
});

test('the notice of December 7: the epoch 8 late-binding window\'s validator release went live at block 9,617,575, a device bound in the window kept its pool share until then, and epoch 8\'s payout applies it', () => {
    // read on chain (Bittensor EVM, chain 964; an archive node, 2026-12-07): block 9,617,575 carries 05:02:48 UTC on
    // November 30 and block 9,617,574 05:02:36 UTC, so 9,617,575 is the first block at or after the moment the
    // validator release that carries the window started, 05:02:46.94 UTC (server controller
    // StEpoch8LateBindingValidatorReleaseBlock). Epoch 8's root was committed at block 9,650,447 at 18:39:12 UTC on
    // December 4, approved by the validator, the only auditor of settlement v2, at block 9,650,471 at 18:44:00 UTC, and
    // finalized at block 9,664,853 at 18:40:24 UTC on December 6 (owner 2026-11-29, "credit pool share until release")
    const RELEASE = { block: 9_617_575, at: '2026-11-30T05:02:48Z', before: '2026-11-30T05:02:36Z' };
    const ROOT = { block: 9_650_447, at: '2026-12-04T18:39:12Z', ref: '0x7e4bb5fb8f8b2cefd3458af3f97ed753841caf530e62a21915342778ea867380' };
    const APPROVED = { block: 9_650_471, at: '2026-12-04T18:44:00Z', ref: '0x6ca55de803c4427f03fd75abf9bd7f9fb9bb1c1063d7d97db40d1cf5a185fa6d' };
    const FINALIZED = { block: 9_664_853, at: '2026-12-06T18:40:24Z', ref: '0x25bb1efd3a34620b4f28a422c5edcd9eecf1dcfab2fb3fa337b527f2f933f769' };
    // the release came after the window's last block, 9,615,060, inside epoch 8; one 12-second slot separates the
    // release's block from the one before it
    const epoch8 = mainnetEpochs.find((e) => e.number === 8);
    assert.ok(RELEASE.block > 9_615_060 && RELEASE.block > epoch8.start.block && RELEASE.block < epoch8.end.block);
    assert.equal(Date.parse(RELEASE.at) - Date.parse(RELEASE.before), SECONDS_PER_BLOCK * 1000);
    // the validator approved the root 24 blocks after it was committed, and it finalized after its challenge period
    assert.equal(Date.parse(APPROVED.at) - Date.parse(ROOT.at), (APPROVED.block - ROOT.block) * SECONDS_PER_BLOCK * 1000);
    assert.ok(FINALIZED.block >= ROOT.block + 14_400 && Date.parse(FINALIZED.at) > Date.parse(ROOT.at));
    for (const ref of [ROOT.ref, APPROVED.ref, FINALIZED.ref]) assert.match(ref, REF_FORMATS.evm_tx);
    // the root the notice of December 5 and its milestone name, and the finalization the claims' milestone links
    assert.equal(events.find((e) => e.id === 'epoch-8-root').sources[0].ref, ROOT.ref);
    assert.equal(events.find((e) => e.id === 'epoch-8-claims').sources[0].ref, FINALIZED.ref);

    // under the notices of December 14 and December 11, dated the day it was posted; its full text in the sn repo is named
    // by that day
    const fullText = 'https://github.com/urfoundation/sn/blob/main/mainnet/notices/2026-12-07-epoch-8-late-binding-release.md';
    const notice = mainnetNotices.find((n) => n.id === 'notice-epoch-8-late-binding-release');
    assert.equal(mainnetNotices[9], notice);
    assert.equal(notice.date, 'December 7, 2026');
    assert.equal(noticeDay(notice), Date.UTC(2026, 11, 7));
    assert.deepEqual(notice.link, { label: 'Read the full notice', href: fullText });
    assert.equal(notice.title, "A device bound in the epoch 8 window kept its pool share until the validator release went live, at block 9,617,575. Epoch 8's payout applies it.");
    assert.equal(notice.paragraphs.length, 3);
    const [release, pool, payout] = notice.paragraphs;
    assert.equal(release, "The SN25 validator release that carries the epoch 8 late-binding window went live at block 9,617,575 on November 30 at 05:02 UTC, the first block at or after the moment it started. It was later than we planned, and the delay was on our side. The validator scores the work it measures once its release is live, so a device bound in the window counted toward its fleet's head score only from that block.");
    // it replaces the pool paragraph of the notice of November 27
    assert.equal(pool, "The notice of November 27 said that a device bound in the window would leave the provider pool for all of epoch 8, so with the release late it would have earned in neither tier until then. Instead, it kept its epoch 8 pool share for the traffic of its contracts that closed before block 9,617,575, and from that block on its fleet's head score counts its work, which earns no pool share. Every other device and every other epoch is unchanged.");
    assert.match(mainnetNotices.find((n) => n.id === 'notice-epoch-8-late-binding').paragraphs[2], / it leaves the provider pool for all of epoch 8, /);
    assert.equal(payout, "Epoch 8's payout was built and checked with this rule. Its root, committed on December 4 at 18:39 UTC ({root}), was approved by the validator at 18:44 UTC, at block 9,650,471 ({approved}), and finalized on December 6 at 18:40 UTC, at block 9,664,853 ({finalized}). Claims for epochs 7 and 8 are open, and there is nothing you need to do.");
    // the transactions it names, each linked where the text names it, and no other
    const evm = (ref) => ({ kind: 'evm_tx', ref });
    assert.deepEqual(notice.links, { root: evm(ROOT.ref), approved: evm(APPROVED.ref), finalized: evm(FINALIZED.ref) });
    const named = notice.paragraphs.flatMap((p) => [...p.matchAll(/\{(\w+)\}/g)].map((m) => m[1]));
    assert.deepEqual(named, Object.keys(notice.links));

    // its milestone: done at the release's block, in epoch 8, after epoch 7's missed root and before epoch 8's zero price
    const milestone = events.find((e) => e.id === 'epoch-8-late-binding-validator-release');
    assert.ok(milestone, 'the milestone is listed');
    assert.deepEqual([milestone.date, milestone.status, milestone.title], [RELEASE.at, 'done', 'Late-binding validator live']);
    assert.equal(milestone.key, undefined);
    assert.equal(milestone.approximate, undefined);
    assert.equal(whenText(parseWhen(milestone.date), { approxStart: isApproximate(milestone) }), 'Mon Nov 30 · 05:02 UTC');
    assert.equal(groupByEpoch(events, mainnetEpochs).find((g) => g.events.some((e) => e.id === milestone.id)).id, 'epoch-8');
    const ids = events.map((e) => e.id);
    assert.equal(ids.indexOf(milestone.id), ids.indexOf('epoch-7-root-missed') + 1);
    assert.equal(ids.indexOf(milestone.id) + 1, ids.indexOf('epoch-8-zero-price'));
    assert.deepEqual(milestone.sources, [
        { label: 'Block 9,617,575', kind: 'evm_block', ref: '9617575' },
        { label: 'The full notice in the sn repo', kind: 'doc', ref: fullText },
    ]);
    assert.equal(sourceLink(milestone.sources[0], explorers).href, 'https://evm.taostats.io/block/9617575');
    assert.equal(milestone.detail, "The SN25 validator release that carries the epoch 8 late-binding window went live at block 9,617,575, the first block at or after it started, later than planned. A device bound in the window keeps its epoch 8 pool share for the traffic of its contracts that closed before this block, and its fleet's head score counts from this block on. Epoch 8's payout applies it.");

    // the rule moves when a device's work counts, not amounts: no reward figure, and none of the words kept out of
    // public text
    const window = events.find((e) => e.id === 'epoch-8-late-binding');
    const words = [notice.title, ...notice.paragraphs, milestone.title, milestone.detail, ...milestone.sources.map((s) => s.label), window.detail];
    for (const text of words) assert.doesNotMatch(text, /\d\s?%|\$|\d\s?α|\balpha\b|\bUSD\b|\bfarm|\babus|\bpump/i, text);
});

test('the modern provider gate: from the server release of December 9, clients are offered only modern providers', () => {
    // the owner's decision of 2026-12-09 ("Apply now"), dated the day it goes live: every provider lookup returns
    // only providers the network check has confirmed modern, and about 3% of the providers offered that day were not
    const gate = events.find((e) => e.id === 'modern-provider-gate');
    assert.ok(gate, 'the gate is listed');
    assert.equal(gate.date, '2026-12-09');
    assert.ok(['in_progress', 'done'].includes(gate.status), 'the gate is done once the release serves it, in progress while it rolls out');
    assert.equal(gate.approximate, undefined);
    assert.equal(whenText(parseWhen(gate.date), { approxStart: isApproximate(gate) }), 'Wed Dec 9');
    assert.equal(gate.title, 'Modern provider gate');
    assert.ok(gate.title.split(' ').length <= 4, 'a title is at most four words');
    assert.equal(gate.detail, "From the network operator's server release of December 9, clients are offered only modern providers: providers on a current build that supports post-quantum encryption, as the network check confirms. Providers on older builds get no new traffic until they update and pass the check; their provider status already says they are not modern. On December 9, about 97% of the providers offered to clients were already modern.");
    assert.deepEqual(gate.sources, []);
    assert.equal(gate.key, undefined);
    // a new gate beside the one retired on October 28, which keeps its id, title and date
    const retired = events.find((e) => e.id === 'fp2-modern-provider-gate');
    assert.deepEqual([retired.date, retired.status, retired.title], ['2026-11-11T00:00:00Z', 'done', 'Modern provider gate retired']);
    // in date order: after the claims of epochs 7 and 8, in the group after epoch 8, the last epoch the page lists
    const ids = events.map((e) => e.id);
    assert.equal(ids.indexOf(gate.id), ids.indexOf('epoch-8-claims') + 1);
    assert.equal(groupByEpoch(events, mainnetEpochs).find((g) => g.events.some((e) => e.id === gate.id)).id, `after-epoch-${mainnetEpochs.at(-1).number}`);
    // the page is public: the check by its name in the apps' provider status, and no internal name, host or id
    assert.doesNotMatch(gate.detail, /capability|probe|lookup|find.?providers|\bapi\b|0x[0-9a-f]|\bPQ\b/i);
});

test('the notice of December 11: epoch 9\'s settlement root missed its window, and epoch 10\'s root pays epoch 9', () => {
    // the owner's text, approved on 2026-12-12 ("Post it as written"), posted as written: its first sentence is the
    // notice's title and the rest its paragraph, so together they read as the text does
    const TEXT = "SN25 settlement update, Dec 11: the epoch 9 settlement root was not committed within its window, which closed at 22:36 UTC. Epoch 9 is fully funded, and its payouts will be made with the epoch 10 root, about 7 days later than usual. Nothing is lost, and miners don't need to do anything. The cause was an over-strict consistency check in our settlement builder, triggered by a routine fleet member rotation. The fix ships well before the epoch 10 window.";
    const notice = mainnetNotices.find((n) => n.id === 'notice-epoch-9-root-missed');
    assert.ok(notice, 'the notice is listed');
    // under the notices of December 31, December 30, December 25, December 21, December 15 and December 14, dated the day it was posted
    assert.equal(mainnetNotices[8], notice);
    assert.equal(notice.date, 'December 11, 2026');
    assert.equal(noticeDay(notice), Date.UTC(2026, 11, 11));
    assert.equal(notice.title, 'SN25 settlement update, Dec 11: the epoch 9 settlement root was not committed within its window, which closed at 22:36 UTC.');
    assert.equal(notice.paragraphs.length, 1);
    assert.equal([notice.title, ...notice.paragraphs].join(' '), TEXT);
    assert.equal(notice.links, undefined);
    assert.equal(notice.table, undefined);
    // it has no full text in the sn repo, so it links its milestone on this page
    assert.deepEqual(notice.link, { label: 'See the milestone', href: '#epoch-9-root-missed' });

    // its milestone: done when the root window closed, at 22:36 UTC on December 11, in the text's own words
    const milestone = events.find((e) => e.id === notice.link.href.slice(1));
    assert.ok(milestone, 'the milestone is listed');
    assert.deepEqual([milestone.id, milestone.date, milestone.status, milestone.title], ['epoch-9-root-missed', '2026-12-11T22:36Z', 'done', 'Epoch 9 root missed']);
    assert.ok(milestone.title.split(' ').length <= 4, 'a title is at most four words');
    assert.equal(milestone.key, undefined);
    assert.equal(milestone.approximate, undefined);
    assert.equal(whenText(parseWhen(milestone.date), { approxStart: isApproximate(milestone) }), 'Fri Dec 11 · 22:36 UTC');
    assert.equal(milestone.detail, "Epoch 9 is fully funded, and its payouts will be made with the epoch 10 root, about 7 days later than usual. Nothing is lost, and miners don't need to do anything.");
    assert.ok(TEXT.includes(milestone.detail));
    assert.deepEqual(milestone.sources, []);
    // epoch 9 is the 50,400 blocks after epoch 8, and its root was due within 1,200 blocks of its end: at 12 seconds a
    // block that is about 22:35 UTC on December 11, so the window's close at 22:36 is the one the schedule gives
    const epoch8 = mainnetEpochs.at(-1);
    assert.equal(epoch8.number, 8);
    const due = Date.parse(epoch8.end.time) + (50_400 + 1_200) * SECONDS_PER_BLOCK * 1000;
    assert.ok(Math.abs(Date.parse(milestone.date) - due) < 5 * 60 * 1000, `${milestone.date} is within five minutes of ${new Date(due).toISOString()}`);
    // in date order: after the modern provider gate of December 9, in the group after epoch 8, the last epoch the page lists
    const ids = events.map((e) => e.id);
    assert.equal(ids.indexOf(milestone.id), ids.indexOf('modern-provider-gate') + 1);
    assert.equal(ids.indexOf(milestone.id) + 1, ids.indexOf('epoch-10-zero-price'));
    assert.equal(groupByEpoch(events, mainnetEpochs).find((g) => g.events.some((e) => e.id === milestone.id)).id, `after-epoch-${epoch8.number}`);
});

test('the notice of December 14: epoch 9\'s missed root left the provider pool without weight in epoch 10, which is at zero price as a bridge, and epoch 10 is made up', () => {
    // read on chain (Bittensor EVM, chain 964; an archive node, 2026-12-14): block 9,700,828, epoch 9's last and epoch
    // 10's first, carries 18:35:48 UTC on December 11. Epoch 9's root missed its window, so epoch 9 has no usage
    // statement, epoch 10's deposit could not be priced, and validators gave the pool no weight from that block. The
    // subnet owner signed a zero-price entry for epoch 10 with the MainnetSigner key (sn demand/pricesheet/pricesheet.go)
    // on December 14, and it went live at ur.xyz/price.yml at LIVE; epoch 11's signed entry, epoch 9's rates, is held
    // until epoch 10's root commits on December 18 (owner 2026-12-14, "Only epoch 10 now"; sn 49e88801), so the sheet
    // ends at entry 10 and epoch 11 starts at zero price. Epoch 10's root, cumulative (sn VERSION2-FINAL.md §6.4), pays
    // epochs 9 and 10. The make-up gives the missed deposit's cap and epoch 8's still-owed lost share, capture(6) less
    // capture(8), 717,290,634,264 rao (vault2 fundedThrough); the exact amounts are posted when they are fixed (owner
    // 2026-12-14, "Publish with these edits")
    const START10 = { block: 9_700_828, at: '2026-12-11T18:35:48Z' };
    // when ur.xyz began serving the sheet through epoch 10 (sha256 a06045602334…): the site's main block rolled at
    // 21:55:00 UTC and the operator's deposit step read epoch 10's zero price at 21:55:33 UTC
    const LIVE = '2026-12-14T21:55Z';
    const SIGNER = '0x16C372dbBb24cd8473345ab13971E40814C8658F';
    const epoch8 = mainnetEpochs.at(-1);
    assert.equal(epoch8.number, 8);
    assert.equal(START10.block, epoch8.end.block + 50_400);
    const shown = (date) => whenText(parseWhen(date), { approxStart: false });
    const hhmm = (date) => shown(date).split(' · ')[1];

    const notice = mainnetNotices.find((n) => n.id === 'notice-epoch-10-zero-price');
    assert.ok(notice, 'the notice is listed');
    // under the notices of December 31, December 30, December 25, December 21 and December 15, dated the day it was posted
    assert.equal(mainnetNotices[7], notice);
    assert.equal(notice.date, 'December 14, 2026');
    assert.equal(noticeDay(notice), Date.UTC(2026, 11, 14));
    assert.equal(notice.title, "SN25 settlement update, Dec 14: epoch 9's missed root left the provider pool without weight in epoch 10. Epoch 10 is now at zero price as a bridge, and the loss will be made up.");
    assert.equal(notice.links, undefined);
    assert.equal(notice.table, undefined);
    // it has no full text in the sn repo, so it links its milestone on this page
    assert.deepEqual(notice.link, { label: 'See the milestone', href: '#epoch-10-zero-price' });
    assert.equal(notice.paragraphs.length, 8);
    const [what, cause, bridge, makeUp, epoch11, changes, update] = notice.paragraphs;
    // what happened, from epoch 10's first block, and that no alert told us
    assert.match(what, /^Each epoch's demand deposit is priced from the previous epoch's usage statement, and epoch 9 has none, /);
    assert.ok(what.includes(`no weight from the start of epoch 10, at block 9,700,828 on December 11 at ${hhmm(START10.at)}.`));
    assert.match(what, / we found this only on December 14\. The fault is ours\.$/);
    // the cause as the notice of December 11 gave it, fixed; nothing lost, and epoch 10's root pays both epochs
    assert.match(cause, /an over-strict check in our settlement builder that a revoked fleet binding tripped, and the fix is live\./);
    assert.match(mainnetNotices.find((n) => n.id === 'notice-epoch-9-root-missed').paragraphs[0], /an over-strict consistency check in our settlement builder/);
    assert.match(cause, / epoch 10's root, due on December 18 between about 18:37 and 22:37 UTC, pays epochs 9 and 10 together\.$/);
    // epoch 10 ends 50,400 blocks after it starts, about 7 days, and its root window is the next 1,200 blocks
    assert.equal(new Date(Date.parse(START10.at) + 50_400 * SECONDS_PER_BLOCK * 1000).toISOString().slice(0, 10), '2026-12-18');
    // the bridge: the signer and epoch 10's entry, live when the milestone says, the weight back as for epoch 8, and
    // epoch 11's price held until epoch 10's root commits
    assert.ok(bridge.startsWith(`The bridge: on December 14 the subnet owner signed a zero-price entry for epoch 10 with the MainnetSigner key, ${SIGNER}, and it went live at ur.xyz/price.yml at ${hhmm(LIVE)}. `));
    assert.match(bridge, / about 1 to 2\.5 hours after the entry went live, for the rest of epoch 10\. Epoch 8 had the same bridge\. /);
    assert.match(bridge, / Epoch 11's price, epoch 9's rates capped at 3,000 α, is published once epoch 10's root is committed on December 18, so epoch 11 starts at zero price until then\.$/);
    assert.match(events.find((e) => e.id === 'epoch-8-zero-price').detail, / about 1 to 2\.5 hours after the entry goes live\./);
    // the price sheet the site publishes holds epoch 10's entry, at zero and capped, and, since epoch 10's root was
    // committed on December 18, epoch 11's entry at epoch 9's rates and the same cap; every copy the site serves is that
    // sheet byte for byte
    const sheet = fs.readFileSync(path.join(__dirname, '../../price/price.yml'), 'utf8');
    const entry = (epoch) => {
        const match = new RegExp(`\\n  ${epoch}:\\n((?:    .*\\n|      .*\\n|        .*\\n)+)`).exec(sheet);
        return match ? match[1] : null;
    };
    assert.ok(entry(9) && entry(10), 'price.yml has entries 9 and 10');
    assert.match(entry(10), /epoch_cap_alpha: 3000\n/);
    assert.equal([...entry(10).matchAll(/alpha_per_(?:gib|user): (\S+)/g)].map((m) => m[1]).join(' '), '0 0 0 0');
    assert.ok(entry(11), 'epoch 11\'s entry, published once epoch 10\'s root committed');
    assert.match(entry(11), /epoch_cap_alpha: 3000\n/);
    assert.equal([...entry(11).matchAll(/alpha_per_(?:gib|user): (\S+)/g)].map((m) => m[1]).join(' '), [...entry(9).matchAll(/alpha_per_(?:gib|user): (\S+)/g)].map((m) => m[1]).join(' '));
    assert.deepEqual([...sheet.matchAll(/^  (\d+):$/gm)].map((m) => Number(m[1])).filter((n) => n < 1000 && n > 0), [7, 8, 9, 10, 11]);
    for (const served of ['../../astro/public/price.yml', '../public/price.yml']) {
        assert.equal(fs.readFileSync(path.join(__dirname, served), 'utf8'), sheet, served);
    }
    // the make-up, as for epochs 7 and 8: the missed deposit at the cap and the pool's lost share, with epoch 8's lost
    // share still owed, both planned for epoch 10's settlement; the exact amounts follow
    assert.match(makeUp, /^As for epochs 7 and 8, the network operator compensates providers for epoch 10 from its own funds, in alpha: an amount equal to the missed demand deposit, 3,000 α \(the cap\), /);
    assert.match(makeUp, / Epoch 8's lost share, 717\.29 α, which the notice of December 1 promised, is also still owed\. We plan to include both in epoch 10's settlement on December 18, and will post the exact amounts here\.$/);
    const RAO = 10n ** 9n;
    const lost8 = 717_290_634_264n;
    assert.equal(`${lost8 / RAO}.${String(lost8 % RAO).padStart(9, '0').slice(0, 2)} α`, '717.29 α');
    // the page's own rounded captures, epoch 6's (the notice of December 1) less epoch 8's (the notice of December 5)
    assert.ok(Math.abs(1467.95 - 750.65 - 717.29) <= 0.011);
    assert.match(mainnetNotices.find((n) => n.id === 'notice-epoch-7-root-epoch-8-zero-price').paragraphs[6], /epoch 6's capture, 1,467\.95 α, /);
    assert.equal(mainnetNotices.find((n) => n.id === 'notice-epochs-7-9-payouts').table.rows[1].funding.alpha, '750.65');
    // the amounts as posted on December 14, then the update of December 15's (the next test holds it)
    assert.deepEqual([...[notice.title, ...notice.paragraphs].join(' ').matchAll(/[\d,.]+ α/g)].map((m) => m[0]), ['3,000 α', '3,000 α', '717.29 α', '4,442.89 α', '3,000 α', '725.60 α', '717.29 α', '0.1 α', '28.97 α', '4,442.89 α', '27,409.90 α', '3,000 α', '3,000 α']);
    assert.match(update, /^Update, December 15: /);
    assert.equal(epoch11, "Epoch 11 starts about December 18 at 18:37 UTC. Once its price is published, the network operator's demand deposit for it is made from alpha it already holds. Miners don't need to do anything.");
    assert.match(changes, /^Before epoch 11 starts, we are adding alerts for every epoch step that is late, fails or is missed, and for an epoch with nothing recorded 30 minutes after it starts\. /);

    // its milestone: done when the entries went live, in the group after epoch 8, after epoch 9's missed root
    const milestone = events.find((e) => e.id === notice.link.href.slice(1));
    assert.ok(milestone, 'the milestone is listed');
    assert.deepEqual([milestone.id, milestone.date, milestone.status, milestone.title], ['epoch-10-zero-price', LIVE, 'done', 'Epoch 10 zero price']);
    assert.ok(milestone.title.split(' ').length <= 4, 'a title is at most four words');
    assert.equal(milestone.key, undefined);
    assert.equal(milestone.approximate, undefined);
    assert.ok(Date.parse(LIVE) > Date.parse('2026-12-14T19:20:00Z'), 'live after it was signed');
    assert.match(milestone.detail, /^A signed zero-price entry for epoch 10 at ur\.xyz\/price\.yml, as a bridge: /);
    assert.match(milestone.detail, / Epoch 11's price, epoch 9's rates, is published once epoch 10's root is committed on December 18, so epoch 11 starts at zero price until then\. The network operator makes up the missed deposit and the pool's lost emission share\.$/);
    assert.deepEqual(milestone.sources, [
        { label: 'The signed price sheet', kind: 'doc', ref: 'https://ur.xyz/price.yml' },
        { label: 'The signed price in the sn repo', kind: 'doc', ref: 'https://github.com/urfoundation/sn/blob/main/price.yml' },
    ]);
    const ids = events.map((e) => e.id);
    assert.equal(ids.indexOf(milestone.id), ids.indexOf('epoch-9-root-missed') + 1);
    // then the make-up's two milestones, with the validator release of December 15 between them, epoch 10's root,
    // epoch 11's price and deposit, the latency split of shared subnets, the egress hash scheme postponed, capture the
    // flag's pool registered and its start, last
    assert.deepEqual(ids.slice(ids.indexOf(milestone.id)), [milestone.id, 'epoch-10-makeup-scheduled', 'validator-release-v4', 'epoch-10-makeup-funding', 'epoch-10-root', 'epoch-11-price', 'epoch-11-demand-deposit', 'validator-outage-2026-12-21', 'subnet-latency-split', 'payout-root-window-epoch-12', 'cap-safe-harbor-epoch-12', 'egress-hash-scheme-epoch-12', 'capture-the-flag-pool-registered', 'providers-drawn-by-measured-speed', 'capture-the-flag-starts']);
    assert.equal(groupByEpoch(events, mainnetEpochs).find((g) => g.events.some((e) => e.id === milestone.id)).id, `after-epoch-${epoch8.number}`);

    // the page is public: no price of alpha, no internal name, host or id, and none of the words kept out of public text
    const words = [notice.title, ...notice.paragraphs, milestone.title, milestone.detail, ...milestone.sources.map((s) => s.label)];
    for (const text of words) {
        assert.doesNotMatch(text, /\$|USDC|\bUSD\b|\bfarm|\babus|\bpump/i, text);
        assert.doesNotMatch(text, /taskworker|st_publish|\bapi\b|bringyour|\bedge-\d|\bwarp\b|\bnetwork_id\b|[0-9a-f]{8}-[0-9a-f]{4}-/i, text);
    }
    // the only address it names is the signer's
    assert.deepEqual([...words.join(' ').matchAll(/0x[0-9a-fA-F]+/g)].map((m) => m[0]), [SIGNER]);
});

test('the make-up for epoch 10: in the v2 vault and scheduled through the timelock on December 14, executable from December 17 at 23:40 UTC, executed on December 18, and the update of December 15', () => {
    // read on chain (Bittensor EVM, chain 964, 2026-12-15): the governance Safe's transaction at block 9,723,944,
    // 23:40:48 UTC on December 14, scheduled timelock operation 0xb95a…5d73 (CallScheduled): settlement v2's
    // assignSurplus(1, 10, 4,442,889,906,167), with a delay of 259,200 seconds, so the timelock's getTimestamp is
    // 2026-12-17T23:40:48Z. The network operator's alpha wallet moved 4,442,989,906,167 rao of stake to the vault at
    // block 9,723,976, 23:47:12 UTC, and the vault took it into its escrow at block 9,723,981, 23:48:12 UTC
    // (StakeAbsorbed, the same amount). The make-up is the missed deposit at the cap; the pool's lost share by the rule
    // of epochs 7 and 8, from epoch 10's first block (owner 2026-12-14, "From epoch start"), floor(1,511,727,638,541 ×
    // blocks / 50,400), counted to block 9,725,019, rounded up so that the change could be scheduled before the weight
    // returned (owner 2026-12-14, "Schedule now, rounded up"); and epoch 8's lost share, 717,290,634,264 rao. The
    // validator's weights include the pool again from block 9,724,053, 00:02:36 UTC on December 15 (its weights row
    // read at 9,724,052 and 9,724,053), so the make-up overpays by the 966 blocks between; nobody is underpaid
    const RAO = 10n ** 9n;
    const alpha = (rao) => {
        const hundredths = (rao * 100n + RAO / 2n) / RAO;
        return `${thousands(Number(hundredths / 100n))}.${String(hundredths % 100n).padStart(2, '0')} α`;
    };
    const START10 = 9_700_828n;
    const ROUNDED_UP = 9_725_019n;
    const RETURNED = 9_724_053n;
    const lost10 = (block) => (1_511_727_638_541n * (block - START10)) / 50_400n;
    const cap = 3_000n * RAO;
    const lost8 = 717_290_634_264n;
    const makeUp = 4_442_889_906_167n;
    const moved = 4_442_989_906_167n;
    assert.equal(cap + lost10(ROUNDED_UP) + lost8, makeUp);
    assert.equal(lost10(ROUNDED_UP), 725_599_271_903n);
    assert.equal(lost10(RETURNED), 696_624_492_164n);
    assert.equal(moved, makeUp + RAO / 10n);
    const overpay = lost10(ROUNDED_UP) - lost10(RETURNED);
    assert.equal(overpay, 28_974_779_739n);
    assert.equal(ROUNDED_UP - RETURNED, 966n);
    assert.ok(RETURNED <= ROUNDED_UP, 'the weight returned by the block the make-up counts to: nobody is underpaid');
    assert.deepEqual([makeUp, lost10(ROUNDED_UP), lost8, overpay, moved].map(alpha), ['4,442.89 α', '725.60 α', '717.29 α', '28.97 α', '4,442.99 α']);
    // epoch 10's first block is the one the notice of December 14 gives, 50,400 blocks after epoch 8's end
    const epoch8 = mainnetEpochs.at(-1);
    assert.equal(epoch8.number, 8);
    assert.equal(START10, BigInt(epoch8.end.block + 50_400));
    const SCHEDULE = { block: '9,723,944', at: '2026-12-14T23:40:48Z', ref: '0x06bb7d3c72db8887e64f8027a8e39db516ff6936abc9cbc6883908a6f4f124a3' };
    const TRANSFER = { block: '9,723,976', ref: '0x3cd15a5733f65b6c88e9c488d0f241ff652e5dce2aff3658bb4539ae63c35f4b' };
    const ESCROW = { block: '9,723,981', at: '2026-12-14T23:48:12Z', ref: '0x1191bc5dbe0970f56e13ef335fa4873eeb92913a934b04a27e4703f9f523c0d5' };
    const OPERATION = '0xb95a821ff0a7cc2aace2b0405bf2fb17f2a37787e170a3550ee85ccebe2b5d73';
    const READY = new Date(Date.parse(SCHEDULE.at) + 72 * 3600 * 1000).toISOString().replace('.000Z', 'Z');
    assert.equal(READY, '2026-12-17T23:40:48Z');
    const shown = (event) => whenText(parseWhen(event.date), { approxStart: isApproximate(event) });
    const byId = (id) => events.find((e) => e.id === id);
    const groupOf = (id) => groupByEpoch(events, mainnetEpochs).find((g) => g.events.some((e) => e.id === id)).id;

    // in the vault and scheduled: done when the vault took it into its escrow
    const scheduled = byId('epoch-10-makeup-scheduled');
    assert.ok(scheduled, 'the make-up in the vault is listed');
    assert.deepEqual([scheduled.date, scheduled.status, scheduled.title], [ESCROW.at, 'done', 'Epoch 10 make-up scheduled']);
    assert.equal(shown(scheduled), 'Mon Dec 14 · 23:48 UTC');
    assert.equal(scheduled.detail, `The network operator moved ${alpha(moved)} of its own into the settlement v2 vault: the make-up, ${alpha(makeUp)}, and 0.1 α to cover rounding. The make-up is epoch 10's missed demand deposit, 3,000 α, the provider pool's estimated emission share from the start of epoch 10, block 9,700,828, to block 9,725,019, ${alpha(lost10(ROUNDED_UP))}, and epoch 8's lost share, ${alpha(lost8)}. The governance Safe scheduled the change that adds it to epoch 10's funding through the 72-hour public timelock.`);
    const vault2 = byId('compensation-in-v2-vault').sources.find((s) => s.label === 'vault2');
    assert.deepEqual(scheduled.sources, [
        vault2,
        { label: `Scheduled through the governance Safe, block ${SCHEDULE.block}`, kind: 'evm_tx', ref: SCHEDULE.ref },
        { label: `${alpha(moved)} transferred to the vault, block ${TRANSFER.block}`, kind: 'evm_tx', ref: TRANSFER.ref },
        { label: `${alpha(moved)} taken into the vault's escrow, block ${ESCROW.block}`, kind: 'evm_tx', ref: ESCROW.ref },
    ]);

    // added to epoch 10's funding: executed on December 18 (read on chain, 2026-12-19: the owner's transaction to the
    // timelock at block 9,748,882, 10:50:36 UTC, status 1, CallExecuted for the operation and vault2's
    // SurplusAssigned(1, 10, 4,442,889,906,167)), after the timelock allowed it and before epoch 10 closed
    const EXECUTED = { block: '9,748,882', at: '2026-12-18T10:50:36Z', ref: '0x76c00bd872c5df3302a05b96f4b54829d33cf8cb381c02191aa1d8c49b1ce21f' };
    const funding = byId('epoch-10-makeup-funding');
    assert.ok(funding, 'the make-up funding is listed');
    assert.deepEqual([funding.date, funding.status, funding.approximate, funding.title], [EXECUTED.at, 'done', false, 'Epoch 10 make-up funding']);
    assert.equal(shown(funding), 'Fri Dec 18 · 10:50 UTC');
    assert.ok(Date.parse(READY) < Date.parse(EXECUTED.at) && Date.parse(EXECUTED.at) < Date.parse('2026-12-18T18:39:48Z'));
    assert.match(funding.detail, /^The change the governance Safe scheduled through the 72-hour public timelock on December 14 was executed on December 18 at 10:50 UTC, at block 9,748,882, before epoch 10 closed\. /);
    assert.ok(funding.detail.includes(`It added the make-up, ${alpha(makeUp)}, to epoch 10's funding, and epoch 10's root pays it, shared by each provider's measured usage in epoch 10.`));
    assert.ok(funding.detail.includes(`The pool's weight returned at block 9,724,053, before block 9,725,019, so the make-up pays epoch 10's providers ${alpha(overpay)} more than the pool's estimated share up to that block.`));
    assert.match(funding.detail, new RegExp(` Its timelock operation id is ${OPERATION}\\.$`));
    const timelock = byId('compensation-epoch-8-funding').sources.find((s) => s.label === 'Timelock');
    assert.deepEqual(funding.sources, [
        { label: `Scheduled through the governance Safe, block ${SCHEDULE.block}`, kind: 'evm_tx', ref: SCHEDULE.ref },
        timelock,
        { label: `Change executed, block ${EXECUTED.block}`, kind: 'evm_tx', ref: EXECUTED.ref },
    ]);
    // epoch 10 closes about 7 days after it starts, on December 18, after the change can be executed
    assert.equal(new Date(Date.parse('2026-12-11T18:35:48Z') + 50_400 * SECONDS_PER_BLOCK * 1000).toISOString().slice(0, 10), '2026-12-18');
    assert.ok(Date.parse(READY) < Date.parse('2026-12-18T18:35:48Z'));

    // in date order, after epoch 10's zero price, with the validator release of December 15 between them and the
    // egress hash scheme postponed after them, in the group after epoch 8, and not key
    const ids = events.map((e) => e.id);
    assert.deepEqual(ids.slice(-15), ['epoch-10-zero-price', scheduled.id, 'validator-release-v4', funding.id, 'epoch-10-root', 'epoch-11-price', 'epoch-11-demand-deposit', 'validator-outage-2026-12-21', 'subnet-latency-split', 'payout-root-window-epoch-12', 'cap-safe-harbor-epoch-12', 'egress-hash-scheme-epoch-12', 'capture-the-flag-pool-registered', 'providers-drawn-by-measured-speed', 'capture-the-flag-starts']);
    for (const event of [scheduled, funding]) {
        assert.ok(event.title.split(' ').length <= 4, 'a title is at most four words');
        assert.equal(event.key, undefined);
        assert.equal(groupOf(event.id), `after-epoch-${epoch8.number}`);
    }

    // the notice of December 14's update of December 15, before its update of December 19, says the same
    const notice = mainnetNotices.find((n) => n.id === 'notice-epoch-10-zero-price');
    assert.equal(notice.paragraphs.at(-2), `Update, December 15: the make-up, ${alpha(makeUp)}, is scheduled to be added to epoch 10's funding. It is the missed demand deposit, 3,000 α; the provider pool's estimated emission share from the start of epoch 10, block 9,700,828, to block 9,725,019, ${alpha(lost10(ROUNDED_UP))}; and epoch 8's lost share, ${alpha(lost8)}. The network operator has moved it into the settlement v2 vault from its own funds, with 0.1 α to cover rounding, and the governance Safe has scheduled the change through the 72-hour public timelock. It can be executed from December 17 at 23:40 UTC, and will be executed before epoch 10 closes, about December 18 at 18:37 UTC. Epoch 10's root then pays it, shared by each provider's measured usage in epoch 10. Block 9,725,019 was a rounded-up estimate of when the pool's weight would return, so that the change could be scheduled before it did and providers would not be underpaid. The weight returned at block 9,724,053, on December 15 at 00:02 UTC, so the make-up pays epoch 10's providers ${alpha(overpay)} more than the pool's estimated share up to that block. Each figure is rounded to the hundredth of an alpha.`);
    // the time the weight returned, as the page writes the block's
    assert.equal(whenText(parseWhen('2026-12-15T00:02:36Z')), 'Tue Dec 15 · 00:02 UTC');
    // epoch 8's lost share is the one the notice of December 14 said was still owed
    assert.ok(notice.paragraphs[3].includes(`Epoch 8's lost share, ${alpha(lost8)}, which the notice of December 1 promised, is also still owed.`));

    // the page is public: no price of alpha, no internal name, host or id
    for (const text of [notice.paragraphs.at(-2), scheduled.title, scheduled.detail, funding.title, funding.detail, ...scheduled.sources.map((s) => s.label), ...funding.sources.map((s) => s.label)]) {
        assert.doesNotMatch(text, /\$|USDC|\bUSD\b|\bUID\b|\bfarm|\babus|\bpump/i, text);
        assert.doesNotMatch(text, /taskworker|st_publish|\bapi\b|bringyour|\bedge-\d|\bwarp\b|\bnetwork_id\b|[0-9a-f]{8}-[0-9a-f]{4}-/i, text);
    }
});

test('epoch 10\'s root committed on December 18, epoch 11\'s price live and its deposit in on December 19, and the update of December 19', () => {
    // read on chain (Bittensor EVM, chain 964; an archive node, 2026-12-19): epoch 10 ended at block 9,751,228
    // (18:39:48 UTC); the operator's close at block 9,751,231 (status 1); vault2's DistributionCommitted(1, 5) at block
    // 9,751,372, 19:08:36 UTC: epoch 10, total 27,409,902,688,414 rao, 435 leaves, inside the root window
    // [9,751,228, 9,752,428]. Epoch 11's signed entry (epoch 9's rates, cap 3,000 α) went live at ur.xyz/price.yml at
    // LIVE (sha256 bf58110b…, sn main 01556ed4); epoch 10's usage statement (48,257,236,171,102 bytes, 2,251,178 users)
    // prices it at floor(bytes × 10,437,000 / GiB + users × 5,218,000) rao, above the cap, so the deposit is the cap
    const LIVE = '2026-12-19T07:58Z';
    const ROOT = { block: '9,751,372', at: '2026-12-18T19:08:36Z', ref: '0x9be8fd217ce7e2b544c11a11818acef64d05cb29bebf3ac60e79b72b6e4f8915' };
    const CLOSE = { block: '9,751,231', ref: '0x89e481eb978caa7e59182c3800410da868da23c22635f7a0c72da67a7e79b67b' };
    const DEPOSIT = { block: '9,755,232', at: '2026-12-19T08:00:36Z', ref: '0x9322554092d788f25ed86468ace8d31836337e799ca2fc550cdc98ae93293104' };
    const RAO = 10n ** 9n;
    const alpha = (rao) => {
        const hundredths = (rao * 100n + RAO / 2n) / RAO;
        return `${thousands(Number(hundredths / 100n))}.${String(hundredths % 100n).padStart(2, '0')} α`;
    };
    const bytes = 48_257_236_171_102n;
    const users = 2_251_178n;
    const priced = (bytes * 10_437_000n + users * 5_218_000n * 2n ** 30n) / 2n ** 30n;
    assert.equal(priced, 12215717452697n);
    assert.ok(priced > 3_000n * RAO, 'the usage price is above the cap, so the deposit is the cap');
    assert.equal(alpha(27_409_902_688_414n), '27,409.90 α');
    const events = timeline.events;
    const byId = (id) => events.find((e) => e.id === id);
    const shown = (date) => whenText(parseWhen(date), { approxStart: false });

    const root = byId('epoch-10-root');
    assert.deepEqual([root.date, root.status, root.title], [ROOT.at, 'done', 'Epoch 10 root committed']);
    assert.equal(root.detail, `Epoch 10 was closed at block ${CLOSE.block}, and its root was committed within its window, at block ${ROOT.block}. It pays epochs 9 and 10 together, ${alpha(27_409_902_688_414n)} in all, with the make-up for epoch 10, since epoch 9's root missed its window. Claims open when it finalizes after its 14,400-block challenge period.`);
    assert.deepEqual(root.sources, [
        { label: `Root committed, block ${ROOT.block}`, kind: 'evm_tx', ref: ROOT.ref },
        { label: `Epoch 10 closed, block ${CLOSE.block}`, kind: 'evm_tx', ref: CLOSE.ref },
    ]);

    const price = byId('epoch-11-price');
    assert.deepEqual([price.date, price.status, price.title], [LIVE, 'done', 'Epoch 11 price']);
    assert.match(price.detail, /^The signed entry from epoch 11 at ur\.xyz\/price\.yml, published once epoch 10's root was committed and its usage statement recorded: epoch 9's rates, 0\.010437 α per GiB and 0\.005218 α per active user of epoch 10, capped at 3,000 α per operator per epoch\. /);
    assert.deepEqual(price.sources, byId('epoch-10-zero-price').sources);
    // the price the site serves is the entry
    const sheet = fs.readFileSync(path.join(__dirname, '../../price/price.yml'), 'utf8');
    assert.match(sheet, /\n  11:\n    epoch_cap_alpha: 3000\n    signature: "0xb898178a[0-9a-f]+"\n    tiers:\n      0:\n        alpha_per_gib: 0\.010437\n        alpha_per_user: 0\.005218\n/);

    const deposit = byId('epoch-11-demand-deposit');
    assert.deepEqual([deposit.date, deposit.status, deposit.title], [DEPOSIT.at, 'done', 'Epoch 11 demand deposit']);
    assert.equal(deposit.detail, `The network operator's demand deposit for epoch 11 landed at block ${DEPOSIT.block}: 3,000 α, the cap, since epoch 10's usage priced it at ${alpha(priced)} under the published epoch 11 price. It was paid from alpha the operator already held.`);
    assert.deepEqual(deposit.sources, [
        { label: `Deposit, block ${DEPOSIT.block}`, kind: 'evm_tx', ref: DEPOSIT.ref },
        { label: 'The signed price sheet', kind: 'doc', ref: 'https://ur.xyz/price.yml' },
    ]);

    // in order after the make-up's funding, before the latency split of shared subnets and the egress hash scheme
    // postponed, not key
    const ids = events.map((e) => e.id);
    assert.deepEqual(ids.slice(ids.indexOf('epoch-10-makeup-funding')), ['epoch-10-makeup-funding', root.id, price.id, deposit.id, 'validator-outage-2026-12-21', 'subnet-latency-split', 'payout-root-window-epoch-12', 'cap-safe-harbor-epoch-12', 'egress-hash-scheme-epoch-12', 'capture-the-flag-pool-registered', 'providers-drawn-by-measured-speed', 'capture-the-flag-starts']);
    assert.ok(Date.parse(ROOT.at) < Date.parse(LIVE) && Date.parse(LIVE) <= Date.parse(DEPOSIT.at));
    for (const event of [root, price, deposit]) {
        assert.ok(event.title.split(' ').length <= 4, 'a title is at most four words');
        assert.equal(event.key, undefined);
    }

    // the notice of December 14's update of December 19, last, says the same
    const notice = mainnetNotices.find((n) => n.id === 'notice-epoch-10-zero-price');
    assert.equal(notice.paragraphs.at(-1), `Update, December 19: the make-up, 4,442.89 α, was added to epoch 10's funding on December 18 at 10:50 UTC, at block 9,748,882, before epoch 10 closed. Epoch 10's root was committed within its window on December 18 at ${shown(ROOT.at).split(' · ')[1]}, at block ${ROOT.block}. It pays epochs 9 and 10 together, ${alpha(27_409_902_688_414n)} in all, with the make-up, shared by each provider's measured usage, and claims open when it finalizes after its 14,400-block challenge period. Epoch 11's price, epoch 9's rates capped at 3,000 α, went live at ur.xyz/price.yml on December 19 at ${shown(LIVE).split(' · ')[1]}, rather than on December 18 as planned, and the network operator's demand deposit for epoch 11, 3,000 α, landed at block ${DEPOSIT.block}, paid from alpha it already held.`);

    // the page is public: no price of alpha, no internal name, host or id
    for (const text of [notice.paragraphs.at(-1), ...[root, price, deposit].flatMap((e) => [e.title, e.detail, ...e.sources.map((s) => s.label)])]) {
        assert.doesNotMatch(text, /\$|USDC|\bUSD\b|\bUID\b|\bfarm|\babus|\bpump/i, text);
        assert.doesNotMatch(text, /taskworker|st_publish|\bapi\b|bringyour|\bedge-\d|\bwarp\b|\bnetwork_id\b|[0-9a-f]{8}-[0-9a-f]{4}-/i, text);
    }
});

test('the notice of December 15: validators that run the sn validator upgrade by December 22 to sn main at or after 1ab10c7b, before settlement amendment version 4 is signed from epoch 12', () => {
    // sn main (2026-12-15): mainnet/SETTLEMENT-AMENDMENTS.md gives the version 4 line, the egress hash scheme
    // mainnet-epoch-v1, from the epoch the owner announces (owner 2026-12-14, "Epoch 12, Fri 12-25"), and its order:
    // every validator reads version 4 before the owner signs; a reader without it refuses a file that lists it.
    // amendment/amendment.go declares `V4 Version = 4`, and amendment/cap_safe_harbor.go `V5 Version = 5`. The validator
    // release head is the merge 1ab10c7b, tagged validator-v2026.12.15 on github.com/urfoundation/sn, with no GitHub
    // release (owner 2026-12-15, "Hold for now"), so the page names the commit and the tag and links no release; UR's
    // validator has run it since December 15. The release of November 28 (v2026.11.28) reads versions 1 and 2 only.
    // The validator's settlement v2 audit refreshes the file every 10 minutes (validator/settlement_v2_amendments.go)
    const COMMIT = '1ab10c7b6efa70b2a3536590ea366468daa17d5d';
    const TAG = 'validator-v2026.12.15';
    const epoch8 = mainnetEpochs.at(-1);
    assert.equal(epoch8.number, 8);
    // epoch 12's first block: three epochs of 50,400 blocks after epoch 9's, epoch 8's end
    const START12 = epoch8.end.block + 3 * 50_400;
    assert.equal(START12, 9_801_628);
    // at 12 seconds a block from epoch 10's first block (9,700,828, 18:35:48 UTC on December 11), epoch 12 starts on
    // December 25 near 18:36 UTC; the chain's head on December 15 projects 18:38, which the notice gives
    const projected = Date.parse('2026-12-11T18:35:48Z') + (START12 - 9_700_828) * SECONDS_PER_BLOCK * 1000;
    const START12_AT = '2026-12-25T18:38Z';
    assert.ok(Math.abs(Date.parse(START12_AT) - projected) < 5 * 60 * 1000, `${START12_AT} is within five minutes of ${new Date(projected).toISOString()}`);
    // the days the notice names: Tuesday, December 22, before epoch 12, and Friday, December 25
    assert.equal(new Date(Date.UTC(2026, 11, 22)).getUTCDay(), 2);
    assert.equal(new Date(Date.UTC(2026, 11, 25)).getUTCDay(), 5);
    assert.ok(Date.UTC(2026, 11, 23) < Date.parse(START12_AT), 'the deadline is before epoch 12 starts');

    const notice = mainnetNotices.find((n) => n.id === 'notice-validator-upgrade-v4');
    assert.ok(notice, 'the notice is listed');
    // the sixth newest: the latency split's of December 21, the validator build's of December 25, the two fleet
    // documents' of December 30 and 31 and capture the flag's start of December 31 are above it
    assert.equal(mainnetNotices[6], notice);
    assert.equal(notice.date, 'December 15, 2026');
    assert.equal(noticeDay(notice), Date.UTC(2026, 11, 15));
    assert.equal(notice.title, 'SN25 validator update, Dec 15: if you run the sn validator, please upgrade by Tuesday, December 22. We plan to sign settlement amendment version 4 from epoch 12.');
    assert.equal(notice.links, undefined);
    assert.equal(notice.table, undefined);
    // it has no full text in the sn repo, so it links its milestone on this page
    assert.deepEqual(notice.link, { label: 'See the milestone', href: '#egress-hash-scheme-epoch-12' });
    assert.equal(notice.paragraphs.length, 9);
    const [who, what, yours, todo, check, also, signing, moved, postponed] = notice.paragraphs;
    assert.equal(who, 'This is for operators of SN25 validators that run the sn validator, from github.com/urfoundation/sn. The validator reads the signed settlement amendments at ur.xyz/amendments.yml.');
    assert.ok(what.startsWith(`What changes: we plan to sign settlement amendment version 4, the egress hash scheme, from SN25 settlement epoch 12, which starts at block ${thousands(START12)}, about Friday, December 25 at 18:38 UTC. `));
    assert.ok(what.includes("the network operator keys each settlement epoch's egress prefix hashes with 32 random bytes of that epoch's own, and deletes the key a day after the epoch."));
    assert.ok(what.endsWith("The policy's egress_hash_key_id stays mainnet-v1 and from then on names the scheme, and the network operator's GET /verify/stats adds egress_hash_scheme_id: mainnet-epoch-v1 from that epoch."));
    assert.equal(yours, 'What it changes for your validator: no score and no setting. Validators already compare egress hashes only within one native tempo and one settlement generation, and nothing reads the scheme id.');
    assert.ok(todo.startsWith(`What to do: run the build that our notice of December 25 names. On December 15 we asked for a build from sn's main branch at or after commit ${COMMIT.slice(0, 8)}, tagged ${TAG}, by Tuesday, December 22. The release of November 28 does not read version 4. `));
    assert.match(todo, /logs a refusal at each refresh, every 10 minutes; it can't take any later amendment; and a validator with no stored copy, after a new install or a cleared state directory, can't audit settlement v2 until it upgrades\.$/);
    assert.equal(check, 'To check your build, run grep -n "V4 Version = 4" amendment/amendment.go in your sn checkout. It prints a line when the build reads version 4.');
    // version 5 only as part of the same build, with no date for its signing
    assert.equal(also, 'The same build also reads settlement amendment version 5, the cap safe harbor, and has validator sign-in for attempt reads, client-key registration v2 and the census coldkey rule.');
    assert.equal(signing, 'We sign the version 4 line only once every validator that reads the amendments file can read it. Otherwise it starts from a later epoch.');
    // the notice keeps what it announced on December 15 and on December 25; its last sentence says that no epoch is
    // set any more
    assert.equal(moved, 'Update, December 25: version 4 now starts from epoch 13 at the earliest, around January 1.');
    assert.equal(postponed, 'Update, December 31: version 4 does not start with epoch 13 either. We will announce its first epoch here before we sign it.');

    // its milestone: the scheme postponed, dated the day the notice says so, with no first epoch and no block; the
    // id, which the notice links, keeps the epoch it was first planned for
    const scheme = events.find((e) => e.id === notice.link.href.slice(1));
    assert.ok(scheme, 'the milestone is listed');
    assert.deepEqual([scheme.date, scheme.status, scheme.title], ['2026-12-31', 'done', 'Per-epoch egress keys postponed']);
    assert.equal(scheme.approximate, undefined);
    assert.equal(whenText(parseWhen(scheme.date), { approxStart: isApproximate(scheme) }), 'Thu Dec 31');
    assert.equal(scheme.detail, "We no longer plan to sign settlement amendment version 4, the egress hash scheme, from epoch 13: the change isn't ready on our side. We will announce its first epoch here before we sign it. From that epoch, the network operator keys each settlement epoch's egress prefix hashes with a random key of that epoch's own and deletes the key a day after the epoch, so no one can test an address against an older epoch's hashes. It changes no settlement value and no validator score or setting.");
    assert.deepEqual(scheme.sources, [
        { label: 'The amendments file', kind: 'doc', ref: 'https://ur.xyz/amendments.yml' },
        { label: 'Amendment version 4 in the sn repo', kind: 'doc', ref: 'https://github.com/urfoundation/sn/blob/main/mainnet/SETTLEMENT-AMENDMENTS.md' },
    ]);

    // the release: done on December 15, the commit on sn main, between the make-up's two milestones
    const release = events.find((e) => e.id === 'validator-release-v4');
    assert.ok(release, 'the release is listed');
    assert.deepEqual([release.date, release.status, release.title], ['2026-12-15', 'done', 'Validator reads version 4']);
    assert.equal(release.detail, `On December 15, our validator moved to the SN25 validator release tagged ${TAG}, commit ${COMMIT.slice(0, 8)} on sn's main branch, which reads settlement amendment versions 4 and 5. The build to run now is in our notice of December 25.`);
    assert.deepEqual(release.sources, [{ label: 'The commit on sn main', kind: 'doc', ref: `https://github.com/urfoundation/sn/commit/${COMMIT}` }]);

    const ids = events.map((e) => e.id);
    assert.deepEqual(ids.slice(-13), [release.id, 'epoch-10-makeup-funding', 'epoch-10-root', 'epoch-11-price', 'epoch-11-demand-deposit', 'validator-outage-2026-12-21', 'subnet-latency-split', 'payout-root-window-epoch-12', 'cap-safe-harbor-epoch-12', scheme.id, 'capture-the-flag-pool-registered', 'providers-drawn-by-measured-speed', 'capture-the-flag-starts']);
    for (const event of [release, scheme]) {
        assert.ok(event.title.split(' ').length <= 4, 'a title is at most four words');
        assert.equal(event.key, undefined);
        assert.equal(groupByEpoch(events, mainnetEpochs).find((g) => g.events.some((e) => e.id === event.id)).id, `after-epoch-${epoch8.number}`);
    }

    // the page is public: no GitHub release, no validator's UID or operator, no internal name, path, host or id, and
    // no reply asked for, as the page gives no contact
    const words = [notice.title, ...notice.paragraphs, ...[release, scheme].flatMap((e) => [e.title, e.detail, ...e.sources.map((s) => s.label)])];
    const refs = [release, scheme].flatMap((e) => e.sources.map((s) => s.ref));
    for (const text of [...words, ...refs]) {
        assert.doesNotMatch(text, /\/releases\b|release notes|GitHub release/i, text);
        assert.doesNotMatch(text, /\$|USDC|\bUSD\b|\bUID\b|\bfarm|\babus|\bpump|\breply\b|\bOQ\d|tracker/i, text);
        assert.doesNotMatch(text, /taskworker|st_publish|\bapi\b|bringyour|\bedge-\d|\bwarp\b|\bnetwork_id\b|\bvault\b|verify\.yml|factury|[0-9a-f]{8}-[0-9a-f]{4}-/i, text);
    }
    assert.deepEqual([...words.join(' ').matchAll(/0x[0-9a-fA-F]+/g)], []);
});

test('faster providers drawn more: live since the server release of January 1, in the words the owner approved', () => {
    const milestone = events.find((e) => e.id === 'providers-drawn-by-measured-speed');
    assert.ok(milestone, 'the milestone is listed');
    assert.deepEqual([milestone.date, milestone.status, milestone.title, milestone.sources], ['2027-01-01', 'done', 'Faster providers drawn more', []]);
    assert.equal(milestone.approximate, undefined);
    assert.equal(milestone.key, undefined);
    assert.equal(whenText(parseWhen(milestone.date), { approxStart: isApproximate(milestone) }), 'Fri Jan 1');
    // pool pay itself doesn't change, it follows completed usage: the text says "earn less" for the traffic alone
    assert.equal(milestone.detail, [
        "From the network operator's server release of January 1, clients are offered providers by their measured speed.",
        "At least once a day, the network check downloads a small file through every provider.",
        "A provider that reaches 2 MB/s (16 Mbit/s), or is as fast as its distance allows, keeps its full selection weight.",
        "A slower one is offered less often in proportion, down to a tenth of its weight, so it will usually carry less traffic and earn less.",
        "A provider without a measurement yet counts half until its first one.",
        "No provider is taken off the list for its speed.",
        "The provider status shows the selection weight that results.",
    ].join(' '));
    // the day's whole date comes before the epoch's start at 22:26 UTC of the same day
    assert.deepEqual(events.slice(-2).map((e) => e.id), [milestone.id, 'capture-the-flag-starts']);
});

test('the latency split of shared subnets: live since the server release of December 22, a milestone and a notice with its update, half the shared subnets until December 23 at 18:00 UTC', () => {
    // the network operator's server change of December 21 (server feat/subnet-latency-split-ab-1209, c742013fb;
    // owner 2026-12-21, "Merge all changes. I approve all changes."): the reliability drain stores each treated
    // subnet's latency shares (model/subnet_latency_split_ab.go), half the subnets by their hash's first bit until
    // subnetLatencySplitEverySubnetFrom, 2026-12-23 18:00Z, then every one. Posted before the first server release
    // that carries it, planned for the night of December 21 to 22: the notice's paragraphs say the change
    // is rolling out with that release. It went live on December 22, and the milestone and the update say so
    const SWITCH = '2026-12-23T18:00:00Z';
    assert.equal(new Date(SWITCH).getUTCDay(), 3);
    const fullText = 'https://github.com/urfoundation/sn/blob/main/mainnet/notices/2026-12-21-subnet-latency-split.md';

    const milestone = events.find((e) => e.id === 'subnet-latency-split');
    assert.ok(milestone, 'the milestone is listed');
    assert.deepEqual([milestone.date, milestone.status, milestone.title], ['2026-12-22', 'done', 'Reliability within a shared subnet follows latency']);
    assert.equal(milestone.approximate, undefined);
    assert.equal(milestone.key, undefined);
    assert.equal(whenText(parseWhen(milestone.date), { approxStart: isApproximate(milestone) }), 'Tue Dec 22');
    assert.equal(groupByEpoch(events, mainnetEpochs).find((g) => g.events.some((e) => e.id === milestone.id)).id, `after-epoch-${mainnetEpochs.at(-1).number}`);
    // in date order: after the validator outage that began on December 21, before the milestones of epoch 12, the
    // egress hash scheme postponed, capture the flag's pool registered and its start
    const ids = events.map((e) => e.id);
    assert.deepEqual(ids.slice(-9), ['epoch-11-demand-deposit', 'validator-outage-2026-12-21', milestone.id, 'payout-root-window-epoch-12', 'cap-safe-harbor-epoch-12', 'egress-hash-scheme-epoch-12', 'capture-the-flag-pool-registered', 'providers-drawn-by-measured-speed', 'capture-the-flag-starts']);
    assert.deepEqual(milestone.sources, [{ label: 'The full notice in the sn repo', kind: 'doc', ref: fullText }]);
    assert.ok(milestone.detail.startsWith("From the network operator's server release of December 22, when several devices provide from one subnet (the /29 of an IPv4 address, the /56 of an IPv6 address), the subnet's reliability, which weights how often clients are offered its devices, is shared between them by latency instead of evenly. "));
    // the cutoff at 1.5 times the lowest latency (DefaultSubnetLatencySplitSettings CutoffRatio) and the cut of a
    // device with no latency while another is measured
    assert.match(milestone.detail, / A device at 1\.5 times or more of the subnet's lowest latency gets no share of it, and neither does a device with no latency measurement while another device there has one\. /);
    // every subnet keeps exactly its 1 per block, and a subnet of one splits 1/1
    assert.match(milestone.detail, / Each subnet keeps the same reliability in total, and a device alone on its subnet is not affected\. /);
    assert.match(milestone.detail, / Until December 23 at 18:00 UTC half of the shared subnets, chosen by a fixed hash of the subnet, used the new split and the other half kept the even one, for comparison; since then every shared subnet uses it\. /);
    assert.match(milestone.detail, / Clients are still offered providers weighted by reliability, and SN25 pool rewards are still split by completed usage\.$/);

    const notice = mainnetNotices.find((n) => n.id === 'notice-subnet-latency-split');
    assert.ok(notice, 'the notice is listed');
    // below capture the flag's start of December 31, the two fleet documents' of December 31 and 30 and the validator
    // build's of December 25, posted the day before the release
    assert.equal(mainnetNotices[5], notice);
    assert.equal(notice.date, 'December 21, 2026');
    assert.equal(noticeDay(notice), Date.UTC(2026, 11, 21));
    assert.equal(notice.title, "Reliability within a shared subnet follows latency. A device far behind the lowest latency on its subnet gets no share of it.");
    assert.equal(notice.table, undefined);
    assert.deepEqual(notice.link, { label: 'Read the full notice', href: fullText });
    assert.equal(notice.paragraphs.length, 6);
    const [rule, measure, shares, unchanged, rollout, update] = notice.paragraphs;
    assert.ok(rule.startsWith("From the network operator's next server release, planned for the night of December 21 to 22 UTC, a subnet's reliability is shared between its devices by latency instead of evenly. "));
    assert.match(rule, / It is counted in 60-second blocks, and each block of a subnet, the \/29 of an IPv4 address or the \/56 of an IPv6 address, is worth the same\.$/);
    // the URL probe's tcp time, the median of the newest three successful runs within the hour, when two or more
    // members have one (MinMeasuredMembers, UrlRunCount, UrlRunMaxAge), else the connect latency
    assert.match(measure, /^The devices of a subnet are compared by one measurement: the median time each device's three newest successful network checks of the last hour took to open a connection to a website through it, or, where fewer than two devices have such a check, each device's connection latency to the platform\. /);
    // the floor of 10 ms (LatencyFloorMillis) and the cap at half the measured throughput (CapacityFraction)
    assert.ok(shares.startsWith('A device at 1.5 times or more of the lowest latency it is compared against, counted as at least 10 ms, gets no share of the block, '));
    assert.match(shares, / each up to half the throughput measured on its connection\.$/);
    assert.match(unchanged, /^Each subnet keeps exactly the reliability it has today, and a device alone on its subnet is not affected\. /);
    assert.match(unchanged, / where devices of different networks share a subnet, earnings move between those networks\.$/);
    assert.ok(rollout.startsWith('Until December 23 at 18:00 UTC, half of the shared subnets, chosen by a fixed hash of the subnet, use the new split and the other half keep the even one, for comparison. From then on every shared subnet uses it, with no further release. '));
    assert.match(rollout, / There is nothing you need to do\.$/);

    assert.equal(update, "Update, December 30: the change has been live since the network operator's server release of December 22. The comparison ended on December 23 at 18:00 UTC, and every shared subnet has used the new split since then.");
    // the published paragraphs never say it is live; no figure of a reward, a count of devices or networks, or a share of them; and the
    // page is public: no internal name, path, host or id
    const words = [milestone.title, milestone.detail, notice.title, ...notice.paragraphs];
    assert.doesNotMatch(notice.paragraphs.slice(0, 5).join(' '), /\blive\b|\bsince December\b/i);
    for (const text of words) {
        assert.doesNotMatch(text, /\d\s?%|\$\s?\d|\d\s?α|\balpha\b|\bUSDC\b/i, text);
        assert.doesNotMatch(text, /taskworker|\bdrain\b|\bppb\b|latency_share|\bapi\b|bringyour|\bedge-\d|\bwarp\b|\bnetwork_id\b|factury|[0-9a-f]{8}-[0-9a-f]{4}-/i, text);
    }
    assert.deepEqual([...words.join(' ').matchAll(/0x[0-9a-fA-F]+/g)], []);
});

test('the validator outage of December 21 to 22: the Top 200 fleets unpaid, the share in the provider pool, no payment to the fleets promised', () => {
    const milestone = events.find((e) => e.id === 'validator-outage-2026-12-21');
    assert.ok(milestone, 'the milestone is listed');
    assert.deepEqual([milestone.date, milestone.status], ['2026-12-21T21:38Z', 'done']);
    const payouts = Number(milestone.title.match(/^Validator outage: Top 200 fleets unpaid for (\d+) payouts$/)?.[1]);
    const [, count, day, time, alpha] = milestone.detail.match(/ earned nothing in (\d+) payouts, from December 21, 21:38 UTC, to December (\d+), (\d\d:\d\d) UTC: (\d+\.\d\d) α in all\. /);
    assert.equal(Number(count), payouts, 'the title and the detail name the same number of payouts');
    // a payout every 72 minutes, 360 blocks: the count follows from the first and the last unpaid one, to a minute or so
    const hours = (Date.parse(`2026-12-${day}T${time}Z`) - Date.parse(milestone.date)) / 3_600_000;
    assert.ok(Math.abs(hours / 1.2 - (payouts - 1)) < 0.05, `${payouts} payouts in ${hours} hours`);
    assert.ok(Number(alpha) > 0);
    assert.match(milestone.detail, / The provider pool received that share, and epoch 11's root pays it out\. /);
    // 17 payouts of 4.416 α, the fleets' mean of the five payouts before; block 9,779,842 paid them 3.811 α
    assert.ok(Math.abs(Number(alpha) / payouts - 4.416) < 0.001, `${alpha} α in ${payouts} payouts`);
    assert.match(milestone.detail, / The fleets have been paid again since December 22, 18:02 UTC, about 14% less than usual in the first payout\. /);
    // whether the fleets are paid for it is not decided: the page says nothing of it, and nothing of what the error was
    assert.doesNotMatch(milestone.detail, /make-up|made up|compensat|refund|client key/i);
    assert.deepEqual(milestone.sources.map((s) => s.kind), ['substrate_block', 'substrate_block', 'substrate_block']);
    assert.deepEqual(milestone.sources.slice(0, 2).map((s) => s.ref), ['9773112', '9773892']);
    for (const source of milestone.sources) assert.ok(source.label.endsWith(`block ${Number(source.ref).toLocaleString('en-US')}`), source.label);
});

test('epoch 12 brings a longer payout root window and the cap safe harbor: two milestones, the operator guide, and the validator build both name', () => {
    // the window: the coordinator's policyAt(11) and policyAt(12), read on chain on December 24, and its bound in the sn
    // repo (mainnet/ROOT-WINDOW.md); the Safe scheduled it in block 9,787,561, December 23, 19:46 UTC
    const [before, after, start12] = [1_200, 14_400, 9_801_628];
    assert.equal((before * SECONDS_PER_BLOCK) / 3600, 4);
    assert.equal((after * SECONDS_PER_BLOCK) / 86_400, 2);
    // the first commit on sn main that admits Bittensor's runtime 602, in force since December 22, and the release that
    // carries it. It contains 2b062a79, the first that accepts the longer window
    const COMMIT = '310b437ebff281ac9afedf33e8623636113c39c9';
    const RELEASE = 'v2026.12.22-1131888770';
    const build = ` A validator needs the sn release ${RELEASE} or later, or a build from sn main at or after commit ${COMMIT.slice(0, 8)}.`;
    const links = [
        { label: `The sn release ${RELEASE}`, kind: 'doc', ref: `https://github.com/urfoundation/sn/releases/tag/${RELEASE}` },
        { label: `Commit ${COMMIT.slice(0, 8)} on sn main`, kind: 'doc', ref: `https://github.com/urfoundation/sn/commit/${COMMIT}` },
    ];
    // the block's own time, read on chain
    const at = '2026-12-25T18:39:48Z';
    const start = { label: `Epoch 12's first block, ${thousands(start12)}`, kind: 'evm_block', ref: String(start12) };

    const root = events.find((e) => e.id === 'payout-root-window-epoch-12');
    assert.ok(root, 'the root window is listed');
    assert.deepEqual([root.date, root.status, root.title], [at, 'done', 'Longer payout root window']);
    assert.ok(root.detail.startsWith(`From epoch 12, the network operator has ${thousands(after)} blocks, about 2 days, to commit an epoch's payout root, instead of ${thousands(before)} blocks, about 4 hours. The window opens when the epoch ends, so the first longer one is epoch 12's, from around ${EPOCH_13.at(0).day}. Epoch 11's root still has ${thousands(before)} blocks. `));
    assert.ok(root.detail.includes(' so they open later only when a root is late. '));
    assert.ok(root.detail.includes(' The same transaction raises the cap on all deposits together from 156,000 to 315,000 α. '));
    assert.ok(root.detail.endsWith(build));
    assert.deepEqual(root.sources, [
        { label: 'Scheduled through the governance Safe, block 9,787,561', kind: 'evm_tx', ref: '0x99a75ed2077c20c2d902aaba863364dba9e05a21ba1d90ce92cead59fae557c5' },
        { label: 'The payout root window in the sn repo', kind: 'doc', ref: 'https://github.com/urfoundation/sn/blob/main/mainnet/ROOT-WINDOW.md' },
        ...links,
        start,
    ]);

    // the safe harbor: what the published, signed line says, and no more
    const amendments = fs.readFileSync(path.join(__dirname, '../../amendments/amendments.yml'), 'utf8');
    const line = amendments.match(/UR settlement amendment v5: [^"'\n]*/)?.[0];
    assert.ok(line, 'the signed version 5 line is published');
    for (const part of ['from epoch 12,', 'cap safe harbor,', 'deposit exactly the epoch cap,', 'compliant while the source root is not committed or once its statement verifies,', 'pool weight from last verified usage within 8 epochs']) assert.ok(line.includes(part), part);
    const harbor = events.find((e) => e.id === 'cap-safe-harbor-epoch-12');
    assert.ok(harbor, 'the safe harbor is listed');
    assert.deepEqual([harbor.date, harbor.status, harbor.title], [at, 'done', 'Epoch deposit safe harbor']);
    assert.ok(harbor.detail.startsWith(`The subnet owner signed settlement amendment version 5, the cap safe harbor, on December 24. It applies from epoch 12, which starts at block ${thousands(start12)}. `));
    assert.ok(harbor.detail.includes(" From epoch 12, a deposit of exactly the epoch's cap counts as compliant while that root is not committed, and stays compliant once the usage is verified. Until then, validators take the provider pool's weight from the last verified usage, at most 8 epochs earlier. "));
    assert.ok(harbor.detail.includes(' a late or missed root alone no longer leaves the pool without weight. Pool pay is by verified usage alone and does not change. '));
    assert.ok(harbor.detail.endsWith(build));
    assert.deepEqual(harbor.sources, [
        { label: 'The amendments file', kind: 'doc', ref: 'https://ur.xyz/amendments.yml' },
        { label: 'Amendment version 5 in the sn repo', kind: 'doc', ref: 'https://github.com/urfoundation/sn/blob/main/mainnet/CAP-SAFE-HARBOR.md' },
        ...links,
        start,
    ]);

    for (const event of [root, harbor]) {
        assert.ok(event.title.split(' ').length <= 4, 'a title is at most four words');
        assert.equal(event.key, undefined);
        assert.equal(event.approximate, undefined);
        assert.equal(whenText(parseWhen(event.date), { approxStart: isApproximate(event) }), 'Fri Dec 25 · 18:39 UTC');
        for (const text of [event.title, event.detail, ...event.sources.map((s) => s.label)]) assert.doesNotMatch(text, /taskworker|\bapi\b|bringyour|\bedge-\d|\bwarp\b|\bvault\b|factury|\bUID\b/i, text);
    }

    // the operator guide names both windows, and no longer says that the signed policy fixes all of them
    const guide = fs.readFileSync(path.join(__dirname, '../../docs/operator/README.md'), 'utf8');
    assert.ok(guide.includes(`a root-commit window of ${thousands(before)} blocks (+4 h) through epoch 11 and ${thousands(after)} blocks (+48 h) from epoch 12, `));
    assert.ok(guide.includes(' The signed policy fixes them, except that the owner Safe widened the root-commit window on chain. '));
    assert.doesNotMatch(guide, /all fixed by the signed policy/);
});

test('the validator build that sets weights: a notice of December 25 with both reasons, and no other text recommends an older build', () => {
    const [RELEASE, COMMIT, OLD, TAG] = ['v2026.12.22-1131888770', '310b437e', '1ab10c7b', 'validator-v2026.12.15'];
    const notice = mainnetNotices.find((n) => n.id === 'notice-validator-build-runtime-602');
    assert.ok(notice, 'the notice is listed');
    // under capture the flag's start of December 31 and the two fleet documents' of December 31 and 30: the page shows
    // a notice closed, so its title alone has to say what to run and why
    assert.equal(mainnetNotices[4], notice);
    assert.equal(notice.date, 'December 25, 2026');
    // since runtime 607 the release it named on December 25 no longer runs, and since 608 the commit of December 31
    // doesn't either, so the title and the link name the commit that admits 608
    const RUNS_607 = '3eb0575b';
    const RUNS_608 = 'e23a5e779a1b15adea354ede205eaa831cdb6001';
    assert.equal(notice.title, `SN25 validator update, Dec 25, updated Jan 1: if you run the sn validator, please update it now to a build that contains commit ${RUNS_608.slice(0, 8)}.`);
    assert.deepEqual(notice.link, { label: 'See the commit', href: `https://github.com/urfoundation/sn/commit/${RUNS_608}` });
    assert.equal(notice.paragraphs.length, 6);
    const [, now, epoch12, todo, update, newest] = notice.paragraphs;
    assert.equal(update, `Update, December 31: Bittensor now runs runtime 607. The release ${RELEASE} and older builds don't admit it, so they set no weights. Run an sn build that contains commit ${RUNS_607}, from sn main or a later release.`);
    assert.equal(newest, `Update, January 1: Bittensor now runs runtime 608. The build we named on December 31, commit ${RUNS_607}, doesn't admit it, so it sets no weights. Run an sn build that contains commit ${RUNS_608.slice(0, 8)}, from sn main or a later release.`);
    // runtime 602's first block and its time, read on chain
    assert.ok(now.startsWith("Why now: Bittensor's runtime 602 has been in force since block 9,781,144, December 22 at 22:23 UTC. "));
    // refuses 602, not every runtime it doesn't list: a build may take a successor by itself, but one of transaction
    // version 3 only by its exact entry (sn crv4/runtime_transaction_version.go)
    assert.ok(now.endsWith(` Builds of the sn validator from before commit ${COMMIT} refuse runtime 602 and set no weights on it.`));
    const enacted = Date.parse('2026-12-22T22:23:00Z');
    const start12 = Date.parse(events.find((e) => e.id === 'payout-root-window-epoch-12').date);
    assert.ok(Math.abs((start12 - enacted) / 1000 - (9_801_628 - 9_781_144) * SECONDS_PER_BLOCK) < 10 * 60, 'the two blocks and their times agree to ten minutes');
    assert.equal(epoch12, `From epoch 12 there is a second reason. It starts at block 9,801,628, around December 25 at 18:38 UTC, and from then the payout root window is 14,400 blocks instead of 1,200. The build tagged ${TAG} and older ones don't accept that.`);
    assert.equal(todo, `What to do: run the sn release ${RELEASE} or later, or a build from sn main at or after commit ${COMMIT}. Both cover runtime 602, the longer window and settlement amendment versions 4 and 5. They replace the build we named on December 15, commit ${OLD}.`);

    // the old build is named only where the text also sends the reader to this notice, or replaces it
    const texts = [...mainnetNotices.flatMap((n) => [n.title, ...n.paragraphs]), ...events.map((e) => e.detail)];
    const old = texts.filter((text) => text.includes(OLD));
    assert.equal(old.length, 3);
    for (const text of old) assert.match(text, /our notice of December 25|They replace the build we named/, text);
    for (const text of [notice.title, ...notice.paragraphs]) assert.doesNotMatch(text, /taskworker|\bapi\b|bringyour|\bedge-\d|\bwarp\b|\bvault\b|factury|\bUID\b/i, text);
});

test("the fleet document for runtime 604: a notice of December 30 with the runtime's block, the file and the releases that accept it", () => {
    const notice = mainnetNotices.find((n) => n.id === 'notice-fleet-document-runtime-604');
    assert.equal(mainnetNotices[3], notice);
    assert.equal(notice.title, 'Provider fleet commands work again on Bittensor runtime 604');
    assert.equal(notice.paragraphs.length, 1);
    const [text] = notice.paragraphs;
    assert.match(text, /^Bittensor switched to runtime 604 on December 29 at 18:59 UTC \(block 9,830,527\)\. /);
    assert.match(text, / please download the new one, runtime-604\.json, as the miner guide says\. /);
    assert.match(text, / The provider releases from v2026\.12\.17 on accept it; you don't need to register or bind again\.$/);
    assert.deepEqual(notice.link, { label: 'The miner guide', href: '/docs/miner/advanced' });
});

test("the fleet document for runtimes 604 and 607: a notice of December 31 with the file, what it replaces and the releases that accept it", () => {
    const notice = mainnetNotices.find((n) => n.id === 'notice-fleet-document-runtimes-604-607');
    assert.equal(mainnetNotices[2], notice);
    assert.equal(notice.title, 'Provider fleet commands work again on Bittensor runtime 607');
    assert.equal(notice.paragraphs.length, 1);
    const [text] = notice.paragraphs;
    assert.match(text, /^Bittensor switched to runtime 607 on December 30 \(block 9,834,222\)\. /);
    assert.match(text, / catalog-604-607\.json, names both 604 and 607: please download it, as the miner guide says; /);
    assert.match(text, / it replaces runtime-604\.json\. The provider releases from v2026\.12\.17 on accept it; you don't need to register or bind again\.$/);
    assert.deepEqual(notice.link, { label: 'The miner guide', href: '/docs/miner/advanced' });
});

test("the fleet document for runtimes 604, 607 and 608: a notice of January 1, 2027 with the file, what it replaces and the releases that accept it", () => {
    const notice = mainnetNotices.find((n) => n.id === 'notice-fleet-document-runtimes-604-607-608');
    assert.equal(mainnetNotices[0], notice);
    assert.equal(notice.title, 'Provider fleet commands work again on Bittensor runtime 608');
    assert.equal(notice.paragraphs.length, 1);
    const [text] = notice.paragraphs;
    assert.match(text, /^Bittensor switched to runtime 608 on December 31 \(block 9,844,527\)\. /);
    assert.match(text, / catalog-604-607-608\.json, names 604, 607 and 608: please download it, as the miner guide says; /);
    assert.match(text, / it replaces catalog-604-607\.json\. The provider releases from v2026\.12\.17 on accept it; you don't need to register or bind again\.$/);
    assert.deepEqual(notice.link, { label: 'The miner guide', href: '/docs/miner/advanced' });
    // the guide it sends the miner to links that same document, with a sum and no placeholder
    const guide = fs.readFileSync(path.join(__dirname, '../../docs/miner/advanced.md'), 'utf8');
    assert.match(guide, /fleet-runtime-authority\/catalog-604-607-608\.json\) has the SHA-256 `[0-9a-f]{64}`/);
});

test('capture the flag starts with epoch 13: the notice of its start, its pool registered and its start as milestones, and /ctf counting down to it', () => {
    // the pool registered through the 72-hour timelock, the carry created and the subnet owner's version 3 entry signed
    // (sn CAPTURETHEFLAG.md §11.2; the draw and the cap, CAPTURETHEFLAG-DRAW-MIX.md): epoch 13's first block
    const START = EPOCH_13.start;
    assert.equal(START, 9852028);
    const START_AT = `${EPOCH_13.at(0).date.toISOString().slice(0, 16)}Z`;

    const notice = mainnetNotices.find((n) => n.id === 'notice-capture-the-flag-starts');
    assert.ok(notice, 'the notice is listed');
    // under the fleet document's of January 1, 2027, dated the day it was posted, with its full text in the sn repo, named by that day
    assert.equal(mainnetNotices[1], notice);
    const posted = POSTED.toISOString().slice(0, 10);
    assert.ok(posted >= '2026-12-31' && POSTED < EPOCH_13.at(0).date, `posted ${posted}, before the start`);
    assert.deepEqual(notice.link, { label: 'Read the full notice', href: `https://github.com/urfoundation/sn/blob/main/mainnet/notices/${posted}-capture-the-flag-starts-epoch-13.md` });
    assert.equal(notice.links, undefined);
    assert.equal(notice.table, undefined);
    assert.equal(notice.paragraphs.length, 5);
    const [start, slots, draw, split, paid] = notice.paragraphs;
    assert.equal(start, `Capture the flag starts with SN25 settlement epoch 13, which starts at block 9,852,028, about ${EPOCH_13.at(0).text.replace(' at ', ', 2027 at ')}. Its pool, pool 4,294,967,297, is registered on chain, the carry contract that keeps its pots with the pool is created, and the subnet owner has signed the settlement amendment entry, version 3, that starts capture the flag with epoch 13, published at ur.xyz/amendments.yml. The milestones below link each step on chain.`);
    assert.ok(start.includes(`at block ${thousands(START)}, `));
    assert.ok(slots.includes(` divided by ${thousands(249 * (5 + 5))}. `));
    // the draw as the entry states it: the operator's secret committed with its list, mixed with drand's round, the
    // secret published with the root, and the award cap
    assert.match(draw, /each operator commits its list of entries on chain, and with it a secret of its own\. A drand round published after that commitment, mixed with that secret, then picks up to five winners per country and role;/);
    assert.match(draw, / The operator publishes the secret with the epoch's payout root, so anyone can check every draw\. /);
    assert.match(draw, /, at most 5 α per award; a client that wins as provider and as extender has two awards\. What the cap holds back stays in the pot\.$/);
    // the split as the entry states it (shares pool 4/10 ctf 1/10 head 5/10, head cedes to pool), and what it is
    // before: fleets are weighted, so the change is real from epoch 13's first block, and the notice says so
    assert.match(split, /^From epoch 13, capture the flag gets 1\/10 of the providers' share of SN25 emission, the provider pools 4\/10 and the top-level miners 5\/10\. Through epoch 12, the provider pools get 7\/10 and the top-level miners 3\/10, so the provider pools' part becomes smaller and the top-level miners' part larger\. The providers' share itself is 10% of SN25's miner emission\. A rise to 15% is planned for the first half of January: UR's validator would then weight 15% for the providers, and the Network Capacity Reserve's part would fall from 90% to 85%\. Each validator sets its own weights\. Providers would be paid the full 15% only once the other validators weight it too; while some still weight 10%, it would be less\. For the same share of the usage, a provider in the pool gets about 43% less alpha from epoch 13 than through epoch 12 \(4\/10 instead of 7\/10 of the providers' share\)\. With a providers' share of 15%, it would be about 14% less \(6% instead of 7% of the miner emission\)\. Both hold as long as the emission stays the same and top-level miners are weighted\. While no top-level miner is weighted, the provider pools also get the top-level miners' share\. /);
    assert.equal(Math.round((1 - (4 / 10) / (7 / 10)) * 100), 43, 'from 7/10 to 4/10 of the providers\' share');
    // the rise of the providers' share to 15% of the miner emission is announced as planned, with no day; its figures
    // are the same split's at 15%: the pools' 4/10 against the 7/10 of 10% before, and epoch 4's 1,195.84 α half again
    const pools = [(10 * 7) / 10, (15 * 4) / 10];
    assert.ok(split.includes(` (${pools[1]}% instead of ${pools[0]}% of the miner emission). `));
    assert.equal(Math.round((1 - pools[1] / pools[0]) * 100), 14, 'from 7% to 6% of the miner emission');
    const flag = [1195.84 / 10, (1195.84 / 10) * (15 / 10)];
    assert.ok(split.includes(` At epoch 4's scale, and with all validators weighting it, capture the flag gets about ${flag[0].toFixed(2)} α an epoch, and a slot is worth about ${(flag[0] / 2490).toFixed(3)} α; for a whole epoch at 15%, that would be about ${flag[1].toFixed(2)} α and ${(flag[1] / 2490).toFixed(3)} α. These figures are not a forecast. `));
    assert.match(split, / These figures are not a forecast\. Rewards are paid in alpha, whose value changes and can fall, /);
    // claims open 14,400 blocks after the root is committed, and from epoch 12 the root may come up to 14,400 blocks
    // after the epoch's end
    const claims = [1, 2].map((windows) => EPOCH_13.at(50_400 + windows * 14_400).day);
    // the last sentence of the owner's funds disclaimer (localizations bittensor_funds_disclaimer_funds_only), as written
    assert.equal(paid, `Winners are paid to the payout wallet the provider pool already uses, so there is nothing new to sign. Epoch 13 ends about ${EPOCH_13.at(50_400).text}. Its draw follows, and its capture the flag claims open with its pool claims, in the same claim flow, once the validator has approved its root and the 14,400-block challenge period has passed: between about ${claims.join(' and ')}, depending on when the root is committed. Claims never expire. URnetwork does not touch and is not responsible for any user funds. ur.xyz/ctf shows every country's slots and counts down to the start. A validator needs an sn build that contains commit e23a5e77, from sn main or a later release. It admits Bittensor's runtime 608 and weights the capture the flag pool by default. The release v2026.12.22-1131888770 doesn't admit any runtime after 602. For the planned 15%, it will need a newer release, which this page will name, and a treasury approval of its own signed for 15%. Miners do not need to do anything.`);
    assert.ok(paid.includes(' URnetwork does not touch and is not responsible for any user funds. '));
    // plain words and no earnings promises (sn design/ctf/SEO.md §2.3)
    const avoid = /guarantee|risk-free|\breturns?\b|\byield|\bAPY\b|lottery|jackpot|\bbet\b|invest|passive income|get rich|easy money|financial freedom|quit your job|\bjobs?\b|hiring|salary|wage|\$\s?\d/i;
    assert.doesNotMatch(`${notice.title} ${notice.paragraphs.join(' ')}`, avoid);
    assert.equal(notice.title, `Capture the flag starts with epoch 13, about ${EPOCH_13.at(0).text}: ten slots in every country each epoch, beside the provider pool.`);
    // the notice of November 11 says so in its newest update, first
    assert.equal(mainnetNotices.find((n) => n.id === 'notice-capture-the-flag').paragraphs[0], `Update, ${dayText(POSTED)}: capture the flag starts with epoch 13, at block 9,852,028, about ${EPOCH_13.at(0).text} (the notice of ${dayText(POSTED)}). Its draw mixes the drand round with each operator's own secret, and each award is at most 5 α.`);

    // its milestones, last and in date order: the pool registered (done) and the start (scheduled, epoch 13's first block)
    const ids = events.map((e) => e.id);
    assert.deepEqual(ids.slice(-4), ['egress-hash-scheme-epoch-12', 'capture-the-flag-pool-registered', 'providers-drawn-by-measured-speed', 'capture-the-flag-starts']);
    const registered = events.find((e) => e.id === 'capture-the-flag-pool-registered');
    const starts = events.find((e) => e.id === 'capture-the-flag-starts');
    // the day the timelock's operation executed: no earlier than the milestone before it, and no later than the notice
    assert.match(registered.date, /^\d{4}-\d{2}-\d{2}$/);
    assert.ok(registered.date >= '2026-12-31' && registered.date <= posted, registered.date);
    assert.deepEqual([registered.status, registered.title], ['done', "Capture the flag pool registered"]);
    assert.deepEqual([starts.date, starts.status, starts.title], [START_AT, 'scheduled', 'Capture the flag starts']);
    const START_DAY = EPOCH_13.at(0).date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', timeZone: 'UTC' }).replace(',', '');
    assert.equal(whenText(parseWhen(starts.date), { approxStart: isApproximate(starts) }), `${START_DAY} · ≈${START_AT.slice(11, 16)} UTC`);
    assert.ok(starts.detail.includes(` Epoch 13 ends about ${EPOCH_13.at(50_400).text}. `));
    for (const event of [registered, starts]) {
        assert.equal(event.key, undefined);
        assert.equal(groupByEpoch(events, mainnetEpochs).find((g) => g.events.some((e) => e.id === event.id)).id, `after-epoch-${mainnetEpochs.at(-1).number}`);
        assert.doesNotMatch(`${event.title} ${event.detail}`, avoid);
    }
    assert.ok(starts.detail.startsWith(`Capture the flag starts with epoch 13, at block ${thousands(START)}. `));
    // the registration, the carry and its creation are on chain; until their refs are filled in, the page hides them
    assert.deepEqual(registered.sources.map((s) => [s.label, s.kind]), [
        ["Upgrade and registration through the timelock", 'evm_tx'],
        ["Carry contract", 'evm_address'],
        ["Carry contract created", 'evm_tx'],
        ["Signed amendment entry", 'doc'],
        ["The full notice in the sn repo", 'doc'],
    ]);
    assert.deepEqual(registered.sources.slice(3).map((s) => s.ref), ['https://ur.xyz/amendments.yml', notice.link.href]);
    for (const source of registered.sources.slice(0, 3)) assert.match(source.ref, REF_FORMATS[source.kind], source.label);
    assert.deepEqual(starts.sources, [
        { label: 'Capture the flag on ur.xyz', kind: 'doc', ref: 'https://ur.xyz/ctf' },
        { label: 'The design, CAPTURETHEFLAG.md', kind: 'doc', ref: 'https://github.com/urfoundation/sn/blob/main/CAPTURETHEFLAG.md' },
        { label: `Epoch 13's first block, ${thousands(START)}`, kind: 'evm_block', ref: '' },
    ]);

    // /ctf counts down to the same start (scripts/ctf-import.mjs FIRST_EPOCH, on the site's time basis)
    assert.equal(FIRST_EPOCH, 13);
});
