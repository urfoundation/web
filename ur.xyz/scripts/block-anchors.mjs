#!/usr/bin/env node
// The site's block anchors (react/src/lib/block-anchors.js): finalized Finney blocks and their
// timestamps, which lib/epoch.js projects every block's time from, at 12 seconds a block. The
// chain runs slower than that now and then, so an anchor kept by hand drifts: the /ctf countdown
// to epoch 13 once read 18:25 UTC from an anchor of October 24, when the chain projected 18:40.
// This reads the anchors from the chain instead, read-only, through the public JSON-RPC nodes
// (lib/subtensor.js: the entrypoint, then the lite node; the archive node for an older block's
// state).
//
// Usage (from ur.xyz):
//   node scripts/block-anchors.mjs              how far the newest anchor's projection is from
//                                               the chain's finalized head
//   node scripts/block-anchors.mjs --check      the same, and exit 1 when it is more than two
//                                               minutes off, or an anchor's hash or time is not
//                                               the chain's
//   node scripts/block-anchors.mjs --refresh    pin the first block of the newest epoch that has
//                                               started (and is finalized) as a new anchor, and
//                                               rewrite react/src/lib/block-anchors.js; an anchor
//                                               is only ever added, so no earlier time moves
// Run --refresh after an epoch starts, before an import or a copy that projects a later block's
// time (scripts/ctf-import.mjs --prelaunch checks the anchor itself), and commit the file.
import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { BLOCK_ANCHORS } from '../react/src/lib/block-anchors.js';
import { EPOCH_BLOCKS, EPOCH_ONE_START_BLOCK, blockTimeMs, epochStartBlock } from '../react/src/lib/epoch.js';
import { FINNEY_ARCHIVE, FINNEY_RPC, rpc, storageKey } from '../react/src/lib/subtensor.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const ANCHORS_FILE = path.join(ROOT, 'react/src/lib/block-anchors.js');
/** The most the newest anchor's projection may be off the chain's finalized head. */
export const MAX_DRIFT_MS = 2 * 60 * 1000;
const TIMESTAMP_KEY = storageKey('Timestamp', 'Now');

/** A SCALE u64 (little-endian hex) as a number of milliseconds. */
export function decodeMoment(hex) {
    const s = String(hex || '').replace(/^0x/, '');
    if (!/^[0-9a-f]{16}$/i.test(s)) throw new Error(`Timestamp.Now: not a u64: ${hex}`);
    let n = 0n;
    for (let i = 14; i >= 0; i -= 2) n = (n << 8n) | BigInt(parseInt(s.slice(i, i + 2), 16));
    return Number(n);
}

/** An anchor as the file keeps it: the block's time to the second, as the chain's are. */
export function anchorOf(block, hash, ms) {
    if (!Number.isInteger(block) || !/^0x[0-9a-f]{64}$/.test(hash) || !Number.isFinite(ms)) throw new Error(`not an anchor: ${block} ${hash} ${ms}`);
    return { block, hash, time: new Date(Math.floor(ms / 1000) * 1000).toISOString().replace('.000Z', 'Z') };
}

/** The first block of the newest epoch that has started by block `head` (epoch 1 on). */
export function newestEpochStart(head) {
    if (head < EPOCH_ONE_START_BLOCK) return null;
    return epochStartBlock(1 + Math.floor((head - EPOCH_ONE_START_BLOCK) / EPOCH_BLOCKS));
}

/** The anchors with `anchor` added, oldest first; an anchor at or before the newest is refused. */
export function withAnchor(anchors, anchor) {
    const last = anchors[anchors.length - 1];
    if (last && anchor.block <= last.block) throw new Error(`block ${anchor.block} is not after the newest anchor, ${last.block}`);
    return [...anchors, anchor];
}

/** How far the projection of `block` from the anchors is from its time on chain, in ms (positive: the chain is behind). */
export const driftMs = (block, chainMs, timeOf = blockTimeMs) => chainMs - timeOf(block);

const thousands = (n) => n.toLocaleString('en-US').replace(/,/g, '_');

/** The file the anchors are kept in, as this script writes it. */
export function renderAnchors(anchors, notes = new Map()) {
    const text = readFileSync(ANCHORS_FILE, 'utf8');
    const head = text.slice(0, text.indexOf('export const BLOCK_ANCHORS'));
    const lines = anchors.map((a) => {
        const note = notes.get(a.block);
        return `${note ? `    // ${note}\n` : ''}    Object.freeze({ block: ${thousands(a.block)}, hash: '${a.hash}', time: '${a.time}' }),`;
    });
    return `${head}export const BLOCK_ANCHORS = Object.freeze([\n${lines.join('\n')}\n]);\n`;
}

