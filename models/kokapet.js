// Kokapet, beside the Outer Ring Road: SAS Crown and Prestige Beverly Hills, in one model that follows findist.js.
// Footprints are measured on satellite images and the builders' site plans, looks are by eye from photos and renders.
// Anything marked GUESS is an estimate.
import { SIDES, turned } from './kit.js';
import { balconies, circle, edgeTrees, facade, make, mid, pool, sign } from './findist.js';
import { homes, joined, solids } from './findist2.js';

const LAND = { // plots
  sas: [[-509, 1323], [-402, 1386], [-354, 1440], [-436, 1493], [-531, 1370]],
  beverly: [[-646, 1268], [-628, 1262], [-590, 1257], [-572, 1273], [-562, 1322], [-564, 1345], [-584, 1359], [-594, 1407], [-608, 1435], [-626, 1434], [-694, 1400], [-697, 1366], [-673, 1310]],
};

// ---- SAS Crown ----
// Five towers on three spots: 1 and 2 are joined, 3 stands alone, 4 and 5 are joined. Towers 1, 3 and 4 carry helipads.
// Published: 235 m and ground + 57 floors. GUESS: towers 2 and 5 stop 10 m lower, as they do in the renders
const CROWN = { h: 235, floors: 57, lobby: 9, turn: 37, low: 10 };
const crownTowers = [[1, -490, 1358], [2, -469, 1387], [3, -425, 1391], [4, -433, 1430], [5, -413, 1454]].map(([n, x, z]) => ({ name: `Tower ${n}`, at: [x, z], turn: CROWN.turn, h: CROWN.h - (n === 2 || n === 5 ? CROWN.low : 0), pad: n !== 2 && n !== 5, r: [mid(32, 27)] }));
const crownClub = { of: 'sas', at: [-379, 1423], turn: 53, r: mid(56, 28), h: 20 }; // GUESS height
function buildCrown(b, r) { // dark towers with one home a floor, deep terraces and bronze screens, and a tall white blade up one end
  const { floors, lobby } = CROWN; b.at().flat('paver', LAND.sas, 0.05);
  for (const t of crownTowers) {
    const f = t.r[0], [x0, z0, x1, z1] = f, top = t.h - 9, step = (top - lobby) / floors; b.at(t);
    b.box('dark', x0 + 2, x1 - 2, 0, lobby, z0 + 2, z1 - 2); facade(b, f, top, floors, { y0: lobby, wall: 'slate', glass: 'glass', piers: 8, pier: 1.2, sill: 0.22 });
    for (const s of [SIDES[1], SIDES[3]]) { // terraces along both long sides, with a planted floor every nineteenth
      balconies(b, f, s, 0.3, 0.98, top, floors, { y0: lobby, out: 2.6, slab: 'pearl' });
      for (const [a, c] of [[0.48, 0.55], [0.78, 0.85]]) b.against('bronze', f, s, a, c, 0, 2.4, lobby, top);
      for (const k of [19, 38]) b.against('green', f, s, 0.3, 0.98, 0.4, 2.4, lobby + k * step, lobby + k * step + 2);
      b.against('dark', f, s, 0.04, 0.24, 0, 0.6, lobby, top + 4);
    }
    b.against('white', f, SIDES[2], 0.22, 0.78, 0, 2.2, 0, t.h - 3); b.against('pearl', f, SIDES[0], 0.36, 0.64, 0, 1.6, 0, top + 3);
    b.box('slate', x0 + 1, x1 - 1, top + 1, top + 4, z0 + 1, z1 - 1); b.box('bronze', x0, x1, top + 4, top + 4.8, z0, z1);
    if (t.pad) {
      const c = turned(t)(-5, 0); b.box('grey', -9, -1, top + 4, t.h - 1, -4, 4); b.at(); b.prism('pearl', 'grey', circle(c, 10.5), t.h - 1.4, t.h); b.prism('white', 'white', circle(c, 6), t.h, t.h + 0.06); b.prism('grey', 'grey', circle(c, 5.2), t.h, t.h + 0.12);
      b.at(t); for (const u of [-7.4, -3.4]) b.box('white', u, u + 0.8, t.h, t.h + 0.2, -2.6, 2.6); b.box('white', -7, -3, t.h, t.h + 0.2, -0.4, 0.4); b.box('white', 7, 14, top + 4.8, t.h - 2, -8, 7);
      if (t.name !== 'Tower 3') sign(b, 'SAS', [x0 - 2.2, z0, x1, z1], SIDES[2], top - 7, 9, 0.5, 0.3);
    } else { b.box('glass', x0 + 3, x1 - 3, top + 4.8, t.h - 1, z0 + 3, z1 - 3); b.box('white', x0 + 2, x1 - 2, t.h - 1, t.h, z0 + 2, z1 - 2); }
  }
  for (const [p, q] of [[0, 1], [3, 4]]) b.at({ at: [0, 1].map(i => (crownTowers[p].at[i] + crownTowers[q].at[i]) / 2), turn: CROWN.turn }).box('dark', -3, 3, 0, CROWN.h - CROWN.low - 6, -8, 8); // lifts between the joined towers
  const [x0, z0, x1, z1] = crownClub.r; b.at(crownClub); facade(b, crownClub.r, crownClub.h - 1, 4, { wall: 'white', glass: 'glass', piers: 9, pier: 0.8, sill: 0.3 });
  b.box('white', x0 - 3, x1 + 2, 9, 10, z0 - 2, z1 + 3); b.box('bronze', x0 + 6, x0 + 18, crownClub.h, crownClub.h + 1.6, z0 + 6, z1 - 6); for (let u = x0 + 24; u < x1 - 6; u += 6) b.box('dark', u, u + 4, crownClub.h, crownClub.h + 0.5, z0 + 5, z1 - 5);
  pool(b, { at: [-446, 1361], turn: 31 }, 24, 9); b.at({ at: [-490, 1335], turn: 31 }).box('terracotta', -9, 9, 0.05, 0.2, -5, 5); return edgeTrees(LAND.sas, 6, 7, r);
}

