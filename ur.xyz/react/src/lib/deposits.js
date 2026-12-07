/**
 * The operator's demand deposits as Bittensor EVM (chain 964) recorded them: every Deposit the SN25
 * coordinator (STCoordinator, urfoundation/sn evm/src/STCoordinator.sol) has logged for the operator,
 * with its transaction, so /dashboard can link each epoch's deposit to the chain.
 *
 * Public nodes keep event logs only for recent blocks and the archive node refuses eth_getLogs, so a
 * deposit is found from the contract's state instead. nextDepositNonce(noId) counts the operator's
 * calls (deposit and addConviction alike); the first block at which it passes n holds call n, and that
 * block's transactions to the coordinator, read from their receipts, give the hash, the epoch and the
 * amount. The daily history job runs this and keeps what it found, so each call is searched for once.
 */
import { FINNEY_ARCHIVE, rpc } from './subtensor.js';

export const COORDINATOR = '0xc18925925e2b7bb9059b7d696b8c92762ae86406';
export const OPERATOR_ID = 1; // BringYour
// a block before the coordinator's first call (epoch 9's deposit, block 9,650,468, 4 Dec 2026)
export const DEPOSITS_FROM_BLOCK = 9_650_000;
// blocks behind the node's newest that the search stops at (about 3 hours): the archive node sits behind a balancer
// whose nodes can lag its newest block (on 2026-12-07, 5 of 12 reads 100 blocks back answered "header not found",
// none of 12 at 1,000); a call newer than that is found at the next run
const SETTLED = 1000;
// each read is asked up to TRIES times, waiting longer each time, since the balancer may send it to another node
const TRIES = 5, RETRY_MS = 1500;
// keccak-256 of the signatures (the event topics in full, a function's first four bytes)
const NONCE_SELECTOR = '0x491d94ac'; // nextDepositNonce(uint256)
export const DEPOSIT_TOPIC = '0xd9c8d6fce544637944f1ad9e374fc74a401f4f2bea19a9c10b757ef5e6346b3f'; // Deposit(uint256,uint256,address,uint256,bytes32,uint256)
export const CONVICTION_TOPIC = '0xb114d8239cd9d38509a5d48c6522b215799593f2f05a0d290437047bf7aa8077'; // ConvictionAdded(uint256,uint256,address,uint256,bytes32,uint256)
const RAO = 1e9;

// The contract the coordinator moves each deposit into (STReserveSink): immutable, with no function that can move its
// stake out. LOCK_ACCOUNT is its Substrate coldkey, blake2b("evm:" + address) in SS58, where the stake sits; the page
// links it (DEPOSITS.lock).
export const LOCK = '0x134a70cbe45ea14324536feca4d6f08fddee9245';
export const LOCK_ACCOUNT = '5GLxFKwdQ5oSMA1UVJFPtNHXQyJFqnqiEsX6mF8JRaKUoMJe';

const hex = (n) => `0x${n.toString(16)}`;
const word = (n) => BigInt(n).toString(16).padStart(64, '0');

/**
 * One coordinator log, if it is a Deposit or ConvictionAdded of the operator: { nonce, kind, epoch,
 * alpha, block, tx }. Both events carry (noId, epoch, funder) as topics and (amount, policyHash,
 * nonce) as data.
 */
export function decodeDepositLog(l, operator = OPERATOR_ID) {
    const kind = l?.topics?.[0] === DEPOSIT_TOPIC ? 'deposit' : l?.topics?.[0] === CONVICTION_TOPIC ? 'conviction' : null;
    if (!kind || String(l.address).toLowerCase() !== COORDINATOR || l.removed || l.topics.length < 3) return null;
    if (BigInt(l.topics[1]) !== BigInt(operator)) return null;
    const data = String(l.data).replace(/^0x/, '');
    if (data.length < 192) return null;
    const amount = BigInt(`0x${data.slice(0, 64)}`), nonce = BigInt(`0x${data.slice(128, 192)}`);
    return { nonce: Number(nonce), kind, epoch: Number(BigInt(l.topics[2])), alpha: Number(amount) / RAO, block: Number(BigInt(l.blockNumber)), tx: String(l.transactionHash).toLowerCase() };
}

/**
 * Every call the operator has made on the coordinator, oldest first, starting from `known` (what an
 * earlier run found) and adding the calls since. It never throws: a read that fails ends the search
 * there, and what was found until then comes back, to be carried on from at the next run.
 */
export async function readDeposits({ known = [], operator = OPERATOR_ID, from = DEPOSITS_FROM_BLOCK, endpoints = FINNEY_ARCHIVE, retryMs = RETRY_MS, signal, log = () => {} } = {}) {
    // what an earlier run found, if it is whole (anything else is searched for again)
    const whole = (d) => Number.isInteger(d?.nonce) && Number.isInteger(d.block) && Number.isInteger(d.epoch) && Number.isFinite(d.alpha) && /^0x[0-9a-f]{64}$/.test(d.tx || '') && (d.kind === 'deposit' || d.kind === 'conviction');
    const got = new Map(known.filter(whole).map((d) => [d.nonce, d]));
    const done = () => [...got.values()].sort((a, b) => a.nonce - b.nonce);
    const ask = async (method, params) => {
        for (let i = 1; ; i++) {
            try { return await rpc(endpoints, method, params, signal); } catch (e) {
                if (i >= TRIES || signal?.aborted) throw new Error(`${method}: ${e.message}`);
                await new Promise((r) => setTimeout(r, retryMs * i));
            }
        }
    };
    const nonceAt = async (b) => Number(BigInt(await ask('eth_call', [{ to: COORDINATOR, data: NONCE_SELECTOR + word(operator) }, hex(b)])));
    try {
        const head = Number(BigInt(await ask('eth_blockNumber', []))) - SETTLED;
        const total = await nonceAt(head);
        let lo = from;
        for (let n = 0; n < total; n++) {
            if (got.has(n)) { lo = Math.max(lo, got.get(n).block); continue; }
            // the first block at which call n has happened: past `lo` (where it hadn't, or where call n−1 was), at most `head`
            let a = lo, b = head;
            const atLo = await nonceAt(a);
            if (atLo > n) {
                // call n is in the same block as call n−1; at or before `from` it would mean `from` is wrong
                if (a === from) throw new Error(`call ${n} is at or before block ${from}`);
                b = a;
            } else {
                while (b - a > 1) {
                    const m = Math.floor((a + b) / 2);
                    if ((await nonceAt(m)) > n) b = m; else a = m;
                }
            }
            const block = await ask('eth_getBlockByNumber', [hex(b), true]);
            const txs = (block?.transactions || []).filter((t) => String(t.to).toLowerCase() === COORDINATOR);
            for (const t of txs) {
                const r = await ask('eth_getTransactionReceipt', [t.hash]);
                if (r?.status !== '0x1') continue;
                for (const l of r.logs || []) {
                    const d = decodeDepositLog(l, operator);
                    if (d && !got.has(d.nonce)) got.set(d.nonce, d);
                }
            }
            if (!got.has(n)) throw new Error(`call ${n}: no coordinator log in block ${b}`);
            lo = b;
            log(`deposits: call ${n} (${got.get(n).kind}, epoch ${got.get(n).epoch}) in block ${b}`);
        }
    } catch (e) {
        log(`deposits: ${e.message}`);
    }
    return done();
}
