// Pictures of one model on the real map, to check it while building: node tools/shots.mjs <model id>[/building] [options]
//   --out DIR    where the pictures go (default /tmp/shots)
//   --views a,b  from: north, east, south, west, top, far, card, phone, balcony, fly, hero (twice the pixels, to show people) (default: the four sides, far and card)
//   --zoom N     how close the four sides are (default 18.3)
//   --state done the finished version
//   --all        load every model, as visitors do, instead of only this one: slow without a graphics card, so once at the end
// Prints page errors, the number of triangles and the time it took; ends with code 1 when anything failed. Needs Playwright with Chromium.
import { createReadStream, mkdirSync, readFileSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url)), args = process.argv.slice(2), opt = (k, d) => args.includes(`--${k}`) ? args[args.indexOf(`--${k}`) + 1] : d;
const [id, of] = (args[0] ?? '').split('/'), all = args.includes('--all'), out = opt('out', '/tmp/shots'), views = opt('views', 'north,east,south,west,far,card').split(','), zoom = +opt('zoom', 18.3);
if (!id || id.startsWith('--')) { console.error('Usage: node tools/shots.mjs <model id>[/building] [--views ...] [--all]'); process.exit(1); }
mkdirSync(out, { recursive: true });

// The site, with range requests as on Vercel, and with only the wanted model unless --all
const MARK = 'const layer = new ModelLayer(model);', TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.jpg': 'image/jpeg' };
const server = createServer((req, res) => {
  const path = normalize(decodeURIComponent(req.url.split(/[?#]/)[0])), file = join(ROOT, path === '/' ? 'index.html' : path);
  try {
    if (path === '/' && !all) {
      const html = readFileSync(file, 'utf8'); if (!html.includes(MARK)) throw new Error('index.html changed: update MARK in tools/shots.mjs');
      res.setHeader('Content-Type', 'text/html'); return res.end(html.replace(MARK, `if (model.id !== ${JSON.stringify(id)} && model.id !== 'fd-north') continue; ${MARK}`)); // fd-north carries the car
    }
    const { size } = statSync(file), m = /^bytes=(\d+)-(\d*)$/.exec(req.headers.range ?? ''); res.setHeader('Content-Type', TYPES[extname(file)] ?? 'application/octet-stream');
    if (!m) { res.setHeader('Content-Length', size); return createReadStream(file).pipe(res); }
    const from = +m[1], to = Math.min(size - 1, m[2] ? +m[2] : size - 1);
    res.writeHead(206, { 'Content-Range': `bytes ${from}-${to}/${size}`, 'Content-Length': to - from + 1 }); createReadStream(file, { start: from, end: to }).pipe(res);
  } catch (e) { if (!/ENOENT|EISDIR/.test(e.code)) console.error(e.message); res.writeHead(404).end(); }
}).listen(0);
await new Promise(done => server.on('listening', done));
const base = `http://localhost:${server.address().port}/`, began = Date.now(), errors = new Set();

const { chromium } = createRequire(import.meta.url)('playwright'), browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
async function open(phone, sharp = 1) {
  const page = await browser.newPage(phone ? { viewport: { width: 390, height: 780 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true } : { viewport: { width: 1100, height: 750 }, deviceScaleFactor: sharp });
  page.on('pageerror', e => errors.add(e.message)); page.on('console', m => { if (m.type() === 'error' && !/ERR_|Failed to load resource/.test(m.text())) errors.add(m.text()); });
  await page.route(u => !u.href.startsWith(base) && !u.protocol.startsWith('blob'), r => r.abort()); // web fonts are not needed here
  await page.addInitScript(() => { sessionStorage.pocket = 1; });
  await page.goto(`${base}#b=${id}${of ? `/${of}` : ''}${opt('state') === 'done' ? '&when=future' : ''}`);
  await page.waitForFunction(() => document.getElementById('load').classList.contains('done'), null, { timeout: all ? 400000 : 90000 });
  if (!await page.evaluate(() => document.body.classList.contains('picked'))) errors.add(`No card opened for ${args[0]}: is it in index.html, and is the building's name right?`);
  return page;
}
const settle = page => page.evaluate(() => new Promise(done => { const t = setTimeout(done, 20000); __map.once('idle', () => { clearTimeout(t); done(); }); __map.triggerRepaint(); }));
const save = async (page, name) => { await page.screenshot({ path: join(out, `${name}.png`) }); console.log(join(out, `${name}.png`)); };
if (views.some(v => !['phone', 'balcony', 'fly'].includes(v))) {
  const page = await open(false, views.includes('hero') ? 2 : 1); await page.waitForTimeout(1200); await settle(page);
  const at = await page.evaluate(() => __map.getCenter().toArray()); if (views.includes('card')) await save(page, 'card');
  await page.evaluate(() => document.getElementById('cClose').click());
  const cameras = { north: [180, 68, zoom], east: [270, 68, zoom], south: [0, 68, zoom], west: [90, 68, zoom], top: [0, 0, zoom], far: [30, 60, zoom - 2], hero: [-28, 66, zoom + 0.2] }; // bearing, pitch, zoom
  for (const v of views) if (cameras[v]) { const [bearing, pitch, z] = cameras[v]; await page.evaluate(c => { __map.stop(); __map.jumpTo(c); }, { center: at, bearing, pitch, zoom: z, padding: { top: 0, right: 0, bottom: 0, left: 0 } }); await settle(page); await save(page, v); }
  await page.close();
}
if (views.includes('phone')) { const page = await open(true); await page.waitForTimeout(2500); await settle(page); await save(page, 'phone'); await page.close(); }
if (views.some(v => v === 'balcony' || v === 'fly')) { // the two camera modes of air.js
  const page = await open(false); await page.setViewportSize({ width: 700, height: 450 }); await page.waitForTimeout(1500);
  for (const [v, button] of [['balcony', 'cStand'], ['fly', 'bFly']]) if (views.includes(v)) {
    await page.evaluate(b => document.getElementById(b).click(), button); await page.waitForTimeout(v === 'fly' ? 16000 : 8000);
    const now = await page.evaluate(() => __air.mode); if (!now) errors.add(`${v} did not start: ${await page.evaluate(() => document.getElementById('toast').textContent)}`); await save(page, v);
    await page.keyboard.press('Escape'); await page.waitForTimeout(4000);
  }
  await page.close();
}
await browser.close(); server.close();

// Triangles, counted without the browser's help
const THREE = await import('../lib/three.js'), { PLACED } = await import('./buildings.mjs'), model = PLACED.map(p => p[2]).find(m => m.id === id);
globalThis.document ??= { createElement: () => ({ getContext: () => new Proxy({}, { get: (t, k) => t[k] ?? (() => ({ addColorStop() {}, width: 1 })), set: (t, k, v) => { t[k] = v; return true; } }) }) };
if (model) for (const s of model.states) { let n = 0; model.build(THREE, s).group.traverse(o => { if (o.isMesh) n += o.geometry.index.count / 3; }); console.log(`${s}: ${n} triangles${n > 60000 ? ', over the 60,000 a model should have' : ''}`); }
console.log(`${((Date.now() - began) / 1000).toFixed(0)} s`); for (const e of errors) console.error('ERROR', e); process.exit(errors.size ? 1 : 0);
