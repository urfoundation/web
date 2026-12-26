// The launch film's still picture on the home page: which file each screen
// downloads, by the page's inline script and by the component that shows it.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import * as launch from '../src/lib/launch-video.js';

const PUBLIC = [new URL('../public', import.meta.url), new URL('../../astro/public', import.meta.url)];
const component = fs.readFileSync(new URL('../src/components/LaunchVideo.jsx', import.meta.url), 'utf8');

// a browser as far as the script reads it: a screen's width, and what the visitor chose before
function screen({ width, dismissed = false, reducedMotion = false, saveData = false, hash = '' }) {
    const downloads = [];
    const matchMedia = (query) => {
        const max = query.match(/^\(max-width: (\d+)px\)$/);
        if (max) return { matches: width <= Number(max[1]) };
        assert.equal(query, '(prefers-reduced-motion: reduce)');
        return { matches: reducedMotion };
    };
    class Image { set src(value) { downloads.push(value); } }
    const localStorage = { getItem: (key) => (dismissed && key === launch.DISMISS_KEY ? '1' : null) };
    new Function('navigator', 'location', 'localStorage', 'matchMedia', 'Image', launch.LAUNCH_POSTER_SCRIPT)({ connection: { saveData } }, { hash }, localStorage, matchMedia, Image);
    return { downloads, matchMedia };
}

test('a phone downloads the small picture, a larger screen the full one, and the film shows the one that was downloaded', () => {
    for (const [width, file] of [[320, '/launch-video-poster-1280.webp'], [393, '/launch-video-poster-1280.webp'], [458, '/launch-video-poster-1280.webp'], [459, '/launch-video-poster.jpg'], [768, '/launch-video-poster.jpg'], [1920, '/launch-video-poster.jpg']]) {
        const { downloads, matchMedia } = screen({ width });
        assert.deepEqual(downloads, [file], `a screen ${width} px wide`);
        globalThis.window = { matchMedia };
        try { assert.equal(launch.posterSrc(), file, `the film on a screen ${width} px wide`); } finally { delete globalThis.window; }
    }
    assert.match(component, /setPoster\(posterSrc\(\)\);\s*setPhase\('open'\);/);
    assert.match(component, /poster=\{poster\}/);
});

test('no picture is downloaded for a visitor the film does not open for, unless the link asks for it', () => {
    for (const visitor of [{ dismissed: true }, { reducedMotion: true }, { saveData: true }]) {
        assert.deepEqual(screen({ width: 393, ...visitor }).downloads, []);
        assert.deepEqual(screen({ width: 393, ...visitor, hash: launch.LAUNCH_VIDEO_HASH }).downloads, ['/launch-video-poster-1280.webp']);
    }
});

test('the small picture is there in both public folders, 1280 by 720, and at most a quarter of the full one', () => {
    for (const dir of PUBLIC) {
        const small = fs.readFileSync(new URL(`${dir}${launch.POSTER_PHONE_SRC}`));
        // a lossy WebP: RIFF, WEBP, VP8, then the frame's size
        assert.deepEqual([small.toString('latin1', 0, 4), small.toString('latin1', 8, 16)], ['RIFF', 'WEBPVP8 ']);
        assert.deepEqual([small.readUInt16LE(26) & 0x3fff, small.readUInt16LE(28) & 0x3fff], [1280, 720]);
        assert.ok(small.length * 4 <= fs.statSync(new URL(`${dir}${launch.POSTER_SRC}`)).size, `${small.length} bytes`);
    }
    // 1280 px cover the frame, 93% of the width, at 3 px per CSS px on the widest screen that gets it
    assert.ok(Number(launch.POSTER_PHONE_MEDIA.match(/\d+/)[0]) * 0.93 * 3 <= 1280);
});
