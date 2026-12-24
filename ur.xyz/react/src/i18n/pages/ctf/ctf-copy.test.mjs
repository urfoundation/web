// The capture the flag pages' copy in every site language (this directory:
// en.js and its translations, and names/, the countries' names): what the
// staleness gate (tests/i18n-staleness.mjs) does not see.
//
// - Shape: a translation has en.js's keys, arrays and plural nodes; every
//   string keeps its English's {placeholders} and <tags>, and a plural node
//   gives every form its language has (Intl.PluralRules), each with the
//   placeholders of the English forms.
// - Words: no page in any language calls capture the flag a lottery, a
//   jackpot or a bet (sn design/ctf/SEO.md §2.3); a translation says "the
//   draw" and "chance to win" in its own words, and names the draw as a
//   public, verifiable random selection, never with the words of drawing lots
//   (the owner's decision of 2026-11-12).
// - Search: in every phase of the data (the committed snapshot and an answer
//   of each phase, tests/ctf-fixtures.mjs), with one network operator and with
//   two (the pages combine every operator of the operator list, and the slot
//   counts and per-operator lists then take their own forms), every title fits
//   60 graphemes and every description 175 characters, and none repeats within
//   a language.
// - Before a draw no sentence shows a chance (a percentage).
// - Names: names/<lang>.js is what scripts/ctf-names.mjs writes (CLDR's names
//   and A–Z, node's ICU permitting), complete, and each form a plain phrase;
//   where the site departs from CLDR (format.js REGION_NAMES: 香港, 澳门 and
//   台湾 in Chinese, Гонконг and Макао in Russian, Hongkong and Macau in
//   German, هونغ كونغ and ماكاو in Arabic, Hong Kong, Macao and Latin
//   American CLDR's names in Spanish), every form says so, or is
//   a shorter name of its own ("Georgia del Sur") that keeps nothing of
//   CLDR's.
//
// Usage (from react/): node --test src/i18n/pages/ctf/ctf-copy.test.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath, pathToFileURL } from 'node:url';

import { normalize } from '../../../../../scripts/ctf-import.mjs';
import { namesFiles } from '../../../../../scripts/ctf-names.mjs';
import { PRELAUNCH, SLOT2, SNAPSHOT, combined, drawnAnswer, firstAnswer } from '../../../../tests/ctf-fixtures.mjs';
import {
    DESCRIPTION_MAX,
    TITLE_MAX,
    buildModel,
    countryDescription,
    countryMessage,
    countryTitle,
    defaultWinRule,
    hubDescription,
    hubTitle,
    lastEpochFacts,
    localModel,
    presenceSentence,
    roleLine,
    titleLength,
    uninhabitedSentence,
} from '../../../components/pages/ctf/model.js';
import { ctfCardAlt } from '../../../components/pages/ctf/og.js';
import { CHANCE_SHOWN, DEFAULT_WIN } from '../../../components/pages/ctf/indexing.js';
import { REGION_NAMES } from '../../format.js';
import group from './group.js';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const LANGS = ['ru', 'ar', 'zh', 'de', 'es'];
const load = async (file) => (fs.existsSync(path.join(HERE, file)) ? (await import(pathToFileURL(path.join(HERE, file)).href)).default : null);
const EN = await load('en.js');
const COPY = Object.fromEntries(await Promise.all(LANGS.map(async (lang) => [lang, await load(`${lang}.js`)])));
const NAMES = Object.fromEntries(await Promise.all(['en', ...LANGS].map(async (lang) => [lang, await load(`names/${lang}.js`)])));
const present = LANGS.filter((lang) => COPY[lang]);
const DAY = '2026-12-04';

