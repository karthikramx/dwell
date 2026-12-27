// More of the Financial District: offices, Prestige High Fields, Western Springs, Pacifica Hillcrest, Nova and the Myscape buildings,
// in seven models that share the site, helpers and conventions of findist.js. Footprints are measured on satellite images and mapped outlines,
// looks are by eye from photos and the builders' renders. Heights marked GUESS are estimates from the number of floors.
import { SIDES, crane, flush, shell, slabs, turned } from './kit.js';
import { balconies, circle, edgeTrees, facade, make, mid, pool, sign, status } from './findist.js';

// Every tower is { name, at, turn, r } with r a list of rectangles [x0, z0, x1, z1] measured from `at` before turning.
export const solids = (key, towers, h) => towers.flatMap(t => t.r.map(r => ({ of: t.name ? `${key}-${t.name}` : key, at: t.at, turn: t.turn, r, h: typeof h === 'function' ? h(t) : h })));
export const lengthOf = ([x0, z0, x1, z1], side) => side[0] === 'x' ? z1 - z0 : x1 - x0;
export const grown = ([x0, z0, x1, z1], k) => [x0 - k, z0 - k, x1 + k, z1 + k];
// Is there another rectangle of the same tower against this side?
export const joined = (rects, r, [axis, s]) => {
  const x = axis === 'x' ? (s > 0 ? r[2] : r[0]) + s * 3 : (r[0] + r[2]) / 2, z = axis === 'z' ? (s > 0 ? r[3] : r[1]) + s * 3 : (r[1] + r[3]) / 2;
  return rects.some(q => q !== r && x > q[0] && x < q[2] && z > q[1] && z < q[3]);
};

// Flats: floors and piers all round, and on each open side a run of balconies beside a coloured strip, every `bay` metres
export function homes(b, rects, h, floors, { wall = 'white', accent = 'brown', bay = 15, y0 = 0, rail = 'rail', cap = 3, strip = [0.58, 0.72], rise = 1.5, plain = false } = {}) {
  rects.forEach((r, i) => {
    facade(b, r, h, floors, { y0, wall, piers: 5.2, pier: 1.8, sill: 0.38 });
    if (y0) b.box('slate', r[0] + 2, r[2] - 2, 0, y0, r[1] + 2, r[3] - 2);
    if (!plain) for (const s of SIDES) {
      if (joined(rects, r, s)) continue;
      const n = Math.max(1, Math.round(lengthOf(r, s) / bay));
      for (let j = 0; j < n; j++) { balconies(b, r, s, (j + 0.08) / n, (j + 0.48) / n, h, floors, { y0, out: 1.6, slab: wall, rail }); b.against(accent, r, s, (j + strip[0]) / n, (j + strip[1]) / n, 0, 0.6, y0, h + rise); }
    }
    if (cap) b.box(wall, r[0] + 3, r[2] - 3, h + 1, h + 1 + cap + (i % 2) * 2, r[1] + 3, r[3] - 3);
  });
}
// The start of a building: a raft with column stubs
export function raft(b, rects) {
  for (const r of rects) {
    b.box('rawDark', r[0] - 3, r[2] + 3, 0, 0.3, r[1] - 3, r[3] + 3); b.box('raw', r[0], r[2], 0.3, 0.8, r[1], r[3]);
    for (let u = r[0] + 1; u < r[2]; u += 5) for (let v = r[1] + 1; v < r[3]; v += 5) b.box('raw', u - 0.45, u + 0.45, 0.8, 2.8, v - 0.45, v + 0.45);
  }
}
export function digger(b, x, z, turn) {
  b.at({ at: [x, z], turn }); for (const u of [-1.4, 0.8]) b.box('dark', -2, 2, 0, 0.9, u, u + 0.6);
  b.box('crane', -1.8, 1.6, 0.9, 2.2, -1.3, 1.3); b.box('window', 0.2, 1.5, 2.2, 3.2, -1.2, 0); b.box('crane', 1.4, 5.6, 2.8, 3.3, 0.3, 0.8); b.box('crane', 5.2, 5.7, 0.6, 3.2, 0.3, 0.8); b.box('dark', 4.8, 6, 0.1, 0.9, 0, 1.1);
}
export const tipper = (b, x, z, turn) => { b.at({ at: [x, z], turn }); b.box('screen', -3.4, 1.2, 1, 2.6, -1.2, 1.2); b.box('white', 1.5, 3.3, 0.6, 2.9, -1.2, 1.2); b.box('dark', -3.2, 3, 0.2, 1, -1, 1); };

// ---- offices in the north ----
const VIRTUSA_H = 29, HONEYWELL_H = 25, SATTVA_H = 66; // GUESS: 7, 6 and 16 floors
const VIRTUSA = [{ at: [73, -812], turn: 26, r: [mid(28, 86)] }, { at: [117, -790], turn: 26, r: [mid(28, 86)] }, { at: [94, -802], turn: 26, r: [mid(26, 28)] }];
const HONEYWELL = { at: [71, -531], turn: 30, r: [mid(65, 40)] };
const SATTVA = [{ name: 'Block 1', at: [191, -232], turn: 31, r: [mid(78, 62)] }, { name: 'Block 2', at: [234, -296], turn: 31, r: [mid(56, 44)] }, { name: 'Block 3', at: [130, -311], turn: 30.5, r: [mid(48, 122)] }];

// Virtusa: two long wings and a link, with grey frames that lean out past the ends
function buildVirtusa(b) {
  VIRTUSA.forEach((t, i) => {
    const f = t.r[0], [x0, z0, x1, z1] = f, h = VIRTUSA_H; b.at(t);
    facade(b, f, h - (i === 2 ? 2 : 0), 7, { wall: 'pearl', glass: 'blue', piers: 6, pier: 0.6, sill: 0.28 });
    if (i === 2) { for (let v = z0 + 3; v < z1 - 5; v += 6) b.box('dark', x0 + 2, x1 - 2, h - 0.6, h + 0.2, v, v + 4.4); return; } // solar panels
    for (const [e, s] of [[z0, -1], [z1, 1]]) { // frame: two legs, a deep beam, and a louvred slope inside it
      const out = e + s * 6; for (const u of [x0 - 1.2, x1]) b.box('grey', u, u + 1.2, 0, h + 3, Math.min(e, out), Math.max(e, out)); b.box('grey', x0 - 1.2, x1 + 1.2, h - 1, h + 3, Math.min(e - s * 3, out), Math.max(e - s * 3, out));
      for (let k = 0; k < 6; k++) b.box('slate', x0, x1, 4 + k * 4, 5.2 + k * 4, e + s * k * 0.8, e + s * (k * 0.8 + 0.7));
    }
    b.box('grey', -3, 3, h + 1, h + 4, z0 + 12, z1 - 12); b.box('sand', x0 + 2, -5, h + 1, h + 3, -20, 6);
  });
  b.at(VIRTUSA[1]); sign(b, 'virtusa', VIRTUSA[1].r[0], SIDES[0], VIRTUSA_H - 2, 4, 0.7, 0.6); sign(b, 'virtusa', grown(VIRTUSA[1].r[0], 6), SIDES[1], VIRTUSA_H + 1, 3, 0.5, 0.2);
}
function buildHoneywell(b) {
  const f = HONEYWELL.r[0], [x0, z0, x1, z1] = f, h = HONEYWELL_H; b.at(HONEYWELL);
  facade(b, f, h, 6, { wall: 'cream', glass: 'glass', piers: 32, pier: 3, sill: 0.46, out: 0.3 });
  for (const [u, v] of [[x0, z0], [x1 - 9, z0], [x0, z1 - 9], [x1 - 9, z1 - 9]]) b.box('cream', u - 0.8, u + 9.8, 0, h + 2, v - 0.8, v + 9.8);
  b.against('blue', f, SIDES[1], 0.62, 0.8, 0, 1.4, 0, h + 1); b.box('white', 10, 26, 4.6, 5.6, z1, z1 + 13); for (const u of [11, 24.4]) b.box('white', u, u + 0.8, 0, 4.6, z1 + 11, z1 + 12); // entrance
  for (let u = x0 + 12; u < x1 - 12; u += 5) b.box('dark', u, u + 4.2, h + 1, h + 1.8, 3, 16); b.box('pearl', x0 + 12, x0 + 26, h + 1, h + 4, -14, -4); // solar panels and plant
  sign(b, 'Honeywell', f, SIDES[1], h - 2, 4, 0.3, 0.8); sign(b, 'Honeywell', f, SIDES[0], h - 2, 4, 0.5, 1.2);
}
// Sattva Knowledge Capital: three sand-coloured blocks with blue glass bays framed in darker sand and orange
function buildSattva(b, r) {
  const h = SATTVA_H, floors = 16;
  SATTVA.forEach((t, i) => {
    const f = t.r[0], [x0, z0, x1, z1] = f; b.at(t);
    facade(b, f, h, floors, { wall: 'tan', glass: 'blue', piers: 8, pier: 1.8, sill: 0.42, out: 0.3 });
    for (const s of SIDES) { const n = Math.max(2, Math.round(lengthOf(f, s) / 26)); for (let j = 0; j < n; j++) { const a = (j + 0.24) / n, c = (j + 0.76) / n;
      b.against('blue', f, s, a, c, 0, 1.6, 9, h - 5); for (let q = 3; q < floors - 1; q++) b.against('white', f, s, a, c, 1.6, 1.8, q * h / floors - 0.4, q * h / floors); // glass bays
      for (const e of [a - 0.02, c]) b.against('sand', f, s, e, e + 0.02, 0, 2.4, 9, h + 2); b.against('timber', f, s, a - 0.02, c + 0.02, 0, 2.4, h - 5, h - 2.4); b.against('timber', f, s, a - 0.02, c + 0.02, 0, 2.4, 7.6, 9); } }
    for (const [u, v] of [[x0, z0], [x1 - 7, z0], [x0, z1 - 7], [x1 - 7, z1 - 7]]) b.box('sand', u - 0.9, u + 7.9, h - 14, h + 3, v - 0.9, v + 7.9); // corner towers
    b.box('pearl', x0 + 12, x1 - 12, h + 1, h + 6, z0 + 12, 0); for (let u = x0 + 13; u < x1 - 16; u += 9) b.box('pad', u, u + 6, h + 6, h + 8, -9, -3); b.box('dark', x0 + 5, x1 - 10, h + 1, h + 1.8, z1 - 18, z1 - 9); // plant, chillers, solar panels
    for (const s of i === 2 ? [SIDES[2], SIDES[3]] : [SIDES[i ? 3 : 1], SIDES[0]]) sign(b, 'SATTVA', f, s, h - 8, 6, 0.5, 2.6);
  });
  b.at().flat('paver', circle([187, -328], 21, 32), 0.08); b.flat('lawn', circle([187, -328], 12, 28), 0.14); // turning circle
  return circle([187, -328], 10, 7).map(p => [...p, 4 + r() * 2]);
}

