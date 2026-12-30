// /mainnet in every language: the page's data with each language's copy
// (components/pages/mainnet/copy.js), as Mainnet.jsx and the static route
// write it. The notices run newest first in every language, in the order the
// data sorts them (data/mainnet.js newestFirst, tests/mainnet-timeline.test.mjs),
// and each is dated by the day it was posted, written in its language; the
// milestones, the box and the epochs are translated, with the data's dates,
// statuses, figures and links; and the summary's model, which the static page
// hands its island, is in the page's language. English is as it was.
//
// Usage: node --test src/i18n/pages/mainnet/mainnet-languages.test.mjs   (from react/; no network)
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

import { loadPageCopy } from '../../page-copy.js';
import { mainnetActions, mainnetEpochs, mainnetNotices, noticeDay, SECONDS_PER_BLOCK } from '../../../data/mainnet.js';
import { BLOCK_ANCHORS } from '../../../lib/block-anchors.js';
import { localizeActions, localizeEpochs, localizeEvents, localizeNotices, noticeDate } from '../../../components/pages/mainnet/copy.js';
import { epochBlocks, figure, groupByEpoch, isApproximate, parseWhen, sourceRows, whenText } from '../../../components/pages/mainnet/timeline.js';
import { axisNow, summaryModel } from '../../../components/pages/mainnet/summary.js';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const { events, explorers } = JSON.parse(fs.readFileSync(path.join(HERE, '../../../data/mainnet-timeline.json'), 'utf8'));
const LANGS = ['en', 'ru', 'ar', 'zh', 'de', 'es'];
const page = await loadPageCopy('mainnet');
const data = await loadPageCopy('mainnet/data');
const timeline = await loadPageCopy('mainnet/timeline');
const translated = LANGS.filter((lang) => lang !== 'en' && fs.existsSync(path.join(HERE, `${lang}.js`)));

test('English is the data\'s own words, and a notice is dated as the data dates it', () => {
    assert.deepEqual(localizeEvents(events, timeline('en')), events);
    for (const notice of localizeNotices(mainnetNotices, data('en'), page('en'))) {
        const own = mainnetNotices.find((n) => n.id === notice.id);
        assert.deepEqual({ ...notice, dateText: undefined }, { ...own, dateText: undefined });
        // the formatter writes back the very date the data gives, "November 11, 2026"
        assert.equal(notice.dateText, own.date, notice.id);
    }
    const actions = localizeActions(mainnetActions, data('en'));
    assert.deepEqual(actions.steps, mainnetActions.steps);
    assert.equal(actions.closing.replace(/\{link(\d+)\}/g, (_, n) => actions.links[n - 1].text), mainnetActions.closing.map((run) => run.text).join(''));
    assert.deepEqual(actions.links.map((link) => link.href), mainnetActions.closing.filter((run) => run.href).map((run) => run.href));
    assert.deepEqual(localizeEpochs(mainnetEpochs, data('en')), mainnetEpochs);
});

test('the notices run newest first in every language, each dated in its language by the day it was posted', () => {
    const order = mainnetNotices.map((n) => n.id);
    for (const lang of translated) {
        const t = page(lang);
        const notices = localizeNotices(mainnetNotices, data(lang), t);
        assert.deepEqual(notices.map((n) => n.id), order, `${lang}: the data's order`);
        for (const notice of notices) {
            const own = mainnetNotices.find((n) => n.id === notice.id);
            // translated, the same paragraphs, the same link
            assert.notEqual(notice.title, own.title, `${lang}: ${notice.id} title`);
            assert.equal(notice.paragraphs.length, own.paragraphs.length, `${lang}: ${notice.id} paragraphs`);
            notice.paragraphs.forEach((p, i) => assert.notEqual(p, own.paragraphs[i], `${lang}: ${notice.id} paragraph ${i}`));
            assert.equal(notice.link.href, own.link.href);
            assert.notEqual(notice.link.label, own.link.label, `${lang}: ${notice.id} link`);
            // dated from the data: the day, month and year it was posted
            const day = new Date(noticeDay(own));
            assert.equal(notice.dateText, noticeDate(own, t));
            assert.ok(notice.dateText.includes(String(day.getUTCDate())), `${lang}: ${notice.id} ${notice.dateText}`);
            assert.ok(notice.dateText.includes(String(day.getUTCFullYear())), `${lang}: ${notice.id} ${notice.dateText}`);
            assert.ok(notice.dateText.includes(t.dates.monthsLong[day.getUTCMonth()]), `${lang}: ${notice.id} ${notice.dateText}`);
        }
    }
});

