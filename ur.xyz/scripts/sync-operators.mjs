#!/usr/bin/env node
/**
 * sync-operators — publish the signed network operator list.
 *
 * Copies operators.yml from the sn repo into the site, byte for byte, and fans
 * it out to both app public/ directories, so the site serves it at
 * https://ur.xyz/operators.yml:
 *
 *   sn/operators.yml ──▶ operators/operators.yml       (canonical tracked copy)
 *                        astro/public/operators.yml
 *                        react/public/operators.yml
 *
 * Miners (`provider provide --all-operators`) and validators
 * (`validator run --operators-refresh`) fetch the published list and parse it
 * strictly (package operatorlist in the sn repo; the contract is
 * sn/docs/OPERATOR-DISCOVERY.md). They send each operator's credentials to the
 * endpoints the list names, so they take the list only when the subnet owner's
 * key (the price sheet's) signed it, in its last two lines, and never one with a
 * lower serial than the list they hold. The copies are never rewritten, so the
 * digest a client reports is sha256 of sn/operators.yml.
 *
 * Nothing is written unless the list is signed. With an sn checkout that has
 * cli/operatorlist, its `verify` runs on the exact bytes about to publish, and a
 * refusal stops the publish. Without one, only the list published last is
 * published again. A list with a lower serial than the published one, or the
 * same serial with other bytes, is refused, as readers would refuse it. The
 * owner signs a new list with sn's cli/operatorlist (message, then attach).
 *
 * The sn checkout is located via $SN_DIR (default: ../../sn, as for
 * sync-price.mjs). When the sn repo is not present, the checked-in copy is
 * kept and re-published to both public/ directories.
 *
 * Nothing in the build runs this. Like sync-price.mjs, run it by hand when
 * sn/operators.yml changes and commit the three copies:
 *
 *   node scripts/sync-operators.mjs
 *   SN_DIR=/path/to/sn node scripts/sync-operators.mjs
 */
import { spawnSync } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseYaml } from '../react/src/lib/yaml.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SN_DIR = process.env.SN_DIR || path.resolve(ROOT, '../../sn');

// operatorlist.Schema and operatorlist.MaximumBytes in the sn repo.
const SCHEMA = 'urnetwork-operators-v1';
const MAXIMUM_BYTES = 64 * 1024;
// The top-level schema line, which web/nginx-smoke-test.sh also looks for in
// the served file.
const SCHEMA_LINE = new RegExp(`^schema: ${SCHEMA}(?:[ \\t]+(?:#.*)?)?\\r?$`, 'm');
// The signature trailer cli/operatorlist writes: the file's last two lines.
const TRAILER = /\n# serial: ([1-9][0-9]*)\n# signature: 0x[0-9a-fA-F]{130}\n$/;

const CANONICAL = path.join(ROOT, 'operators', 'operators.yml');
const PUBLIC_DIRS = [
    path.join(ROOT, 'astro', 'public'),
    path.join(ROOT, 'react', 'public')
];

function log(msg) {
    console.log(`[sync-operators] ${msg}`);
}

function fail(msg) {
    console.error(`[sync-operators] ${msg}`);
    console.error('[sync-operators] not publishing');
    process.exit(1);
}

/** The current list, as bytes: prefer the sn repo, fall back to the tracked copy. */
function loadList() {
    const snFile = path.join(SN_DIR, 'operators.yml');
    if (fs.existsSync(snFile)) {
        log(`reading ${snFile}`);
        return fs.readFileSync(snFile);
    }
    if (fs.existsSync(CANONICAL)) {
        log(`sn repo not found at ${SN_DIR}; keeping checked-in operators/operators.yml`);
        return fs.readFileSync(CANONICAL);
    }
    fail(`no operators.yml at ${snFile} and no checked-in copy at ${CANONICAL}`);
}

/**
 * Fail loudly rather than publish a list every client would refuse. The sn
 * parser stays the authority on domains, URLs and uniqueness (sn's tests run
 * it on operators.yml); this keeps an empty, oversized or foreign file off the
 * site. Returns the operator count.
 */