// ---- Prestige High Fields ----
const HIGH = { h: 106, floors: 34 }; // GUESS height: stilt + 34 floors
const highLong = w => [[-w / 2, -29, -1.2, -10], [-w / 2, -8.5, -1.2, 12], [-w / 2, 13.5, -1.2, 30], [1.2, -35, w / 2, -16], [1.2, -14.5, w / 2, 6], [1.2, 7.5, w / 2, 26]]; // two staggered rows of three
const highSquare = [[-19, -19, -1.5, -2], [1.5, -19, 19, -2], [-19, 2, -1.5, 19], [1.5, 2, 19, 19]];
const PRESTIGE = [['Tower 1 (Daisy)', -451, 3, 27], ['Tower 2 (Iridessa)', -415, -84, 27], ['Tower 3 (Simba)', -381, -160, 27], ['Tower 4 (Nemo)', -345, -239, 32], ['Tower 5 (Elsa)', -289, -242], ['Tower 6 (Ying)', -208, -216],
  ['Tower 7 (Winnie)', -250, -152, 27], ['Tower 8 (Olaf)', -294, -89, 31], ['Tower 9 (Russell)', -332, -23, 27], ['Tower 10 (Lotso)', -376, 42, 31]].map(([name, x, z, w]) => ({ name, at: [x, z], turn: 0, r: w ? highLong(w) : highSquare }));
const highClub = [[-32, -27, 32, -13], [-20, -6, 6, 10], [12, -13, 28, 8]].map((r, i) => ({ of: 'prestigeclub', at: [-318, -161], turn: 0, r, h: [18, 12, 14][i] })); // GUESS heights: up to 5 floors
function buildPrestige(b, r) {
  const { h, floors } = HIGH;
  PRESTIGE.forEach((t, i) => {
    b.at(t); homes(b, t.r, h - 7, floors - 2, { wall: 'cream', accent: 'brown', bay: 18, cap: 0, rail: 'white', strip: [0.6, 0.78], rise: 4 });
    t.r.forEach((q, j) => { const k = grown(q, -2.6); facade(b, k, h - (j % 2 ? 3.4 : 0), 34, { y0: h - 7, wall: 'cream', piers: 6 }); b.box('white', k[0] - 0.8, k[2] + 0.8, h - (j % 2 ? 3.4 : 0) + 1, h - (j % 2 ? 3.4 : 0) + 1.6, k[1] - 0.8, k[3] + 0.8); }); // stepped tops
    const all = t.r, zs = [Math.min(...all.map(q => q[1])), Math.max(...all.map(q => q[3]))]; b.box('tan', -3, 3, 0, h - 4, zs[0] + 9, zs[1] - 9); // lifts and corridor
    b.at(t); if (i % 3 === 0) sign(b, 'PRESTIGE', [t.r[0][0], zs[0], t.r.at(-1)[2], zs[1]], SIDES[0], h - 12, 4, 0.5, 1.2);
  });
  for (const k of highClub) { b.at(k); facade(b, k.r, k.h, Math.round(k.h / 4), { wall: 'white', glass: 'glass', piers: 7, pier: 0.8 }); b.box('timber', k.r[0] - 1, k.r[2] + 1, k.h + 1, k.h + 1.6, k.r[1] - 1, k.r[3] + 1); }
  const at = (x, z) => ({ at: [x, z], turn: 0 }); pool(b, at(-339, -107), 16, 38); pool(b, at(-298, -178), 22, 9);
  for (const [x, z, w, d, mat] of [[-378, -36, 20, 25, 'clay'], [-407, -26, 24, 14, 'blue'], [-206, -160, 15, 27, 'clay'], [-243, -230, 14, 26, 'blue'], [-341, -157, 14, 30, 'azure']]) { b.at(at(x, z)); b.box(mat, -w / 2, w / 2, 0, 0.14, -d / 2, d / 2); b.box('mark', -w / 2 + 1, w / 2 - 1, 0.14, 0.18, -0.1, 0.1); b.box('mark', -0.1, 0.1, 0.14, 0.18, -d / 2 + 1, d / 2 - 1); } // courts
  b.at().flat('lawn', circle([-412, 18], 13, 28), 0.08); for (const k of [11, 8, 5, 2]) for (let i = 0; i < 16; i++) if ((i + k) % 8) { const a = i / 16 * 2 * Math.PI; b.at({ at: [-412 + k * Math.cos(a), 18 + k * Math.sin(a)], turn: i * 22.5 }); b.box('green', -0.5, 0.5, 0, 1.6, -k * 0.2, k * 0.2); } // maze garden
  return [...edgeTrees([[-470, -40], [-440, -130], [-405, -215], [-370, -285], [-190, -262], [-178, -190], [-225, -115], [-262, -50], [-305, 25], [-350, 85], [-400, 85], [-472, 45]], 9, 8, r), ...circle([-372, -108], 17, 10, 26).map(p => [...p, 6 + r() * 3])];
}

// ---- Myscape Road ----
const ISLE = { at: [-911, 33], turn: 10, r: [mid(21, 38)], h: 100, floors: 28, lobby: 9 }, OTOMO = { at: [-857, 45], turn: 10.5, h: 90, floors: 25, base: 8, r: [[-12.5, -23, -1.6, 14], [1.6, -23, 12.5, 14]] }; // GUESS heights
const TERRAZA = [{ name: 'north', at: [-801, 56], turn: 10, r: [mid(42, 51)], core: -1 }, { name: 'south', at: [-811, 167], turn: 11, r: [mid(37, 60)], core: 1 }], TERRAZA_H = 82; // published for the south tower
const WEAVE = { at: [-751, 186], turn: 10, r: [mid(49, 76)], h: 40 }, LOFT = { at: [-640, 195], turn: 9.5, h: 68, floors: 20, r: [[-16, -20, -2.4, 17], [2.4, -17, 16, 20]] }; // GUESS heights: about 9, and 20 floors
const MEA = { at: [-691, 212], turn: 1.5, r: [[-10, -51, 10, -4], [-9, -4, 9, 24], [-10, 25, 10, 50]] }, NEXT = { at: [-753, 66], turn: 10, r: [mid(24, 64)] }; // neighbours, drawn simply. GUESS heights

