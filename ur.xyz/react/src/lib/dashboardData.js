/**
 * Data for /dashboard: the network's public Grafana panels, the operators'
 * stats feed and Bittensor mainnet, shaped into the one object the page
 * renders (window.SNAP).
 *
 * Two halves, so a visit costs a handful of requests rather than hundreds:
 *
 *   buildHistory()  runs once a day (scripts/dashboard-history.mjs, from a
 *                   scheduled job) and writes public/dashboard/history.json:
 *                   one value per UTC day for every series, the country
 *                   counts at the end of each day, 90 days of hourly
 *                   throughput, the reserve's daily balance and the α price
 *                   at each epoch's settlement. Days accumulate in the file,
 *                   so history outlives Grafana's retention.
 *   buildLive()     runs in the visitor's browser on top of that file: the
 *                   stats feed, the last six days hourly, the countries now,
 *                   and the reserve and conviction locks from the chain. The
 *                   page runs its reads (liveReads) one by one and builds its
 *                   data from those that answered (assembleLive), so a read
 *                   that fails, Bittensor mainnet's above all, costs only the
 *                   panels it feeds.
 *
 * Hourly data carried has no single Grafana query (panel 1 sums one range,
 * panel 31 is daily). The last 24 and 72 hours are measured exactly with one
 * panel-1 query each; within them, and on earlier days, each hour gets its
 * share of the measured total in proportion to that hour's throughput, the
 * same method as the page's "When traffic flows".
 */
import { FINNEY_ARCHIVE, FINNEY_RPC, readEmissionAt, readReserve, readReserveAt } from './subtensor.js';
import { readConviction } from './conviction.js';
import { readDeposits } from './deposits.js';
import {
    BLOCK_SECONDS, EPOCH_BLOCKS, EPOCH_ONE_START_BLOCK, EPOCH_ONE_START_MS, EPOCH_ZERO_START_BLOCK, EPOCH_ZERO_START_MS,
    LATEST_ANCHOR_BLOCK, LATEST_ANCHOR_MS, epochStartBlock,
} from './epoch.js';

export const GRAFANA = 'https://grafana.bringyour.com';
const DASHBOARD = 'ea86caca098b4b91b873fd8dacbf2676';
export const H = 3_600_000, DAY = 86_400_000;
export const RESERVE_WALLET = '5CcHGEqKK3RXeEA2sVycHQAQGrqsyhWaYu9FjGtDVN6nwMwR';
const ND = 90, NH = 144, EPOCH_MS = 7 * DAY, BLOCK_MS = BLOCK_SECONDS * 1000;
const RESERVE_FROM = Date.UTC(2026, 9, 10); // the reserve wallet's first balance (10 Oct 2026)
const MAINNET_FROM = EPOCH_ZERO_START_MS; // SN25 mainnet, epoch 0 (8 Oct 2026, 18:08:12 UTC)
// History version 2 keeps each epoch's miner emission against the epoch that earned it (version 1 kept
// it one epoch late) and each epoch's data carried from its own window.
const HISTORY_VERSION = 2;
// An epoch's miner emission is captured in the next epoch's first 120 blocks (urnetwork/server
// PUBLICSTATS.md); the feed's figure for it is read only once this long into the next epoch.
const CAPTURE_MS = 2 * H;

/**
 * Provider payouts by epoch (updated 2026-11-23). What providers earned in an epoch is everything SN25
 * paid to miner UIDs other than the reserve's two: the operator pools' UIDs and the top providers' own.
 * The daily job reads it from the chain (providersEarned: the epoch's miner allocation less what the
 * reserve's UIDs gained between its first and last blocks) and keeps it per epoch in the history.
 * The part paid through an operator pool is what its settlement vault captured: the stats feed's miner
 * emissions, which run one epoch late (during epoch n, miner_emissions_alpha is epoch n−1's and
 * prev_miner_emissions_alpha epoch n−2's), kept per epoch too. This table holds what neither can say:
 *   testing  epochs 0 and 1 were testing; providers were still paid in USDC (Lemz)
 *   poolAll  everything the epoch's providers earned went through the pool: epochs 2 and 3, when the
 *            v1 pool (UID 169) had the whole providers' share and no other miner UID earned; the vault
 *            captured both together, as epoch 3's 4,132.72 α (ur.xyz/mainnet, 31 Oct)
 *   pool     α the pool captured, set by hand so a missed daily run can't lose it: epochs 2 and 3
 *            (2,066.36 α each, the chain's figure for each epoch: they sum to the 4,132.72 α captured,
 *            and stand in while the history lacks the epoch's total), 4 (1,695.145671488 α, captured in
 *            epoch 5) and 5 (1,627.003062563 α, captured in epoch 6)
 *   total    what the epoch's providers earned, as the chain gave it (providersEarned, read on 23 Nov):
 *            kept here so the page shows it before the daily history has it
 *   paid     α of the pool's part confirmed paid; until then the page shows it as pending (claims can
 *            be delayed or paused, so nothing is marked paid from the schedule alone)
 * Paid (checked on chain 2026-12-21, the v2 vault's roots(1, i) and fundedThrough): every pool payout through epoch 10
 * is in a finalised root, so its claims are open, and 27,217.76 of the 27,409.90 α finalised had been claimed.
 *   epoch 4  1,195.84 α in root 0 (finalised block 9,463,438, 8 Nov); the other 499.31 α, the v1 pool's capture
 *            early in epoch 4, stayed in the vault as surplus and went into epoch 8's funding (root 3)
 *   5, 6     roots 1 and 2 (blocks 9,513,759 and 9,564,411; 15 and 22 Nov)
 *   2, 3     the v1 pool's 4,132.72 α, recovered into the v2 vault and paid in epoch 8's funding (root 3)
 *   7, 8     root 3 (block 9,664,853, 6 Dec), which paid epochs 7 and 8 together
 *   9, 10    root 4 (block 9,765,778, 20 Dec), which paid epochs 9 and 10 together
 * Each paid epoch also carries its pool part (the vault's fundedThrough step), so a paid figure isn't lost when the
 * daily history can't be read.
 * The schedule lives on ur.xyz/mainnet.
 */
