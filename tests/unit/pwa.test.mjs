// Installable as an app (PWA): the web app manifest and its icons must exist and agree in the standalone page and in the Nextcloud app.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '../..');
const read = (f) => fs.readFileSync(path.join(root, f), 'utf8');
const png = (f) => fs.readFileSync(path.join(root, f));
const nc = 'nextcloud-app/keepassnc/';
const manifest = JSON.parse(read('web/manifest.webmanifest'));

test('manifest: name, standalone display, start inside its own scope', () => {
    assert.equal(manifest.name, 'KeePassNC');
    assert.equal(manifest.display, 'standalone');
    assert.equal(manifest.start_url, './');
    assert.equal(manifest.scope, './');
    assert.match(manifest.theme_color, /^#[0-9a-f]{6}$/);
    assert.match(manifest.background_color, /^#[0-9a-f]{6}$/);
});

test('manifest: 192 and 512 px icons, plus a maskable one, all real PNGs of that size', () => {
    const wanted = [['any', 192], ['any', 512], ['maskable', 512]];
    for (const [purpose, size] of wanted) {
        const icon = manifest.icons.find((i) => i.purpose === purpose && i.sizes === `${size}x${size}`);
        assert.ok(icon, `no ${purpose} icon of ${size} px`);
        assert.equal(icon.type, 'image/png');
        const bytes = png('web/' + icon.src);
        assert.equal(bytes.readUInt32BE(16), size); assert.equal(bytes.readUInt32BE(20), size); // IHDR: width, height
        assert.deepEqual(bytes, png(nc + 'img/' + icon.src), `${icon.src} differs between web/ and the Nextcloud app`);
    }
});

test('standalone page links the manifest, and its CSP lets the page load it (default-src is none)', () => {
    const html = read('web/index.html');
    assert.match(html, /<link rel="manifest" href="manifest\.webmanifest">/);
    assert.match(html, /http-equiv="Content-Security-Policy" content="[^"]*manifest-src 'self'/);
});

test('web/.htaccess serves the manifest with its own type', () => {
    assert.match(read('web/.htaccess'), /^AddType application\/manifest\+json \.webmanifest$/m);
});

test('Nextcloud app: page links a manifest route that is public and lists the same icons', () => {
    assert.match(read(nc + 'templates/page.html'), /<link rel="manifest" href="__MANIFEST__">/);
    assert.match(read(nc + 'appinfo/routes.php'), /'name' => 'page#manifest', 'url' => '\/manifest\.webmanifest', 'verb' => 'GET'/);
    const php = read(nc + 'lib/Controller/PageController.php');
    const fn = php.match(/#\[PublicPage\]\s+#\[NoCSRFRequired\]\s+public function manifest\(\)[\s\S]*?\n\t\}/);
    assert.ok(fn, 'manifest() must be a public page without CSRF token (browsers fetch it without cookies)');
    for (const i of manifest.icons) assert.ok(fn[0].includes(`'${i.src}'`), `${i.src} missing in PageController::manifest()`);
    assert.ok(fn[0].includes("'display' => 'standalone'"));
});

// ---------------------------------------------------------------- the generator page (web-generator/)
const gen = JSON.parse(read('web-generator/manifest.webmanifest'));

test('generator manifest: standalone, own scope, the same three icons as the app (copied by tools/build-pass.mjs)', () => {
    assert.equal(gen.display, 'standalone');
    assert.equal(gen.start_url, './'); assert.equal(gen.scope, './');
    assert.deepEqual(gen.icons.map((i) => [i.src, i.sizes, i.purpose]), manifest.icons.map((i) => [i.src, i.sizes, i.purpose]));
    const build = read('tools/build-pass.mjs');
    for (const i of gen.icons) assert.ok(build.includes(`'${i.src}'`), `${i.src} is not copied by build-pass.mjs`);
    assert.ok(build.includes("'src/pass-sw.js'"), 'build-pass.mjs does not copy the service worker');
});

test('generator page links the manifest; its meta CSP allows manifest and worker but still no connection', () => {
    const html = read('web-generator/index.html');
    assert.match(html, /<link rel="manifest" href="manifest\.webmanifest">/);
    const csp = /http-equiv="Content-Security-Policy" content="([^"]*)"/.exec(html)[1];
    assert.match(csp, /manifest-src 'self'/); assert.match(csp, /worker-src 'self'/); assert.match(csp, /connect-src 'none'/);
});

test('generator .htaccess: the page stays at connect-src none, only sw.js may connect to its own origin, manifest has its type', () => {
    const ht = read('web-generator/.htaccess');
    const csp = (s) => /Header always set Content-Security-Policy "([^"]*)"/.exec(s)?.[1];
    const sw = /<Files "sw\.js">([\s\S]*?)<\/Files>/.exec(ht);
    assert.ok(sw, 'no <Files "sw.js"> block');
    assert.match(csp(sw[1]), /connect-src 'self'/);
    assert.match(csp(ht.replace(sw[0], '')), /connect-src 'none'/);
    assert.match(ht, /^AddType application\/manifest\+json \.webmanifest$/m);
});

test('generator service worker keeps every file the page, the manifest and the stylesheets need', () => {
    const src = read('src/pass-sw.js');
    const files = new Set([...(/const FILES = \[([^\]]*)\]/.exec(src)[1].matchAll(/'([^']+)'/g))].map((m) => m[1]));
    const html = read('web-generator/index.html');
    const needed = [...html.matchAll(/(?:href|src)="([^"#]+)"/g)].map((m) => m[1]).filter((u) => !/^https?:/.test(u));
    needed.push('./', ...gen.icons.map((i) => i.src), 'manifest.webmanifest');
    for (const f of needed) assert.ok(files.has(f), `${f} is missing in the service worker's FILES`);
    assert.match(read('src/pass-main.js'), /serviceWorker\.register\('sw\.js'\)/);
});
