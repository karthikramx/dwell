// What the map already has round a place, to put a model on it: node tools/near.mjs <lat> <lon> [metres, default 80]
// Prints mapped buildings (id, name, height, outline), roads and named land, as metres east (x) and south (z) of the place, ready to paste into a model
// with site { lat, lon, bearingX: 90, bearingZ: 180 }. Ends with code 1 when the place is outside the buildings in data/.
import { closeSync, openSync, readFileSync, readSync } from 'node:fs';
import { runInThisContext } from 'node:vm';
import { PbfReader, VectorTile } from '../lib/tile-tools.js';

const [lat, lon, reach = 80] = process.argv.slice(2).map(Number); if (!Number.isFinite(lat) || !Number.isFinite(lon)) { console.error('Usage: node tools/near.mjs <lat> <lon> [metres]'); process.exit(1); }
runInThisContext(`${readFileSync(new URL('../lib/pmtiles.js', import.meta.url), 'utf8')};globalThis.pmtiles = pmtiles`);
const rad = Math.PI / 180, east = 111320 * Math.cos(lat * rad), north = 110600, out = { building: new Map(), building_part: new Map(), segment: new Map(), land_use: new Map(), water: new Map() }; let tiles = 0;
for (const [name, z] of [['buildings', 14], ['transportation', 14], ['base', 13]]) {
  const fd = openSync(new URL(`../data/${name}.pmtiles`, import.meta.url)), archive = new pmtiles.PMTiles({ getKey: () => name, getBytes: async (offset, length) => { const b = Buffer.alloc(length); readSync(fd, b, 0, length, offset); return { data: b.buffer.slice(b.byteOffset, b.byteOffset + length) }; } });
  const n = 2 ** z, col = l => Math.floor((l + 180) / 360 * n), row = a => Math.floor((1 - Math.asinh(Math.tan(a * rad)) / Math.PI) / 2 * n);
  for (let x = col(lon - reach / east); x <= col(lon + reach / east); x++) for (let y = row(lat + reach / north); y <= row(lat - reach / north); y++) {
    const t = await archive.getZxy(z, x, y); if (!t) continue; if (name === 'buildings') tiles++;
    const tile = new VectorTile(new PbfReader(new Uint8Array(t.data)));
    for (const l in out) for (let i = 0; i < (tile.layers[l]?.length ?? 0); i++) {
      const f = tile.layers[l].feature(i), g = f.toGeoJSON(x, y, z).geometry, p = f.properties, ring = { Polygon: c => c[0], LineString: c => c, MultiPolygon: c => c[0][0], MultiLineString: c => c[0] }[g.type]?.(g.coordinates); if (!ring) continue;
      const pts = ring.map(([a, b]) => [+((a - lon) * east).toFixed(1), +((lat - b) * north).toFixed(1)]), away = Math.round(Math.min(...pts.map(q => Math.hypot(...q)))), id = p.id ?? `${p['@name']}${pts[0]}`;
      if (away <= reach && !(out[l].get(id)?.pts.length >= pts.length)) out[l].set(id, { away, id: p.id, name: p['@name'], class: p.class, height: p.height, floors: p.num_floors, pts });
    }
  }
  closeSync(fd);
}
for (const [l, all] of Object.entries(out)) { if (!all.size) continue; console.log(`\n${l}: ${all.size}`); for (const o of [...all.values()].sort((a, b) => a.away - b.away)) if (l !== 'land_use' && l !== 'water' || o.name) console.log(JSON.stringify(o)); }
if (!tiles) { console.error('\nOutside the buildings in data/. Add the area first: see "Re-extract for another area" in README.md'); process.exit(1); }