export const PAYOUTS = {
    epochs: {
        0: { testing: true },
        1: { testing: true },
        2: { poolAll: true, pool: 2066.36, total: 2066.36, paid: 2066.36 },
        3: { poolAll: true, pool: 2066.36, total: 2066.36, paid: 2066.36 },
        4: { pool: 1695.145671488, total: 2055.80, paid: 1695.145671488 },
        5: { pool: 1627.003062563, total: 2063.44, paid: 1627.003062563 },
        6: { pool: 1467.94534378, total: 2064.99, paid: 1467.94534378 },
        7: { pool: 175.654600781, paid: 175.654600781 },
        8: { pool: 750.654709516, paid: 750.654709516 },
        9: { pool: 1511.727638541, paid: 1511.727638541 },
        10: { pool: 831.618333668, paid: 831.618333668 },
    },
};

/**
 * Operator demand deposits by epoch, in α (2026-12-06; epoch 10 added 2026-12-21). Demand deposits start with epoch 7
 * (ur.xyz/mainnet). Epochs 7 and 8 were paid late, on 30 Nov, so the stats feed and the history don't show them; they
 * are set here from the sn notice of 5 Dec 2026. Epoch 10 ran at zero price (its deposit couldn't be priced once epoch
 * 9's root missed its window), and the operator paid its deposit, 3,000 α, to providers instead, in the make-up of
 * 14 Dec (/mainnet, notice of 14 Dec and its updates); the feed and the history read 0 for it. Later epochs take the
 * stats feed's demand_deposits_alpha.
 * tx: each epoch's deposit transaction on Bittensor EVM (from the notice, checked on chain 2026-12-06). Epochs 7 and 8
 * went in one transfer of 6,000 α to the settlement vault, outside the coordinator; from epoch 9 the daily history
 * reads each deposit on the coordinator and its transaction from the chain (deposits.js), and a hash set here wins.
 */
export const DEPOSITS = {
    from: 7,
    epochs: { 7: 3000, 8: 3000, 10: 3000 },
    tx: {
        7: '0xf8279936071a3f48acb24de42df24ad2790672415d0ccec292eaab5b34019e22',
        8: '0xf8279936071a3f48acb24de42df24ad2790672415d0ccec292eaab5b34019e22',
        9: '0xbf6e953dd450387b761ef95f24a58a243be04c7f39e2f8c7ff64db54c39fffdf',
        // the make-up's move into the payout vault (block 9,723,976, 14 Dec, checked on chain 2026-12-16)
        10: '0x3cd15a5733f65b6c88e9c488d0f241ff652e5dce2aff3658bb4539ae63c35f4b',
    },
    // epochs whose deposits share one transaction: the link's tooltip says so
    shared: { 7: 6000, 8: 6000 },
    // epochs whose deposit went in a larger transfer, with that transfer's α: epoch 10's 3,000 α moved with the pool
    // shares providers missed (epoch 10's 725.60 α and epoch 8's 717.29 α) and 0.1 α for rounding
    partOf: { 10: 4442.99 },
    // the contract deposits are locked in (deposits.js LOCK), linked where its α can be seen
    lock: 'https://taostats.io/account/5GLxFKwdQ5oSMA1UVJFPtNHXQyJFqnqiEsX6mF8JRaKUoMJe',
    // epochs whose deposits went to providers instead of the contract (an error on our side, Lemz 2026-12-07; epoch 10
    // added 2026-12-21), each group with its transfer to the payout vault and the root that paid it out: epochs 7 and 8,
    // 6,000 α in one transfer, paid by epoch 8's root (block 9,650,447, checked on chain 2026-12-06); epoch 10, paid by
    // epoch 10's root (block 9,751,372, checked on chain 2026-12-21)
    toProviders: {
        alpha: 9000,
        groups: [
            {
                epochs: [7, 8],
                transfer: '0xf8279936071a3f48acb24de42df24ad2790672415d0ccec292eaab5b34019e22',
                payout: '0x7e4bb5fb8f8b2cefd3458af3f97ed753841caf530e62a21915342778ea867380',
            },
            {
                epochs: [10],
                transfer: '0x3cd15a5733f65b6c88e9c488d0f241ff652e5dce2aff3658bb4539ae63c35f4b',
                payout: '0x9be8fd217ce7e2b544c11a11818acef64d05cb29bebf3ac60e79b72b6e4f8915',
            },
        ],
    },
    explorer: 'https://taostats.io/evm/tx/',
};

/**
 * What every miner UID but the reserve's earned over `blocks` blocks: the miner allocation (less any
 * share the chain burns) less what the reserve's UIDs gained. Null when the figures can't be right: the
 * reserve gaining more than the allocation, or the providers' figure past half of it (the providers'
 * share is a tenth; anything near half means the reserve moved α out, so its gain undercounts).
 */
