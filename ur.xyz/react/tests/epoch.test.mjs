// The landing page's settlement-epoch clock and the operator feed it reads
// (src/lib/epoch.js), and its block anchors (src/lib/block-anchors.js, kept by
// scripts/block-anchors.mjs). The chain facts below were read from Finney
// through snow's archive on 2026-10-15: the v1 coordinator's epochStartBlock
// and epochEndBlock for epochs 0 to 5, and the timestamps of blocks 9,240,028,
// 9,247,228 and 9,286,515; and through the public entrypoint node on
// 2026-12-21: the finalized head below (CHAIN_HEAD).
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {
    ANCHORS, BLOCK_SECONDS, EPOCH_BLOCKS, EPOCH_ONE_START_BLOCK, EPOCH_ONE_START_MS, EPOCH_ZERO_START_BLOCK, EPOCH_ZERO_START_MS,
    FEED_EPOCH_SLACK_MS, LATEST_ANCHOR_BLOCK, blockTimeMs, displayEpoch, epochAt, epochBounds, epochEndBlock, epochProgress,
    epochStartBlock, feedEpoch, fillDate, formatEpochEnd, parseFeed, sumFeeds,
} from '../src/lib/epoch.js';
import { BLOCK_ANCHORS } from '../src/lib/block-anchors.js';
import {
    ANCHORS_FILE, MAX_DRIFT_MS, anchorOf, currentNotes, decodeMoment, driftMs, lengthText, newestEpochStart, projectedFrom, refreshed,
    renderAnchors, withAnchor,
} from '../../scripts/block-anchors.mjs';

const utc = (...args) => Date.UTC(...args);
const MINUTE = 60_000;

// Finney's finalized head on 2026-12-21, read through the public entrypoint node
// (chain_getFinalizedHead, then Timestamp.Now at that hash): block 9,769,987
// (0x925db7ec482bb7f8d205a5368fbd6fab746713729a1404573ba2f03b6a5e047c) at
// 09:11:36.001 UTC. A later block's time projected from it, at 12 s a block,
// is the chain's own projection, independent of the site's anchors.
const CHAIN_HEAD = { block: 9_769_987, ms: Date.parse('2026-12-21T09:11:36.001Z') };
const chainProjected = (block) => CHAIN_HEAD.ms + (block - CHAIN_HEAD.block) * BLOCK_SECONDS * 1000;
// Once an anchor after that head is pinned (scripts/block-anchors.mjs --refresh, after an epoch starts), it is the
// newer reading of the chain: what it projects is no longer the December head's to check.
const HEAD_IS_NEWEST = LATEST_ANCHOR_BLOCK <= CHAIN_HEAD.block;
// the anchors up to epoch 11's first block, as they were on 2026-12-21
const ANCHORS_TO_EPOCH_11 = BLOCK_ANCHORS.filter((a) => a.block <= 9_751_228);

// grafana.bringyour.com/stats.json on 2026-10-15 04:54 UTC: the older form,
// whose "block" counts the site's former Sunday weeks
const OLDER_FEED = {
    block: 16, users: 109721, data_gib: 14821.374982766743, total_networks: 1122653, online_providers: 71596,
    countries: 96, staked_alpha: 0, demand_deposits_alpha: 0, miner_emissions_alpha: 0, alpha_usd: 1.51328729091742,
    prev_users: 109117, prev_data_gib: 24520.146110679234, prev_demand_deposits_alpha: 0, prev_miner_emissions_alpha: 0,
};

// the same feed in the form agreed with its producers: epoch 1 and its bounds
const EPOCH_FEED = {
    ...OLDER_FEED, block: 1, epoch: 1, epoch_start: 1791569340, epoch_end: 1792174140,
    epoch_start_block: 9247228, epoch_end_block: 9297628, users: 150000, data_gib: 30000.5,
};

