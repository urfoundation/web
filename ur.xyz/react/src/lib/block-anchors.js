/**
 * Finalized Finney blocks and their timestamps (Timestamp.Now at the block),
 * read from the chain's public JSON-RPC nodes: the anchors lib/epoch.js turns
 * blocks into time from. A block's time is projected from the latest anchor at
 * or before it, at 12 seconds a block, so an anchor added later never moves a
 * time projected for an earlier block.
 *
 * Written by scripts/block-anchors.mjs (--refresh pins the first block of the
 * newest epoch that has started, and the finalized head when the chain has
 * fallen behind within that epoch); not edited by hand. `node
 * scripts/block-anchors.mjs --check` fails when the newest anchor's projection
 * is more than two minutes off the chain's finalized head.
 */
export const BLOCK_ANCHORS = Object.freeze([
    // epoch 1's first block
    Object.freeze({ block: 9_247_228, hash: '0x826edfb8a21b839ab47d85a1128b944aa76911d95d95cda2b4ec70e8a65296ef', time: '2026-10-09T18:09:00Z' }),
    // the chain ran 16 minutes behind the projection from epoch 1 by this block (sn mainnet/TIMELINE-UPDATE.md)
    Object.freeze({ block: 9_354_702, hash: '0xda802271639568a0cf4ee0e5eb32ce1f5d85fde9575a8788dfcd2f4678e3233d', time: '2026-10-24T16:40:12Z' }),
    // epoch 11's first block
    Object.freeze({ block: 9_751_228, hash: '0xdbdf0bc43c88515dc438e2e04819e6839084a9c87fa69a329662a5bb64082a56', time: '2026-12-18T18:39:48Z' }),
    // epoch 12's first block
    Object.freeze({ block: 9_801_628, hash: '0xd03424e6a4d847f803ff46ffdffc660460251bc9ce61001d9b9590eba3b0230b', time: '2026-12-25T18:39:48Z' }),
    // the chain ran 3 hours and 46 minutes behind the projection from block 9,801,628 by this block
    Object.freeze({ block: 9_836_229, hash: '0x607a4267b6db0e2cf40c2598f0befcd6c69e92b8032dfff949769bae7ed0c500', time: '2026-12-30T17:46:24Z' }),
]);