const CATEGORIES = new Set(['zero', 'one', 'two', 'few', 'many', 'other']);
const isPlural = (v) => Boolean(v) && typeof v === 'object' && !Array.isArray(v) && 'other' in v && Object.keys(v).every((k) => CATEGORIES.has(k));
// A country's forms are one placeholder to a translation, which takes the form its grammar needs
// ({in} where English writes "in {the}"); so are a card's {where} and {whereIn}, and a date's
// month as a name or a number ({month}, {monthShort}, {mon}).
const ALIKE = { name: 'country', the: 'country', The: 'country', short: 'country', in: 'country', In: 'country', inShort: 'country', where: 'where', whereIn: 'where', month: 'month', monthShort: 'month', mon: 'month' };
// the plural categories that are one number in a language (Russian's "one" is 1, 21, 31…; Chinese has only "other")
const EXACT = { de: ['one'], es: ['one'], ar: ['zero', 'one', 'two'] };
const placeholders = (s) => [...new Set([...s.matchAll(/\{([A-Za-z][A-Za-z0-9_]*)\}/g)].map((m) => ALIKE[m[1]] || m[1]))].sort();
const tags = (s) => [...s.matchAll(/<(\/?)([a-z][a-z0-9]*)>/g)].map((m) => `${m[1]}${m[2]}`).sort();
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

/** Every string of a copy object, with its key path. */
function* strings(value, at = '') {
    if (typeof value === 'string') yield [at, value];
    else if (Array.isArray(value)) for (const [i, v] of value.entries()) yield* strings(v, `${at}.${i}`);
    else if (value && typeof value === 'object') for (const [k, v] of Object.entries(value)) yield* strings(v, at ? `${at}.${k}` : k);
}

/** The problems of a translation's shape against the English, with key paths. */
function shapeProblems(lang, en, tr, at = '') {
    const out = [];
    if (typeof en === 'string') {
        if (typeof tr !== 'string') return [`${at}: a string in English`];
        if (!same(placeholders(en), placeholders(tr))) out.push(`${at}: placeholders ${placeholders(tr).join(',')} for ${placeholders(en).join(',')}`);
        if (!same(tags(en), tags(tr))) out.push(`${at}: tags ${tags(tr).join(',')} for ${tags(en).join(',')}`);
        if (/^\s|\s$/.test(en) !== /^\s|\s$/.test(tr) && lang !== 'zh') out.push(`${at}: the English begins or ends with a space and the translation does not, or the other way round`);
        return out;
    }
    if (isPlural(en)) {
        if (!isPlural(tr)) return [`${at}: a plural node in English`];
        const needs = new Intl.PluralRules(lang).resolvedOptions().pluralCategories;
        for (const category of needs) if (!(category in tr)) out.push(`${at}: no "${category}" form`);
        const english = new Set(Object.values(en).flatMap(placeholders));
        const tagSet = tags(en.other);
        for (const [category, form] of Object.entries(tr)) {
            const has = placeholders(form);
            for (const name of has) if (!english.has(name)) out.push(`${at}.${category}: placeholder {${name}} the English has not`);
            for (const name of english) {
                // a form may leave out the count where its category is a single number ("one at most", Arabic's dual)
                if (!has.includes(name) && !(name === 'count' && (EXACT[lang] || []).includes(category))) out.push(`${at}.${category}: no {${name}}`);
            }
            if (!same(tags(form), tagSet)) out.push(`${at}.${category}: tags ${tags(form).join(',')} for ${tagSet.join(',')}`);
        }
        return out;
    }
    if (Array.isArray(en)) {
        if (!Array.isArray(tr) || tr.length !== en.length) return [`${at}: an array of ${en.length} in English`];
        return en.flatMap((v, i) => shapeProblems(lang, v, tr[i], `${at}.${i}`));
    }
    if (en && typeof en === 'object') {
        if (!tr || typeof tr !== 'object' || Array.isArray(tr)) return [`${at}: an object in English`];
        for (const key of Object.keys(tr)) if (!(key in en)) out.push(`${at ? `${at}.` : ''}${key}: not in English`);
        for (const [key, v] of Object.entries(en)) {
            if (!(key in tr)) out.push(`${at ? `${at}.` : ''}${key}: missing`);
            else out.push(...shapeProblems(lang, v, tr[key], at ? `${at}.${key}` : key));
        }
        return out;
    }
    return [];
}