test('the epochs are the coordinator\'s', () => {
    // [epoch, epochStartBlock, epochEndBlock] as the v1 coordinator returns them
    const chain = [
        [0, 9_240_028, 9_247_228], [1, 9_247_228, 9_297_628], [2, 9_297_628, 9_348_028],
        [3, 9_348_028, 9_398_428], [4, 9_398_428, 9_448_828], [5, 9_448_828, 9_499_228],
    ];
    for (const [e, start, end] of chain) {
        assert.equal(epochStartBlock(e), start, `epoch ${e} start`);
        assert.equal(epochEndBlock(e), end, `epoch ${e} end`);
    }
    assert.equal(EPOCH_ZERO_START_BLOCK, 9_240_028);
    assert.equal(EPOCH_ONE_START_BLOCK, 9_247_228);
    assert.equal(EPOCH_BLOCKS * BLOCK_SECONDS, 7 * 24 * 3600, 'an epoch is 7 days at 12 s a block');
});

test('the anchor is the chain\'s timestamps', () => {
    assert.equal(EPOCH_ZERO_START_MS, 1_791_482_892_000, 'block 9,240,028: 2026-10-08 18:08:12 UTC');
    assert.equal(EPOCH_ONE_START_MS, 1_791_569_340_000, 'block 9,247,228: 2026-10-09 18:09:00 UTC');
    // block 9,286,515 was at 05:06:36.001 UTC; the 12-second projection is within 13 seconds of it
    assert.ok(Math.abs(blockTimeMs(9_286_515) - utc(2026, 9, 15, 5, 6, 36)) < 13_000);
});

test('the newest anchor is an epoch\'s first block, epoch 11\'s or a later one\'s, or a block the chain reached late, at its time on chain', () => {
    assert.deepEqual(ANCHORS.map((a) => a.block), BLOCK_ANCHORS.map((a) => a.block));
    assert.equal(ANCHORS[0].block, EPOCH_ONE_START_BLOCK);
    assert.equal(epochStartBlock(11), 9_751_228);
    assert.equal(ANCHORS_TO_EPOCH_11.at(-1).block, 9_751_228, 'epoch 11\'s first block stays an anchor');
    // an anchor inside an epoch is there because the chain had fallen behind the anchor before it
    BLOCK_ANCHORS.forEach((a, i) => {
        if (a.block === newestEpochStart(a.block)) return;
        assert.ok(Date.parse(a.time) - projectedFrom(BLOCK_ANCHORS[i - 1], a.block) > MAX_DRIFT_MS, `block ${a.block} is neither an epoch's first block nor late`);
    });
    // and it is at its own time, whatever the chain's drift since the one before it
    assert.equal(blockTimeMs(LATEST_ANCHOR_BLOCK), Date.parse(BLOCK_ANCHORS.at(-1).time));
    assert.equal(blockTimeMs(9_751_228), utc(2026, 11, 18, 18, 39, 48), 'block 9,751,228: 2026-12-18 18:39:48 UTC');
    // oldest first, each with the block's hash
    for (let i = 1; i < BLOCK_ANCHORS.length; i++) assert.ok(BLOCK_ANCHORS[i].block > BLOCK_ANCHORS[i - 1].block);
    for (const a of BLOCK_ANCHORS) assert.match(a.hash, /^0x[0-9a-f]{64}$/);
    // an anchor added later never moves an earlier block's time: epoch 4 still starts about 18:25 UTC on October 30
    // (sn mainnet/TIMELINE-UPDATE.md), projected from block 9,354,702
    assert.equal(epochBounds(4).startMs, utc(2026, 9, 30, 18, 25, 24));
    assert.equal(blockTimeMs(9_751_227), utc(2026, 11, 18, 18, 25, 12));
});

test('epoch 13 starts within two minutes of the chain\'s own projection, and so does every epoch the anchor projects', () => {
    // the anchor of 2026-10-24 projected its start 14 minutes before the chain did
    const start = epochBounds(13);
    assert.equal(start.startBlock, 9_852_028);
    if (HEAD_IS_NEWEST) {
        assert.ok(Math.abs(start.startMs - chainProjected(9_852_028)) <= 2 * MINUTE,
            `epoch 13: ${new Date(start.startMs).toISOString()}, the chain projects ${new Date(chainProjected(9_852_028)).toISOString()}`);
        for (let n = 12; n <= 16; n++) {
            const e = epochBounds(n);
            assert.ok(Math.abs(e.startMs - chainProjected(e.startBlock)) <= 2 * MINUTE, `epoch ${n}`);
        }
    }
    // from the newest anchor on, whichever it is, the epochs run at 12 s a block
    for (let n = Math.max(13, epochAt(Date.parse(BLOCK_ANCHORS.at(-1).time)).number); n <= 16; n++) {
        const e = epochBounds(n);
        assert.equal(e.startMs, Date.parse(BLOCK_ANCHORS.at(-1).time) + (e.startBlock - LATEST_ANCHOR_BLOCK) * BLOCK_SECONDS * 1000, `epoch ${n}`);
    }
    // and the clock agrees: at the head's time it is epoch 11, the head's own block
    const now = epochAt(CHAIN_HEAD.ms);
    assert.equal(now.number, 11);
    assert.ok(Math.abs(blockTimeMs(CHAIN_HEAD.block) - CHAIN_HEAD.ms) <= 2 * MINUTE);
    assert.ok(Math.abs(driftMs(CHAIN_HEAD.block, CHAIN_HEAD.ms)) <= MAX_DRIFT_MS);
});