test('every milestone, step and epoch is translated, with the data\'s dates, statuses and links', () => {
    for (const lang of translated) {
        const t = page(lang);
        const mine = localizeEvents(events, timeline(lang));
        mine.forEach((event, i) => {
            const own = events[i];
            assert.equal(event.id, own.id);
            for (const key of ['date', 'status', 'key', 'approximate']) assert.equal(event[key], own[key], `${lang}: ${own.id} ${key}`);
            assert.notEqual(event.title, own.title, `${lang}: ${own.id} title`);
            assert.notEqual(event.detail, own.detail, `${lang}: ${own.id} detail`);
            assert.deepEqual(event.sources.map(({ kind, ref }) => ({ kind, ref })), own.sources.map(({ kind, ref }) => ({ kind, ref })), `${lang}: ${own.id} sources`);
            // the page links the same sources, in the language's words
            const rows = sourceRows(event.sources, explorers, { t });
            const english = sourceRows(own.sources, explorers);
            assert.deepEqual([...rows.rows, ...rows.folded].map((r) => r.link.href), [...english.rows, ...english.folded].map((r) => r.link.href), `${lang}: ${own.id} links`);
        });
        // grouped as in English, under the language's names
        const groups = groupByEpoch(mine, localizeEpochs(mainnetEpochs, data(lang)), { before: data(lang).before, t });
        assert.deepEqual(groups.map((g) => g.id), groupByEpoch(events, mainnetEpochs).map((g) => g.id), lang);
        const englishTitles = groupByEpoch(events, mainnetEpochs).map((g) => g.title);
        groups.forEach((g, i) => assert.notEqual(g.title, englishTitles[i], `${lang}: ${g.id}`));
        const actions = localizeActions(mainnetActions, data(lang));
        actions.steps.forEach((step, i) => assert.notEqual(step.detail, mainnetActions.steps[i].detail, `${lang}: step ${i}`));
        assert.match(actions.closing, /\{link1\}/, `${lang}: the closing paragraph links the apps`);
        // an epoch's summary is the translation's (German keeps "Version 1" as it is)
        localizeEpochs(mainnetEpochs, data(lang)).forEach((epoch, i) => {
            assert.equal(epoch.start.block, mainnetEpochs[i].start.block);
            assert.equal(epoch.summary, data(lang).epochs[epoch.number], `${lang}: epoch ${epoch.number}`);
        });
    }
});

test('a notice\'s table is in each language\'s words, with the data\'s amounts, days and transactions', () => {
    const tables = mainnetNotices.filter((n) => n.table);
    assert.ok(tables.length > 0, 'a notice has a table');
    for (const lang of LANGS) {
        const t = page(lang);
        const words = data(lang);
        for (const notice of localizeNotices(tables, words, t)) {
            const own = tables.find((n) => n.id === notice.id);
            const copy = words.notices[notice.id].table;
            const where = `${lang}: ${notice.id}`;
            // the caption and the headings are the language's copy, in the data's columns
            assert.equal(notice.table.caption, copy.caption, where);
            assert.deepEqual(Object.keys(notice.table.columns), Object.keys(own.table.columns), where);
            for (const key of Object.keys(own.table.columns)) assert.equal(notice.table.columns[key], copy.columns[key], `${where}: ${key}`);
            if (lang !== 'en') assert.notEqual(notice.table.caption, own.table.caption, `${where}: the caption is translated`);
            // each row the data's, but for the words of its cells, which are the language's copy
            assert.equal(notice.table.rows.length, own.table.rows.length, where);
            notice.table.rows.forEach((row, i) => {
                const mine = own.table.rows[i];
                assert.deepEqual(Object.keys(row), Object.keys(mine), `${where}: row ${i}`);
                assert.equal(row.epoch, mine.epoch, `${where}: row ${i}`);
                for (const key of Object.keys(mine).filter((k) => k !== 'epoch')) {
                    const { text, ...figures } = row[key];
                    const { text: english, ...ownFigures } = mine[key];
                    assert.deepEqual(figures, ownFigures, `${where}: epoch ${mine.epoch} ${key}`);
                    if (typeof english === 'string') {
                        assert.equal(text, copy.rows[i][key], `${where}: epoch ${mine.epoch} ${key}`);
                        if (lang !== 'en') assert.notEqual(text, english, `${where}: epoch ${mine.epoch} ${key} is translated`);
                    }
                }
            });
        }
    }
});