// ---- Prestige Beverly Hills ----
// Ground + 35 floors in the builder's plan. GUESS: the height. Each tower is a stack of stepped pairs of homes: [middle of the pair, start, end] for each row
const BEVERLY = { h: 118, floors: 36, turn: -8.4 };
const pairs = rows => rows.flatMap(([c, v0, v1]) => [[c - 16, v0, c - 2, v1], [c + 2, v0 + 2, c + 16, v1 + 2]]);
const beverlyRows = { 'Tower 1': [[-1, -38, -22], [0, -18, -4], [0, 0, 14], [1, 18, 35]], 'Tower 2': [[8, -35, -20], [3, -16, -3], [-3, 1, 14], [-10, 18, 34]], 'Tower 3': [[6, -31, -17], [0, -13, 0], [-4, 4, 15], [-5, 18, 30]] };
const beverlyTowers = Object.entries({ 'Tower 1': [-595.5, 1303], 'Tower 2': [-616.5, 1391], 'Tower 3': [-665, 1372] }).map(([name, at]) => ({ name, at, turn: BEVERLY.turn, r: pairs(beverlyRows[name]) }));
const beverlyClub = [[-16, -12, 16, 12], [-10, -32, 4, -12]].map(r => ({ of: 'beverly', at: [-650, 1318], turn: BEVERLY.turn, r, h: 16 })); // GUESS height
function buildBeverly(b, r) { // cream towers with a small balcony on every home, bands every few floors and glass boxes on the roof
  const { h, floors } = BEVERLY, top = h - 5, step = top / floors; b.at().flat('lawn', LAND.beverly, 0.05);
  for (const t of beverlyTowers) {
    b.at(t); homes(b, t.r, top, floors, { wall: 'white', accent: 'cream', bay: 14, cap: 0, strip: [0.6, 0.78], rise: 1 });
    beverlyRows[t.name].forEach(([c, v0, v1], i, all) => { const n = all[i + 1]; b.box('pearl', c - 3, c + 3, 0, h, v0 + 2, v1); if (n) b.box('pearl', Math.min(c, n[0]) - 3, Math.max(c, n[0]) + 3, 0, h - 2, v1 - 1, n[1] + 3); });
    t.r.forEach((f, i) => {
      for (const s of SIDES) if (!joined(t.r, f, s)) for (let k = 7; k < floors; k += 7) b.against('cream', f, s, 0, 1, 0, 0.7, k * step - 0.5, k * step + 0.4);
      if (i % 4 === 1 || i % 4 === 2) { b.box('blue', f[0] + 2, f[2] - 2, top + 1, h - 0.6, f[1] + 2, f[3] - 2); b.box('white', f[0] + 1.4, f[2] - 1.4, h - 0.6, h, f[1] + 1.4, f[3] - 1.4); } else b.box('white', f[0] + 4, f[2] - 4, top + 1, top + 3, f[1] + 3, f[3] - 3);
    });
  }
  for (const { at, turn, r: f, h: y } of beverlyClub) { b.at({ at, turn }); facade(b, f, y - 1, 4, { wall: 'white', glass: 'glass', piers: 6, pier: 1, sill: 0.35 }); b.box('grey', f[0] + 4, f[2] - 4, y, y + 1.4, f[1] + 4, f[3] - 4); }
  pool(b, { at: [-630, 1284], turn: BEVERLY.turn }, 9, 26); b.at(); b.prism('paver', 'paver', circle([-626, 1342], 9), 0, 0.2); b.prism('pool', 'pool', circle([-626, 1342], 3), 0, 0.5);
  b.at({ at: [-548, 1298], turn: 24 }); for (const v of [-11, 0, 10]) b.box('white', -3, 3, 0, 5, v, v + 1); b.box('white', -4, 4, 5, 6.2, -13, 13); // entrance gate
  sign(b, 'BEVERLY HILLS', [-4, -13, 4, 13], SIDES[0], 5.6, 3, 0.5, 0.2);
  return edgeTrees(LAND.beverly, 5.5, 7, r);
}

