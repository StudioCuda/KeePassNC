#!/usr/bin/env node
// Generates the brand files (tools/brand-geometry.mjs traces the paths into src/brand-paths.js, which feeds src/brand.js): img/app.svg (Nextcloud app icon, white), the favicon (SVG), the touch icon and the PWA icons (PNG).
//   node tools/make-brand.mjs         write the SVG files
//   node tools/make-brand.mjs --png   also render the touch icon (180 px) and the install icons (192/512 px, 512 px maskable); needs Chromium (CHROMIUM=/path/to/chrome)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { pathsModule } from './brand-geometry.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const img = path.join(root, 'nextcloud-app/keepassnc/img');
const web = path.join(root, 'web');
const write = (file, text) => { fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file, text); };

write(path.join(root, 'src/brand-paths.js'), pathsModule());
const { markSvg, tileSvg } = await import('../src/brand.js'); // load only now: the paths are fresh

write(path.join(img, 'app.svg'), markSvg('#fff'));
write(path.join(web, 'icon.svg'), tileSvg());
write(path.join(img, 'favicon.svg'), tileSvg());

if (process.argv.includes('--png')) {
    const { launchBrowser } = await import('../tests/browser.mjs');
    const browser = await launchBrowser();
    const render = async (svg, size, transparent = false) => {
        const page = await browser.newPage({ viewport: { width: size, height: size }, deviceScaleFactor: 1 });
        await page.setContent(`<body style="margin:0;background:transparent">${svg.replace('width="32" height="32"', `width="${size}" height="${size}"`)}</body>`);
        const png = await page.screenshot({ type: 'png', clip: { x: 0, y: 0, width: size, height: size }, omitBackground: transparent });
        await page.close();
        return png;
    };
    // iOS rounds the touch icon itself; the install icons for the browsers: "any" keeps the rounded tile, "maskable" is edge to edge
    // (the mark sits inside the safe zone, the launcher cuts its own shape out of it).
    const out = {
        'apple-touch-icon.png': await render(tileSvg({ rounded: false }), 180),
        'icon-192.png': await render(tileSvg(), 192, true),
        'icon-512.png': await render(tileSvg(), 512, true),
        'icon-maskable-512.png': await render(tileSvg({ rounded: false }), 512),
    };
    await browser.close();
    for (const [name, png] of Object.entries(out)) { write(path.join(web, name), png); write(path.join(img, name), png); }
}
