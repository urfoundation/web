// The operator list sync (scripts/sync-operators.mjs), run for real against a
// copy of the site's operator list files. A stand-in for `go` plays the sn
// repo's operator list tool, so no key signs anything here: the signatures are
// not signatures, and only their form is read. sn's own tests hold the tool to
// real signatures.
import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const LIST = `# Network operators of the UR subnet (Bittensor SN25, netuid 25).
schema: urnetwork-operators-v1
operators:
  - domain: bringyour.com
    api_url: https://api.bringyour.com
    connect_url: wss://connect.bringyour.com
`;

const signed = (text, serial) => `${text}# serial: ${serial}\n# signature: 0x${'ab'.repeat(65)}\n`;

const SITE_CODE = ['scripts/sync-operators.mjs', 'react/src/lib/yaml.js'];
const PUBLISHED = ['operators/operators.yml', 'astro/public/operators.yml', 'react/public/operators.yml'];

function site(t, published) {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), 'sync-operators-'));
    t.after(() => fs.rmSync(root, { recursive: true, force: true }));
    const context = { root, site: path.join(root, 'web/ur.xyz'), sn: path.join(root, 'sn') };
    for (const file of SITE_CODE) {
        fs.mkdirSync(path.dirname(path.join(context.site, file)), { recursive: true });
        fs.copyFileSync(path.join(ROOT, file), path.join(context.site, file));
    }
    if (published !== undefined) {
        for (const file of PUBLISHED) {
            fs.mkdirSync(path.dirname(path.join(context.site, file)), { recursive: true });
            fs.writeFileSync(path.join(context.site, file), published);
        }
    }
    return context;
}

/** An sn checkout with this operators.yml, and with or without the list tool. */
function checkout(context, text, { tool = true } = {}) {
    fs.mkdirSync(context.sn, { recursive: true });
    fs.writeFileSync(path.join(context.sn, 'operators.yml'), text);
    if (tool) fs.mkdirSync(path.join(context.sn, 'cli/operatorlist'), { recursive: true });
}

const STAND_IN = `#!/bin/sh
# go build -o <tool> ./cli/operatorlist
[ "$1 $2 $4" = "build -o ./cli/operatorlist" ] || { echo "go: unexpected arguments: $*" >&2; exit 2; }
cat > "$3" <<'TOOL'
#!/bin/sh
[ "$1" = "verify" ] || { echo "operatorlist: unexpected arguments: $*" >&2; exit 2; }
cp "\${2#--in=}" "$STAND_IN_SAW"
[ -z "$STAND_IN_REFUSES" ] || { echo "the operator list (serial 2) is not signed by 0x16C372dbBb24cd8473345ab13971E40814C8658F" >&2; exit 1; }
echo "verified"
TOOL
chmod +x "$3"
`;

function sync(context, env = {}) {
    const bin = path.join(context.root, 'bin');
    fs.mkdirSync(bin, { recursive: true });
    fs.writeFileSync(path.join(bin, 'go'), STAND_IN, { mode: 0o755 });
    const { SN_DIR, ...inherited } = process.env; // the script's default must find the checkout
    return spawnSync(process.execPath, [path.join(context.site, 'scripts/sync-operators.mjs')], {
        encoding: 'utf8',
        env: { ...inherited, PATH: `${bin}${path.delimiter}${process.env.PATH}`, STAND_IN_SAW: path.join(context.root, 'saw.yml'), ...env },
    });
}

const read = (context, file) => fs.readFileSync(path.join(context.site, file), 'utf8');
const unchanged = (context, text) => PUBLISHED.every(file => read(context, file) === text);

test('an unsigned list is refused and nothing is written', (t) => {
    const context = site(t, signed(LIST, 1));
    checkout(context, LIST);
    const run = sync(context);
    assert.notEqual(run.status, 0);
    assert.match(run.stderr, /operators\.yml is unsigned/);
    assert.ok(unchanged(context, signed(LIST, 1)), 'an unsigned list reached the site');
});

test('a signed list is verified on its exact bytes and published byte for byte', (t) => {
    const context = site(t, signed(LIST, 1));
    const next = signed(LIST.replace('https://api.bringyour.com', 'https://eu.api.bringyour.com'), 2);
    checkout(context, next);
    const run = sync(context);
    assert.equal(run.status, 0, run.stderr);
    assert.equal(fs.readFileSync(path.join(context.root, 'saw.yml'), 'utf8'), next, 'the tool did not verify the bytes published');
    assert.ok(unchanged(context, next), 'a copy is not the signed list');
    assert.match(run.stdout, /serial 2/);
});