/** The notes above the anchors in the file now, by block. */
export function currentNotes() {
    const notes = new Map();
    let note = null;
    for (const line of readFileSync(ANCHORS_FILE, 'utf8').split('\n')) {
        const comment = line.match(/^\s+\/\/ (.*)$/);
        const block = line.match(/block: ([\d_]+),/);
        if (comment) note = note ? `${note} ${comment[1]}` : comment[1];
        else if (block) { if (note) notes.set(Number(block[1].replace(/_/g, '')), note); note = null; }
    }
    return notes;
}

async function blockAt(hash, endpoints) {
    const header = await rpc(endpoints, 'chain_getHeader', [hash]);
    const ms = decodeMoment(await rpc(endpoints, 'state_getStorage', [TIMESTAMP_KEY, hash]));
    return { block: parseInt(header.number, 16), hash, ms };
}

/** The chain's finalized head: { block, hash, ms }. */
export async function readHead(endpoints = FINNEY_RPC) {
    return blockAt(await rpc(endpoints, 'chain_getFinalizedHead', []), endpoints);
}

/** A finalized block's hash and time (the archive keeps the state of older blocks). */
export async function readBlock(block, { endpoints = FINNEY_RPC, archive = FINNEY_ARCHIVE } = {}) {
    const hash = await rpc(endpoints, 'chain_getBlockHash', [block]);
    if (!hash) throw new Error(`block ${block}: no hash`);
    try {
        return await blockAt(hash, endpoints);
    } catch {
        return blockAt(hash, archive);
    }
}

const at = (ms) => new Date(ms).toISOString().replace('.000Z', 'Z');
const minutes = (ms) => `${ms < 0 ? '-' : '+'}${(Math.abs(ms) / 60_000).toFixed(1)} min`;

async function main() {
    const args = process.argv.slice(2);
    const head = await readHead();
    const drift = driftMs(head.block, head.ms);
    console.log(`finalized head: block ${head.block} (${head.hash}) at ${at(head.ms)}; the newest anchor, block ${BLOCK_ANCHORS.at(-1).block}, projects ${at(blockTimeMs(head.block))}: the chain is ${minutes(drift)} from it`);
    if (args.includes('--refresh')) {
        const start = newestEpochStart(head.block);
        if (start === null || start <= BLOCK_ANCHORS.at(-1).block) {
            console.log(`no newer epoch start than the newest anchor, block ${BLOCK_ANCHORS.at(-1).block}: nothing to add`);
            return;
        }
        const b = await readBlock(start);
        const epoch = 1 + (start - EPOCH_ONE_START_BLOCK) / EPOCH_BLOCKS;
        const anchors = withAnchor(BLOCK_ANCHORS, anchorOf(b.block, b.hash, b.ms));
        const notes = currentNotes();
        notes.set(b.block, `epoch ${epoch}'s first block`);
        writeFileSync(ANCHORS_FILE, renderAnchors(anchors, notes));
        console.log(`added block ${b.block} (${b.hash}) at ${at(b.ms)}, epoch ${epoch}'s first block: ${path.relative(ROOT, ANCHORS_FILE)}`);
        return;
    }
    if (args.includes('--check')) {
        const problems = [];
        for (const a of BLOCK_ANCHORS) {
            const b = await readBlock(a.block);
            if (b.hash !== a.hash || anchorOf(b.block, b.hash, b.ms).time !== a.time) problems.push(`block ${a.block}: the chain has ${b.hash} at ${at(b.ms)}, the file ${a.hash} at ${a.time}`);
        }
        if (Math.abs(drift) > MAX_DRIFT_MS) problems.push(`the newest anchor's projection is ${minutes(drift)} off the finalized head (at most ${MAX_DRIFT_MS / 60_000} min): run node scripts/block-anchors.mjs --refresh`);
        if (problems.length) {
            console.error(`block-anchors: ${problems.join('\n  ')}`);
            process.exit(1);
        }
        console.log(`block-anchors: the ${BLOCK_ANCHORS.length} anchors are the chain's, and within ${MAX_DRIFT_MS / 60_000} min of its head`);
    }
}

if (import.meta.url === pathToFileURL(process.argv[1] || '').href) {
    main().catch((e) => {
        console.error(`block-anchors: ${e.message}`);
        process.exit(1);
    });
}