const signs = { SAS: '#2f3237', 'BEVERLY HILLS': '#6d5a35' };
const cards = {
  sas: { name: 'SAS Crown', rows: (s, part) => [['Height', part === 'Tower 2' || part === 'Tower 5' ? CROWN.h - CROWN.low : CROWN.h, part === 'Tower 2' || part === 'Tower 5' ? 1 : undefined], ['Floors', 'Ground + 57'], ['Towers', '5, on 4.5 acres'], ['Homes', 'about 250'], ['Status', 'At full height since October 2024, finishing under way'], ['Ready', '2027'], ['Type', 'apartments']] },
  beverly: { name: 'Prestige Beverly Hills', rows: () => [['Height', BEVERLY.h, 1], ['Floors', 'Ground + 35'], ['Towers', '3, on 5.85 acres'], ['Homes', 'about 816'], ['Status', 'Complete, ready to move in'], ['Type', 'apartments']] },
};

export const KOKAPET = make('fd-kokapet', { cards, signs, centre: [-530, 1370], reach: 260, replaces: 'aae9adbd-0a29-4dbe-9d3a-02318b7324c2 ed3f14d1-4574-4a55-96c8-bcfe1801f73b d6450d8d-6d13-4934-8bc3-dcf2f176b8b7 cd9059c9-2d19-4399-a1d1-180a1937e064 53831968-46ea-45e7-91d7-8f8934b6621e 92e6ef87-9082-4025-bdd3-9c93fa035d4c 5a93933b-945b-4fa3-8ca8-265689eefff0 7d89e65d-a9f6-4e54-80ec-d208faa942ab dde99458-7269-4d99-aebc-355c6c8a35e0 172abddc-0708-4b7c-94c1-d05c24ef2010 be207894-55c3-4e40-974f-3016d5d8c540 a093954f-efba-4d5d-b178-e5b27f1f7be4 acba2cd3-0aff-4df2-8452-4f07259d71d4 1fb6ed85-a973-4052-8bad-34a44bf31bc2 a1c06ad4-9249-4c39-a6c3-31ec0d5592e4 ba522a29-7e42-416b-812c-b59908b19358 4aaf2784-a28a-4e3b-9d44-bcdf328d876f 74ab5001-797d-49a0-a8f1-1d86213e2c7e 5af1637b-4e19-48ff-b119-79b2b614a3f8 4c297fae-264c-4590-82c0-5a9b1c376053 d36dc0e0-27a4-46bd-af2a-3c56ec733179 86b53dd8-e4c1-400f-b5f8-847226efdf87',
  blocks: () => [...solids('sas', crownTowers, t => t.h), crownClub, ...solids('beverly', beverlyTowers, BEVERLY.h), ...beverlyClub], draw: (b, done, r) => [...buildCrown(b, r), ...buildBeverly(b, r)] });
// For the menu: name, building, model, zoom and bearing
export const KOKAPET_PLACES = [['SAS Crown', 'sas', KOKAPET, 16.3, 60], ['Prestige Beverly Hills', 'beverly', KOKAPET, 16.7, 150]];