function validate(bytes) {
    if (bytes.length === 0 || bytes.length > MAXIMUM_BYTES) {
        fail(`operators.yml is ${bytes.length} bytes, outside 1 to ${MAXIMUM_BYTES}`);
    }
    const text = bytes.toString('utf8');
    if (!SCHEMA_LINE.test(text)) {
        fail(`operators.yml has no top-level "schema: ${SCHEMA}" line`);
    }
    let list;
    try {
        list = parseYaml(text);
    } catch (err) {
        fail(`operators.yml does not parse (${err.message})`);
    }
    const operators = list.operators;
    const valid = list.schema === SCHEMA && Array.isArray(operators) && operators.length > 0 &&
        operators.every(o => o && typeof o === 'object' &&
            ['domain', 'api_url', 'connect_url'].every(k => typeof o[k] === 'string' && o[k] !== ''));
    if (!valid) {
        fail('operators.yml needs a non-empty "operators" list, each with domain, api_url and connect_url');
    }
    return operators.length;
}

/** The serial a list is signed at, as a BigInt, or null for a list with no signature trailer. */
function signedSerial(bytes) {
    const match = TRAILER.exec(bytes.toString('utf8'));
    return match ? BigInt(match[1]) : null;
}

/**
 * The list tool's verdict on these exact bytes: { passed }, { refused } or,
 * when there is no tool to ask, { unavailable }. Building it apart from running it
 * keeps a checkout that does not compile from reading as a bad signature.
 */
function verifySignature(bytes) {
    if (!fs.existsSync(path.join(SN_DIR, 'cli', 'operatorlist'))) {
        return { unavailable: `no cli/operatorlist at ${SN_DIR}` };
    }
    const work = fs.mkdtempSync(path.join(os.tmpdir(), 'sync-operators-'));
    try {
        const tool = path.join(work, 'operatorlist');
        log('building the operator list tool');
        const build = spawnSync('go', ['build', '-o', tool, './cli/operatorlist'], { cwd: SN_DIR, encoding: 'utf8' });
        if (build.error || build.status !== 0) {
            return { unavailable: `cli/operatorlist did not build: ${build.error?.message ?? build.stderr.trim()}` };
        }
        const file = path.join(work, 'operators.yml');
        fs.writeFileSync(file, bytes);
        const verify = spawnSync(tool, ['verify', `--in=${file}`], { encoding: 'utf8' });
        if (verify.error || verify.status !== 0) {
            return { refused: verify.error?.message ?? (verify.stderr.trim() || 'operatorlist verify failed') };
        }
        return { passed: verify.stdout.trim() };
    } finally {
        fs.rmSync(work, { recursive: true, force: true });
    }
}

function main() {
    const bytes = loadList();
    const count = validate(bytes);
    const serial = signedSerial(bytes);
    if (serial === null) {
        fail('operators.yml is unsigned, and miners and validators refuse an unsigned list: sign it in the sn repo with cli/operatorlist (message, then attach) and run this again');
    }

    const last = fs.existsSync(CANONICAL) ? fs.readFileSync(CANONICAL) : null;
    const changed = !last || !last.equals(bytes);
    const lastSerial = last ? signedSerial(last) : null;
    if (changed && lastSerial !== null && serial <= lastSerial) {
        fail(`operators.yml is signed at serial ${serial}, and the published list at serial ${lastSerial}: readers refuse a list that is not later than the one they hold, so sign the new list at a serial above ${lastSerial}`);
    }

    const verdict = verifySignature(bytes);
    if (verdict.refused) {
        fail(`operatorlist verify: ${verdict.refused}`);
    }
    if (verdict.unavailable) {
        // What the last sync verified needs no new word. A new list does.
        if (changed) {
            fail(`this list is new and nothing can check its signature: ${verdict.unavailable}`);
        }
        log(`signature not checked again: ${verdict.unavailable}`);
    } else {
        log(`operatorlist verify passed: ${verdict.passed.split('\n').join(' | ')}`);
    }

    fs.mkdirSync(path.dirname(CANONICAL), { recursive: true });
    fs.writeFileSync(CANONICAL, bytes);

    for (const dir of PUBLIC_DIRS) {
        fs.mkdirSync(dir, { recursive: true });
        fs.writeFileSync(path.join(dir, 'operators.yml'), bytes);
        log(`published ${path.relative(ROOT, dir)}/operators.yml`);
    }

    const digest = crypto.createHash('sha256').update(bytes).digest('hex');
    log(`${count} ${count === 1 ? 'operator' : 'operators'}, serial ${serial}, sha256 ${digest}`);
}

main();