export function providersEarned({ startAlpha, endAlpha, minerPerBlock, blocks = EPOCH_BLOCKS, burned = 0 }) {
    if (![startAlpha, endAlpha, minerPerBlock].every(Number.isFinite)) return null;
    const allocation = minerPerBlock * blocks * (1 - (burned || 0)), earned = allocation - (endAlpha - startAlpha);
    return earned >= 0 && earned <= allocation / 2 ? earned : null;
}

/**
 * When epoch k starts: the chain's own time where the feed has reported it (its epoch_start, kept
 * per epoch in `starts`), else interpolated by block between the nearest known times (epoch.js's
 * anchors and the kept starts), at 12 s a block past the last of them.
 */
export function epochClock(starts = {}) {
    const pts = [[EPOCH_ZERO_START_BLOCK, EPOCH_ZERO_START_MS], [EPOCH_ONE_START_BLOCK, EPOCH_ONE_START_MS], [LATEST_ANCHOR_BLOCK, LATEST_ANCHOR_MS],
        ...Object.entries(starts).map(([n, t]) => [epochStartBlock(+n), t])].sort((a, b) => a[0] - b[0]);
    return (k) => {
        if (starts[k] != null) return starts[k];
        const b = epochStartBlock(k), i = pts.findIndex(([pb]) => pb >= b);
        if (i === -1) { const [pb, pt] = pts[pts.length - 1]; return pt + (b - pb) * BLOCK_MS; }
        if (pts[i][0] === b) return pts[i][1];
        if (i === 0) return pts[0][1] - (pts[0][0] - b) * BLOCK_MS;
        const [b0, t0] = pts[i - 1], [b1, t1] = pts[i];
        return Math.round(t0 + ((b - b0) * (t1 - t0)) / (b1 - b0));
    };
}

/** Gauges read hourly: [key, Grafana panel, how a day is summarised]. */
const GAUGES = [
    ['providers', 36, 'mean'], ['throughput', 3, 'mean'], ['conn', 32, 'mean'], ['users24', 43, 'last'],
    ['devices', 4, 'mean'], ['countries', 9, 'last'], ['regions', 38, 'last'], ['cities', 40, 'last'],
    ['nets', 8, 'last'], ['price', 24, 'last'], ['extenders', 62, 'mean'],
];

const day = (t) => Math.floor(t / DAY) * DAY;
const iso = (t) => new Date(t).toISOString().slice(0, 10);
const num = (v) => (typeof v === 'bigint' ? Number(v) : v);
const plain = (o) => JSON.parse(JSON.stringify(o, (k, v) => (typeof v === 'bigint' ? Number(v) : v)));

async function pool(items, n, fn) {
    const out = new Array(items.length);
    let next = 0, failed = false;
    await Promise.all(Array.from({ length: Math.min(n, items.length) }, async () => {
        // once an item has failed the whole fails: no more items are started
        while (next < items.length && !failed) {
            const i = next++;
            try { out[i] = await fn(items[i], i); } catch (e) { failed = true; throw e; }
        }
    }));
    return out;
}

/**
 * The public Grafana dashboard and stats feed, at `base` (a dev proxy locally). A request that
 * fails is tried three times; one that hasn't answered after `timeoutMs` has failed (a filtered
 * network can leave a request hanging rather than refuse it; the page gives one 20 s) and is
 * not tried again here. At most `parallel` requests are out at once, and a request's time
 * counts from when it goes out.
 */
export function grafana(base = GRAFANA, { signal, fetchImpl = globalThis.fetch, timeoutMs = 60_000, parallel = 6 } = {}) {
    let out = 0;
    const waiting = [];
    const slot = () => new Promise((go) => { if (out < parallel) { out++; go(); } else waiting.push(go); });
    const done = () => { const next = waiting.shift(); if (next) next(); else out--; };
    async function json(url, init, what) {
        await slot();
        try {
            return await request(url, init, what);
        } finally {
            done();
        }
    }
    async function request(url, init, what) {
        const ctrl = new AbortController();
        let late = false;
        const timer = setTimeout(() => { late = true; ctrl.abort(); }, timeoutMs);
        const stop = () => ctrl.abort();
        if (signal?.aborted) stop();
        signal?.addEventListener('abort', stop);
        try {
            const r = await fetchImpl(url, { ...init, signal: ctrl.signal });
            if (!r.ok) throw new Error(`${what}: HTTP ${r.status}`);
            return await r.json();
        } catch (e) {
            if (!late) throw e;
            throw Object.assign(new Error(`${what}: no answer in ${timeoutMs / 1000} s`), { timedOut: true });
        } finally {
            clearTimeout(timer);
            signal?.removeEventListener('abort', stop);
        }
    }
    async function post(pid, from, to, step, mdp = 11000, tries = 3) {
        let err;
        for (let i = 0; i < tries; i++) {
            try {
                return frames(await json(`${base}/api/public/dashboards/${DASHBOARD}/panels/${pid}/query`, {
                    method: 'POST', headers: { 'content-type': 'application/json' },
                    body: JSON.stringify({ intervalMs: step, maxDataPoints: mdp, timeRange: { from: String(from), to: String(to), timezone: 'utc' } }),
                }, `grafana panel ${pid}`));
            } catch (e) {
                if (signal?.aborted || e.timedOut) throw e;
                err = e;
                if (i < tries - 1) await new Promise((res) => setTimeout(res, 800 * (i + 1)));
            }
        }
        throw err;
    }
    const stats = () => json(`${base}/stats.json`, { cache: 'no-store' }, 'stats.json');
    return { post, stats };
}