function buildMyscape(b, r) {
  { const { r: [f], h, floors, lobby } = ISLE, [x0, z0, x1, z1] = f, step = (h - 8 - lobby) / floors; b.at(ISLE); // Isle of Sky: a slim white tower lifted off the ground, under a broad roof
    b.box('dark', x0 + 4, x1 - 4, 0, lobby, z0 + 5, z1 - 5); for (const u of [x0 + 1.4, x1 - 1.4]) for (const v of [z0 + 1.4, -6, 6, z1 - 1.4]) b.box('pearl', u - 0.7, u + 0.7, 0, lobby, v - 0.7, v + 0.7);
    facade(b, f, h - 8, floors, { y0: lobby, wall: 'white', glass: 'window', piers: 7, pier: 1.6, sill: 0.34 });
    for (let i = 0; i < floors; i++) { const y = lobby + i * step, t = [0.04, 0.3, 0.16][i % 3]; for (const s of SIDES) { b.against('white', f, s, t, t + 0.56, 0, 2.6, y - 0.3, y); b.against('rail', f, s, t, t + 0.56, 2.5, 2.6, y, y + 1); } if (i % 3 === 1) b.against('green', f, SIDES[1], t + 0.02, t + 0.16, 1.6, 2.5, y, y + 1.4); } // staggered balconies
    b.box('glass', x0 + 2, x1 - 2, h - 7, h - 1.4, z0 + 3, z1 - 3); b.box('white', x0 - 4, x1 + 4, h - 1.4, h, z0 - 4, z1 + 4); for (const u of [x0 - 2, x1 + 1.2]) for (const v of [z0 - 2, z1 + 1.2]) b.box('white', u, u + 0.8, h - 7, h - 1.4, v, v + 0.8);
    b.box('grey', -2.5, 2.5, 0, h - 2, z0 - 1, z0 + 4); b.at({ at: [-897, 72], turn: 10 }).box('white', -7, 7, 0, 4.5, -4, 4); }
  { const { r: halves, h, floors, base } = OTOMO, top = h - 9, step = (top - base) / floors; b.at(OTOMO); // Otomo: two beige halves with a planted gap, wooden screens and a glass pool on the roof
    b.box('sand', -14, 14, 0, base - 1, -24, 24); for (let u = -13; u < 13; u += 2.2) b.box('timber', u, u + 0.5, 0.5, base - 1.4, 24, 24.6); b.box('green', -13, 13, base - 1, base, 15, 23);
    b.box('dark', -1.6, 1.6, base, top + 2, -19, 9);
    halves.forEach((f, j) => { facade(b, f, top, floors, { y0: base - 1, wall: 'tan', glass: 'window', piers: 5, pier: 2.2, sill: 0.42 }); const outer = SIDES[j ? 0 : 2];
      for (const s of [outer, SIDES[1], SIDES[3]]) { balconies(b, f, s, 0.56, 0.96, top, floors, { y0: base, slab: 'tan' }); b.against('timber', f, s, 0.4, 0.5, 0, 0.6, base, top + 1.4); } });
    for (let i = 1; i < floors; i++) { const y = base + i * step; b.box('tan', -1.8, 1.8, y - 0.3, y, 9, 14.6); if (i % 2) b.box('green', -1.7, 1.7, y, y + 1.2, 13.4, 14.8); b.box('gold', -1.8, 1.8, y - 0.5, y - 0.3, -23.4, -19); }
    b.box('glass', -10, 10, top + 1, h - 1.6, -18, 6); b.box('pool', -8, 8, top + 1, top + 3.2, 7, 15); for (const u of [-12, 11.2]) for (const v of [-22, 14.4]) b.box('tan', u, u + 0.8, top, h - 1.6, v, v + 0.8); b.box('tan', -14, 14, h - 1.6, h, -24.5, 17); b.box('timber', -13, 13, h - 2, h - 1.6, -23.5, 16); }
  TERRAZA.forEach(t => { // Terraza: dark steel frames, planted terraces cut into one side and stepping down at the top. The south tower is Medicover Hospital, with orange-red panels
    const f = t.r[0], [x0, z0, x1, z1] = f, h = TERRAZA_H, floors = 19, step = h / floors; b.at(t); const s = t.core, u = (a, c) => s < 0 ? [x0 + a, x0 + c] : [x1 - c, x1 - a], w = x1 - x0;
    b.box('slate', ...u(0, 9), 0, h, z0 + 4, z1 - 4); for (let q = 1; q < floors; q++) b.box('grey', ...u(-0.4, 0), q * step, q * step + 2.4, z0 + 7, z1 - 7);
    for (let q = 0; q < floors; q++) {
      const y = q * step, cut = q > 15 ? (q - 15) * 8 : q % 4 === 3 ? 7 : 0, [a, c] = u(9, w - cut); b.box('glass', a + 0.4, c - 0.4, y, y + step - 0.5, z0 + 0.8, z1 - 0.8); b.box('dark', ...u(0, w), y + step - 0.5, y + step, z0, z1);
      if (cut) { const [g, k] = u(w - cut + 0.8, w - 0.6); b.box('green', g, k, y, y + 1.4, z0 + 0.8, z0 + 3); b.box('green', g, k, y, y + 1.4, z1 - 3, z1 - 0.8); b.box('green', ...u(w - 2, w - 0.6), y, y + 1.6, z0 + 0.8, z1 - 0.8); if (q % 4 === 3) b.box('timber', g, k, y + step - 0.9, y + step - 0.5, z0 + 1, z1 - 1); }
      for (const v of [z0 - 0.5, z1]) b.box('timber', a, c, y + step - 1.1, y + step - 0.8, v, v + 0.5);
    }
    for (let k = 0; k <= 5; k++) for (const v of [z0 - 0.6, z1 - 0.4]) { const g = x0 + (w - 1) * k / 5; b.box('dark', g, g + 1, 0, h + 2, v, v + 1); } for (let k = 0; k <= 6; k++) { const v = z0 + (z1 - z0 - 1) * k / 6, [g, c] = u(w - 0.4, w + 0.6); b.box('dark', g, c, 0, h + 2, v, v + 1); }
    b.box('dark', x0, x1, h + 1.2, h + 2, z0 - 0.6, z0 + 0.4); b.box('dark', x0, x1, h + 1.2, h + 2, z1 - 0.4, z1 + 0.6); b.box('pearl', ...u(1, 12), h, h + 4, z0 + 10, z1 - 10);
    if (s > 0) for (let q = 1; q < 16; q++) for (let k = 0; k < 5; k++) if ((q * 3 + k * 2) % 7 < 3 && k < 4) for (const v of [z0 - 0.45, z1 + 0.1]) b.box('terracotta', ...u(w - 6 - k * 6, w - 2.4 - k * 6), q * step, q * step + 3.4, v, v + 0.35);
    sign(b, s > 0 ? 'MEDICOVER' : 'TERRAZA', f, SIDES[s < 0 ? 1 : 3], s > 0 ? h - 4 : 7, s > 0 ? 4.4 : 3, 0.5, 1);
  });
  { const f = WEAVE.r[0], [x0, z0, x1, z1] = f; b.at(WEAVE); // Weave: a columned base, a louvred middle, a planted terrace and a glass box on top, pushed to one side
    b.box('glass', x0 + 3, x1 - 3, 0, 10, z0 + 3, z1 - 3); for (let u = x0; u <= x1 - 1; u += (x1 - x0 - 1.2) / 7) for (const v of [z0, z1 - 1.2]) b.box('pearl', u, u + 1.2, 0, 10, v, v + 1.2); for (let v = z0; v <= z1 - 1; v += (z1 - z0 - 1.2) / 10) for (const u of [x0, x1 - 1.2]) b.box('pearl', u, u + 1.2, 0, 10, v, v + 1.2); b.box('pearl', x0 - 0.6, x1 + 0.6, 10, 11.6, z0 - 0.6, z1 + 0.6);
    b.box('dark', x0 + 1, x1 - 1, 11.6, 23, z0 + 1, z1 - 1); for (const s of SIDES) { const n = Math.round(lengthOf(f, s) / 1.8); for (let k = 0; k < n; k++) b.against(k % 5 ? 'grey' : 'timber', f, s, k / n, (k + 0.45) / n, -0.9, 0.3, 11.6, 22.6); } b.box('pearl', x0, x1, 22.6, 23.6, z0, z1);
    b.box('green', x0 + 1, x1 - 1, 23.6, 24.8, z0 + 1, z1 - 1); for (let v = z0 + 6; v < z1 - 4; v += 12) for (const u of [x0 + 7, x1 - 8]) b.box('slate', u - 0.6, u + 0.6, 23.6, 27, v - 0.6, v + 0.6);
    const g = [x0 + 6, z0 - 3, x1 + 2, z1 - 8]; b.box('blue', g[0] + 0.3, g[2] - 0.3, 27, WEAVE.h - 1, g[1] + 0.3, g[3] - 0.3); slabs(b, 'white', g, 0, 3, 27, 4, 0.7, flush(0.3)); for (const s of SIDES) { const n = Math.round(lengthOf(g, s) / 6); for (let k = 0; k <= n; k++) b.against('white', g, s, k / n * 0.99, k / n * 0.99 + 0.01, -0.2, 0.5, 27, WEAVE.h); } b.box('white', g[0], g[2], WEAVE.h - 1, WEAVE.h, g[1], g[3]); b.box('dark', -4, g[2] - 4, WEAVE.h, WEAVE.h + 0.8, g[1] + 6, g[3] - 6); b.box('pearl', g[0] + 3, -6, WEAVE.h, WEAVE.h + 3, g[1] + 8, g[3] - 8);
    sign(b, 'WEAVE', f, SIDES[3], 17.5, 3.4, 0.3, 0.6); }
  { const { r: halves, h, floors } = LOFT, top = h - 4, step = top / floors; b.at(LOFT); // Loft: two grey and beige slabs side by side, a belt of upright fins and a frame above the roof
    b.box('dark', -2.4, 2.4, 0, top, -13, 13); b.box('slate', -18, 18, 0, 6.5, -21, -17);
    halves.forEach((f, j) => { facade(b, f, top, floors, { wall: j ? 'tan' : 'grey', glass: 'window', piers: 5, pier: 1.2, sill: 0.32 });
      for (const s of [SIDES[j ? 0 : 2], SIDES[1], SIDES[3]]) { balconies(b, f, s, 0.05, 0.6, top, floors, { slab: j ? 'cream' : 'pearl' }); const n = Math.round(lengthOf(f, s) / 1.5); for (let k = 0; k < n; k++) for (const [a, c] of [[2, 4], [9, 11], [18, 20]]) b.against('bronze', f, s, k / n, (k + 0.35) / n, 0, 2, a * step, c * step); }
      for (const u of [f[0], f[2] - 0.8]) for (const v of [f[1], f[3] - 0.8]) b.box('slate', u, u + 0.8, top, h, v, v + 0.8); b.box('slate', f[0] - 1, f[2] + 1, h - 0.8, h, f[1] - 1, f[3] + 1); });
    sign(b, 'LOFT', [-16, -21, 16, 20], SIDES[3], 4.6, 2.6, 0.5, 0.4); }
  for (const [t, h, floors, wall] of [[MEA, 34, 10, 'white'], [NEXT, 60, 18, 'raw']]) { b.at(t); homes(b, t.r, h, floors, { wall, cap: 2, plain: t === NEXT, accent: 'grey' }); }
  const spots = []; for (const t of [ISLE, OTOMO, ...TERRAZA, WEAVE, LOFT]) { const f = grown(t.r.reduce((a, q) => [Math.min(a[0], q[0]), Math.min(a[1], q[1]), Math.max(a[2], q[2]), Math.max(a[3], q[3])]), 4.5), put = turned({ at: t.at, turn: t.turn }); for (let v = f[1] + 6; v < f[3] - 4; v += 8) for (const u of [f[0], f[2]]) if (r() < 0.8) spots.push([...put(u, v), 4 + r() * 3]); }
  return spots;
}