test('the anchors are read from the chain and only ever added to', () => {
    // Timestamp.Now is a SCALE u64 of milliseconds; the file keeps the block's time to the second
    assert.equal(decodeMoment('0x41e1de97a2010000'), 1_797_844_296_001);
    assert.throws(() => decodeMoment('0x01'));
    assert.deepEqual(anchorOf(9_769_987, `0x${'0'.repeat(64)}`, 1_797_844_296_001), { block: 9_769_987, hash: `0x${'0'.repeat(64)}`, time: '2026-12-21T09:11:36Z' });
    // --refresh pins the first block of the newest epoch that has started
    assert.equal(newestEpochStart(CHAIN_HEAD.block), 9_751_228);
    assert.equal(newestEpochStart(9_801_627), 9_751_228);
    assert.equal(newestEpochStart(9_801_628), 9_801_628);
    assert.equal(newestEpochStart(EPOCH_ONE_START_BLOCK - 1), null);
    // after the newest anchor only, so no time projected for an earlier block moves
    const later = anchorOf(9_801_628, `0x${'1'.repeat(64)}`, utc(2026, 11, 25, 18, 40, 0));
    assert.deepEqual(withAnchor(ANCHORS_TO_EPOCH_11, later).at(-1), later);
    assert.throws(() => withAnchor(ANCHORS_TO_EPOCH_11, anchorOf(9_751_228, `0x${'1'.repeat(64)}`, 0)), /not after the newest anchor/);
    assert.throws(() => withAnchor(BLOCK_ANCHORS, anchorOf(LATEST_ANCHOR_BLOCK, `0x${'1'.repeat(64)}`, 0)), /not after the newest anchor/);
    // the file is as the script writes it
    assert.equal(renderAnchors(BLOCK_ANCHORS, currentNotes()), fs.readFileSync(ANCHORS_FILE, 'utf8'));
});

test('a refresh pins the head too when the chain fell behind within the epoch, so the epochs ahead are projected from there', () => {
    // epoch 12's first block on time, then no block for eleven and a half hours, and a head after it
    const HOUR = 60 * MINUTE;
    const block = (n, ms, digit) => ({ block: n, hash: `0x${digit.repeat(64)}`, ms });
    const start = block(9_801_628, utc(2026, 11, 25, 18, 39, 48), '1');
    const onTime = (n) => start.ms + (n - start.block) * 12_000;
    const late = block(9_834_500, onTime(9_834_500) + 11.5 * HOUR, '2');
    const run = (head, anchors = ANCHORS_TO_EPOCH_11) => refreshed(anchors, new Map(), { start, head });

    // before: the epoch's first block alone, from which epoch 13 would be projected the whole stop too early
    const kept = run(block(9_834_500, onTime(9_834_500) + MAX_DRIFT_MS, '2'));
    assert.deepEqual(kept.added.map((a) => a.block), [start.block], 'a head within two minutes is not pinned');

    const { anchors, notes, added } = run(late);
    assert.deepEqual(added.map((a) => a.block), [start.block, late.block]);
    assert.deepEqual(anchors.slice(0, -2), ANCHORS_TO_EPOCH_11, 'only added to');
    assert.equal(projectedFrom(anchors.at(-1), 9_852_028) - projectedFrom(anchors.at(-2), 9_852_028), 11.5 * HOUR);
    assert.equal(notes.get(start.block), "epoch 12's first block");
    assert.equal(notes.get(late.block), 'the chain ran 11 hours and 30 minutes behind the projection from block 9,801,628 by this block');
    // again on what it wrote: nothing to add while the projection holds, and the head once more when it doesn't
    const later = (extra) => block(9_840_000, late.ms + (9_840_000 - late.block) * 12_000 + extra, '3');
    assert.deepEqual(refreshed(anchors, notes, { start, head: later(MINUTE) }).added, []);
    assert.deepEqual(refreshed(anchors, notes, { start, head: later(3 * MINUTE) }).added.map((a) => a.block), [9_840_000]);
    // the lengths a note gives
    assert.deepEqual([16 * MINUTE, HOUR, HOUR + MINUTE, 26 * HOUR + 5 * MINUTE].map(lengthText), ['16 minutes', '1 hour', '1 hour and 1 minute', '26 hours and 5 minutes']);
});

