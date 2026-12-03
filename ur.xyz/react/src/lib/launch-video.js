// What the launch film (components/LaunchVideo.jsx) and the static home page's
// poster script share. No imports: the Astro pages read it too.
export const LAUNCH_VIDEO_HASH = '#launch-video';
export const DISMISS_KEY = 'ur.xyz.launchVideoDismissed';
export const POSTER_SRC = '/launch-video-poster.jpg';

// Inline on the static home page: starts the poster's download while the page
// loads, for the visitors the film will open for (the conditions of
// LaunchVideo's auto-open). The poster is the largest thing they see first.
export const LAUNCH_POSTER_SCRIPT = `(function(){try{var c=navigator.connection;if(location.hash!==${JSON.stringify(LAUNCH_VIDEO_HASH)}&&(localStorage.getItem(${JSON.stringify(DISMISS_KEY)})==='1'||matchMedia('(prefers-reduced-motion: reduce)').matches||(c&&c.saveData)))return;new Image().src=${JSON.stringify(POSTER_SRC)}}catch(e){}})();`;
