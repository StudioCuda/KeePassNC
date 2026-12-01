// What the Nextcloud replicas in the tests (davserver.mjs in nc mode, theme-nc.mjs, keyfile-nc.mjs) have to copy from the real thing:
// Nextcloud always puts manifest-src 'self' in the page's CSP, and the app answers the manifest route. WebKit and Firefox fetch the
// manifest as soon as the page loads, so a replica without both shows a CSP violation and a 404 that the real server wouldn't.
export const MANIFEST_PATH = '/index.php/apps/keepassnc/manifest.webmanifest';
/** The manifest the way PageController::manifest() answers it, with the icons under iconBase ("/apps/keepassnc/img/"). */
export const manifestJson = (iconBase) => JSON.stringify({
    id: '/index.php/apps/keepassnc/', name: 'KeePassNC', short_name: 'KeePassNC', start_url: '/index.php/apps/keepassnc/', scope: '/index.php/apps/keepassnc/',
    display: 'standalone', background_color: '#0b1f3b', theme_color: '#0b1f3b',
    icons: [{ src: iconBase + 'icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' }]
});
export const serveManifest = (res, iconBase) => res.writeHead(200, { 'Content-Type': 'application/manifest+json; charset=utf-8' }).end(manifestJson(iconBase));