test('on 2026-10-15 it is epoch 1, which ends at block 9,297,628, about 18:09 UTC on Oct 16', () => {
    const now = utc(2026, 9, 15, 5, 6, 36);
    const e = epochAt(now);
    assert.equal(e.number, 1, 'not the former Sunday clock\'s block 16');
    assert.equal(e.startBlock, 9_247_228);
    assert.equal(e.endBlock, 9_297_628);
    assert.equal(e.startMs, utc(2026, 9, 9, 18, 9, 0));
    assert.equal(e.endMs, utc(2026, 9, 16, 18, 9, 0));
    assert.ok(Math.abs(epochProgress(e, now) - (9_286_515 - 9_247_228) / 50_400) < 1e-4);
});

test('the boundaries: before launch, epoch 0, and the epoch settlement v2 starts', () => {
    assert.equal(epochAt(utc(2026, 9, 8, 18, 0, 0)), null, 'before epoch 0');
    const zero = epochAt(utc(2026, 9, 9, 12, 0, 0));
    assert.deepEqual(zero, { number: 0, startBlock: 9_240_028, endBlock: 9_247_228, startMs: EPOCH_ZERO_START_MS, endMs: EPOCH_ONE_START_MS });
    assert.equal(epochAt(EPOCH_ONE_START_MS - 1).number, 0);
    assert.equal(epochAt(EPOCH_ONE_START_MS).number, 1);
    assert.equal(epochAt(utc(2026, 9, 16, 18, 8, 59)).number, 1);
    assert.equal(epochAt(utc(2026, 9, 16, 18, 9, 0)).number, 2);
    const three = epochAt(utc(2026, 9, 23, 18, 9, 0));
    assert.equal(three.number, 3);
    assert.equal(three.startBlock, 9_348_028, 'E_s, the first settlement v2 epoch');
    assert.equal(epochAt(NaN), null);
});

test('progress runs 0 to 1 and stops at the ends', () => {
    const e = epochAt(utc(2026, 9, 12, 0, 0, 0));
    assert.equal(epochProgress(e, e.startMs), 0);
    assert.equal(epochProgress(e, e.startMs - 5000), 0);
    assert.equal(epochProgress(e, e.endMs + 5000), 1);
    assert.equal(epochProgress(e, (e.startMs + e.endMs) / 2), 0.5);
});

test('an older feed reports no epoch, and its block is never read as one', () => {
    const feed = parseFeed(OLDER_FEED);
    assert.equal(feed.epoch, null);
    assert.equal('block' in feed || 'blockNumber' in feed, false);
    assert.equal(feedEpoch(feed), null);
});

test('a feed\'s epoch and its chain-derived bounds', () => {
    const e = feedEpoch(parseFeed(EPOCH_FEED));
    assert.deepEqual(e, { number: 1, startBlock: 9_247_228, endBlock: 9_297_628, startMs: 1_791_569_340_000, endMs: 1_792_174_140_000 });
    // an end the feed has re-projected from slower blocks wins over the anchor's
    const later = feedEpoch(parseFeed({ ...EPOCH_FEED, epoch_end: 1792174155 }));
    assert.equal(later.endMs, 1_792_174_155_000);
    // bounds the feed leaves out are the anchor's
    assert.deepEqual(feedEpoch(parseFeed({ epoch: 2 })), epochAt(utc(2026, 9, 17)));
    // a malformed feed is no epoch
    assert.equal(feedEpoch(parseFeed({ epoch: 1, epoch_start: 100, epoch_end: 100 })), null);
    assert.equal(feedEpoch(parseFeed({ epoch: 1.5 })), null);
    assert.equal(feedEpoch(parseFeed({ epoch: -1 })), null);
    assert.equal(feedEpoch(null), null);
});

