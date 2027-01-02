// Writes data/area.json: every home project, office, hospital and school that area.html counts, as numbers and positions.
// Facts come from the cards on the map and from areaData.js. Run `node tools/build-area.mjs` after changing either.
import { writeFileSync } from 'node:fs';
import DESTINO from '../models/destino.js';
import GOOGLE from '../models/google.js';
import JASMINE from '../models/jasmine.js';
import { CHECKED, EXTRA, HOMES, PLACES, SPLIT } from '../areaData.js';
import { PLACED, factsOf, rising } from './buildings.mjs';

const RAD = Math.PI / 180, NORTH = 110600, EAST = 111320; // metres in a degree of latitude, and of longitude at the equator
const kinds = [[/apartments|villas/, 'homes'], [/office/, 'office'], [/hospital/, 'hospital'], [/school/, 'school'], [/college/, 'college'], [/hotel/, 'hotel']];
const kindOf = type => kinds.find(([test]) => test.test(type))?.[1] ?? 'other';
const round = v => +v.toFixed(5);

// Model metres to latitude and longitude. Each model has its own two axes, given as compass bearings.
function position({ lat, lon, bearingX, bearingZ }, [x, z]) {
  const east = Math.sin(bearingX * RAD) * x + Math.sin(bearingZ * RAD) * z, north = Math.cos(bearingX * RAD) * x + Math.cos(bearingZ * RAD) * z;
  return { lat: round(lat + north / NORTH), lon: round(lon + east / (EAST * Math.cos(lat * RAD))) };
}
const count = text => +(text?.match(/[\d,]+/)?.[0].replace(/,/g, '') ?? 0) || undefined;
const lastYear = text => Math.max(0, ...(text?.match(/20\d\d/g) ?? []).map(Number)) || undefined;

function entry(name, of, model, more = {}) {
  const facts = factsOf(model, of), kind = kindOf(facts.Type), { proposed, ...rest } = more;
  const stage = proposed ? 'proposed' : rising(facts) ? 'rising' : 'standing';
  const out = { name, kind, stage, ...position(model.site, model.describe('now', { of }).at), link: `./#b=${model.id}/${of}`, floors: facts.Floors };
  if (kind === 'homes') out.homes = count(facts.Homes);
  Object.assign(out, rest);
  if (out.stage !== 'standing') out.year ??= lastYear(facts.Ready) ?? lastYear(facts['Phase 2 ready']); else delete out.year;
  return out;
}

// The Old City is outside the area that is counted.
const used = new Set();
const more = of => { if (HOMES[of]) used.add(of); return HOMES[of]; };
const items = PLACED.filter(([, of, model]) => factsOf(model, of).Type !== 'road' && model.site.lon < 78.45).flatMap(([name, of, model]) =>
  SPLIT[of] ? (used.add(of), SPLIT[of].map(part => entry(name, of, model, part))) : [entry(name, of, model, more(of))]);
for (const { of, ...rest } of EXTRA) items.push(entry(DESTINO.describe('now', { of }).name, of, DESTINO, rest));
items.push({ name: 'Google Hyderabad campus', kind: 'office', stage: 'rising', lat: GOOGLE.site.lat, lon: GOOGLE.site.lon, link: `./#b=${GOOGLE.id}`, floors: '23 planned' },
  { name: 'Vajras Jasmine County', kind: 'homes', stage: 'standing', lat: JASMINE.site.lat, lon: JASMINE.site.lon, link: `./#b=${JASMINE.id}`, floors: 'Ground + 14', homes: 376 },
  { name: 'Rainbow Children’s Hospital', kind: 'hospital', stage: 'standing', ...(({ lat, lon, link }) => ({ lat, lon, link }))(items.find(i => /^Star Hospitals/.test(i.name))) });
items.find(i => /^Star Hospitals/.test(i.name)).name = 'Star Hospitals'; // one card on the map, two hospitals
for (const [name, kind, lat, lon] of PLACES) items.push({ name, kind, stage: 'standing', lat, lon });

const lost = [...Object.keys(HOMES), ...Object.keys(SPLIT)].filter(of => !used.has(of));
if (lost.length) throw new Error(`No building on the map for: ${lost.join(', ')}`);
const names = items.map(i => i.name), twice = names.filter((n, i) => names.indexOf(n) !== i);
if (twice.length) throw new Error(`Listed twice: ${twice.join(', ')}`);
for (const i of items) if (!(i.lat > 17.3 && i.lat < 17.5 && i.lon > 78.3 && i.lon < 78.45)) throw new Error(`${i.name} has no sensible position`);

items.sort((a, b) => a.name.localeCompare(b.name));
writeFileSync(new URL('../data/area.json', import.meta.url), `{"checked":${JSON.stringify(CHECKED)},"items":[\n${items.map(i => JSON.stringify(i)).join(',\n')}\n]}\n`);
const say = kind => { const own = items.filter(i => i.kind === kind); return `${kind} ${own.length} (${own.filter(i => i.stage !== 'standing').length} to come)`; };
console.log(['homes', 'office', 'hospital', 'school', 'college', 'hotel', 'other'].map(say).join(', '));
console.log('No home count:', items.filter(i => i.kind === 'homes' && !i.homes).map(i => i.name).join(', '));