// ---- Vensa One, Two One Two and Kalyani Trident ----
const VENSA = { at: [-209, 274], turn: 9, h: 130, step: 4.45, parts: [[[-34, -20, 34, 21], 0, 9], [[-27, -20, 34, 16], 9, 19], [[-22, -15, 31, 21], 19, 29]], core: [-37, -12, -27, 12] };
const TWO = { at: [-46, 338], turn: 14, h: 212, floors: 54, lobby: 12, r: [[-11, 0, 11, 29], [-1.5, -31, 11, 0]] }; // GUESS: the plan is the builder's, its place on the plot is not published
const TWO_LAND = [[-78, 306], [-32, 314], [-10, 300], [-16, 345], [-32, 380], [-90, 344]];
const KALYANI = { at: [335.5, 368], turn: -3.2, h: 92, r: [mid(109, 61)] }; // GUESS height: ground + 21 floors
const vensa = s => [...VENSA.parts.map(([r, , to]) => ({ r, h: to * VENSA.step })), { r: VENSA.core, h: VENSA.h + (s === 'done' ? 3 : 0) }].map(b => ({ of: 'vensa', at: VENSA.at, turn: VENSA.turn, ...b }));

function buildVensa(b, done) { // three stacked volumes, each shifted, with gardens on the ledges
  const { step, core, h } = VENSA; b.at().flat(done ? 'paver' : 'soil', [[-250, 238], [-172, 246], [-135, 254], [-168, 312], [-256, 300]], 0.05); b.at(VENSA);
  b.box(done ? 'pearl' : 'raw', core[0], core[2], 0, h + (done ? 3 : -4), core[1], core[3]);
  VENSA.parts.forEach(([f, from, to], i) => {
    const y0 = from * step, y1 = to * step;
    if (!done) { shell(b, f, y0, to - from, step); return; }
    b.box('blue', f[0] + 0.3, f[2] - 0.3, y0, y1 - 0.8, f[1] + 0.3, f[3] - 0.3); slabs(b, 'azure', f, 1, to - from, y0, step, 0.9, flush(0.1));
    for (const s of SIDES) { const n = Math.round(lengthOf(f, s) / 3.4); for (let k = 0; k <= n; k++) b.against('dark', f, s, k / n * 0.992, k / n * 0.992 + 0.008, 0, 1, y0 + (i ? 1.6 : 5), y1); }
    b.box('white', f[0] - 0.8, f[2] + 0.8, y1 - 0.6, y1 + 0.5, f[1] - 0.8, f[3] + 0.8); if (i < 2) b.box('green', f[0] + 0.4, f[2] - 0.4, y1 + 0.5, y1 + 1.9, f[1] + 0.4, f[3] - 0.4);
  });
  if (!done) { crane(b, 37, 2, h + 14, 26); for (const s of SIDES) b.against('net', VENSA.parts[2][0], s, 0, 1, 0.3, 0.6, h - 12, h - 2); return []; }
  const t = VENSA.parts[2][0]; for (const u of [t[0], t[2] - 1]) for (const v of [t[1], 2, t[3] - 1]) b.box('white', u, u + 1, h - 1, h + 7, v, v + 1); for (const v of [t[1], t[3] - 1]) b.box('white', t[0], t[2], h + 6, h + 7, v, v + 1); for (const u of [t[0], t[2] - 1]) b.box('white', u, u + 1, h + 6, h + 7, t[1], t[3]);
  sign(b, 'VENSA', t, SIDES[1], h - 6, 5, 0.75, 1.3); sign(b, 'VENSA', t, SIDES[0], h - 6, 5, 0.5, 1.3); return edgeTrees([[-250, 238], [-172, 246], [-135, 254], [-168, 312], [-256, 300]], 9, 6, () => 0.5, ([x, z]) => x < -168 && z < 252);
}
function buildTwo(b, done, r) { // Two One Two: a slender bronze tower, a home to a floor, drawn in slightly at two levels
  b.at().flat(done ? 'lawn' : 'soil', TWO_LAND, 0.05);
  if (!done) { // the builder's August 2026 video shows digging about a third done
    b.at().flat('raw', [[-72, 316], [-40, 322], [-30, 350], [-50, 358], [-78, 340]], 0.09); digger(b, -58, 330, 30); digger(b, -34, 338, 200); tipper(b, -46, 316, 10); tipper(b, -68, 340, -40); tipper(b, -24, 322, 80); return edgeTrees(TWO_LAND, 14, 4, r, ([x]) => x < -40);
  }
  const { h, floors, lobby } = TWO, step = (h - 8 - lobby) / floors; b.at(TWO);
  b.box('glass', -8, 8, 0, lobby, 3, 26); b.box('dark', 1, 9, 0, h - 3, -27, 2); for (const u of [-10.4, 9]) for (const v of [0.4, 14, 27.2]) b.box('bronze', u, u + 1.4, 0, lobby, v, v + 1.4);
  TWO.r.forEach((q, j) => [[0, 30], [30, 44], [44, 54]].forEach(([a, c], k) => {
    const f = [q[0] + k * 0.9, q[1] + (j ? k * 1.6 : 0), q[2] - k * 0.9, q[3] - (j ? 0 : k * 1.6)], y0 = lobby + a * step, y1 = lobby + c * step;
    b.box('window', f[0] + 1, f[2] - 1, y0, y1, f[1] + 1, f[3] - 1);
    for (let i = a; i <= c; i++) { const y = lobby + i * step, p = i % 9 === 0 ? 1.1 : 0.4; b.box('bronze', f[0] - p, f[2] + p, y - 0.35, y + (i % 9 ? 0.15 : 0.9), f[1] - p, f[3] + p); }
    for (const s of SIDES) { if (joined([q, TWO.r[1 - j]], q, s) && s[0] === 'z') continue; const n = Math.max(2, Math.round(lengthOf(f, s) / 5.5)); for (let i = 0; i <= n; i++) b.against('bronze', f, s, i / n * 0.98, i / n * 0.98 + 0.02, -0.6, 0.9, y0, y1 + (k === 2 ? 5 : 0)); }
  }));
  b.box('bronze', -9.4, 9.4, h - 1, h, -27, 27.4 - 1.6); b.box('gold', -9, 9, h - 1.5, h - 1, -26, 25); pool(b, { at: [-70, 330], turn: 20 }, 6, 16);
  return edgeTrees(TWO_LAND, 6, 7, r);
}
function buildKalyani(b, r) { // Kalyani Trident: two teal glass blocks either side of a service spine, with white lines curving across the long walls
  const { h, r: [f] } = KALYANI, [x0, z0, x1, z1] = f, floors = 22, step = h / floors; b.at(KALYANI);
  b.box('pearl', x0 + 2, x1 - 2, 0, h + 3, -9, 5);
  for (const [k, side] of [[[x0, z0, x1, -7], SIDES[3]], [[x0, 4, x1, z1], SIDES[1]]]) {
    b.box('teal', k[0], k[2], 0, h, k[1], k[3]); slabs(b, 'pearl', k, 1, floors, 0, step, 0.35, flush(0.12)); b.box('dark', k[0] + 1, k[2] - 1, h, h + 0.2, k[1] + 1, k[3] - 1);
    for (const e of [0, 0.985]) b.against('white', k, side, e, e + 0.015, 0, 1.4, 0, h + 2); b.against('white', k, side, 0, 1, 0, 1.4, h, h + 2); for (const s of [SIDES[0], SIDES[2]]) { b.against('white', k, s, 0, 1, 0, 0.8, h, h + 2); for (const t of [0.2, 0.5, 0.8]) b.against('white', k, s, t, t + 0.02, 0, 0.7, 0, h); }
    for (let i = 2; i < floors * 2; i++) for (const [base, sway, phase] of [[0.2, 0.13, 0], [0.5, 0.2, 1.4], [0.78, 0.13, 2.6]]) { const g = i / floors / 2, t = base + sway * Math.sin(g * 3.4 + phase), n = base + sway * Math.sin((i + 1) / floors / 2 * 3.4 + phase); b.against('white', k, side, Math.min(t, n), Math.max(t, n) + 0.012, 0, 0.9, i * step / 2, (i + 1) * step / 2 + 0.2); }
  }
  for (const [a, c] of [[x0 - 7, x0 + 3], [x1 - 3, x1 + 6]]) { b.box('slate', a, c, 0, h + 5, -8, 4); for (let i = 1; i < floors; i++) b.box('white', a - 0.2, c + 0.2, i * step, i * step + 0.5, -8.2, 4.2); }
  for (let u = x0 + 8; u < x1 - 8; u += 7) b.box('grey', u, u + 5, h + 3, h + 5.4, -7, 0); b.box('dark', x0 + 20, x0 + 52, h + 3, h + 3.8, 0, 4.6);
  b.box('white', -15, 12, 6, 7.4, z1, z1 + 12); for (const u of [-13, 9]) b.box('white', u, u + 1.4, 0, 6, z1 + 9, z1 + 10.4); sign(b, 'KALYANI', f, SIDES[1], h - 5, 6, 0.85, 1.6); sign(b, 'KALYANI', f, SIDES[3], h - 5, 6, 0.85, 1.6);
  return circle([334, 372], 74, 26, 46, -3).filter(([x, z]) => z > 350 || x < 300).map(p => [...p, 5 + r() * 3]);
}