test("the tool's refusal stops the publish", (t) => {
    const context = site(t, signed(LIST, 1));
    checkout(context, signed(LIST, 2));
    const run = sync(context, { STAND_IN_REFUSES: '1' });
    assert.notEqual(run.status, 0);
    assert.match(run.stderr, /operatorlist verify: the operator list \(serial 2\) is not signed by/);
    assert.ok(unchanged(context, signed(LIST, 1)));
});

test('a list not later than the published one is refused, as readers would refuse it', (t) => {
    for (const [name, text] of [['an older serial', signed(LIST, 1)], ['the same serial, changed', signed(LIST.replace('# Network', '# The network'), 2)]]) {
        const context = site(t, signed(LIST, 2));
        checkout(context, text);
        const run = sync(context);
        assert.notEqual(run.status, 0, name);
        assert.match(run.stderr, /readers refuse a list that is not later than the one they hold/, name);
        assert.ok(unchanged(context, signed(LIST, 2)), name);
    }
});

test('without the tool only the list published last is published again', (t) => {
    const context = site(t, signed(LIST, 1));
    checkout(context, signed(LIST, 2), { tool: false });
    const refused = sync(context);
    assert.notEqual(refused.status, 0);
    assert.match(refused.stderr, /nothing can check its signature/);
    assert.ok(unchanged(context, signed(LIST, 1)));

    checkout(context, signed(LIST, 1), { tool: false });
    const again = sync(context);
    assert.equal(again.status, 0, again.stderr);
    assert.ok(unchanged(context, signed(LIST, 1)));
});

test('the first signed list replaces the unsigned one the site published before', (t) => {
    const context = site(t, LIST);
    checkout(context, signed(LIST, 1));
    const run = sync(context);
    assert.equal(run.status, 0, run.stderr);
    assert.ok(unchanged(context, signed(LIST, 1)));
});

// sn's own tool, built from the sn checkout as the sync builds it, holds the
// tracked copy to the pinned key: unsigned until the owner signs the first
// list, verified from then on.
const SN_DIR = process.env.SN_DIR || path.resolve(ROOT, '../../sn');

test("sn's own tool holds the tracked list to the owner's key", (t) => {
    if (!fs.existsSync(path.join(SN_DIR, 'cli', 'operatorlist'))) {
        t.skip(`no cli/operatorlist at ${SN_DIR}`);
        return;
    }
    const work = fs.mkdtempSync(path.join(os.tmpdir(), 'sync-operators-tool-'));
    t.after(() => fs.rmSync(work, { recursive: true, force: true }));
    const tool = path.join(work, 'operatorlist');
    const build = spawnSync('go', ['build', '-o', tool, './cli/operatorlist'], { cwd: SN_DIR, encoding: 'utf8' });
    if (build.error || build.status !== 0) {
        t.skip(`cli/operatorlist did not build: ${build.error?.message ?? build.stderr.trim()}`);
        return;
    }
    const tracked = path.join(ROOT, 'operators/operators.yml');
    const verify = spawnSync(tool, ['verify', `--in=${tracked}`], { encoding: 'utf8' });
    if (/\n# signature: 0x[0-9a-fA-F]{130}\n$/.test(fs.readFileSync(tracked, 'utf8'))) {
        assert.equal(verify.status, 0, verify.stderr);
        assert.match(verify.stdout, /signed by 0x16C372dbBb24cd8473345ab13971E40814C8658F/);
    } else {
        assert.notEqual(verify.status, 0);
        assert.match(verify.stderr, /is unsigned/);
    }
    // the list as the tracked copy names it, signed by a key that is not the owner's
    const forged = fs.readFileSync(tracked, 'utf8').replace(/# serial: [0-9]+\n# signature: 0x[0-9a-fA-F]{130}\n$/, '') + `# serial: 9\n# signature: 0x${'1b'.repeat(64)}1b\n`;
    const file = path.join(work, 'forged.yml');
    fs.writeFileSync(file, forged);
    const refused = spawnSync(tool, ['verify', `--in=${file}`], { encoding: 'utf8' });
    assert.notEqual(refused.status, 0, 'a list the owner did not sign verified');
});
