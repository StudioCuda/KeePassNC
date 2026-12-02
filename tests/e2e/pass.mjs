// Generator page (web-generator/): generates passwords, follows the browser language, can be switched, copies, and the strict CSP
// (connect-src 'none') holds: no request except the own files, no CSP violations, no page errors. Also: installable (manifest) and
// starts without a connection (service worker).
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import { fileURLToPath } from 'node:url';
import { launchBrowser, knownEngineNoise, uncaughtWatch, webkitCspWatch } from '../browser.mjs';

const dir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../web-generator');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };
// The CSP headers come from the shipped .htaccess, so the test runs under the real policy: the page's, and the service worker's own
const htaccess = fs.readFileSync(path.join(dir, '.htaccess'), 'utf8');
const cspOf = (s) => /Header always set Content-Security-Policy "([^"]*)"/.exec(s)?.[1];
const CSP = { sw: cspOf(/<Files "sw\.js">([\s\S]*?)<\/Files>/.exec(htaccess)[1]), page: cspOf(htaccess.replace(/<Files "sw\.js">[\s\S]*?<\/Files>/, '')) };
const handler = (req, res) => {
    const f = path.join(dir, req.url === '/' ? 'index.html' : decodeURIComponent(req.url.split('?')[0]));
    if (!f.startsWith(dir) || !fs.existsSync(f)) { res.writeHead(404).end(); return; }
    res.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream', 'content-security-policy': path.basename(f) === 'sw.js' ? CSP.sw : CSP.page }).end(fs.readFileSync(f));
};
let server = http.createServer(handler);
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const port = server.address().port;
const base = `http://127.0.0.1:${port}/`;

const results = [];
async function step(name, fn) {
    try { results.push({ name, ok: true, info: (await fn()) || '' }); }
    catch (e) { results.push({ name, ok: false, info: String(e.message || e).split('\n').slice(0, 8).join('\n   ') }); }
}
const expect = (c, m) => { if (!c) throw new Error(m); };

const browser = await launchBrowser();
const problems = [];
async function open(locale, { init } = {}) {
    const ctx = await browser.newContext({ locale, permissions: ['clipboard-read', 'clipboard-write'].filter(() => browser.browserType().name() === 'chromium') });
    if (init) await ctx.addInitScript(init);
    await ctx.addInitScript(uncaughtWatch);
    await ctx.addInitScript(webkitCspWatch);
    const page = await ctx.newPage();
    page.on('pageerror', (e) => problems.push(`pageerror: ${e.message}`));
    page.on('console', (m) => { if (['error', 'warning'].includes(m.type()) && !knownEngineNoise(m.text())) problems.push(`${m.type()}: ${m.text().slice(0, 200)}`); });
    page.on('request', (r) => { if (!r.url().startsWith(base) && !r.url().startsWith('data:')) problems.push(`Anfrage nach aussen: ${r.url()}`); });
    await page.goto(base);
    await page.locator('#gen-preview').waitFor();
    return { ctx, page };
}
const preview = (page) => page.locator('#gen-preview').innerText();