function frames(d) {
    const out = [];
    for (const [ref, v] of Object.entries(d.results || {})) {
        for (const f of v.frames || []) {
            const vals = f.data.values;
            if (vals.length < 2) continue;
            const fld = f.schema.fields[1] || {};
            out.push({ ref, labels: fld.labels || {}, name: fld.config?.displayNameFromDS || fld.name, t: vals[0], v: vals[1] });
        }
    }
    return out;
}
const longest = (fs) => fs.reduce((a, f) => (!a || f.t.length > a.t.length ? f : a), null);
const last = (f) => (f && f.v.length ? f.v[f.v.length - 1] : null);

/** Hourly samples -> one value per UTC day (mean or last), keyed by ISO date; a day needs 12+ samples. */
function byDay(f, how) {
    const b = {};
    if (!f) return {};
    f.t.forEach((t, i) => { const v = f.v[i]; if (v != null) (b[iso(day(t))] ||= []).push(v); });
    const out = {};
    for (const [d, vs] of Object.entries(b)) if (vs.length >= 12) out[d] = how === 'mean' ? vs.reduce((a, x) => a + x, 0) / vs.length : vs[vs.length - 1];
    return out;
}

/** Country counts at time t (providers online by country). */
async function countriesAt(g, t, panel = 33) {
    const fs = await g.post(panel, t - H, t, 60000);
    const counts = {}, names = {};
    for (const f of fs) {
        const cc = f.labels.country_code;
        if (!cc) continue;
        counts[cc] = last(f);
        names[cc] = f.labels.country;
    }
    return { counts, names };
}

// ── the daily history (Node, once a day) ──────────────────────────────────

/**
 * Pull the history up to the end of yesterday (UTC) and merge it into `prev`
 * (the existing history.json, or null). Days already in `prev` are kept;
 * Grafana's figures for the last `days` days replace them, since late data
 * can still settle. Any read that fails fails the whole, unless `soft` (the
 * browser filling the file's gap): then a series that can't be read is left
 * as it was, and the history comes back marked `partial` for the page to ask
 * again later.
 */