test('every translation has the English\'s keys, placeholders, tags and plural forms', () => {
    if (group.localized) assert.deepEqual(present, LANGS, 'a localized group has all five translations');
    for (const lang of present) {
        assert.deepEqual(shapeProblems(lang, EN, COPY[lang]), [], lang);
    }
});

// The words the owner ruled out (sn design/ctf/SEO.md §2.3: lottery, jackpot,
// bet), and their kin, in each language; "draw", "pot" and "chance to win" stay.
const BANNED = {
    en: /\b(lotter(y|ies)|jackpots?|bets?|betting|gambl\w*|raffle\w*|sweepstake\w*)\b/i,
    ru: /(лотере|джекпот|ставк[аиуеой]|пари\b|азартн|тотализатор)/i,
    ar: /(يانصيب|اليانصيب|لوتو|جائزة كبرى|الجائزة الكبرى|رهان|مراهنة|قمار|مقامرة|ميسر)/,
    // 奖池, a lottery's prize pool: the pot is 累积池, as on /mainnet (mainnet/zh.js)
    zh: /(彩票|抽奖|头奖|大奖|赌|博彩|下注|奖池)/,
    de: /(lotterie|lotto|jackpot|wette|glücksspiel|verlosung|tombola)/i,
    es: /(loter[ií]a|jackpot|apuesta|juego de azar|rifa|quiniela)/i,
};

test('no page in any language calls capture the flag a lottery, a jackpot or a bet', () => {
    for (const [lang, copy] of [['en', EN], ...present.map((l) => [l, COPY[l]])]) {
        for (const [at, s] of strings(copy)) assert.ok(!BANNED[lang].test(s), `${lang} ${at}: ${s}`);
    }
});

// The draw is a public, verifiable random selection among the eligible entries
// (the owner's decision of 2026-11-12): a translation names it случайный отбор,
// الاختيار العشوائي, 随机选取, Zufallsauswahl or selección aleatoria, and its verb
// "randomly selects", never the words of drawing lots (жеребьёвка, القرعة,
// 抽签, Auslosung, sorteo), their verbs or their kin. English keeps "draw".
// Each translation's header lists its words; DEFAULT_WIN (ctf/indexing.js)
// holds its "wins by default".
const DRAWING_LOTS = {
    ru: /жеребь|жреби|розыгр|разыгр/iu,
    ar: /قرع[ةت]|سحب/u,
    zh: /抽签|抽取|抽出|抽中|摇号/u,
    de: /auslos|ausgelost|losentscheid|losverfahren|(?<!\p{L})(?:ziehung|gezogen|lost)(?!\p{L})/iu,
    es: /sorte(?:o|a|á|ad|ar|e)/iu,
};

test('no translation names the draw with the words of drawing lots', () => {
    for (const lang of present) {
        for (const [at, s] of strings(COPY[lang])) assert.doesNotMatch(s, DRAWING_LOTS[lang], `${lang} ${at}`);
    }
});

// every phase the pages render: the committed snapshot and an answer of each kind
const PHASES = {
    committed: SNAPSHOT,
    first: normalize(firstAnswer(), null),
    pending: normalize(firstAnswer({ pending: true }), null),
    drawn: normalize(drawnAnswer(), null),
    undrawn: normalize(drawnAnswer({ drawn: false }), null),
    // two operators: before the start (both listed), the first epoch, after a draw and without one
    twoPrelaunch: { ...PRELAUNCH, operators: [...PRELAUNCH.operators, { ...PRELAUNCH.operators[0], domain: 'example.org', api_url: 'https://api.example.org' }] },
    twoFirst: combined(firstAnswer(), firstAnswer({ no: 2 })),
    twoDrawn: combined(drawnAnswer(), drawnAnswer({ no: 2, slot: SLOT2, vary: 7 })),
    twoUndrawn: combined(drawnAnswer({ drawn: false }), drawnAnswer({ no: 2, slot: SLOT2, vary: 7, drawn: false })),
};
const MODELS = Object.fromEntries(Object.entries(PHASES).map(([k, s]) => [k, buildModel(s)]));

