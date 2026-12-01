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