// ---- Pacifica Hillcrest and Myscape Palma ----
const PACIFICA = { h: 72, floors: 22 }; // GUESS height: ground + 21 floors
const hillLong = w => [-1, 0, 1].flatMap(k => [[-w / 2, k * 20.4 - 9.4, -1.5, k * 20.4 + 9.4], [1.5, k * 20.4 - 9.4, w / 2, k * 20.4 + 9.4]]), hillShort = [[-15.5, -13, -1.5, 13], [1.5, -13, 15.5, 13]];
const HILLS = [[-534, 678, 27], [-577, 720, 27], [-624, 743], [-530, 754, 27], [-478, 758], [-488, 640, 29, 2], [-486, 702, 0, 2], [-447, 611, 27, 2], [-398, 585, 28, 2], [-409, 681, 28, 2]].map(([x, z, w, phase = 1], i) => ({ name: `Tower ${i + 1}`, at: [x, z], turn: 0, r: w ? hillLong(w) : hillShort, phase }));
const hillClub = { of: 'pacifica', at: [-448, 690], turn: 0, r: mid(25, 46), h: 14 }; // GUESS height
const HILL_LAND = [[-645, 722], [-600, 684], [-556, 642], [-512, 603], [-460, 570], [-420, 545], [-378, 545], [-378, 715], [-425, 765], [-470, 790], [-560, 786], [-642, 772]];
const PALMA = { h: 115, floors: 34, turn: -57, at: [-601, 534] }; // GUESS height: ground + 33 floors
const palmaTowers = [{ name: 'Tower A', r: [[-67, 13, -41, 35], [-38, 13, -12, 35], [-61, 38, -39, 54], [-36, 38, -14, 54]] }, { name: 'Tower B', r: [[-148, 13, -125, 31], [-122, 13, -100, 31], [-97, 13, -77, 31], [-108, 34, -77, 47]] }].map(t => ({ ...t, at: PALMA.at, turn: PALMA.turn }));
const palmaClub = { of: 'palma', at: PALMA.at, turn: PALMA.turn, r: [-206, 6, -160, 26], h: 11 }; // GUESS height
const PALMA_LAND = [[-601, 534], [-530, 568], [-648, 685], [-705, 728], [-714, 714]];

function buildPacifica(b, done, r) { // tan slabs with brown bands and a light cornice
  const { h, floors } = PACIFICA; b.at().flat('paver', HILL_LAND, 0.05);
  HILLS.forEach((t, i) => {
    b.at(t); const raw = !done && t.phase === 2, xs = t.r.map(q => q[0]), all = [Math.min(...xs), Math.min(...t.r.map(q => q[1])), Math.max(...t.r.map(q => q[2])), Math.max(...t.r.map(q => q[3]))];
    homes(b, t.r, h - 4, floors, raw ? { wall: 'pearl', accent: 'grey', cap: 0, plain: i > 6 } : { wall: 'tan', accent: 'brown', cap: 0, rail: 'white', strip: [0.56, 0.82], rise: 1 });
    b.box(raw ? 'raw' : 'tan', -4, 4, 0, h - 2, all[1] + 5, all[3] - 5);
    for (const q of t.r) { const k = grown(q, 1.2); b.box(raw ? 'raw' : 'cream', k[0], k[2], h - 3, h - 2, k[1], k[3]); b.box(raw ? 'raw' : 'cream', q[0] + 3, q[2] - 3, h - 2, h, q[1] + 3, q[3] - 3); }
    if (raw && i > 6) { crane(b, all[2] + 2.5, 0, h + 20, 24); for (const s of SIDES) b.against('net', all, s, 0, 1, 0.6, 0.9, h - 14, h - 4); }
    if (!raw && i % 2 === 0) sign(b, 'HILLCREST', all, SIDES[1], h - 9, 3.2, 0.5, 2);
  });
  b.at(hillClub); facade(b, hillClub.r, hillClub.h, 3, { wall: 'white', glass: 'glass', piers: 7, pier: 1 }); pool(b, { at: [-508, 730], turn: 0 }, 9, 24);
  return edgeTrees(HILL_LAND, 8, 6, r);
}
function buildPalma(b, done, r) { // Palma: white and grey slabs with stepped upright fins
  const { h, floors } = PALMA; b.at().flat(done ? 'lawn' : 'soil', PALMA_LAND, 0.05);
  if (!done) { for (const t of palmaTowers) { b.at(t); raft(b, t.r); } b.at(palmaTowers[0]); crane(b, -40, 60, 40, 28); digger(b, -640, 620, 40); tipper(b, -655, 650, 130); return edgeTrees(PALMA_LAND, 16, 4, r); } // the builder's July 2026 video shows the first basement columns
  palmaTowers.forEach((t, i) => {
    b.at(t); homes(b, t.r, h - 6, floors, { y0: 6, wall: i ? 'pearl' : 'white', accent: 'slate', cap: 5, strip: [0.55, 0.62] });
    t.r.forEach((q, j) => { for (const s of SIDES) if (!joined(t.r, q, s)) [0.0, 0.3, 0.7, 0.96].forEach((a, k) => b.against('white', q, s, a, a + 0.03, 0, 2.3, 6, h * (0.55 + 0.15 * ((k + j) % 4)))); });
    b.box('slate', ...(i ? [-146, -80] : [-64, -15]), 0, h - 4, i ? 28 : 33, i ? 35 : 40);
  });
  sign(b.at(palmaTowers[0]), 'PALMA', palmaTowers[0].r[1], SIDES[0], h - 12, 4, 0.5, 2.6);
  b.at(palmaClub); facade(b, palmaClub.r, palmaClub.h, 2, { wall: 'white', glass: 'glass', piers: 7, pier: 0.8 }); b.box('pool', -200, -178, 12, 12.4, 10, 20); b.box('blue', -238, -216, 0, 0.14, 6, 18); return edgeTrees(PALMA_LAND, 7, 7, r);
}

// ---- Western Springs ----
const SPRINGS = { h: 118, floors: 36, lobby: 5 }, springHomes = [[-25, -20, -10.5, -1], [-25, 1, -10.5, 20], [-7.5, -24, 7.5, -4], [-7.5, 4, 7.5, 24], [10.5, -20, 25, -1], [10.5, 1, 25, 20]]; // GUESS height
// Going by the builder's December 2026 photos, five of the seven towers have their outer walls. GUESS: which two do not
const springs = [[700, 425, 0], [665, 480, 0], [639, 536, 1], [700, 562, 1], [786, 504, 1], [833, 556, 1], [808, 608, 1]].map(([x, z, clad], i) => ({ name: `Tower ${i + 1}`, at: [x, z], turn: 0, r: springHomes, clad }));
const springClub = { of: 'springs', at: [718, 488], turn: 0, r: mid(26, 46), h: 12 }; // GUESS height
const SPRING_LAND = [[668, 394], [735, 396], [765, 440], [820, 474], [868, 530], [870, 590], [845, 640], [790, 645], [690, 604], [608, 568], [604, 510], [630, 450]];
function buildSprings(b, done, r) {
  const { h, floors, lobby } = SPRINGS, top = h - 5; b.at().flat(done ? 'lawn' : 'soil', SPRING_LAND, 0.05);
  springs.forEach((t, i) => {
    b.at(t);
    if (!done && !t.clad) { b.box('raw', -10, 10, 0, h, -4, 4); for (const q of t.r) shell(b, q, 0, floors, (top - lobby) / floors, lobby); crane(b, -9, 0, h + 22, 28); return; }
    b.box('tan', -11, 11, 0, h + 1, -4, 4); homes(b, t.r, top, floors, { y0: lobby, wall: i % 2 ? 'cream' : 'white', accent: 'brown', bay: 20, cap: 3, strip: [0.55, 0.66], rise: 6 });
    for (const q of t.r) { b.box('brown', q[0] - 0.3, q[2] + 0.3, top - 7, top - 5.8, q[1] - 0.3, q[3] + 0.3); }
    if (i === 2 || i === 6) sign(b, 'WESTERN SPRINGS', [-25, -24, 25, 24], SIDES[1], top - 3, 3.6, 0.5, 2);
  });
  b.at(springClub); if (!done) { shell(b, springClub.r, 0, 2, 4.5); return edgeTrees(SPRING_LAND, 18, 5, r); }
  facade(b, springClub.r, springClub.h, 3, { wall: 'white', glass: 'glass', piers: 7, pier: 0.8 }); b.box('pool', -9, 9, 13, 13.4, -18, 4); pool(b, { at: [745, 545], turn: 0 }, 14, 34); b.at({ at: [752, 600], turn: 0 }).box('clay', -8, 8, 0, 0.14, -14, 14);
  return [...edgeTrees(SPRING_LAND, 7, 8, r), ...circle([747, 555], 17, 12, 28).map(p => [...p, 5 + r() * 3])];
}