export async function buildHistory({ g = grafana(), prev = null, now = Date.now(), days = ND, chain = true, countries = true, archive = FINNEY_ARCHIVE, soft = false, log = () => {} } = {}) {
    const today = day(now), end = today - DAY;
    const from = end - (days - 1) * DAY;
    const h = prev ? structuredClone(prev) : { version: 1, days: {}, countries: {}, names: {}, settlePx: {}, tph: null };
    const part = async (what, fn) => {
        try {
            return await fn();
        } catch (e) {
            if (!soft) throw e;
            h.partial = true;
            log(`${what}: ${e.message}`);
            return null;
        }
    };

    const put = (d, k, v) => { if (v != null) (h.days[d] ||= {})[k] = v; };
    await pool(GAUGES, 4, ([k, pid, how]) => part(k, async () => {
        const f = longest(await g.post(pid, from, today, H, Math.ceil((today - from) / H)));
        let vals = byDay(f, how);
        if (k === 'throughput') vals = Object.fromEntries(Object.entries(vals).map(([d, v]) => [d, v / 1e9]));
        for (const [d, v] of Object.entries(vals)) if (d >= iso(from) && d <= iso(end)) put(d, k, v);
        log(`${k}: ${Object.keys(vals).length} days`);
    }));
    // daily panels: each point covers the day ending at its timestamp
    for (const [k, pid, scale] of [['traffic', 31, 1e12], ['newNets', 42, 1]]) {
        await part(k, async () => {
            const f = longest(await g.post(pid, from + DAY, end + DAY, DAY));
            if (f) f.t.forEach((t, i) => { const d = iso(day(t) - DAY); if (f.v[i] != null && d >= iso(from) && d <= iso(end)) put(d, k, f.v[i] / scale); });
        });
    }
    // hourly throughput, 90 days, for the hour-of-day pattern and the hourly split of data carried
    await part('hourly throughput', async () => {
        const f = longest(await g.post(3, today - ND * DAY, today, H, 2200));
        const m = {};
        if (f) f.t.forEach((t, i) => { if (f.v[i] != null) m[Math.floor(t / H) * H] = f.v[i]; });
        const t0 = today - ND * DAY + H;
        h.tph = { t0, v: Array.from({ length: ND * 24 }, (_, i) => (m[t0 + i * H] != null ? +(m[t0 + i * H] / 1e9).toFixed(4) : null)) };
    });
    // countries at the end of each day (00:00 UTC of the next); only days not stored yet, the newest first
    const missing = [];
    if (countries) for (let t = end; t >= from; t -= DAY) if (!h.countries[iso(t)]) missing.push(t);
    await pool(missing.slice(0, 120), 4, async (t) => {
        try {
            const { counts, names } = await countriesAt(g, t + DAY);
            if (Object.keys(counts).length) { h.countries[iso(t)] = counts; Object.assign(h.names, names); }
        } catch (e) { log(`countries ${iso(t)}: ${e.message}`); }
    });
    // the α price at each epoch's settlement (its start, which ends the epoch before)
    const st = (await part('stats', () => g.stats())) || {};
    if (st.epoch_start) {
        for (let s = st.epoch_start * 1000, k = 0; k < 4 && s >= from; s -= EPOCH_MS, k++) {
            if (h.settlePx[s] != null) continue;
            await part('settlement price', async () => {
                const f = longest(await g.post(24, s - 2 * H, s + H, H, 10));
                let best = null;
                if (f) f.t.forEach((t, i) => { if (f.v[i] != null && t <= s + H && (!best || Math.abs(t - s) < Math.abs(best[0] - s))) best = [t, f.v[i]]; });
                if (best) h.settlePx[s] = best[1];
            });
        }
    }
    // every finished epoch: its dates (the chain's, epochClock), users and operator deposits (Grafana panels
    // 17 and 18, which count up through an epoch and reset at the next), data carried (panel 1 over the
    // epoch's own window while Grafana still has it, else the days it spans, split pro rata at its
    // boundaries) and what providers earned (the feed's miner emissions); the epoch just finished takes
    // the feed's own prev_* figures
    if (st.epoch) {
        const cur = st.epoch, s0 = st.epoch_start * 1000;
        const fresh = (prev?.version ?? 1) < 2; // version 1 kept miner emissions one epoch late: they're read again
        h.starts = { ...(h.starts || {}), [cur]: s0 };
        const clock = epochClock(h.starts);
        const bounds = (k) => [clock(k), k + 1 === cur ? s0 : clock(k + 1)];
        const hours = Math.ceil((today - MAINNET_FROM) / H);
        // each panel has two series: A counts up through the current epoch, B holds the last finished epoch's total
        // from just after it ends. A resets hours after the boundary (and dips mid-epoch), so its maximum over an
        // epoch can pick up the epoch before's total; B, read just after the epoch ends, is that epoch's own figure.
        const panels = await part('epochs', () => Promise.all([17, 18, 19].map((pid) => g.post(pid, MAINNET_FROM, today, H, hours).then((fs) => ['A', 'B'].map((r) => fs.find((f) => f.ref === r))))));
        // without them (soft), the epochs the history has stay as they were
        if (!panels) return finish();
        const [[uf, ub], [df, db], [mf]] = panels;
        const after = (f, b) => { if (!f) return null; for (let i = 0; i < f.t.length; i++) if (f.t[i] > b && f.t[i] <= b + DAY && f.v[i] != null) return f.v[i]; return null; };
        const before = (f, a, b) => { let v = null; if (f) f.t.forEach((t, i) => { if (t > a && t <= b && f.v[i] != null) v = f.v[i]; }); return v; };
        const kept = h.epochs || {};
        // data carried over each epoch's own window (panel 1 sums its range), once per epoch: a figure
        // already kept from panel 1 or the feed stays, and Grafana keeps 90 days
        const exact = {};
        await pool([...Array(cur).keys()].filter((k) => !kept[k]?.dataSrc && bounds(k)[0] >= today - (ND - 1) * DAY), 3, async (k) => {
            const [a, b] = bounds(k);
            try {
                const v = last(longest(await g.post(1, a, b, H, 10)));
                if (v != null) exact[k] = v / 2 ** 30;
            } catch (e) { log(`epoch ${k} data: ${e.message}`); } // the days it spans stand in
        });
        h.epochs = {};
        for (let k = 0; k < cur; k++) {
            const [a, b] = bounds(k), was = kept[k] || {};
            // a figure Grafana no longer has (it keeps 90 days) stays as the history kept it
            const users = after(ub, b) ?? before(uf, a, b) ?? was.users ?? null;
            const deposits = after(db, b) ?? before(df, a, b) ?? was.deposits ?? null;
            // what providers earned: panel 19's series A is the emission captured in each epoch, so through
            // epoch k+1 (once captured) it is epoch k's; kept figures stand where Grafana no longer reaches
            const nextEnd = k + 1 === cur ? today : bounds(k + 1)[1];
            const miner = before(mf, b + CAPTURE_MS, nextEnd) ?? (fresh ? null : was.miner ?? null);
            let dataGiB = was.dataSrc ? was.dataGiB : exact[k] ?? null;
            const dataSrc = was.dataSrc || (exact[k] != null ? 'panel1' : null);
            if (dataGiB == null) {
                let tb = 0, covered = 0;
                for (let d = day(a); d < b; d += DAY) {
                    const v = h.days[iso(d)]?.traffic, o = Math.min(b, d + DAY) - Math.max(a, d);
                    if (o > 0 && v != null) { tb += (v * o) / DAY; covered += o; }
                }
                dataGiB = covered >= (b - a) * 0.9 ? (tb * 1e12) / 2 ** 30 : null;
            }
            h.epochs[k] = { start: a, end: b, users, deposits, dataGiB, dataSrc, settlePx: h.settlePx[b] ?? was.settlePx ?? null, miner, providers: was.providers ?? null };
        }
        const done = h.epochs[cur - 1];
        if (st.prev_users != null) done.users = st.prev_users;
        if (st.prev_data_gib != null) { done.dataGiB = st.prev_data_gib; done.dataSrc = 'feed'; }
        if (st.prev_demand_deposits_alpha != null) done.deposits = st.prev_demand_deposits_alpha;
        // what providers earned: an epoch's emission is captured in the next epoch's first 120 blocks and
        // counts there, so the feed's figure now is the epoch just finished's, its previous figure the one before
        if (st.miner_emissions_alpha != null && now >= s0 + CAPTURE_MS) done.miner = st.miner_emissions_alpha;
        if (cur >= 2 && st.prev_miner_emissions_alpha != null) h.epochs[cur - 2].miner = st.prev_miner_emissions_alpha;
        h.version = HISTORY_VERSION;
    }
    // the reserve's balance at the end of each day, from the archive node
    if (chain) {
        try {
            const r = await readReserve({ address: RESERVE_WALLET });
            const block = num(r.block), time = num(r.time);
            const want = [];
            for (let t = Math.max(RESERVE_FROM, from) + DAY; t <= today; t += DAY) if (h.days[iso(t - DAY)]?.reserve == null) want.push(t);
            const blocks = want.map((t) => block - Math.round((time - t) / 12000));
            let samples = [];
            for (let pass = 0; pass < 3 && samples.length < blocks.length; pass++) {
                const todo = blocks.filter((b) => !samples.some((s) => num(s.block) === b));
                if (!todo.length) break;
                const res = await readReserveAt({ address: RESERVE_WALLET, hotkeys: r.stakeHotkeys, blocks: todo, endpoints: archive });
                samples = samples.concat(res.samples || []);
            }
            const at = new Map(blocks.map((b, i) => [b, want[i]])); // the day each block was chosen for
            for (const s of samples) { const t = at.get(num(s.block)); if (t) put(iso(t - DAY), 'reserve', num(s.alpha)); }
            log(`reserve: ${samples.length}/${blocks.length} days`);
            // what providers earned in each finished epoch the history lacks it for (from epoch 2: the reserve
            // began on 10 Oct): the reserve's balance after the block before the epoch's first and after its
            // last, and the emission at those two blocks, which must agree (an epoch whose emission changed
            // within it, as at a halving, gets no figure rather than a wrong one)
            const cur = st.epoch || 0, need = [];
            for (let k = 2; k < cur; k++) if (h.epochs?.[k] && h.epochs[k].providers == null) need.push(k);
            const edge = (k) => epochStartBlock(k) - 1;
            const edges = [...new Set(need.flatMap((k) => [edge(k), edge(k + 1)]))];
            let found = [];
            for (let pass = 0; pass < 3 && found.length < edges.length; pass++) {
                const todo = edges.filter((b) => !found.some((x) => num(x.block) === b));
                if (!todo.length) break;
                try {
                    const res = await readReserveAt({ address: RESERVE_WALLET, hotkeys: r.stakeHotkeys, blocks: todo, endpoints: archive });
                    found = found.concat(res.samples || []);
                } catch (e) { log(`epoch reserve reads: ${e.message}`); break; } // what was read stands
            }
            let rates = [];
            try { rates = need.length ? await readEmissionAt({ blocks: [...new Set(need.flatMap((k) => [epochStartBlock(k), edge(k + 1)]))], endpoints: archive }) : []; }
            catch (e) { log(`epoch emission reads: ${e.message}`); }
            const alphaAt = new Map(found.map((x) => [num(x.block), num(x.alpha)]));
            const rateAt = new Map(rates.map((x) => [x.block, x]));
            for (const k of need) {
                const a = rateAt.get(epochStartBlock(k)), b = rateAt.get(edge(k + 1));
                if (!a || !b || a.minerPerBlock !== b.minerPerBlock || a.burned !== b.burned) { log(`epoch ${k} providers: emission ${a && b ? 'changed within the epoch' : 'not read'}`); continue; }
                const earned = providersEarned({ startAlpha: alphaAt.get(edge(k)), endAlpha: alphaAt.get(edge(k + 1)), minerPerBlock: b.minerPerBlock, burned: b.burned });
                if (earned != null) h.epochs[k].providers = earned;
                else log(`epoch ${k} providers: not read`);
            }
        } catch (e) { log(`reserve history: ${e.message}`); }
        // the operator's deposits on the coordinator, each with its transaction (read once, then kept)
        h.deposits = await readDeposits({ known: h.deposits || [], endpoints: archive, log });
        log(`deposits: ${h.deposits.length} on chain`);
    }
    return finish();

    function finish() {
        h.end = iso(end);
        h.updated = new Date(now).toISOString();
        return h;
    }
}

