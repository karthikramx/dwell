// Writes data/trees.bin: where trees stand in the Financial District, for models/trees.js.
// Two kinds: rows along the main roads (placed evenly, not surveyed), and trees on ground that satellite images show as green (greenness.json) or
// in the parks of the map data. None stand on a road, a building, water or a model. Run `node tools/build-trees.mjs` after adding buildings.
import { readFileSync, writeFileSync } from 'node:fs';
import { VectorTile, PbfReader } from '../lib/tile-tools.js';
import { PLACED } from './buildings.mjs';
import GOOGLE from '../models/google.js';
import { SHAPES } from '../greenData.js';

const here = p => new URL(p, import.meta.url), RAD = Math.PI / 180;
const pmtiles = new Function(readFileSync(here('../lib/pmtiles.js'), 'utf8') + '\n;return pmtiles')();
export const BOX = { west: 78.3335, east: 78.3540, south: 17.4040, north: 17.4270 };
const MID = { lon: 78.3435, lat: 17.4155 }, NORTH = 110600, EAST = 111320 * Math.cos(MID.lat * RAD); // metres in a degree, as in build-area.mjs
const xy = ([lon, lat]) => [(lon - MID.lon) * EAST, (MID.lat - lat) * NORTH]; // metres east and south of MID
let seed = 7; const random = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;

async function layers(name) {
  const file = readFileSync(here(`../data/${name}.pmtiles`)), cut = (o, l) => file.buffer.slice(file.byteOffset + o, file.byteOffset + Math.min(file.length, o + l));
  const archive = new pmtiles.PMTiles({ getKey: () => name, getBytes: async (o, l) => ({ data: cut(o, l) }) }), z = (await archive.getHeader()).maxZoom, n = 2 ** z, out = {};
  const col = lon => Math.floor((lon + 180) / 360 * n), row = lat => Math.floor((1 - Math.asinh(Math.tan(lat * RAD)) / Math.PI) / 2 * n);
  for (let x = col(BOX.west); x <= col(BOX.east); x++) for (let y = row(BOX.north); y <= row(BOX.south); y++) {
    const t = await archive.getZxy(z, x, y); if (!t) continue;
    for (const [k, l] of Object.entries(new VectorTile(new PbfReader(new Uint8Array(t.data))).layers)) for (let i = 0; i < l.length; i++) (out[k] ??= []).push(l.feature(i).toGeoJSON(x, y, z));
  }
  return out;
}
const polygons = g => g.type === 'Polygon' ? [g.coordinates] : g.type === 'MultiPolygon' ? g.coordinates : [];
const lines = g => g.type === 'LineString' ? [g.coordinates] : g.type === 'MultiLineString' ? g.coordinates : [];

// A map of the area with one cell to the metre: 1 where nothing may grow, 2 in a park.
const [X0, Y0] = xy([BOX.west, BOX.north]), [X1, Y1] = xy([BOX.east, BOX.south]), W = Math.ceil(X1 - X0), H = Math.ceil(Y1 - Y0), taken = new Uint8Array(W * H), park = new Uint8Array(W * H);
function fill(grid, rings) { // even-odd, row by row
  const ys = rings.flat().map(p => p[1] - Y0);
  for (let v = Math.max(0, Math.floor(Math.min(...ys))); v <= Math.min(H - 1, Math.max(...ys)); v++) {
    const cuts = [];
    for (const r of rings) r.forEach(([ax, ay], i) => { const [bx, by] = r[(i + 1) % r.length], y = v + 0.5 + Y0; if ((ay > y) !== (by > y)) cuts.push(ax + (y - ay) / (by - ay) * (bx - ax) - X0); });
    cuts.sort((a, b) => a - b);
    for (let i = 0; i + 1 < cuts.length; i += 2) grid.fill(1, v * W + Math.min(W, Math.max(0, Math.round(cuts[i]))), v * W + Math.min(W, Math.max(0, Math.round(cuts[i + 1]))));
  }
}
function disc(x, y, r) {
  for (let v = Math.max(0, Math.ceil(y - Y0 - r)); v <= Math.min(H - 1, y - Y0 + r); v++) { const w = Math.sqrt(r * r - (v + Y0 - y) ** 2), a = Math.max(0, Math.round(x - X0 - w)), b = Math.min(W, Math.round(x - X0 + w)); if (b > a) taken.fill(1, v * W + a, v * W + b); }
}
const along = (line, step, visit) => { for (let i = 1; i < line.length; i++) { const [ax, ay] = line[i - 1], [bx, by] = line[i], l = Math.hypot(bx - ax, by - ay), n = Math.max(1, Math.round(l / step)); for (let k = 0; k < n; k++) visit(ax + (bx - ax) * k / n, ay + (by - ay) * k / n, (bx - ax) / l, (by - ay) / l); } };
const block = (rings, room) => { fill(taken, rings); for (const r of rings) along([...r, r[0]], 1, (x, y) => disc(x, y, room)); };