// ---- Nova by Raghava ----
const NOVA = { h: 220.8, floors: 62, roof: 206, lobby: 8 };
const novaTowers = [{ name: 'Tower A', at: [336, 959], turn: 0, r: [[-30, -36, -16, -13], [-30, -11, -16, 12], [-30, 14, -16, 36], [-10, -34, 8, -16], [10, -34, 31, -16], [15, -14, 31, 1], [-14, 1, -2, 24]] },
  { name: 'Tower B', at: [336, 1027], turn: 180, r: [[-31, -36, -17, -13], [-31, -11, -17, 12], [-31, 14, -17, 36], [-10, -34, 8, -16], [10, -34, 30, -16], [15, -14, 30, 1], [-14, 1, -2, 24]] }]; // the same plan turned half round
const novaCore = [[-16, -26, -12, 20], [-16, -16, 15, -10]], novaClub = { of: 'nova', at: [309, 1097], turn: 8, r: mid(44, 20), h: 12 }; // GUESS height
const NOVA_LAND = [[279, 920], [388, 907], [393, 1086], [345, 1096], [322, 1112], [284, 1108], [286, 1040], [280, 980]];
function buildNova(b, done, r) { // two white towers of 62 floors, joined at the top by a crown of bridges
  const { h, floors, roof, lobby } = NOVA; b.at().flat(done ? 'lawn' : 'soil', NOVA_LAND, 0.05);
  if (!done) { b.at(novaTowers[1]); raft(b, [[-31, -36, 31, -16]]); crane(b, 0, 6, 46, 32); b.at().flat('raw', [[305, 935], [365, 930], [368, 985], [325, 990]], 0.09); digger(b, 330, 950, 20); digger(b, 350, 975, 160); tipper(b, 312, 965, 70); tipper(b, 372, 940, 100); return edgeTrees(NOVA_LAND, 15, 5, r); }
  for (const t of novaTowers) {
    b.at(t); for (const q of novaCore) b.box('slate', q[0], q[2], 0, roof + 2, q[1], q[3]);
    homes(b, t.r, roof, floors, { y0: lobby, wall: 'white', accent: 'gold', bay: 20, cap: 4, strip: [0.52, 0.56], rise: 6 });
    for (const q of t.r) for (const y of [0.33, 0.66]) b.box('cream', q[0] - 1.9, q[2] + 1.9, roof * y, roof * y + 1.4, q[1] - 1.9, q[3] + 1.9); // belts
  }
  const crown = [304, 921, 369, 1065], [x0, z0, x1, z1] = crown; b.at(); // the crown: ring beams on tall piers, with bridges over the gaps
  for (const y of [roof + 6, h - 2]) { for (const u of [x0, x1 - 13]) b.box(y > roof + 7 ? 'white' : 'glass', u, u + 13, y, y + (y > roof + 7 ? 2 : 5), z0, z1); for (const v of [z0, z1 - 13]) b.box(y > roof + 7 ? 'white' : 'glass', x0, x1, y, y + (y > roof + 7 ? 2 : 5), v, v + 13); }
  for (const u of [x0, x1 - 13]) b.box('white', u - 0.4, u + 13.4, roof + 4.6, roof + 6, z0 - 0.4, z1 + 0.4); for (const v of [z0, z1 - 13]) b.box('white', x0 - 0.4, x1 + 0.4, roof + 4.6, roof + 6, v - 0.4, v + 13.4);
  for (let v = z0; v < z1; v += 11.9) for (const u of [x0, x1 - 1.2]) b.box('white', u, u + 1.2, roof, h - 2, v, v + 1.2); for (let u = x0; u < x1; u += 10.6) for (const v of [z0, z1 - 1.2]) b.box('white', u, u + 1.2, roof, h - 2, v, v + 1.2);
  sign(b, 'NOVA', crown, SIDES[3], h - 5, 6, 0.5, 0.6); sign(b, 'NOVA', crown, SIDES[1], h - 5, 6, 0.5, 0.6); sign(b, 'NOVA', crown, SIDES[0], h - 5, 6, 0.5, 0.6);
  b.at(novaClub); facade(b, novaClub.r, novaClub.h, 3, { wall: 'white', glass: 'glass', piers: 7, pier: 0.8 }); pool(b, { at: [372, 1035], turn: 0 }, 9, 40); return edgeTrees(NOVA_LAND, 7, 8, r);
}

// ---- cards ----
const signs = { virtusa: '#ffffff', Honeywell: '#d8232a', SATTVA: '#3a2c1e', PRESTIGE: '#8a6a24', TERRAZA: '#f3e6cf', MEDICOVER: '#ffffff', WEAVE: '#ffffff', LOFT: '#f3e6cf', VENSA: '#d8232a', KALYANI: '#ffffff', HILLCREST: '#6a4a38', PALMA: '#5a6067', 'WESTERN SPRINGS': '#1f5c56', NOVA: '#8a6a24' };
const row = (h, floors, ...rest) => [['Height', h, 1], ['Floors', floors], ...rest];
const cards = {
  virtusa: { name: 'Virtusa Hyderabad campus', rows: () => row(VIRTUSA_H, 'about 7', ['Type', 'office']) },
  honeywell: { name: 'Honeywell Hyderabad', rows: () => row(HONEYWELL_H, 'about 6', ['Type', 'office']) },
  sattva: { name: 'Sattva Knowledge Capital', rows: () => row(SATTVA_H, 'about 16', ['Blocks', '3, about 3.6 million sq ft'], ['Built', '2019'], ['Type', 'office']) },
  prestige: { name: 'Prestige High Fields', rows: () => row(HIGH.h, 'about 34', ['Towers', '10'], ['Homes', '2,240'], ['Status', 'Complete'], ['Type', 'apartments']) },
  prestigeclub: { name: 'Prestige High Fields clubhouse', rows: () => [['Height', highClub[0].h, 1], ['Type', 'clubhouse']] },
  isle: { name: 'Myscape Isle of Sky', rows: () => row(ISLE.h, '28, with one home on each', ['Homes', '28'], ['Built', '2021'], ['Type', 'apartments']) },
  otomo: { name: 'Myscape Otomo', rows: () => row(OTOMO.h, '25', ['Homes', '46, 2 a floor'], ['Status', 'Complete or in its last months of work'], ['Type', 'apartments']) },
  terraza: { name: 'Myscape Terraza', rows: () => row(TERRAZA_H, 'Ground + 19', ['Towers', '2, one on each side of Myscape Road'], ['South tower', 'Medicover Hospital'], ['Type', 'office']) },
  medicover: { name: 'Medicover Hospital', rows: () => [['Height', TERRAZA_H], ['Floors', '24 to 25'], ['Beds', '550'], ['Opened', 'early 2026'], ['Building', 'Myscape Terraza, south tower'], ['Type', 'hospital']] },
  weave: { name: 'Myscape Weave', rows: () => row(WEAVE.h, 'about 9', ['Status', 'Complete'], ['Type', 'office']) },
  myloft: { name: 'Myscape Loft', rows: () => row(LOFT.h, '20', ['Homes', '36'], ['Built', '2023'], ['Type', 'apartments']) },
  mea: { name: 'Myscape Mea', rows: () => row(34, 'about 10', ['Type', 'apartments']) },
  next: { name: 'Building beside Myscape Terraza', rows: () => [['Height', 60, 1], ['Status', 'Under construction in satellite images']] },
  vensa: { name: 'Vensa One', rows: s => [status(s, 'Concrete frame at full height, facade to come'), ['Height', VENSA.h], ['Floors', 'Ground + 28'], ['Offices', 'about 550,000 sq ft'], ['Type', 'office']] },
  two: { name: 'Myscape Two One Two', rows: s => [status(s, 'Digging, going by the August 2026 progress video'), [s === 'now' ? 'Planned height' : 'Height', TWO.h], ['Floors', '54'], ['Homes', '49, one a floor'], ['Ready', '2030'], ['Type', 'apartments']] },
  kalyani: { name: 'Kalyani Trident Tech Park', rows: () => row(KALYANI.h, 'Ground + 21', ['Offices', 'about 1.5 million sq ft'], ['Built', '2022'], ['Type', 'office']) },
  pacifica: { name: 'Pacifica Hillcrest', rows: (s, tower) => { const t = HILLS.find(q => q.name === tower); return [status(s, !t ? 'Phase 1 complete, phase 2 being finished' : t.phase === 1 ? 'Phase 1, complete' : 'Phase 2, at full height and being finished'), ...row(PACIFICA.h, 'Ground + 21', ['Towers', '10'], ['Phase 2 ready', 'December 2027'], ['Type', 'apartments'])]; } },
  palma: { name: 'Myscape Palma', rows: s => [status(s, 'Under construction, at basement level'), [s === 'now' ? 'Planned height' : 'Height', PALMA.h, 1], ['Floors', 'Ground + 33'], ['Towers', '2'], ['Ready', '2029 to 2030'], ['Type', 'apartments']] },
  springs: { name: 'Western Springs', rows: s => [status(s, 'All seven towers at full height, about 90% complete'), ...row(SPRINGS.h, 'Stilt + 36', ['Towers', '7, with 6 flats a floor'], ['Homes', '1,491'], ['Ready', '2027 to 2028'], ['Type', 'apartments'])] },
  nova: { name: 'Nova by Raghava', rows: s => [status(s, 'Under construction, at basement level'), [s === 'now' ? 'Planned height' : 'Height', NOVA.h], ['Floors', '62 to 65, sources differ'], ['Towers', '2, joined at the top'], ['Homes', 'about 1,440'], ['Ready', '2030 to 2032'], ['Type', 'apartments']] },
};
const more = { cards, signs };
const both = ['now', 'done'];