// ── the live view (browser, on load) ──────────────────────────────────────

/** The reads that go to Bittensor mainnet (liveReads), which the page reads in the visitor's browser. */
export const CHAIN_READS = Object.freeze(['reserve', 'conviction']);

/**
 * The live reads, by name: each a function that reads its part afresh and resolves to it, or
 * rejects when the read fails or times out. Grafana's: the stats feed, the history (the file,
 * with the days it lacks read from Grafana), each hourly gauge (hourly.<key>), the data carried
 * in the last 24 and 72 hours, the countries now, a day and three days ago, and the extenders';
 * and the chain's (CHAIN_READS). Each part is read apart from the others, so a part that fails
 * (a filtered network may block a host) holds back none of them, and the loader can ask again
 * for that part alone (dashboard/loader.js). Every read is relative to `now`.
 */
export function liveReads({ g = grafana(), history = null, now = Date.now(), endpoints = FINNEY_RPC, signal } = {}) {
    const NOW = now, hourEnd = Math.floor(NOW / H) * H;
    // days the history file doesn't have yet (it's refreshed when the site is deployed) are read here from
    // Grafana: only the gap, without the per-day countries or the archive node's reserve balances
    const gap = history?.end ? Math.round((day(NOW) - DAY - Date.parse(history.end)) / DAY) : ND;
    // an answer without the figures it is for (no frame, no country) is no answer: it rejects, to be asked again
    const some = (what) => (v) => (v == null ? Promise.reject(new Error(`${what}: no data`)) : v);
    const places = (what) => (c) => (Object.keys(c.counts).length ? c : Promise.reject(new Error(`${what}: no countries`)));
    const reads = {
        stats: () => g.stats(),
        // soft: a series it can't read is left out, and the history comes back partial (the loader asks again)
        history: () => (gap > 0 ? buildHistory({ g, prev: history, now: NOW, days: Math.min(ND, gap + 2), chain: false, countries: !history, soft: true }) : Promise.resolve(history)),
        t24: () => g.post(1, hourEnd - 24 * H, hourEnd, H, 10).then((fs) => last(fs[0])).then(some('panel 1')),
        t72: () => g.post(1, hourEnd - 72 * H, hourEnd, H, 10).then((fs) => last(fs[0])).then(some('panel 1')),
        countries: () => countriesAt(g, NOW).then(places('panel 33')),
        extenders: () => countriesAt(g, NOW, 71).then(places('panel 71')),
        countries1: () => countriesAt(g, NOW - DAY).then(places('panel 33')),
        countries3: () => countriesAt(g, NOW - 3 * DAY).then(places('panel 33')),
        reserve: () => readReserve({ address: RESERVE_WALLET, endpoints, signal }).then(plain),
        conviction: () => readConviction({ endpoints, signal }),
    };
    for (const [k, pid] of GAUGES) reads[`hourly.${k}`] = () => g.post(pid, hourEnd - (NH + 1) * H, NOW, H, NH + 2).then(longest).then(some(`panel ${pid}`));
    return reads;
}