test('dates and blocks are written in each language, at the same UTC times, with the English figures (Spanish, German and Russian: Intl\'s)', () => {
    const at = (value, t, options = {}) => whenText(parseWhen(value), { ...options, t });
    for (const lang of LANGS) {
        const t = page(lang);
        // Thu Oct 8 · 18:36 UTC, its weekday and month in the language
        const one = at('2026-10-08T18:36:12Z', t);
        assert.ok(one.includes('18:36 UTC') && one.includes(t.dates.weekdays[4]) && one.includes(t.dates.months[9]) && /\b8\b|8日/.test(one), `${lang}: ${one}`);
        // across days, with the arrow that points on in the language
        const two = at('2026-10-21T18:09:00Z/2026-10-22T18:09:00Z', t, { approxStart: true });
        assert.ok(two.includes(` ${t.labels.arrow} `) && two.includes('≈18:09') && two.endsWith(' UTC'), `${lang}: ${two}`);
        // a scheduled milestone keeps its ≈ (one at epoch 9's projected end: the claims of epochs 7 and 8, the data's
        // last scheduled one with a time, opened on December 6), and a done one has none
        const scheduled = { id: 'scheduled', date: '2026-12-11T18:35:24Z', status: 'scheduled' };
        assert.match(whenText(parseWhen(scheduled.date), { approxStart: isApproximate(scheduled), t }), /≈18:35 UTC$/, lang);
        const done = events.find((e) => e.id === 'epoch-8-claims');
        assert.match(whenText(parseWhen(done.date), { approxStart: isApproximate(done), t }), /[^≈]18:40 UTC$/, lang);
        // 50,400 blocks and 7 days, and epoch 0's 7,200 blocks and 1 day, each as the language writes figures
        const week = epochBlocks(mainnetEpochs[1], { lang, t });
        assert.ok([9247228, 9297628, 50400, 7].every((n) => week.includes(figure(n, lang))), `${lang}: ${week}`);
        const day = epochBlocks(mainnetEpochs[0], { lang, t });
        assert.ok([9240028, 9247228, 7200, 1].every((n) => day.includes(figure(n, lang))), `${lang}: ${day}`);
    }
    // Spanish, German and Russian write figures as Intl does for the page, as on /ctf and their other pages
    // (Russian groups with no-break spaces); Chinese and Arabic keep the English separators
    assert.equal(epochBlocks(mainnetEpochs[1], { lang: 'ru', t: page('ru') }), 'Блоки 9\u00a0247\u00a0228 → 9\u00a0297\u00a0628 · 50\u00a0400 блоков, 7 дней');
    assert.equal(epochBlocks(mainnetEpochs[1], { lang: 'de', t: page('de') }), 'Blöcke 9.247.228 → 9.297.628 · 50.400 Blöcke, 7 Tage');
    assert.equal(epochBlocks(mainnetEpochs[0], { lang: 'de', t: page('de') }), 'Blöcke 9.240.028 → 9.247.228 · 7.200 Blöcke, 1 Tag');
    assert.equal(epochBlocks(mainnetEpochs[1], { lang: 'zh', t: page('zh') }), '区块 9,247,228 → 9,297,628 · 50,400 个区块，7 天');
    assert.equal(epochBlocks(mainnetEpochs[1], { lang: 'es', t: page('es') }), 'Bloques 9.247.228 → 9.297.628 · 50.400 bloques, 7 días');
    assert.equal(epochBlocks(mainnetEpochs[0], { lang: 'es', t: page('es') }), 'Bloques 9.240.028 → 9.247.228 · 7200 bloques, 1 día');
    assert.equal(epochBlocks(mainnetEpochs[0], { lang: 'ar', t: page('ar') }), 'الكتل 9,240,028 ← 9,247,228 · 7,200 كتلة، 1 يوم');
    assert.equal(at('2026-10-08T18:36:12Z', page('de')), 'Do., 8. Okt. · 18:36 UTC');
    assert.equal(at('2026-10-08T18:36:12Z', page('zh')), '10月8日周四 · 18:36 UTC');
});