export const OFFICES = make('fd-offices', { ...more, centre: [130, -545], reach: 340, replaces: '440c60ce-d861-4d42-87c3-011bbd80b07d 09c347b1-9769-4803-a1e2-fc9f2cdb4542 54047534-32a0-4e5c-9cfc-87cf6dbfd423 5c2ba52a-edbc-4358-b031-ef5955f2b2b0 ced7f1a5-96b5-4056-9e79-be0475fc2e82 d877ef27-86d1-4c3a-ac6e-81f040f66f2e',
  blocks: () => [...solids('virtusa', VIRTUSA, VIRTUSA_H), ...solids('honeywell', [HONEYWELL], HONEYWELL_H), ...solids('sattva', SATTVA, SATTVA_H)],
  draw: (b, done, r) => { buildVirtusa(b); buildHoneywell(b); return buildSattva(b, r); } });
export const HIGH_FIELDS = make('fd-prestige', { ...more, centre: [-325, -98], reach: 250, replaces: '9509946a-ba50-490e-9a6a-775bbaf0e1d2 2c8d3281-43d5-4893-b093-2cab6953fcf3 c83b138e-e07a-450c-b5a2-3e6a50be0c60 5b44fd53-cbd8-42fc-b2e2-881a136ed885 aed396e2-d94b-4176-8a17-1e44d9cebc27 0ac56bc4-0290-4c56-afe0-447e0ccc47e8 34b915f8-9712-42e0-8f94-0d2bed163907 b794ecdd-ce38-4da1-adf3-864822d75c95 8b9c7806-9fab-4563-addd-6962e48647c7 5bbb81e0-5b4b-4a75-bb3b-058eb2a4d07d d66c2fc6-be32-4b67-aa7e-d0501e5187da 20d5844e-d20c-4803-9dad-62ae5543568b 10bd470d-c62a-4f82-9a70-d97ed6805955',
  blocks: () => [...solids('prestige', PRESTIGE, HIGH.h), ...highClub], draw: (b, done, r) => buildPrestige(b, r) });
export const MYSCAPE = make('fd-myscape', { ...more, centre: [-775, 120], reach: 210, replaces: '3a2faf45-b74f-45dd-9c40-d19019ec2961 75b1abfe-6fdb-46b9-b698-f8f5e2b46d6d 51493a44-0b67-4223-b477-2f776caafc69 0b1bed72-7410-4002-80c0-4a6edfdf89e2 b75f5c9d-dab3-4d9e-a6a3-c84eaaf6c18a 4ae97dc2-45d9-4866-bdf5-3049bb06d9b0 94827331-52da-403e-b6c2-2bc3d0ae4056 f80afb6b-5005-4ffe-a732-9423ac7e3946 91e140a0-e5e9-4020-a5d9-3cdfa88a6759 ee08d234-3c98-44f4-9305-ee58815dd536 9416d675-3886-4525-8e31-658b02316d58 a4b09e02-9580-4b3d-9e74-0f64af5b92b7 31e90e94-61be-4888-8506-0f9650c6ce79 8fb5c5e5-4177-411f-a7c8-7dba9366c7c7 b2886a31-62af-4de6-babb-02e193110396 bf467820-7367-450a-8ec8-be7269039938 e0f7d2fe-0eea-417d-bca8-e120a48ad08a 8598aa67-12a6-4698-a280-8962d5fe817b fcd9e95b-50fe-4359-80f2-a2d847c7ce57 0dcefffd-ab9a-4255-87bc-d02fd7b03377 acf6ac47-700a-44b9-9984-88634f38c372 15858536-3eaa-4b85-8ef3-1749a527962e b081c441-317a-4cf1-b428-177047f8299a c7e27dd4-be6a-410b-a7f8-e1218909a72e 976da449-abac-4d87-8bdf-aa922aaa7dbb fbd6a6cb-7826-4aa2-b500-f7b6a1d0e154 c3f50813-fc10-4b63-a69d-74db780b96ed 5f7e06a5-7712-4900-8848-9a88cb9d1cb8 30182d3c-405a-4110-b6f4-5541a5da9d92 e5e79991-4039-459a-9462-696157622c70 32192fbe-717a-4f7a-a912-29ff8d069872',
  blocks: () => [...solids('isle', [ISLE], ISLE.h), ...solids('otomo', [OTOMO], OTOMO.h), ...solids('terraza', [TERRAZA[0]], TERRAZA_H), ...solids('medicover', [{ ...TERRAZA[1], name: '' }], TERRAZA_H), ...solids('weave', [WEAVE], WEAVE.h), ...solids('myloft', [LOFT], LOFT.h), ...solids('mea', [MEA], 34), ...solids('next', [NEXT], 60)],
  draw: (b, done, r) => buildMyscape(b, r) });
export const CENTRE = make('fd-centre', { ...more, centre: [60, 325], reach: 370, states: both, stateNames: ['Now', 'Vensa and Two One Two finished'], replaces: 'd7ecc315-2423-4b10-bc40-18a8494f2eb8 1e880b0d-8981-486d-98eb-e74bb26457bd acc3eac3-5ec7-4e12-8820-33058c02e4b4 8708acf9-15a9-4d29-aa35-6dfd6c9fe9dd 39ef97a1-edbf-4c2e-8ad3-17d1d6361d5d 34b16f70-fcc5-45bb-960e-f397e5123163 f335b69a-3055-4e71-8979-5ca699e97553 d5dba1fb-1b0d-4afe-b88c-08ffa507480e af6a4b21-1ee3-475b-91d0-031bd208ad5b',
  blocks: s => [...vensa(s), ...solids('two', [TWO], s === 'done' ? TWO.h : 3), ...solids('kalyani', [KALYANI], KALYANI.h)], draw: (b, done, r) => [...buildVensa(b, done), ...buildTwo(b, done, r), ...buildKalyani(b, r)] });
