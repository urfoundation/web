// A full-screen overlay hides the whole page: every watched loop sleeps.
let covered = false;
const watchers = new Set();
export function setPageCovered(value) {
    if (covered === value) return;
    covered = value;
    watchers.forEach((notify) => notify());
}

/**
 * Calls `onChange(visible)` as `el` comes on and off the screen (or an overlay
 * covers it), so a canvas loop can sleep while nobody sees it. Returns the
 * cleanup.
 */
export function watchOnScreen(el, onChange, rootMargin = '100px') {
    if (typeof IntersectionObserver === 'undefined') return () => {};
    let onScreen = false;
    const notify = () => onChange(onScreen && !covered);
    const io = new IntersectionObserver((entries) => {
        onScreen = entries[entries.length - 1].isIntersecting;
        notify();
    }, { rootMargin });
    io.observe(el);
    watchers.add(notify);
    return () => { io.disconnect(); watchers.delete(notify); };
}

/** Whether the device is a phone or tablet, where decorative loops draw fewer frames. */
export const isTouch = () => window.matchMedia?.('(pointer: coarse)').matches === true;