/**
 * Everything the page needs (window.SNAP), from the reads that have answered: `answers` by
 * liveReads' names, a part that hasn't answered left out. A missing part never throws: what it
 * feeds comes back null (a figure, a list, the epoch, the reserve), empty (the countries) or
 * as gaps in a series, and the page shows its panel as unavailable. `history` (the file) stands
 * in until the history read answers. `pending`: the chain's reads the page still waits for
 * (PENDING), and `loading`: Grafana's first reads are still out (LOADING): until then a panel
 * without its data shimmers rather than call itself unavailable.
 */
export function assembleLive(answers = {}, { history = null, now = Date.now(), pending = [], loading = false } = {}) {
    const NOW = now, hourEnd = Math.floor(NOW / H) * H;
    const hourT = Array.from({ length: NH }, (_, i) => hourEnd - (NH - 1 - i) * H);
    const st = answers.stats || null, reserve = answers.reserve || null;
    const hist = answers.history || history || { version: 1, days: {}, countries: {}, names: {}, settlePx: {}, tph: null, end: iso(day(NOW) - DAY) };

    const end = Date.parse(hist.end);
    const dayT = Array.from({ length: ND }, (_, i) => end - (ND - 1 - i) * DAY);
    const D = {};
    for (const k of [...GAUGES.map(([k]) => k), 'traffic', 'newNets', 'reserve']) D[k] = dayT.map((t) => hist.days?.[iso(t)]?.[k] ?? null);
    // data carried on every day the history keeps, from its first, for the running total (the
    // series above are the 90 days the periods use)
    const allDays = Object.keys(hist.days || {}).filter((d) => d <= hist.end && hist.days[d].traffic != null).sort();
    const ALL = { t: [], traffic: [] };
    if (allDays.length) for (let t = Date.parse(allDays[0]); t <= end; t += DAY) { ALL.t.push(t); ALL.traffic.push(hist.days[iso(t)]?.traffic ?? null); }
    // version 1 histories kept each epoch's miner emission against the epoch after the one that earned it
    const epochs = hist.epochs ? (hist.version >= 2 ? hist.epochs : Object.fromEntries(Object.entries(hist.epochs).map(([k, e]) => [k, { ...e, miner: null }]))) : null;
    // the feed's miner emission now is the epoch just finished's, once captured early in this epoch; its
    // previous figure is the epoch before that's
    const captured = st?.epoch_start != null && NOW >= st.epoch_start * 1000 + CAPTURE_MS;
    if (reserve && D.reserve[ND - 1] == null) D.reserve[ND - 1] = reserve.alpha;

    const Hs = {};
    GAUGES.forEach(([k]) => {
        const f = answers[`hourly.${k}`], m = {};
        if (f) f.t.forEach((t, j) => { if (f.v[j] != null) m[Math.floor(t / H) * H + H] = f.v[j]; });
        Hs[k] = hourT.map((t) => m[t] ?? null);
    });
    Hs.throughput = Hs.throughput.map((v) => (v == null ? null : v / 1e9));
    Hs.newNets = Hs.nets.map((v, i) => (i && v != null && Hs.nets[i - 1] != null ? Math.max(0, v - Hs.nets[i - 1]) : null));
    Hs.traffic = hourlyTraffic(hourT, Hs.throughput, D, dayT, answers.t24 ?? null, answers.t72 ?? null);
    Hs.reserve = hourT.map(() => null);
    if (reserve) Hs.reserve[NH - 1] = reserve.alpha;

    const at = (P) => {
        const want = iso(day(NOW - P * DAY) - DAY);
        const dates = Object.keys(hist.countries || {}).filter((d) => d <= want).sort();
        return dates.length ? hist.countries[dates[dates.length - 1]] : {};
    };
    const { countries: cNow, extenders: cExt, countries1: c1, countries3: c3 } = answers;
    const names = { ...hist.names, ...(cNow?.names || {}) };
    // a figure of the stats feed, or null without it
    const s = (k) => st?.[k] ?? null;
    const ep = (k) => (s(k) == null ? null : s(k) * 1000);
    const alphaBy = Object.fromEntries((reserve?.stakes || []).map((x) => [x.hotkey, x.alpha]));

    // the newest hour Grafana has reported (the last hour or two can still be empty)
    const lastOf = (k) => { const a = Hs[k]; for (let i = NH - 1; i >= 0; i--) if (a[i] != null) return a[i]; return null; };
    return {
        NOW, END: end, dayT, hourT, D, Hs, ALL,
        LIVE: {
            providers: s('online_providers'), throughput: lastOf('throughput'), conn: lastOf('conn'), users24: lastOf('users24'),
            countries: s('countries'), regions: lastOf('regions'), cities: lastOf('cities'), nets: s('total_networks'), devices: lastOf('devices'),
        },
        COUNTRY_NOW: cNow?.counts || {}, COUNTRY_NAMES: names,
        COUNTRY_PAST: { 1: c1?.counts || {}, 3: c3?.counts || {}, 7: at(7), 30: at(30), 90: at(90) },
        EXT: {
            online: s('online_extenders'), v4: s('online_extenders_ipv4'), v6: s('online_extenders_ipv6'), dual: s('online_extenders_dualstack'),
            // null until panel 71 answers
            list: cExt ? Object.entries(cExt.counts).map(([c, v]) => [c, cExt.names[c], v]).sort((a, b) => b[2] - a[2]) : null,
        },
        IPFAM: { v4: s('online_providers_ipv4'), v6: s('online_providers_ipv6'), dual: s('online_providers_dualstack') },
        EPOCH: s('epoch') == null ? null : {
            n: st.epoch, start: ep('epoch_start'), end: ep('epoch_end'), startBlock: s('epoch_start_block'), endBlock: s('epoch_end_block'),
            users: s('users'), prevUsers: s('prev_users'), dataGiB: s('data_gib'), prevDataGiB: s('prev_data_gib'),
        },
        TOKEN: {
            usd: s('alpha_usd'), tao: reserve?.pool?.priceTao ?? null, alphaOut: reserve?.pool?.alphaOut ?? null, poolAlpha: reserve?.pool?.alphaIn ?? null,
            poolTao: reserve?.pool?.taoIn ?? null, block: reserve?.block ?? null, blockTime: reserve?.time ?? null,
        },
        EMISSION: reserve?.emission ?? null, ROUTING: reserve?.routing ?? null,
        RESERVE: reserve ? { alpha: reserve.alpha, wallet: RESERVE_WALLET, block: reserve.block, time: reserve.time } : null,
        TPH: hist.tph || null,
        EXTRA: {
            // α the operator pool captured for the epoch just finished (null until captured) and the one before it
            // what providers earned in the epoch just finished, estimated from the chain now (its miner allocation
            // at today's emission, less the reserve's share of it today) until the daily history has the exact figure
            providersEstimate: reserve?.emission && reserve?.routing ? (EPOCH_BLOCKS * reserve.emission.minerPerDay / (DAY / BLOCK_MS)) * Math.max(0, 1 - (reserve.routing.burned || 0) - reserve.routing.reserve) : null,
            poolLast: st && captured ? st.miner_emissions_alpha ?? null : null, poolBefore: st ? st.prev_miner_emissions_alpha ?? null : null, claimsAlpha: 0,
            depositAlpha: st?.demand_deposits_alpha ?? null, prevDepositAlpha: st?.prev_demand_deposits_alpha ?? null,
            recipients: reserve ? (reserve.hotkeys || []).map((x) => ({ hotkey: x.hotkey, uid: x.uid, alpha: alphaBy[x.hotkey] || 0 })) : null,
            prevSettlePx: hist.settlePx?.[ep('epoch_start')] ?? null,
            epochs,
            payouts: PAYOUTS,
            deposits: DEPOSITS,
            // the deposits the daily history read from the coordinator: { epoch, alpha, tx }
            chainDeposits: (hist.deposits || []).filter((d) => d.kind === 'deposit').map(({ epoch, alpha, tx }) => ({ epoch, alpha, tx })),
            conviction: answers.conviction || null,
        },
        HISTORY: { end: hist.end, updated: hist.updated, rebuilt: !!answers.history && answers.history !== history },
        PENDING: [...pending],
        LOADING: !!loading,
    };
}

