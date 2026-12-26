// What the launch film (components/LaunchVideo.jsx) and the static home page's
// poster script share. No imports: the Astro pages read it too.
export const LAUNCH_VIDEO_HASH = '#launch-video';
export const DISMISS_KEY = 'ur.xyz.launchVideoDismissed';
export const POSTER_SRC = '/launch-video-poster.jpg';
// The same picture for a phone: 1280 px wide, which covers the film's frame (93% of
// the screen's width) at 3 px per CSS px up to this width, in a fifth of the bytes.
export const POSTER_PHONE_SRC = '/launch-video-poster-1280.webp';
export const POSTER_PHONE_MEDIA = '(max-width: 458px)';

/** The poster for the screen the film opens on. In the browser only. */
export function posterSrc() {
    return window.matchMedia(POSTER_PHONE_MEDIA).matches ? POSTER_PHONE_SRC : POSTER_SRC;
}

// Inline on the static home page: starts the poster's download while the page
// loads, for the visitors the film will open for (the conditions of
// LaunchVideo's auto-open). The poster is the largest thing they see first, and
// this picks the same one as posterSrc, so it is downloaded once.
export const LAUNCH_POSTER_SCRIPT = `(function(){try{var c=navigator.connection;if(location.hash!==${JSON.stringify(LAUNCH_VIDEO_HASH)}&&(localStorage.getItem(${JSON.stringify(DISMISS_KEY)})==='1'||matchMedia('(prefers-reduced-motion: reduce)').matches||(c&&c.saveData)))return;new Image().src=matchMedia(${JSON.stringify(POSTER_PHONE_MEDIA)}).matches?${JSON.stringify(POSTER_PHONE_SRC)}:${JSON.stringify(POSTER_SRC)}}catch(e){}})();`;