export const HILLSIDE = make('fd-hillside', { ...more, centre: [-545, 655], reach: 250, states: both, stateNames: ['Now', 'All towers finished'], replaces: '84e61f5f-4512-4245-8081-bff37c0d20ba eacb42da-800b-4ede-990d-4f1c44d137b3 e45fa868-20ea-400b-bc6d-a8bd9a47ba22 2b532802-6dd4-48b6-a546-767c8ad38141 e71cc80f-1865-4a71-b6c2-93ea571fe0a8 4aea7306-3c9b-4fca-b082-11a81bc49f44 7cc1bfa9-816f-4213-90fb-d9f7ce72019f 1edebb2f-d2d6-4144-85b1-98f39dc5fbf5 35c10827-5fc1-40e5-8378-a4e06c267e51 56abc942-4a79-4b42-bc16-33bd5134b2b1 9c103482-9f7e-41ed-a14d-b703a00f55cb 221fb681-6136-4b4e-b03f-b8571e3d0680 fb144886-d1bc-4f18-b00f-6e22f3d45737 7a0aeec8-a044-4a8f-9e3a-eb4d89c7ad11 de6374d5-67f2-4594-8d39-57b263ad8e86 9afc7cb1-2f86-4ac6-a07a-d0e91d9e667a e20a2377-402d-4180-8742-03883bdb49fd 2ca51fa2-1112-45a9-84bc-539fd187366c 7c1e4a82-e729-4e8c-bdae-c3829fda429c 01f3c074-d0bb-4700-8bd8-c42aa8be419e 3579da55-d6bd-42fc-9c95-e6d2290aac9c 88c97cf7-7adb-4ca1-8c41-c75dcfea0526 ac6e8518-0f05-4f74-9f2a-b8de71d9bc25 dd298ad0-71b0-4e7f-b295-e80e55ddecce 27861faf-3376-4b05-89d9-412738e8b551 e0ff726b-d163-46ca-8e15-97f9fb63eee7 42668744-3459-443c-9f24-ea69e842a004 9af2f4e5-080d-411d-933f-b37baea510f8 3bcdeee6-2a03-4969-a47c-85782428f38d 2f9c740f-d4e4-4062-9701-2e7d0ea09aaf 43ddaf06-a1e1-4960-82cd-0c36e9de3746 c07be626-a3d6-4e65-b2cc-6a8aef4b5926 8e2b28e7-b4a3-476d-ba5f-46c21b7958db 8a4f816a-756c-434d-927f-d2d961e3bf89 06145134-dd12-45d1-b368-e0b748c5f6ae 254a1539-2e7f-4059-b8bb-bbc3bd6d6cdb c84eae6d-5ea0-440f-bbbf-b9bea19ddb3f 31d9aead-1fa4-4a73-bd7c-92b9a581e104 98dad425-c55d-4ac2-b9a5-2a81598eba40 5dd5148c-0626-4cbf-b380-1608e14b6501 1fe8eeae-12d4-449c-8577-1f9c0bd52d15 6d13f6f3-282c-4e05-af2d-70e2fd0b50f8 c4f5bdc9-fe41-4a26-b576-2e1c2e832cc2 d24af5c4-b84f-47ad-b22c-569559dd9486 eaca65a0-abdd-4780-bc9d-34f8ba47d49a 6065a2d4-fdf4-4569-8881-68275695fd87 06cca91e-6578-4b29-8c61-c670c4cacf92 c1961210-6999-41b2-8015-e539e573a238 11275fb0-6fec-4757-91b8-d2225c0ce326 770fb888-7662-40f7-85ec-be483d058b95 33c416c0-df68-4483-a3c8-2911f103e5f0 40d70f38-6319-45e5-b0a5-89ade3eef6be 46fb852a-0964-4330-975c-3dca5ec8d329 09148b23-5015-43e2-ab3b-6f78ff634365 2d6ddaa3-c77c-45c9-b547-d7a3a2d66a6d 20951b86-ed6e-4a45-8a47-044867668589 748831e2-eb4c-4211-afdc-626f8880fafb f7dbff3e-05f6-4386-a000-4554f96c67e3 fb28ad0a-a0aa-4aef-98da-a74b533aea5f a929c5ba-60e7-4aa3-a695-8d0ecc3b3b60 737c356e-63d4-4714-b869-b5331a4130f6 990cc47f-18e8-40cb-8d20-630bf1f85ff9 ae97bb9b-9cbe-4dcc-bffb-364b29ef361c 7ee9d62a-87d2-4940-aa9f-12b86345cb35 e6ef4d2f-6ff0-4928-a1ce-fb573ada959a 122edd32-b541-43ef-9682-ae536ac0fb14 287e9544-ba1f-4976-8855-e5f0194628cb c6c8e31e-1d1d-4a8d-b591-c209fb191ef6 a00fd03f-98c5-4c92-9515-bc625442065e b29a35e0-58df-4d87-8e1c-aaca1b915fbb 79be53ba-038b-4b56-8347-d6874aad7bb4 fadbb6ab-0c22-4267-9654-07cd0bbeda5c 3b9f0e48-7b1a-4c5a-8b2e-6996d01e1ab9 c56f6512-273b-419c-8922-6784ea01776e febf64fa-f3f7-44cb-ae4d-ddfe4962cbdc 9cbfe80a-8860-4eae-a448-a10511e4d036 eb150ef8-16b0-4cd6-8f5d-ff822c8a406f 12a93704-bad4-4450-a245-6c512d964db6 14808e30-a50c-4bd8-bb8a-577b77dceef1 91fc193e-17a4-4ab4-95f5-6a7967fa9168 350359e3-8b8d-4022-8d3e-463f3630d97d 3db97639-7545-485f-ae8e-0eeedefe5190 0d807e5f-21dc-4b8c-b493-6d6b46976e1d b104e7e1-c475-43f9-9bcb-ac3cb1f2f229 8d578fc5-7cf2-4ae0-b796-45dc8eded029 95b5a462-d76c-4ca3-96ec-b88b7ed72fa5 c5d635da-8adc-425c-9019-b7ed2f2669af 99620f34-475a-484f-9109-1ec8e239beae 59ee70c4-f2d8-4112-a1f3-1bf834dfee96 18fbc401-8fa9-411c-8506-436303a65d9d e50cf6c6-532b-4847-a6b9-21ff6d365fa3 83f39434-ca83-47ff-82c8-f094f8b560fc 26b78cd9-badf-4c23-ad20-9f45e7d9682f 801b78bb-7027-464b-bd9d-f33c1a4a1b0e 6f05319e-4726-4892-8e99-82a5776dde39 985722fe-bcef-4fd9-b4f1-fbaa7ffd9151 618179bd-d82f-4881-917a-0dcf6aac1ed4 aea6ddad-fe81-4c30-822f-9c1eb456fabc 17c5f16c-e17d-4720-a47e-c489289f16c2',
  blocks: s => [...solids('pacifica', HILLS, PACIFICA.h), hillClub, ...solids('palma', palmaTowers, s === 'done' ? PALMA.h : 3), ...s === 'done' ? [palmaClub] : []], draw: (b, done, r) => [...buildPacifica(b, done, r), ...buildPalma(b, done, r)] });
export const WESTERN = make('fd-springs', { ...more, centre: [737, 520], reach: 230, states: both, stateNames: ['Now', 'All towers finished'], replaces: 'c39c2de8-a29d-4c61-8623-47473a50cbf8 2b9d061e-378e-4f91-b77c-c4aa2fa66308 05c87cf8-bda8-461e-b92d-e4f2c833eb8d 4000aa06-42f0-48da-9f3c-2455ff8fc6ca 0518aa96-7bd9-4846-9385-b94ae58de95b fbf382c4-23ae-4a7f-ae59-157218dbbcc8 bb087d6e-327b-4620-8bc0-d1714c65c32b 84ac26f5-bfe8-46cb-a811-e32ba6d0e669 7484880e-0936-4ea4-a0f7-72924f269baf 480a0c16-5dc1-4802-b3da-029b6c40b22d 61e37b69-139f-436a-95b0-9b2e20b7ac7f 9316d599-ea5d-4e16-83bc-d294f9cfaf30 c1eb3fe1-9efa-4d47-97cd-81819d01854f fa316897-15a1-4711-a6a7-3feb59732fc3 d295d910-4c04-4779-8423-70fb1ebe49b5 2598e4b3-d40e-411e-a00e-0a427d203e2b fa06120b-c986-44d3-9eec-a3140ae23fce',
  blocks: s => [...solids('springs', springs, SPRINGS.h), { ...springClub, h: s === 'done' ? springClub.h : 9 }], draw: buildSprings });
export const NOVA_SITE = make('fd-nova', { ...more, centre: [336, 1000], reach: 230, states: both, stateNames: ['Now', 'When finished'], replaces: '2efb075f-ac62-4a8c-b1a4-ca99fc1dc558 ea09c084-0111-45b5-b00e-59648d50a564 08314c01-a7ad-49c4-b522-dedd2cbcf84b 354a407f-cd10-47eb-b99f-e7172e4185c2 df980855-9123-43b4-818b-63c66285f97f 32e83fe5-4c35-4024-9883-eb361abac77e e515999a-661b-48e3-b85b-cdd25ec8ea4a add96707-13be-41fe-9c70-229d620b9aaa f5929206-9691-4151-8834-8cb9a8d57d1c 85f69936-77f4-42bf-a732-48e7e1dd6434 e56a99c6-04c5-4e79-a3fa-16e3ac93ff33 b117079a-ba35-4f81-a081-d5ef8d676998 3c9b954f-e5fd-447c-8b4c-b4b6ef6f6ea3 61369877-3d37-437e-9a75-6ce3c7fcf425 60ec14f3-0297-4f8a-8e98-b9ead15aa4ae b6aa1e59-7da1-427b-91cc-7bc87f85c88f a8e6620e-3eaf-495f-82b6-141a32863678 1c97c396-e9c2-42b0-a8fa-a6596b1c252d 81d133f6-37dc-497a-a7cd-270047921363 6ada6ed4-943c-4bcd-a1f8-f61092d42354 01973d04-9c7a-41b2-9358-525d4049f5b6 45d208fe-a5af-4209-bfd5-d5ec9ef52864 040784d1-af8e-435e-a52d-181fdf572427 04185ee1-d1cf-495c-8144-50de06490582 c2f70084-d9db-4d12-8020-01dac24f4d62 3eb4aa09-a71a-4880-89e7-c01ab18e82de 4b3d46ad-1075-4d17-b160-7de7b85d7e4f',
  blocks: s => [...solids('nova', novaTowers, s === 'done' ? NOVA.h : 3), ...s === 'done' ? [novaClub] : []], draw: buildNova });

// For the menu: name, building, model, zoom and bearing
export const MORE_PLACES = [['Virtusa', 'virtusa', OFFICES, 17.3, 30], ['Honeywell', 'honeywell', OFFICES, 17.6, -20], ['Sattva Knowledge Capital', 'sattva', OFFICES, 17, -40], ['Prestige High Fields', 'prestige', HIGH_FIELDS, 16.3, 60],
  ['Myscape Isle of Sky', 'isle', MYSCAPE, 17.2, 20], ['Myscape Otomo', 'otomo', MYSCAPE, 17.2, 20], ['Myscape Terraza', 'terraza', MYSCAPE, 17, -60], ['Medicover Hospital', 'medicover', MYSCAPE, 17.2, 120], ['Myscape Weave', 'weave', MYSCAPE, 17.4, -30], ['Myscape Loft', 'myloft', MYSCAPE, 17.4, -20],
  ['Vensa One', 'vensa', CENTRE, 17, -20], ['Myscape Two One Two', 'two', CENTRE, 16.5, 60], ['Kalyani Trident Tech Park', 'kalyani', CENTRE, 17, -30], ['Pacifica Hillcrest', 'pacifica', HILLSIDE, 16.5, 30], ['Myscape Palma', 'palma', HILLSIDE, 16.7, 60],
  ['Western Springs', 'springs', WESTERN, 16.4, 20], ['Nova by Raghava', 'nova', NOVA_SITE, 16.3, -40]];