/**
 * Every live read once, and the page's data from what answered (assembleLive): never throws
 * for a part that failed. The page itself runs the reads apart and asks again for the parts
 * that failed (dashboard/loader.js).
 */
export async function buildLive({ g = grafana(), history = null, now = Date.now(), endpoints = FINNEY_RPC, signal } = {}) {
    const answers = {};
    await Promise.all(Object.entries(liveReads({ g, history, now, endpoints, signal })).map(([k, read]) => read().then((v) => { answers[k] = v; }, () => {})));
    return assembleLive(answers, { history, now });
}

/**
 * Data carried per hour (TB): each hour's share of a measured total, in
 * proportion to its throughput. The last 24 h and the 48 h before them use
 * panel 1's exact sums; earlier hours use their day's total from the history.
 */
function hourlyTraffic(hourT, thr, D, dayT, t24, t72) {
    const out = hourT.map(() => null), n = hourT.length;
    const spread = (from, to, total) => {
        let s = 0;
        for (let i = from; i < to; i++) if (thr[i] != null) s += thr[i];
        if (!s || total == null) return;
        for (let i = from; i < to; i++) if (thr[i] != null) out[i] = (total * thr[i]) / s;
    };
    const dayIdx = Object.fromEntries(dayT.map((t, i) => [t, i]));
    for (let i = 0; i < n - 72; i++) {
        const d = Math.floor((hourT[i] - H) / DAY) * DAY, di = dayIdx[d];
        if (di == null || D.traffic[di] == null || thr[i] == null) continue;
        let s = 0, c = 0;
        for (let j = 0; j < n; j++) if (Math.floor((hourT[j] - H) / DAY) * DAY === d && thr[j] != null) { s += thr[j]; c++; }
        if (c >= 20) out[i] = (D.traffic[di] * thr[i]) / s; // the day's hours in the window carry its total
    }
    spread(n - 24, n, t24 == null ? null : t24 / 1e12);
    spread(n - 72, n - 24, t24 == null || t72 == null ? null : (t72 - t24) / 1e12);
    return out;
}