test('every language gives epoch 13\'s start, its end and its claims at the day and minute the chain projects', () => {
    // the start and its projection from the newest block anchor before it, as tests/mainnet-timeline.test.mjs has them
    const START = 9_852_028;
    const anchor = BLOCK_ANCHORS.filter((a) => a.block < START).at(-1);
    const at = (blocks) => new Date(Math.round((Date.parse(anchor.time) + (START + blocks - anchor.block) * SECONDS_PER_BLOCK * 1000) / 60_000) * 60_000);
    const [start, end, first, last] = [0, 50_400, 50_400 + 14_400, 50_400 + 2 * 14_400].map(at);
    for (const lang of LANGS) {
        const dayText = (date) => date.toLocaleDateString(lang === 'ar' ? 'ar-u-nu-latn' : lang, { month: 'long', day: 'numeric', timeZone: 'UTC' });
        // a day of the start's month and any time in UTC, as the language writes them
        const month = dayText(new Date(Date.UTC(start.getUTCFullYear(), start.getUTCMonth(), 1)));
        const days = new RegExp(`(?<!\\d)${month.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/1(?!.*\d)/, '\\d{1,2}')}(?!\\d)`, 'g');
        const says = (text, where, dates, clocks, posted = null) => {
            // the day an update was posted, where it is another day of the same month, is no day of the start's
            const found = [...text.matchAll(days)].map((m) => m[0]).filter((day) => !posted || day === dayText(start) || day !== dayText(posted));
            assert.deepEqual([...new Set(found)], dates.map(dayText), `${lang}: ${where}: ${text}`);
            assert.deepEqual([...new Set([...text.matchAll(/\d{1,2}:\d{2}/g)].map((m) => m[0]))], clocks.map((d) => d.toISOString().slice(11, 16)), `${lang}: ${where}: ${text}`);
        };
        const notices = localizeNotices(mainnetNotices, data(lang), page(lang));
        const notice = notices.find((n) => n.id === 'notice-capture-the-flag-starts');
        says(notice.title, 'the title', [start], [start]);
        says(notice.paragraphs[0], 'the start', [start], [start]);
        says(notices.find((n) => n.id === 'notice-capture-the-flag').paragraphs[0], 'the update', [start], [start], new Date(noticeDay(notice)));
        const claims = notice.paragraphs[4];
        assert.ok([end, last].every((d) => claims.includes(dayText(d))) && claims.includes(end.toISOString().slice(11, 16)), `${lang}: ${claims}`);
        // the claims open between two days, the first of them by its number alone where the language writes the month once
        assert.match(claims.slice(claims.indexOf('14')), new RegExp(`(?<!\\d)${first.getUTCDate()}(?!\\d).*(?<!\\d)${last.getUTCDate()}(?!\\d)`), `${lang}: ${claims}`);
        const known = new Set([end, first, last].map(dayText));
        for (const [day] of claims.matchAll(days)) assert.ok(known.has(day), `${lang}: ${day} in ${claims}`);
        const milestone = (id) => localizeEvents(events, timeline(lang)).find((e) => e.id === id).detail;
        says(milestone('capture-the-flag-starts'), 'the milestone', [end], [end]);
        says(milestone('payout-root-window-epoch-12'), 'the longer root window', [start], []);
        says(page(lang).settlement.paragraphs.at(-1), 'the settlement versions', [start], []);
    }
});

test('the summary\'s model is in the page\'s language, and its island writes "now" in it', () => {
    const english = summaryModel(events, mainnetEpochs);
    for (const lang of translated) {
        const t = page(lang);
        const model = summaryModel(localizeEvents(events, timeline(lang)), mainnetEpochs, { t });
        // the same axis, bands and markers as English, in the language's words
        assert.deepEqual(model.bands.map((b) => [b.group, b.startMs, b.endMs]), english.bands.map((b) => [b.group, b.startMs, b.endMs]), lang);
        assert.deepEqual(model.markers.map((m) => [m.id, m.n, m.band, m.at, m.lane]), english.markers.map((m) => [m.id, m.n, m.band, m.at, m.lane]), lang);
        model.markers.forEach((m, i) => {
            assert.notEqual(m.title, english.markers[i].title, `${lang}: ${m.id}`);
            assert.ok(m.label.startsWith(`${m.n}. ${m.title}`), `${lang}: ${m.label}`);
            assert.ok(m.label.includes(t.labels.status[m.status]), `${lang}: ${m.label}`);
        });
        model.bands.forEach((b, i) => assert.notEqual(b.name, english.bands[i].name, `${lang}: ${b.group}`));
        assert.equal(model.t.summary.title, t.summary.title);
        assert.deepEqual(JSON.parse(JSON.stringify(model)), model, `${lang}: plain data, for the island`);
        // "now", as the island draws it after hydration
        const now = axisNow(model, Date.UTC(2026, 9, 15, 5, 6, 36));
        assert.ok(now.pin.text.includes('05:06 UTC') && now.pin.text.includes(t.dates.months[9]), `${lang}: ${now.pin.text}`);
    }
});
