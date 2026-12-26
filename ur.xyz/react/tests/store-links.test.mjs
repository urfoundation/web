// The store icons in the operator table (components/OperatorsDirectory.jsx) and
// the listings they link (lib/network.js), read as text: both files need React.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const SITE = fileURLToPath(new URL('../..', import.meta.url));
const read = (file) => fs.readFileSync(path.join(SITE, file), 'utf8');
const between = (text, start, end) => {
    const from = text.indexOf(start);
    assert.notEqual(from, -1, `${start} is not in the file`);
    return text.slice(from + start.length, text.indexOf(end, from));
};
const keys = (text, indent) => [...text.matchAll(new RegExp(`^ {${indent}}(\\w+): `, 'gm'))].map((m) => m[1]).sort();

test('every store the table lists has its icon and a link, and no icon or link is left over', () => {
    const table = read('react/src/components/OperatorsDirectory.jsx');
    const stores = [...between(table, 'const STORES = [', '];').matchAll(/\{ id: '(\w+)', label: '[^']+' \}/g)].map((m) => m[1]).sort();
    assert.ok(stores.includes('play') && stores.includes('appStore'), 'the list is read');
    assert.deepEqual(keys(between(table, 'const ICONS = {', '\n};'), 4), stores);
    assert.deepEqual(keys(between(read('react/src/lib/network.js'), 'stores: {', '}'), 12), stores);
});

test('no page names ethOS: there is no version of the app for it', () => {
    // the site has no other use of the word; a text that needs the English one has to narrow this check
    const found = [];
    const walk = (dir) => {
        for (const entry of fs.readdirSync(path.join(SITE, dir), { withFileTypes: true })) {
            const file = path.join(dir, entry.name);
            if (entry.isDirectory()) walk(file);
            else if (/\.(astro|css|html|js|json|jsx|md|mjs|txt)$/.test(entry.name) && /\beth\s?os\b/i.test(read(file))) found.push(file);
        }
    };
    for (const dir of ['react/src', 'astro/src', 'astro/public', 'docs']) walk(dir);
    assert.deepEqual(found, []);
});