const [{ building }, base, { segment }] = await Promise.all([layers('buildings'), layers('base'), layers('transportation')]);
const HALF = { motorway: 9, trunk: 7, primary: 6, secondary: 5, tertiary: 4.5, residential: 3, unclassified: 3, living_street: 3, service: 2.5 }; // half the width of a road, as drawn by index.html
const ROWS = ['trunk', 'primary', 'secondary', 'tertiary'];
for (const f of building) for (const p of polygons(f.geometry)) block(p.map(r => r.map(xy)), 2.5);
for (const f of base.water) for (const p of polygons(f.geometry)) block(p.map(r => r.map(xy)), 2);
for (const s of SHAPES) if (s.kind === 'water') block([s.ring.map(xy)], 2);
for (const f of base.land_use) if (['pitch', 'track', 'stadium', 'construction'].includes(f.properties.class)) for (const p of polygons(f.geometry)) fill(taken, p.map(r => r.map(xy)));
for (const f of segment) if (f.properties.subtype === 'road') for (const l of lines(f.geometry)) along(l.map(xy), 2, (x, y) => disc(x, y, (HALF[f.properties.class] ?? 1.5) + 1.2));
for (const model of [GOOGLE, ...new Set(PLACED.map(p => p[2]))]) for (const state of model.states) {
  const { lat, lon, bearingX: a, bearingZ: b } = model.site, at = ([x, z]) => { const [e, s] = xy([lon, lat]); return [e + Math.sin(a * RAD) * x + Math.sin(b * RAD) * z, s - Math.cos(a * RAD) * x - Math.cos(b * RAD) * z]; };
  for (const { ring } of model.parts(state)) block([ring.map(at)], 3.5);
}
for (const f of base.land_use) if (f.properties.subtype === 'park' || ['garden', 'grass'].includes(f.properties.class)) for (const p of polygons(f.geometry)) fill(park, p.map(r => r.map(xy)));

const trees = [], near = new Map(), GAP = 6;
function plant(x, y, h) {
  const u = Math.round(x - X0), v = Math.round(y - Y0); if (u < 0 || v < 0 || u >= W || v >= H || taken[v * W + u]) return;
  const i = Math.floor(x / GAP), j = Math.floor(y / GAP); for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (const [p, q] of near.get(`${i + a},${j + b}`) ?? []) if (Math.hypot(p - x, q - y) < GAP) return;
  const key = `${i},${j}`; near.set(key, [...near.get(key) ?? [], [x, y]]); trees.push([x, y, h]);
}
for (const f of segment) if (f.properties.subtype === 'road' && ROWS.includes(f.properties.class)) for (const l of lines(f.geometry)) {
  const off = HALF[f.properties.class] + 2.6;
  along(l.map(xy), 11, (x, y, dx, dy) => { for (const s of [-1, 1]) plant(x - dy * off * s + (random() - 0.5) * 1.5, y + dx * off * s + (random() - 0.5) * 1.5, 6 + random() * 2.5); });
}
const rows = trees.length, green = JSON.parse(readFileSync(here('greenness.json'))), STEP = 9;
for (let y = Y0; y < Y1; y += STEP) for (let x = X0; x < X1; x += STEP) {
  const px = x + random() * STEP, py = y + random() * STEP, lon = MID.lon + px / EAST, lat = MID.lat - py / NORTH;
  const g = +(green.rows[Math.floor((green.north - lat) / green.step)]?.[Math.floor((lon - green.west) / green.step)] ?? 0), inPark = park[Math.floor(py - Y0) * W + Math.floor(px - X0)];
  if (random() < (g >= 5 ? 0.85 : g === 4 ? 0.5 : g === 3 ? 0.15 : 0) + (inPark ? 0.35 : 0)) plant(px, py, 4.5 + random() * 5);
}
// Shuffled, so that a phone can draw the first part of the list and still have trees everywhere.
for (let i = trees.length - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [trees[i], trees[j]] = [trees[j], trees[i]]; }
// Three numbers a tree, in tenths of a metre: east and south of MID, and height.
writeFileSync(here('../data/trees.bin'), Buffer.from(Int16Array.from(trees.flat(), v => Math.round(v * 10)).buffer));
console.log(`${trees.length} trees, ${rows} of them along main roads`);
