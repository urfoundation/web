/**
 * Calls `onChange(visible)` as `el` comes on and off the screen, so a canvas
 * loop can sleep while nobody sees it. Returns the cleanup.
 */
export function watchOnScreen(el, onChange, rootMargin = '100px') {
    if (typeof IntersectionObserver === 'undefined') return () => {};
    const io = new IntersectionObserver((entries) => onChange(entries[entries.length - 1].isIntersecting), { rootMargin });
    io.observe(el);
    return () => io.disconnect();
}

/** Whether the device is a phone or tablet, where decorative loops draw fewer frames. */
export const isTouch = () => window.matchMedia?.('(pointer: coarse)').matches === true;