await step('English browser: English page, a passphrase appears', async () => {
    const { ctx, page } = await open('en-GB');
    expect(await page.locator('h1').innerText() === 'Password generator', 'Titel nicht englisch');
    expect(await page.locator('html').getAttribute('lang') === 'en', 'lang nicht en');
    const words = (await preview(page)).trim().split(/\s+/);
    expect(words.length === 6, `6 Woerter erwartet: ${words}`);
    expect(await page.locator('.pass-foot').innerText().then((x) => /powered by KeePassNC\s+The easygoing KDBX password manager for Nextcloud and Web\./.test(x)), 'Fusszeile fehlt');
    expect(await page.locator('.pass-foot a').getAttribute('href') === 'https://github.com/StudioCuda/KeePassNC', 'Link falsch');
    await ctx.close();
});
await step('German browser: German page; switch to English sticks after reload', async () => {
    const { ctx, page } = await open('de-AT');
    expect(await page.locator('h1').innerText() === 'Passwort-Generator', 'Titel nicht deutsch');
    expect(await page.locator('html').getAttribute('lang') === 'de', 'lang nicht de');
    await page.locator('#pass-lang').click();
    expect(await page.locator('h1').innerText() === 'Password generator', 'Umschalten auf Englisch hat nicht gewirkt');
    expect(await page.locator('#pass-lang').innerText() === 'Deutsch', 'Umschalter zeigt nicht die andere Sprache');
    await page.reload(); await page.locator('#gen-preview').waitFor();
    expect(await page.locator('h1').innerText() === 'Password generator', 'Wahl nicht gemerkt');
    await page.locator('#pass-lang').click();
    expect(await page.locator('h1').innerText() === 'Passwort-Generator', 'Zurueckschalten auf Deutsch hat nicht gewirkt');
    expect(await page.locator('#pass-lang').innerText() === 'English', 'Umschalter springt nicht zurueck auf English');
    await ctx.close();
});
await step('Other languages (Chinese included) fall back to English; no third language is offered', async () => {
    let { ctx, page } = await open('zh-CN');
    expect(await page.locator('h1').innerText() === 'Password generator', 'kein Englisch');
    expect(await page.locator('#pass-lang').innerText() === 'Deutsch', 'Umschalter bietet nicht nur Deutsch an');
    await ctx.close();
    ({ ctx, page } = await open('fr-FR'));
    expect(await page.locator('h1').innerText() === 'Password generator', 'kein Englisch');
    await ctx.close();
});
await step('Password tab: length, groups, regenerate', async () => {
    const { ctx, page } = await open('en-GB');
    await page.locator('#gen-tab-pw').click();
    const a = (await preview(page)).trim();
    expect(a.length === 24, `24 Zeichen erwartet: ${a.length}`);
    await page.locator('#gen-length').fill('40'); await page.locator('#gen-length').dispatchEvent('change');
    const b = (await preview(page)).trim();
    expect(b.length === 40, `40 Zeichen erwartet: ${b.length}`);
    await page.locator('#gen-regen').click();
    expect((await preview(page)).trim() !== b, 'Neu erzeugen aendert nichts');
    expect(/^[a-z]+$/i.test(await page.locator('.strength-label').innerText().then((x) => x.split(' ')[0])), 'Staerke fehlt');
    await ctx.close();
});
await step('Copy button and a click on the preview put the shown password on the clipboard', async () => {
    if (browser.browserType().name() !== 'chromium') return 'nur Chromium (Zwischenablage-Rechte)';
    const { ctx, page } = await open('en-GB');
    const shown = (await preview(page)).trim();
    await page.locator('#gen-copy').click();
    await page.locator('.toast').waitFor();
    expect(await page.evaluate(() => navigator.clipboard.readText()) === shown, 'Zwischenablage != Anzeige');
    await page.locator('#gen-regen').click();
    const next = (await preview(page)).trim();
    await page.locator('#gen-preview').click();
    await page.locator('#gen-preview.copied').waitFor();
    expect(await page.evaluate(() => navigator.clipboard.readText()) === next, 'Klick auf die Vorschau kopiert nicht');
    await ctx.close();
});
await step('What was copied leaves the clipboard again after 20 s, something copied elsewhere stays', async () => {
    if (browser.browserType().name() !== 'chromium') return 'nur Chromium (Zwischenablage-Rechte)';
    const { ctx, page } = await open('en-GB');
    const clip = () => page.evaluate(() => navigator.clipboard.readText());
    await page.locator('#gen-copy').click();
    expect(await page.locator('.toast').first().innerText().then((x) => /cleared from the clipboard in 20 s/.test(x)), 'Hinweis auf das Leeren fehlt');
    const t0 = Date.now();
    await page.waitForTimeout(15000);
    expect((await clip()) === (await preview(page)).trim(), 'zu frueh geleert');
    await page.waitForTimeout(Math.max(0, t0 + 22000 - Date.now())); // the page is left alone meanwhile (see clipIs in ui.mjs)
    expect((await clip()) === '', `nach 20 s nicht geleert: ${JSON.stringify(await clip())}`);
    // copied elsewhere after our copy: the timer leaves it alone
    await page.locator('#gen-copy').click();
    await page.evaluate(() => navigator.clipboard.writeText('from elsewhere'));
    await page.waitForTimeout(22000);
    expect((await clip()) === 'from elsewhere', 'fremden Inhalt geleert');
    await ctx.close();
});
await step('Options are remembered in this browser', async () => {
    const { ctx, page } = await open('en-GB');
    await page.locator('#gen-words').fill('9'); await page.locator('#gen-words').dispatchEvent('change');
    await page.reload(); await page.locator('#gen-preview').waitFor();
    expect((await preview(page)).trim().split(/\s+/).length === 9, 'Wortzahl nicht gemerkt');
    await ctx.close();
});
await step('Works without storage', async () => {
    const { ctx, page } = await open('en-GB', { init: () => { Object.defineProperty(window, 'localStorage', { get() { throw new Error('blocked'); } }); } });
    expect((await preview(page)).trim().length > 0, 'ohne Speicher keine Anzeige');
    await ctx.close();
});
await step('Installable: the manifest is linked, loads under the CSP, and its icons exist', async () => {
    const { ctx, page } = await open('en-GB');
    const link = await page.evaluate(() => document.querySelector('link[rel=manifest]')?.href || '');
    expect(link === base + 'manifest.webmanifest', 'link rel=manifest zeigt auf ' + link);
    const res = await page.request.get(link);
    expect(res.ok() && /manifest\+json/.test(res.headers()['content-type'] || ''), `Manifest: ${res.status()} ${res.headers()['content-type']}`);
    const m = await res.json();
    expect(m.display === 'standalone' && m.start_url === './' && m.scope === './', 'Manifest unvollstaendig: ' + JSON.stringify(m).slice(0, 200));
    for (const i of m.icons) expect((await page.request.get(new URL(i.src, link).href)).ok(), 'Icon fehlt: ' + i.src);
    if (browser.browserType().name() === 'chromium') {
        // Chromium holds the manifest back until someone asks; asking over CDP makes it fetch it (and run into the CSP, if that blocks it).
        const r = await (await ctx.newCDPSession(page)).send('Page.getAppManifest');
        expect(!r.errors?.length && r.data, 'Chromium meldet Manifest-Fehler: ' + JSON.stringify(r.errors));
    }
    await ctx.close();
    return `${m.icons.length} Icons`;
});
await step('Offline: with the server gone the page still starts, and the generator works', async () => {
    const { ctx, page } = await open('de-AT');
    // "ready" never settles if the worker can't be installed (a CSP that blocks its fetches, say): don't wait for it without a limit
    await page.evaluate(() => Promise.race([navigator.serviceWorker.ready, new Promise((_, no) => setTimeout(() => no(new Error('Service Worker wird nicht aktiv')), 15000))]))
        .catch(async (e) => { throw new Error(`${e.message}; Registrierungen: ${JSON.stringify(await page.evaluate(async () => (await navigator.serviceWorker.getRegistrations()).map((r) => [r.scope, r.installing?.state, r.waiting?.state, r.active?.state])))}; Konsole: ${problems.slice(-3).join(' | ')}`); });
    await page.waitForFunction(async () => (await (await caches.open('kpnc-pass-v1')).keys()).length >= 8, null, { timeout: 15000 });
    await page.reload(); await page.locator('#gen-preview').waitFor(); // from now on the worker controls the page
    expect(await page.evaluate(() => !!navigator.serviceWorker.controller), 'Seite wird nicht vom Service Worker kontrolliert');
    server.closeAllConnections(); await new Promise((r) => server.close(r));
    try {
        await page.reload(); await page.locator('#gen-preview').waitFor({ timeout: 10000 });
        expect(await page.locator('h1').innerText() === 'Passwort-Generator', 'offline nicht der Titel der Seite');
        const before = (await preview(page)).trim();
        await page.locator('#gen-regen').click();
        expect((await preview(page)).trim() !== before, 'offline erzeugt Neu erzeugen nichts');
        const fresh = await ctx.newPage(); // a new tab (and an address with a query) also starts
        await fresh.goto(base + '?pwa=1'); await fresh.locator('#gen-preview').waitFor({ timeout: 10000 });
    } finally {
        server = http.createServer(handler);
        await new Promise((r) => server.listen(port, '127.0.0.1', r));
    }
    await ctx.close();
});
await step('No requests to the outside, no CSP violations, no page errors', async () => {
    expect(problems.length === 0, problems.join('\n   '));
});

await browser.close(); server.close();
for (const r of results) console.log(`${r.ok ? 'ok  ' : 'FAIL'} ${r.name}${r.info ? ' - ' + r.info : ''}`);
process.exit(results.every((r) => r.ok) ? 0 : 1);