test('the display takes the feeds\' epoch while it is current, else the anchor\'s', () => {
    const fromFeeds = feedEpoch(parseFeed(EPOCH_FEED));
    const now = utc(2026, 9, 15, 5, 0, 0);
    assert.equal(displayEpoch(fromFeeds, now).fromFeed, true);
    assert.equal(displayEpoch(null, now).fromFeed, false);
    assert.equal(displayEpoch(null, now).number, 1);
    // a feed that rolls over a little late still stands...
    const justAfter = fromFeeds.endMs + FEED_EPOCH_SLACK_MS - 1000;
    assert.deepEqual([displayEpoch(fromFeeds, justAfter).number, displayEpoch(fromFeeds, justAfter).fromFeed], [1, true]);
    // ...one that stopped does not: the clock moves on, and no windowed figure belongs to it
    const stale = displayEpoch(fromFeeds, fromFeeds.endMs + FEED_EPOCH_SLACK_MS + 1000);
    assert.deepEqual([stale.number, stale.fromFeed], [2, false]);
    // a feed already in the next epoch (blocks ran fast) is believed
    const ahead = feedEpoch(parseFeed({ epoch: 2, epoch_start: 1792174100, epoch_end: 1792778900 }));
    assert.equal(displayEpoch(ahead, 1792174120_000).number, 2);
    assert.equal(displayEpoch(null, NaN), null);
});

test('sums: the per-epoch fields only when every feed reports the same epoch', () => {
    const older = sumFeeds([parseFeed(OLDER_FEED)]);
    assert.equal(older.epoch, null);
    assert.equal(older.totals.users, null, 'a Sunday week is not an epoch');
    assert.equal(older.totals.dataGib, null);
    assert.equal(older.totals.prevUsers, null);
    assert.equal(older.totals.totalNetworks, 1122653, 'cumulative fields still sum');
    assert.equal(older.totals.stakedAlpha, 0, 'a measured zero stays a zero');

    const current = sumFeeds([parseFeed(EPOCH_FEED)]);
    assert.equal(current.epoch.number, 1);
    assert.equal(current.totals.users, 150000);
    assert.equal(current.totals.dataGib, 30000.5);
    assert.equal(current.totals.prevUsers, 109117);

    const two = sumFeeds([parseFeed(EPOCH_FEED), parseFeed({ ...EPOCH_FEED, users: 10, total_networks: 7 })]);
    assert.equal(two.totals.users, 150010);
    assert.equal(two.totals.totalNetworks, 1122660);

    const mixed = sumFeeds([parseFeed(EPOCH_FEED), parseFeed(OLDER_FEED)]);
    assert.equal(mixed.epoch, null);
    assert.equal(mixed.totals.users, null);
    assert.equal(mixed.totals.totalNetworks, 2245306);

    const acrossRollover = sumFeeds([parseFeed(EPOCH_FEED), parseFeed({ ...EPOCH_FEED, epoch: 2, epoch_start: 1792174140, epoch_end: 1792778940 })]);
    assert.equal(acrossRollover.epoch, null);
    assert.equal(acrossRollover.totals.dataGib, null);

    const none = sumFeeds([]);
    assert.equal(none.epoch, null);
    assert.equal(none.totals.totalNetworks, null);
});

test('the end reads to the minute in UTC, in the page\'s language', () => {
    const end = utc(2026, 9, 16, 18, 9, 0);
    assert.equal(formatEpochEnd(end, 'en'), 'Oct 16, 18:09');
    assert.equal(fillDate('Ends ≈ {date} UTC', formatEpochEnd(end, 'en')), 'Ends ≈ Oct 16, 18:09 UTC');
    assert.match(formatEpochEnd(end, 'de'), /^16\. Okt\.?, 18:09$/);
    // a date that ends in an abbreviation's period also ends the sentence
    assert.equal(fillDate('Ende {date}. Rest', '16. Okt.'), 'Ende 16. Okt. Rest');
});