test('titles fit 60 graphemes and descriptions 175 characters, and none repeats, in every language and phase', () => {
    for (const lang of ['en', ...present]) {
        assert.ok(titleLength(hubTitle(lang)) <= TITLE_MAX, `${lang}: ${hubTitle(lang)}`);
        for (const [phase, base] of Object.entries(MODELS)) {
            const m = localModel(base, lang);
            const titles = new Set([hubTitle(lang)]);
            const descriptions = new Set([hubDescription(m)]);
            assert.ok(hubDescription(m).length <= DESCRIPTION_MAX, `${lang} ${phase}: ${hubDescription(m).length} ${hubDescription(m)}`);
            assert.ok(!/\{[A-Za-z]/.test(hubDescription(m)), `${lang} ${phase}: ${hubDescription(m)}`);
            for (const c of m.countries) {
                const title = countryTitle(c, lang);
                const description = countryDescription(m, c, DAY);
                assert.ok(titleLength(title) <= TITLE_MAX, `${lang} ${phase} ${c.code}: ${titleLength(title)} ${title}`);
                assert.ok(description.length <= DESCRIPTION_MAX, `${lang} ${phase} ${c.code}: ${description.length} ${description}`);
                assert.ok(!/\{[A-Za-z]|<\/?[a-z]/.test(title + description), `${lang} ${phase} ${c.code}: ${title} ${description}`);
                assert.ok(!titles.has(title), `${lang} ${phase}: two pages titled ${title}`);
                assert.ok(!descriptions.has(description), `${lang} ${phase}: two pages described ${description}`);
                titles.add(title);
                descriptions.add(description);
            }
        }
    }
});

// the strings that tell a newcomer it wins by default, which a page says only after a draw
const DEFAULT_WIN_KEYS = ['rule.drawn', 'fine.chanceDrawn', 'roleLine.pOpen', 'roleLine.xOpen', 'message.both', 'message.pOnly', 'message.xOnly',
    'hubFaq.winDrawn', 'easy.sub', 'easy.openBoth', 'easy.openP', 'easy.openX', 'legend.openBody', 'legend.openTail', 'cell.pRun', 'cell.xRun',
    'cell.pOpenSr', 'cell.xOpenSr', 'detail.pOpen', 'detail.xOpen', 'board.noteP', 'board.noteX', 'countryFaq.roleBoth', 'countryFaq.roleX', 'countryFaq.roleP'];
const keyOf = (copy, at) => at.split('.').reduce((v, k) => v[k], copy);

test('each language says "wins by default" in words the seo-audit knows, and only where English does', () => {
    for (const [lang, copy] of [['en', EN], ...present.map((l) => [l, COPY[l]])]) {
        for (const at of DEFAULT_WIN_KEYS) assert.ok(DEFAULT_WIN[lang].test(keyOf(copy, at).replace(/<\/?[a-z]+>/g, '')), `${lang} ${at}: ${keyOf(copy, at)}`);
        for (const [at, s] of strings(copy)) {
            if (DEFAULT_WIN_KEYS.some((key) => at === key || at.startsWith(`${key}.`))) continue;
            const english = keyOf(EN, at.replace(/\.(zero|one|two|few|many)$/, '.other'));
            if (DEFAULT_WIN.en.test(String(english))) continue;
            assert.ok(!DEFAULT_WIN[lang].test(s.replace(/<\/?[a-z]+>/g, '')), `${lang} ${at} says a newcomer wins by default where the English does not: ${s}`);
        }
    }
});

test('before a draw no sentence in any language claims a default win or shows a chance to win', () => {
    for (const lang of ['en', ...present]) {
        for (const phase of ['committed', 'first', 'pending', 'undrawn', 'twoPrelaunch', 'twoFirst', 'twoUndrawn']) {
            const m = localModel(MODELS[phase], lang);
            for (const c of m.countries) {
                const said = [countryMessage(m, c), roleLine(m, c, 'p'), roleLine(m, c, 'x'), countryDescription(m, c, DAY), lastEpochFacts(m, c) || '', defaultWinRule(m), presenceSentence(m, c) || '', uninhabitedSentence(c, lang) || ''].join(' ');
                assert.ok(!CHANCE_SHOWN.test(said) && !DEFAULT_WIN[lang].test(said), `${lang} ${phase} ${c.code}: ${said}`);
                assert.ok(!/\{[A-Za-z]/.test(said), `${lang} ${phase} ${c.code}: an unfilled placeholder in ${said}`);
            }
            assert.ok(!/\{[A-Za-z]/.test(ctfCardAlt(m)), `${lang} ${phase}: ${ctfCardAlt(m)}`);
        }
    }
});

// The mixed draw (sn CAPTURETHEFLAG-DRAW-MIX.md §3) keeps the winners from
// anyone who could predict drand's rounds but lacks the operator's secret, and
// from the operator while drand's rounds cannot be predicted; it does not
// cover an operator that could also predict them. The fairness answer says so
// and claims no more: drand three times in every language (its round, whoever
// could predict it, and the operator that also could), and never that nobody,
// the operator included, could choose the winners even by predicting drand.
test('the fairness answer claims only what the mixed draw guarantees, and names the case it does not cover', () => {
    const fair = EN.hubFaq.fairA;
    assert.doesNotMatch(fair, /not even someone who could predict drand/);
    assert.match(fair, /Someone who could predict drand's rounds still cannot choose the winners without the secret/);
    assert.match(fair, /the operator cannot choose them either, because it fixed its list and its secret before the round existed/);
    assert.match(fair, /The one case this does not cover is an operator that could also predict drand's rounds\./);
    for (const lang of ['en', ...present]) {
        const said = (lang === 'en' ? EN : COPY[lang]).hubFaq.fairA;
        assert.equal(said.match(/drand/g).length, 3, `${lang}: ${said}`);
    }
});

test('the fine print under every page says the owner\'s funds disclaimer, its last sentence, exactly as the apps do', () => {
    // localizations keys/bittensor_funds_disclaimer_funds_only.yaml (owner, 2026-11-03; on /ctf, owner 2026-12-21): the
    // site keeps no key, so only the sentence on funds applies, as on ur.io's claim screen
    const FUNDS_ONLY = {
        en: 'URnetwork does not touch and is not responsible for any user funds.',
        ru: 'URnetwork не прикасается ни к каким средствам пользователей и не несёт за них ответственности.',
        ar: 'لا يلمس URnetwork أي أموال للمستخدمين ولا يتحمّل أي مسؤولية عنها.',
        zh: 'URnetwork 不会触碰任何用户资金，也不对其承担任何责任。',
        de: 'URnetwork rührt keine Gelder von Nutzern an und ist für keine davon verantwortlich.',
        es: 'URnetwork no toca los fondos de los usuarios ni se hace responsable de ninguno de ellos.',
    };
    assert.equal(EN.fine.funds, FUNDS_ONLY.en);
    for (const lang of LANGS) assert.equal(COPY[lang]?.fine.funds, FUNDS_ONLY[lang], lang);
    // FinePrint (components/pages/Ctf.jsx), under the hub and every country page, says it after the disclosure
    const page = fs.readFileSync(path.join(HERE, '../../../components/pages/Ctf.jsx'), 'utf8');
    assert.match(page, /<p>\{t\.disclosure\}<\/p>\s*<p>\{t\.funds\}<\/p>/);
});

test('the countries\' names are CLDR\'s, complete, in each language\'s A–Z, with every form written', async () => {
    const codes = SNAPSHOT.countries.map((c) => c.code);
    const files = await namesFiles();
    for (const lang of ['en', ...LANGS]) {
        const names = NAMES[lang];
        assert.ok(names, `names/${lang}.js`);
        for (const key of ['name', 'short', 'in', 'inShort']) {
            assert.deepEqual(Object.keys(names[key]), codes, `${lang} ${key}: the snapshot's codes, in order`);
            for (const [code, v] of Object.entries(names[key])) {
                assert.ok(typeof v === 'string' && v.trim() === v && v.length > 1 && !/[{}<>]/.test(v), `${lang} ${key}.${code}: ${JSON.stringify(v)}`);
            }
        }
        assert.deepEqual(names.order.split(' ').sort(), [...codes].sort(), `${lang}: the A–Z has every code once`);
        // node's ICU writes CLDR's names: the file is what the generator writes, unless this node's CLDR is not the one it was written with
        const written = fs.readFileSync(path.join(HERE, `names/${lang}.js`), 'utf8');
        if (written !== files[lang]) {
            const cldr = (written.match(/CLDR (\d+(?:\.\d+)*)/) || [])[1];
            if (lang === 'en' || !cldr || cldr === process.versions.cldr) assert.equal(written, files[lang], `names/${lang}.js is not what scripts/ctf-names.mjs writes: run it and review the diff`);
            else console.log(`ctf-copy: names/${lang}.js was written with CLDR ${cldr}; this node has ${process.versions.cldr}`);
        }
    }
    // the English is the snapshot's, as the pages print it
    const en = buildModel(SNAPSHOT);
    for (const c of en.countries) {
        assert.equal(NAMES.en.name[c.code], c.name);
        assert.equal(NAMES.en.short[c.code], c.short);
        assert.equal(NAMES.en.in[c.code], `in ${c.the}`);
    }
    assert.deepEqual(NAMES.en.order.split(' '), en.az.map((c) => c.code));
});

test('where the site names a place otherwise than CLDR, every form says the site\'s name', () => {
    // Chinese: Hong Kong, Macao and Taiwan as the English site names them (香港, 澳门, 台湾), never CLDR's 特别行政区
    // forms or a 中国… prefix; Russian, German, Arabic and Spanish: Hong Kong and Macao by their short names, as the
    // English site (Гонконг, Макао; Hongkong, Macau; هونغ كونغ, ماكاو; Hong Kong, Macao), never the SAR forms; Spanish
    // also the Latin American name (es-419). The short forms say the site's name too, unless the short name is a
    // shorter one of their own that keeps nothing of CLDR's (Spanish short.gs, "Georgia del Sur"). format.js REGION_NAMES
    for (const [lang, own] of Object.entries(REGION_NAMES)) {
        for (const [CODE, name] of Object.entries(own)) {
            const code = CODE.toLowerCase();
            const cldr = new Intl.DisplayNames([lang], { type: 'region' }).of(CODE);
            assert.equal(NAMES[lang].name[code], name, `${lang} name.${code}`);
            assert.ok(NAMES[lang].in[code].includes(name), `${lang} in.${code}: ${NAMES[lang].in[code]}`);
            for (const key of ['short', 'inShort']) {
                const form = NAMES[lang][key][code];
                assert.ok(form.includes(name) || (cldr !== name && !form.includes(cldr)), `${lang} ${key}.${code}: ${form}`);
            }
        }
    }
    // the names the site replaced appear in no form
    const REPLACED = {
        ru: /\(САР\)/u,
        de: /Sonderverwaltungsregion/u,
        ar: /إدارية خاصة|الإدارية الخاصة|هونغ كونغ الصينية/u,
        es: /Côte d’Ivoire|Timor-Leste|Islas Aland|Sandwich|Rumanía|Arabia Saudí(?!\p{L})|RAE de|Bosnia y Herzegovina|Islas menores/u,
    };
    for (const [lang, re] of Object.entries(REPLACED)) {
        for (const key of ['name', 'short', 'in', 'inShort']) {
            for (const [code, v] of Object.entries(NAMES[lang][key])) assert.doesNotMatch(v, re, `${lang} ${key}.${code}: ${v}`);
        }
    }
    assert.equal(NAMES.es.name.cg, 'República del Congo');
    for (const key of ['name', 'short', 'in', 'inShort']) {
        for (const [code, v] of Object.entries(NAMES.zh[key])) assert.doesNotMatch(v, /特别行政区|中国(?:香港|澳门|台湾)/, `zh ${key}.${code}: ${v}`);
    }
});
