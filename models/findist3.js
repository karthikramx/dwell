// A third set for the Financial District: homes, offices, hospitals and a hotel, in ten models that follow findist.js and findist2.js.
// Footprints are measured on satellite images and mapped outlines, looks are by eye from photos and the builders' renders.
// Anything marked GUESS is an estimate, mostly heights worked out from the number of floors.
import { SIDES, crane, flush, shell, slabs, turned } from './kit.js';
import { balconies, circle, edgeTrees, facade, make, mid, pool, sign, status } from './findist.js';
import { digger, grown, homes, joined, lengthOf, raft, solids, tipper } from './findist2.js';

const both = ['now', 'done'];
const spots = (points, h, r) => points.map(p => [...p, h * (0.8 + r() * 0.4)]);

const LAND = { // plots
  olympus: [[566, -662], [622, -664], [722, -652], [736, -560], [650, -546], [556, -578]],
  elan: [[1228, 512], [1392, 528], [1394, 548], [1352, 602], [1304, 642], [1212, 634]],
  mirai: [[-906, -112], [-836, -112], [-832, -24], [-908, -30]],
  edition: [[634, 202], [662, 194], [699, 228], [683, 254], [637, 232]],
  kairos: [[266, -243], [300, -203], [361, -137], [367, -80], [352, -70], [224, -163]],
  bryant: [[-181, 170], [-363, 123], [-129, -232], [14, -174]], // the outline drawn from the approval filings, on rezy.in
  b2: [[222, 434], [201, 480], [216, 545], [246, 582], [290, 652], [345, 608], [442, 542], [452, 520], [380, 492], [300, 454]],
  vacant: [[17, 166], [47, 181], [24, 258], [-17, 234]],
};

// ---- Microsoft ----
// Mapped outlines give Building 4 five floors; the photos show about eight on Building 3. GUESS: the other floors, and all heights
const MICROSOFT = {
  'Building 1': { h: 24, floors: 5, slabs: [[5, -2028, 13, 130, 33], [47, -2073, 28, 48, 32]], link: [22, -2052, 28, 16, 34] },
  'Building 2': { h: 24, floors: 5, slabs: [[-30, -1977, 27, 98, 31], [-58, -1911, 12, 130, 33]], link: [-34, -1944, 20, 30, 44] },
  'Building 3': { h: 36, floors: 8, slabs: [[-241, -1751, 27, 88, 33], [-287, -1711, 27, 76, 33]], link: [-264, -1731, 27, 44, 16] },
  'Building 4': { h: 23, floors: 5, slabs: [[76, -2196, 3, 154, 31], [47, -2117, 28, 148, 33]], link: [112, -2150, 28, 24, 56] },
};
const place = ([x, z, turn, w, d]) => ({ at: [x, z], turn, r: mid(w, d) });
const carPark = { of: 'microsoft-Car park', at: [-150, -1712], turn: 26, r: mid(46, 128), h: 13 }; // GUESS height
const microsoft = [...Object.entries(MICROSOFT).flatMap(([name, { h, slabs: list, link }]) => [...list.map(s => ({ of: `microsoft-${name}`, ...place(s), h })), { of: `microsoft-${name}`, ...place(link), h: h - 7 }]), carPark];
function buildMicrosoft(b, r) { // long glass slabs between sandstone end walls, under a thin roof that sticks out, with a glass hall between each pair
  const trees = [];
  for (const { h, floors, slabs: list, link } of Object.values(MICROSOFT)) {
    const hall = place(link); b.at(hall); b.box('teal', hall.r[0], hall.r[2], 0, h - 8, hall.r[1], hall.r[3]); slabs(b, 'pearl', hall.r, 1, floors - 1, 0, (h - 8) / (floors - 1), 0.4, flush(0.2)); b.box('pearl', hall.r[0] - 0.5, hall.r[2] + 0.5, h - 8, h - 7, hall.r[1] - 0.5, hall.r[3] + 0.5);
    list.forEach((s, i) => {
      const p = place(s), f = p.r, [x0, z0, x1, z1] = f, step = h / floors; b.at(p);
      b.box('teal', x0 + 1, x1 - 1, 0, h, z0 + 0.4, z1 - 0.4); slabs(b, 'pearl', f, 1, floors, 0, step, 0.5, flush(0.1));
      for (let k = 1; k < floors; k++) for (const side of [SIDES[1], SIDES[3]]) b.against('blue', f, side, 0.02, 0.98, -0.3, 0.05, k * step - step * 0.42, k * step - 0.5);
      for (const [a, c] of [[x0 - 0.6, x0 + 13], [x1 - 13, x1 + 0.6]]) for (const v of [z0 - 0.8, z1 - 1]) b.box('sand', a, c, 0, h + 2.4, v, v + 1.8); // stone at the corners
      for (const x of [x0 - 0.8, x1 - 0.8]) { b.box('sand', x, x + 1.6, 0, h + 2.4, z0 - 0.8, -3); b.box('sand', x, x + 1.6, 0, h + 2.4, 3, z1 + 0.8); }
      for (let u = x0 + 18; u < x1 - 14; u += 9) for (const v of [z0 - 1.4, z1]) b.box('pearl', u, u + 0.5, 0, h + 2.4, v, v + 1.4); // fins
      b.box('white', x0 - 3, x1 + 3, h + 2.4, h + 3.2, z0 - 4, z1 + 4); b.box('grey', x0 + 16, x1 - 16, h + 3.2, h + 6.2, -7, 5);
      for (let u = x0 + 6; u < x0 + 14; u += 4) b.box('pad', u, u + 3, h + 3.2, h + 5, -6, 6);
      sign(b, 'Microsoft', [x0, z0 - 0.4, x1 + 0.8, z1 + 0.4], SIDES[0], h - 3.4, 3.4, 0.5, 0.2); if (i) sign(b, 'Microsoft', grown(f, 0.8), SIDES[1], h - 3.4, 3.4, 0.91, 0.3);
      const put = turned(p); for (let u = x0; u < x1; u += 11) for (const v of [z0 - 9, z1 + 9]) if (r() < 0.6) trees.push([...put(u + r() * 5, v), 6 + r() * 4]);
    });
  }
  const [x0, z0, x1, z1] = carPark.r; b.at(carPark); for (let i = 0; i < 4; i++) { b.box('rawDark', x0 + 1, x1 - 1, i * 3.2, i * 3.2 + 2.2, z0 + 1, z1 - 1); b.box('pearl', x0, x1, i * 3.2 + 2.2, i * 3.2 + 3.2, z0, z1); }
  for (let v = z0 + 2; v < z1 - 4; v += 6) b.box('dark', x0 + 1, x1 - 1, 15, 15.4, v, v + 5); for (const u of [x0 + 2, 0, x1 - 3]) for (let v = z0 + 4; v < z1; v += 20) b.box('grey', u, u + 0.6, 12.8, 15, v, v + 0.6); // solar roof
  return trees.filter(([x, z]) => !microsoft.some(k => { const c = Math.cos(k.turn * Math.PI / 180), s = Math.sin(k.turn * Math.PI / 180), u = (x - k.at[0]) * c + (z - k.at[1]) * s, v = (z - k.at[1]) * c - (x - k.at[0]) * s; return u > k.r[0] - 4 && u < k.r[2] + 4 && v > k.r[1] - 4 && v < k.r[3] + 4; }));
}

// ---- ICICI Bank Towers and the Sheraton ----
const ICICI = { at: [-737, -1028], turn: 31.5, h: 68, floors: 16, base: 20 }; // the map data gives 16 floors. GUESS height
const iciciWings = [[-136, -31, -57, 31], [-38, -31, 39, 31], [58, -31, 136, 31]], iciciLinks = [[-57, -20, -38, 25], [39, -20, 58, 25]];
const SHERATON = { at: [-687, -877], turn: 30, h: 50, floors: 13, base: 9 }; // 13 floors. GUESS height
const sheratonParts = [[-62, -17, 40, -2], [-62, 7, 40, 17], [-62, -2, -40, 7], [24, -2, 40, 7]], sheratonFront = [40, -15, 62, 15], sheratonTall = [44, -18, 52, 10];
function buildIcici(b, r) { // blue glass boxes on a white stone base, each with a square hole in its long sides
  const { h, floors, base } = ICICI, step = h / floors; b.at(ICICI);
  for (const f of iciciLinks) { b.box('window', f[0], f[2], 0, h - 9, f[1], f[3]); slabs(b, 'pearl', f, 1, floors - 2, 0, step, 0.5, flush(0.1)); }
  iciciWings.forEach((f, i) => {
    const [x0, z0, x1, z1] = f, k = grown(f, -1.5); facade(b, k, base, 5, { wall: 'white', glass: 'window', piers: 5, pier: 2.4, sill: 0.45 });
    b.box('blue', x0, x1, base, h, z0, z1); slabs(b, 'azure', f, 6, floors, 0, step, 0.7, flush(0.12)); b.box('white', x0 - 0.3, x1 + 0.3, base - 0.6, base + 0.4, z0 - 0.3, z1 + 0.3); b.box('blue', x0, x1, h, h + 3, z0, z0 + 0.8); b.box('blue', x0, x1, h, h + 3, z1 - 0.8, z1); for (const u of [x0, x1 - 0.8]) b.box('blue', u, u + 0.8, h, h + 3, z0, z1);
    for (const s of [SIDES[1], SIDES[3]]) { b.against('azure', f, s, 0.4, 0.68, 0, 0.9, 32, 53); b.against('dark', f, s, 0.42, 0.66, 0.9, 1, 33.4, 51.6); for (const t of [0.5, 0.58]) b.against('gold', f, s, t, t + 0.012, 1, 1.1, 33.4, 51.6); } // the framed openings
    if (i !== 1) for (const s of [SIDES[i ? 0 : 2]]) { b.against('azure', f, s, 0.36, 0.64, 0, 0.9, 32, 53); b.against('dark', f, s, 0.39, 0.61, 0.9, 1, 33.4, 51.6); }
    b.box('dark', x0 + 18, x0 + 58, h + 1.4, h + 2, -14, 8); b.box('pearl', x0 + 6, x1 - 6, h, h + 2.6, 12, 24); for (let u = x0 + 8; u < x1 - 9; u += 9) b.box('grey', u, u + 6, h, h + 3.4, -26, -19); // solar panels and plant
    sign(b, 'ICICI Bank', f, SIDES[3], h - 6, 7, 0.64, 0.5); sign(b, 'ICICI Bank', f, SIDES[1], h - 6, 7, 0.36, 0.5);
  });
  sign(b, 'ICICI Bank', iciciWings[2], SIDES[0], h - 5, 6.4, 0.5, 0.5);
  const put = turned(ICICI); return [-128, -112, -96, -80, -64, -48, -32, -16, 0, 16, 32, 48, 64, 80, 96, 112, 128].flatMap(u => [[...put(u, 40), 5 + r() * 3], [...put(u + 6, -42), 6 + r() * 3]]);
}
function buildSheraton(b, r) { // a long terracotta slab round a narrow court, a pale tall fin, and a glazed front on ISB Road
  const { h, floors, base } = SHERATON, step = (h - base) / (floors - 2); b.at(SHERATON);
  for (const f of sheratonParts) {
    b.box('window', f[0] + 0.5, f[2] - 0.5, base, h - 0.2, f[1] + 0.5, f[3] - 0.5); slabs(b, 'terracotta', f, 0, floors - 2, base, step, step * 0.42, flush(0.1)); b.box('terracotta', f[0], f[2], h, h + 1.4, f[1], f[3]);
    for (const s of SIDES) { if (joined(sheratonParts, f, s)) continue; const n = Math.max(2, Math.round(lengthOf(f, s) / 3.9)); for (let k = 0; k <= n; k++) b.against('terracotta', f, s, k / n * 0.985, k / n * 0.985 + 0.015 + 0.9 / lengthOf(f, s), -0.4, 0.2, base, h); }
  }
  facade(b, [-63, -18, 63, 18], base, 2, { wall: 'sand', glass: 'glass', piers: 8, pier: 2 }); b.box('pool', -34, -14, base + 1, base + 1.2, 0, 5);
  { const [x0, z0, x1, z1] = sheratonFront; b.box('glass', x0, x1, 0, h - 2, z0, z1); slabs(b, 'pearl', sheratonFront, 1, floors, 0, (h - 2) / floors, 0.6, flush(0.2)); b.box('pearl', x0, x1, h - 2, h - 0.6, z0 - 0.4, z1 + 0.4); for (const v of [z0, 6]) b.box('grey', x1, x1 + 1.6, 0, h + 1, v, v + 2.2); }
  { const [x0, z0, x1, z1] = sheratonTall; b.box('pearl', x0, x1, 0, h + 9, z0, z0 + 3); b.box('terracotta', x0 - 5, x0, 0, h + 6, z0, z0 + 16); b.box('pearl', x0 + 1, x1 - 2, h, h + 7, z0, z1); }
  sign(b, 'Sheraton', [40, -18, 64, 15], SIDES[0], h - 5, 4.4, 0.6, 0.4); sign(b, 'Sheraton', [-62, -18, 62, 17], SIDES[1], h - 6, 4.4, 0.75, 0.4); b.box('grey', -58, 34, h + 1.4, h + 3, -13, -6);
  const put = turned(SHERATON); return Array.from({ length: 14 }, (_, i) => [...put(-60 + i * 9, 24), 7 + r() * 3]);
}

// ---- Prestige Skytech and Continental Hospitals ----
const SKYTECH = { h: 84, floors: 19, turn: 22.5, podium: 24 }; // GUESS heights
const skyTowers = [{ name: 'south tower', at: [-515, -67], r: [mid(48, 104)] }, { name: 'north tower', at: [-451, -223], r: [mid(48, 104)] }].map(t => ({ ...t, turn: SKYTECH.turn, name: t.name.replace(' tower', '') }));
const skyPodium = { of: 'skytech', at: [-483, -145], turn: SKYTECH.turn, r: mid(52, 66), h: SKYTECH.podium };
const CONTINENTAL = { at: [-422, -384], turn: 30.3, h: 60, floors: 14, r: [mid(50, 110)] }; // the hospital says 18 floors, some of them underground. GUESS: 14 above ground, and the height
function buildSkytech(b, r) { // two deep blue glass towers with pale mesh ends, joined by a parking podium
  const { h, floors, podium } = SKYTECH, step = h / floors;
  for (const t of skyTowers) {
    const f = t.r[0], [x0, z0, x1, z1] = f; b.at(t); b.box('blue', x0, x1, 0, h, z0, z1); slabs(b, 'slate', f, 1, floors, 0, step, 0.45, flush(0.15));
    for (const s of SIDES) { const n = Math.round(lengthOf(f, s) / 4.4); for (let k = 0; k <= n; k++) b.against(s[0] === 'x' ? 'slate' : 'pearl', f, s, k / n * 0.99, k / n * 0.99 + 0.004, 0, 0.5, 0, h + 3); }
    for (const s of [SIDES[1], SIDES[3]]) { b.against('pearl', f, s, 0, 0.09, 0, 1, 0, h + 4); b.against('pearl', f, s, 0.91, 1, 0, 1, 0, h + 4); for (let i = 1; i < floors; i++) b.against('pearl', f, s, 0.09, 0.91, 0.6, 0.9, i * step - 1.5, i * step - 0.9); }
    for (const u of [x0, x1 - 0.7]) b.box('slate', u, u + 0.7, h, h + 3.4, z0, z1); b.box('pearl', -12, 8, h, h + 6, -34, 30); b.box('dark', x0 + 2, -13, h + 1, h + 1.6, -40, 38); for (let v = -40; v < 40; v += 9) b.box('pad', 11, 19, h, h + 3, v, v + 6);
    sign(b, 'PRESTIGE SKYTECH', f, t.name === 'south' ? SIDES[1] : SIDES[3], h - 4, 6.6, 0.5, 1.3); sign(b, 'PRESTIGE SKYTECH', f, SIDES[2], h - 5, 6.6, 0.4, 0.7); sign(b, 'PRESTIGE SKYTECH', f, SIDES[0], h - 5, 6.6, 0.6, 0.7);
  }
  const [x0, z0, x1, z1] = skyPodium.r; b.at(skyPodium);
  for (let i = 0; i < 7; i++) { b.box('dark', x0 + 1, x1 - 1, i * 3.4, i * 3.4 + 2.4, z0, z1); b.box(i % 2 ? 'cream' : 'brown', x0, x1, i * 3.4 + 2.4, i * 3.4 + 3.4, z0, z1); }
  b.box('lawn', x0 + 2, x1 - 2, podium, podium + 0.2, z0 + 1, z1 - 1); for (const [u, v] of [[-14, -14], [12, 8]]) { b.box('white', u - 5, u + 5, podium + 4, podium + 4.5, v - 5, v + 5); for (const a of [-4.5, 4]) for (const c of [-4.5, 4]) b.box('grey', u + a, u + a + 0.5, podium, podium + 4, v + c, v + c + 0.5); } b.box('blue', -20, -4, podium + 0.2, podium + 0.3, 8, 26);
  const put = turned(skyTowers[0]); b.at(skyTowers[0]); b.box('white', -18, 18, 5, 6, 52, 66); for (const u of [-16, 15]) b.box('white', u, u + 1, 0, 5, 63, 64); // entrance canopy
  return [-24, -12, 0, 12, 24].flatMap(u => [[...put(u, 78), 5 + r() * 3]]).concat(Array.from({ length: 16 }, (_, i) => [...put(33, -210 + i * 16), 6 + r() * 3]));
}
function buildContinental(b, r) { // brown stone corners, cream floors, and a tall green glass bay on each side
  const { h, floors } = CONTINENTAL, f = CONTINENTAL.r[0], [x0, z0, x1, z1] = f, step = h / floors; b.at(CONTINENTAL);
  facade(b, f, h, floors, { wall: 'cream', glass: 'window', piers: 4, pier: 1.3, sill: 0.46 });
  for (const s of SIDES) {
    const l = lengthOf(f, s), long = l > 60, bays = long ? [[0.3, 0.42], [0.64, 0.76]] : [[0.32, 0.68]];
    for (const [a, c] of [[0, 9 / l], [1 - 9 / l, 1]]) { b.against('terracotta', f, s, a, c, 0, 1.2, 0, h + 3); for (let i = 1; i < floors; i++) b.against('dark', f, s, a + 2.4 / l, c - 2.4 / l, 1.2, 1.3, i * step + 0.9, i * step + 2.7); }
    for (const [a, c] of bays) { b.against('teal', f, s, a, c, 0, 1.6, 5, h + 1); for (let i = 2; i <= floors; i++) b.against('pearl', f, s, a, c, 1.6, 1.75, i * step - 0.3, i * step); for (const e of [a - 3 / l, c]) b.against('brown', f, s, e, e + 3 / l, 0, 2.2, 0, h + 4); }
    b.against('terracotta', f, s, 0, 1, 0, 1.3, h - 2.2, h + 2); b.against('brown', f, s, 0, 1, 0, 1.5, 4, 5.2);
    b.against('brown', f, s, long ? 0.34 : 0.18, long ? 0.66 : 0.82, 1.3, 1.8, h + 0.6, h + 5.6); sign(b, 'Continental Hospitals', f, s, h + 3.1, 4.4, 0.5, 2.4);
  }
  b.box('sand', x0 + 6, x1 - 6, h + 1, h + 5, z0 + 6, z0 + 30); b.box('roof', x0 + 6, x1 - 6, h + 1, h + 3.4, -20, 22); for (let v = 28; v < 48; v += 7) b.box('grey', -14, 14, h + 1, h + 4, v, v + 5); b.flat('pad', circle([0, 0], 9, 24), h + 3.6); b.flat('mark', circle([0, 0], 7.4, 24), h + 3.7, [circle([0, 0], 6.8, 24).reverse()]); // roof plant
  b.box('white', -14, 14, 5, 6, z0 - 12, z0); for (const u of [-13, 12]) b.box('brown', u, u + 1, 0, 5, z0 - 11, z0 - 10);
  const put = turned(CONTINENTAL); return Array.from({ length: 11 }, (_, i) => [...put(-34, -50 + i * 10), 6 + r() * 2]).concat(Array.from({ length: 5 }, (_, i) => [...put(-22 + i * 11, -72), 5 + r() * 2]));
}

// ---- Sumadhura Olympus and Star Hospitals ----
const OLYMPUS = { h: 153.3, floors: 45, lobby: 8 };
const olympusWings = [[-18, -34, -1, -18], [1, -34, 17, -18], [-26, -16, -10, -1], [-26, 1, -10, 16], [-26, 18, -10, 34], [8, -16, 24, 0], [6, 2, 22, 18]], olympusCore = [-11, -20, 9, 14]; // nine homes a floor on seven wings
const olympus = [{ name: 'west', at: [598, -622], turn: 6 }, { name: 'east', at: [686, -606], turn: 186 }].map(t => ({ ...t, r: olympusWings }));
const olympusClub = { of: 'olympus', at: [632, -569], turn: 8, r: mid(22, 24), h: 18 }; // GUESS height
function buildOlympus(b, r) { // pale slabs with dark upright bands that run past the roof, and a curved clubhouse
  const { h, floors, lobby } = OLYMPUS, top = h - 6; b.at().flat('paver', LAND.olympus, 0.05);
  for (const t of olympus) {
    b.at(t); b.box('slate', olympusCore[0], olympusCore[2], 0, h - 1, olympusCore[1], olympusCore[3]);
    homes(b, t.r, top, floors, { y0: lobby, wall: 'white', accent: 'brown', bay: 17, cap: 3, strip: [0.55, 0.66], rise: 5 });
    for (const q of t.r) { for (const s of SIDES) if (!joined(t.r, q, s)) b.against('bronze', q, s, 0.8, 0.83, 0, 1.8, lobby, h); b.box('gold', q[0] - 0.3, q[2] + 0.3, top - 0.8, top - 0.3, q[1] - 0.3, q[3] + 0.3); }
    sign(b, 'OLYMPUS', [-26, -34, 24, 34], SIDES[3], top - 9, 4, 0.35, 1.9);
  }
  b.at(); for (const [x, z, w, d, y] of [[628, -572, 11, 9, 18], [640, -566, 8, 11, 14]]) { b.prism('glass', 'roof', circle([x, z], w, 26, d), 0, y - 1); for (let i = 1; i < y / 3.6; i++) b.prism('bronze', 'bronze', circle([x, z], w + 0.5, 26, d + 0.5), i * 3.6 - 0.5, i * 3.6); b.prism('slate', 'lawn', circle([x, z], w + 0.8, 26, d + 0.8), y - 1, y); }
  b.flat('pool', circle([608, -569], 13, 24, 7, -20), 0.12); return edgeTrees(LAND.olympus, 8, 7, r);
}
const STAR = { at: [1108, -543], turn: 16.6, h: 40, floors: 9, r: [mid(39, 59)] }; // GUESS: about 9 floors, and the height
function buildStar(b, r) { // blue glass over a brown and steel base, with an orange wall down one corner
  const { h, floors } = STAR, f = STAR.r[0], [x0, z0, x1, z1] = f, step = h / floors; b.at(STAR);
  b.box('window', x0, x1, 0, 10, z0, z1); slabs(b, 'brown', f, 1, 2, 0, 5, 1.6, flush(1.2)); for (let v = z0; v < z1; v += 3) for (const s of [x0 - 1.4, x1 + 1]) b.box('bronze', s, s + 0.4, 0, 9, v, v + 0.5);
  b.box('blue', x0, x1, 10, h, z0, z1); slabs(b, 'azure', f, 3, floors, 0, step, 0.5, flush(0.12)); for (const s of SIDES) { const n = Math.round(lengthOf(f, s) / 4); for (let k = 0; k <= n; k++) b.against('pearl', f, s, k / n * 0.992, k / n * 0.992 + 0.006, 0, 0.35, 10, h + 1.6); }
  b.against('terracotta', f, SIDES[3], 0.8, 1, 0, 1.4, 0, h + 5); b.against('terracotta', f, SIDES[0], 0, 0.14, 0, 1.4, 0, h + 5); b.against('terracotta', f, SIDES[1], 0, 0.18, 0, 1.4, 0, h + 3);
  b.box('pearl', x0, x1, h, h + 1.4, z0, z1); for (let v = -8; v < 26; v += 8) b.box('dark', -12, 6, h + 1.6, h + 2.2, v, v + 6); b.box('grey', -14, 12, h + 1.4, h + 5, -24, -12);
  sign(b, 'STAR Hospitals', f, SIDES[3], h - 4, 4.4, 0.4, 0.6); sign(b, 'STAR Hospitals', f, SIDES[0], h - 4, 5, 0.6, 0.6); sign(b, 'STAR Hospitals', f, SIDES[2], h - 4, 5, 0.5, 0.6);
  b.box('white', -12, 10, 5, 6, z0 - 11, z0); for (const u of [-11, 8]) b.box('brown', u, u + 1, 0, 5, z0 - 10, z0 - 9);
  const put = turned(STAR); return Array.from({ length: 9 }, (_, i) => [...put(30, -30 + i * 8), 5 + r() * 3]);
}

// ---- Street No 2 (PNP Towers Road) ----
// Jasmine County, Rajapushpa Eterna and Lumbini Elysee have models of their own. GUESS: every height here
const STREET = {
  hub: { at: [-68, 58], turn: 27.5, h: 37, floors: 9, r: [mid(50, 30)] }, elemental: { at: [40, 104], turn: 25, h: 42, floors: 10, r: [mid(78, 34)] }, vyjayanth: { at: [17, 137], turn: 27, h: 34, floors: 10, r: [mid(76, 24)] },
  veda: { at: [-32, 180], turn: 26, h: 38, floors: 9, r: [mid(38, 58)] }, pnp: { at: [-77, 264], turn: 31, h: 31, floors: 7, r: [mid(38, 40)] }, stories: { at: [-143, 204], turn: 27, h: 11, floors: 2, r: [mid(56, 20)] },
};
function buildStreet(b, r) {
  const curtain = (f, h, floors, glass, band, gap = 4) => { b.box(glass, f[0], f[2], 0, h, f[1], f[3]); slabs(b, band, f, 1, floors, 0, h / floors, 0.45, flush(0.12)); for (const s of SIDES) { const n = Math.round(lengthOf(f, s) / gap); for (let k = 0; k <= n; k++) b.against(band, f, s, k / n * 0.99, k / n * 0.99 + 0.006, 0, 0.3, 0, h + 1); } b.box(band, f[0], f[2], h, h + 0.6, f[1], f[3]); };
  { const { r: [f], h, floors } = STREET.hub, [x0, z0, x1, z1] = f; b.at(STREET.hub); curtain(f, h, floors, 'window', 'dark'); // Financial Hub: a dark glass box with a pale stone side
    b.against('pearl', f, SIDES[1], 0, 0.3, 0, 0.8, 0, h + 2.4); b.against('pearl', f, SIDES[3], 0, 0.3, 0, 0.8, 0, h + 2.4); b.against('pearl', f, SIDES[2], 0, 1, 0, 0.8, 0, h + 2.4); for (let i = 1; i < floors; i++) for (const s of [SIDES[1], SIDES[3]]) b.against('window', f, s, 0.06, 0.24, 0.8, 0.9, i * h / floors + 1, i * h / floors + 2.8);
    b.box('sand', -18, 4, h + 0.6, h + 4, -9, 8); sign(b, 'FINANCIAL HUB', f, SIDES[0], 6, 4, 0.5, 0.5); b.box('white', x1, x1 + 7, 4.2, 5, -9, 9); }
  { const { r: [f], h, floors } = STREET.elemental, [x0, z0, x1, z1] = f; b.at(STREET.elemental); curtain(f, h, floors, 'teal', 'slate'); // Elemental #337: teal glass between grey stone frames
    for (const s of SIDES) { const l = lengthOf(f, s); for (const t of l > 50 ? [0, 0.3, 0.62, 0.94] : [0, 0.8]) b.against('grey', f, s, t, t + (l > 50 ? 0.06 : 0.2), 0, 1.5, 0, h + 3); b.against('grey', f, s, 0, 1, 0, 1.3, h - 1, h + 1.6); for (const y of [0.34, 0.67]) b.against('dark', f, s, 0, 1, 0, 0.9, h * y, h * y + 1); }
    b.box('slate', -30, 24, h + 0.6, h + 4, -12, -3); b.box('grey', -26, 20, h + 0.6, h + 2.4, 2, 12); sign(b, '#337', f, SIDES[2], 7, 4, 0.5, 1.7); sign(b, 'Elemental', f, SIDES[2], h - 4, 4.4, 0.5, 1.7); }
  { const { r: [f], h, floors } = STREET.vyjayanth, [x0, z0, x1, z1] = f; b.at(STREET.vyjayanth); homes(b, [f], h, floors, { wall: 'pearl', accent: 'slate', bay: 12.6, cap: 0, rail: 'white', strip: [0.56, 0.82], rise: 1 }); // Vyjayanth Chalets: white and grey, with frames above the roof
    for (let u = x0 + 4; u < x1 - 6; u += 12.6) { b.box('white', u, u + 8, h + 5, h + 5.6, z0 + 2, z1 - 2); for (const a of [u, u + 7.4]) for (const v of [z0 + 2, z1 - 2.6]) b.box('white', a, a + 0.6, h, h + 5, v, v + 0.6); }
    for (const v of [z0 - 1.8, z1 + 0.2]) b.box('white', x0 - 0.6, x0 + 5, 0, h + 5.6, v, v + 1.6); sign(b, 'VYJAYANTH CHALETS', f, SIDES[2], 6.4, 2.6, 0.5, 2.2); b.box('timber', x0 - 8, x0, 4.6, 5.2, -6, 6); b.box('white', x0 - 8.6, x0, 5.2, 6, -7, 7); }
  { const { r: [f], h, floors } = STREET.veda, [x0, z0, x1, z1] = f; b.at(STREET.veda); curtain(f, h, floors, 'blue', 'azure'); // the office block with VEDA IIT, Cadence and Ocugen: blue glass and white walls
    for (const s of SIDES) { b.against('white', f, s, 0, 0.16, 0, 0.8, 0, h + 3); b.against('white', f, s, 0.84, 1, 0, 0.8, 0, h + 3); } b.box('white', x0, x1, 0, 1, z0, z1); for (let v = -20; v < 6; v += 5) b.box('grey', -14, -2, h + 0.6, h + 3, v + 18, v + 21); b.box('pearl', 2, 15, h + 0.6, h + 4, -4, 22); sign(b, 'VEDA IIT', f, SIDES[1], h - 4, 4, 0.5, 0.6); sign(b, 'VEDA IIT', f, SIDES[2], h - 4, 4, 0.5, 0.6); }
  { const { r: [f], h, floors } = STREET.pnp, [x0, z0, x1, z1] = f; b.at(STREET.pnp); curtain(f, h, floors, 'window', 'slate', 3); b.box('clay', x0 - 0.8, x1 + 0.8, 4, 5.4, z0 - 0.8, z1 + 0.8); // PNP Towers: grey glass under a steel roof frame
    b.box('pearl', x0 + 1, x1 - 1, h + 0.6, h + 1, z0 + 1, z1 - 1); for (let u = x0 + 1; u <= x1 - 1; u += 5.9) for (const v of [z0 + 1, z1 - 1.5]) b.box('dark', u, u + 0.5, h, h + 6, v, v + 0.5); b.box('white', x0, x1, h + 6, h + 6.6, z0, z1); sign(b, 'PNP TOWERS', f, SIDES[3], 6.6, 2.6, 0.5, 1); sign(b, 'PNP TOWERS', f, SIDES[2], 6.6, 2.6, 0.5, 1); }
  { const { r: [f], h, floors } = STREET.stories, [x0, z0, x1, z1] = f, step = 4.4; b.at(STREET.stories); // Myscape Stories: restaurants in a black steel frame with a planted roof and orange stairs
    for (let i = 0; i < floors; i++) { b.box('glass', x0 + 1, x1 - 1, i * step, (i + 1) * step - 0.4, z0 + 1, z1 - 3); b.box('dark', x0, x1, (i + 1) * step - 0.4, (i + 1) * step, z0, z1); b.box('timber', x0 + 1, x1 - 1, i * step + 3.4, (i + 1) * step - 0.4, z1 - 3.2, z1 - 2.8); }
    for (let u = x0; u <= x1; u += 7.95) for (const v of [z0, z1 - 0.4]) b.box('dark', u, u + 0.4, 0, h + 1.6, v, v + 0.4); for (const v of [z0, z1 - 0.4]) b.box('dark', x0, x1, h + 1.2, h + 1.6, v, v + 0.4); for (let u = x0; u < -8; u += 1.4) b.box('dark', u, u + 0.2, h + 1.2, h + 1.5, z0, z1);
    b.box('timber', x0 + 0.6, x1 - 0.6, 8.8, 8.9, z0 + 0.6, z1 - 0.6); for (let u = -4; u < x1 - 3; u += 5) for (const v of [-6, 0]) b.box('white', u, u + 2, 8.9, 9.7, v, v + 2);
    ['terracotta', 'teal', 'sand', 'clay', 'blue', 'gold', 'green'].forEach((m, i) => b.box(m, x0 + 1 + i * 7.95, x0 + 7 + i * 7.95, 3, 3.8, z1 - 2.8, z1 - 2.5)); for (let u = x0 + 2; u < x1 - 4; u += 8) b.box('green', u, u + 4, 8.8, 9.8, z1 - 2, z1 - 0.8);
    for (let k = 0; k < 9; k++) b.box('terracotta', -4 + k * 0.9, -3.1 + k * 0.9, k * 0.49, k * 0.49 + 0.5, z1, z1 + 2); sign(b, 'STORIES', f, SIDES[1], 7.6, 3, 0.8, 0.3); sign(b, 'STORIES', f, SIDES[0], 7.6, 3, 0.5, 0.3);
    for (let i = 0; i < 9; i++) { const c = ['white', 'dark', 'grey', 'clay', 'blue'][i % 5]; b.box(c, -26 + i * 5.6, -24.2 + i * 5.6, 0.3, 1, 17, 21.2); b.box('window', -25.9 + i * 5.6, -24.3 + i * 5.6, 1, 1.5, 17.8, 20.2); } } // parked cars
  b.at().flat('soil', LAND.vacant, 0.05); b.flat('raw', [[16, 192], [30, 199], [24, 212], [10, 205]], 0.08);
  const put = turned(STREET.stories), east = [[2, 84], [-26, 122], [-60, 155], [-70, 182]], west = [[-26, 70], [-40, 96]];
  return [...spots([-20, -8, 4, 16].map(u => put(u, 25)), 4.5, r), ...spots(east, 6, r), ...spots(west, 6, r), ...edgeTrees(LAND.vacant, 16, 4, r)];
}

// ---- Kairos by Kurra Infra and Myscape Edition ----
const KAIROS = { h: 180, floors: 49, lobby: 9 }; // GUESS height: ground + 48. The builder has not published a layout, so where the towers stand is a GUESS too
const kairosTowers = [{ name: 'Tower A', at: [319, -122], turn: 35, r: [[-25, -13, -7, 13], [7, -13, 25, 13], [-9, -15, 9, 4]] }, { name: 'Tower B', at: [266, -186], turn: 35, r: [[-22, -13, -6, 13], [6, -13, 22, 13]] }];
const EDITION = { at: [664, 222], turn: 27, h: 112, floors: 31, lobby: 7, r: [[-17, -10, -3, 10], [-1, -12, 17, 12]] }; // GUESS: a floor for each of the 31 homes, and the height
function buildKairos(b, done, r) { // dark glass with pale curling floor edges and hooked crowns
  const { h, floors, lobby } = KAIROS, top = h - 12, step = (top - lobby) / floors; b.at().flat(done ? 'lawn' : 'soil', LAND.kairos, 0.05);
  if (!done) { b.at(kairosTowers[0]).box('raw', -22, 22, 0, 0.3, -12, 12); digger(b, 262, -185, 40); digger(b, 332, -112, 200); tipper(b, 288, -170, 60); tipper(b, 304, -130, -30); b.at({ at: [272, -205], turn: 34 }).box('pearl', -8, 8, 0, 3, -3, 3); b.at({ at: [300, -160], turn: 34 }).box('blue', -7, 7, 0, 3, -3, 3); return edgeTrees(LAND.kairos, 13, 5, r); }
  kairosTowers.forEach((t, i) => {
    b.at(t); const mast = i ? [-6, -11, 6, 11] : t.r[2]; b.box('dark', mast[0], mast[2], 0, h - 2, mast[1] + 2, mast[3] - 2);
    t.r.slice(0, 2).forEach((f, j) => {
      const crest = top - (j ? 0 : 6); b.box('window', f[0], f[2], 0, crest, f[1], f[3]); b.box('dark', f[0] + 1, f[2] - 1, 0, lobby, f[1] + 1, f[3] - 1);
      for (let k = 0; lobby + k * step < crest; k++) { const y = lobby + k * step, a = k % 2 ? 2.6 : 1.4; b.box('sand', f[0] - (j ? 0.3 : a), f[2] + (j ? a : 0.3), y - 0.5, y, f[1] - 1.6, f[3] + 1.6); for (const s of [SIDES[1], SIDES[3], SIDES[j ? 0 : 2]]) b.against('rail', f, s, 0.08, 0.72, s[0] === 'x' ? a - 0.1 : 1.5, s[0] === 'x' ? a : 1.6, y, y + 1); }
      b.box('cream', f[0] - 2, f[2] + 2, crest, crest + 1.2, f[1] - 2, f[3] + 2); for (const s of [SIDES[1], SIDES[3]]) b.against('bronze', f, s, 0.76, 0.96, 0, 0.6, lobby, crest);
    });
    for (let k = 1; k < 48; k++) b.box('bronze', mast[0] - 0.2, mast[2] + 0.2, lobby + k * step - 0.3, lobby + k * step, mast[1] + 1.4, mast[3] - 1.4);
    if (i) for (const y of [0.2, 0.42, 0.64, 0.86]) b.box('cream', -8, 8, h * y, h * y + 1.4, -14, 14); // bridges between the two homes
    b.box('cream', mast[0] - 3, mast[2] + 8, h - 2, h, mast[1] - 2, mast[3] + 2); b.box('cream', mast[0] - 3, mast[0] - 1.6, top, h, mast[1] - 2, mast[3] + 2);
    sign(b, 'KAIROS', [t.r[0][0], -15, t.r[1][2], 15], SIDES[1], 5.5, 3.6, 0.5, 1.4);
  });
  pool(b, { at: [296, -160], turn: 35 }, 9, 24); b.at({ at: [345, -98], turn: 35 }); facade(b, mid(16, 14), 9, 2, { wall: 'white', glass: 'glass', piers: 6, pier: 0.7 }); return edgeTrees(LAND.kairos, 7, 8, r);
}
function buildEdition(b, done, r) { // Edition: a dark slender tower, one home a floor, with planted ledges and lit double-height balconies
  const { h, floors, lobby } = EDITION, top = h - 5, step = (top - lobby) / floors; b.at().flat(done ? 'lawn' : 'soil', LAND.edition, 0.05); b.at(EDITION);
  if (!done) { raft(b, EDITION.r); crane(b, 0, 16, 34, 22); tipper(b, 684, 236, 60); return edgeTrees(LAND.edition, 14, 4, r); }
  EDITION.r.forEach((f, j) => {
    const y1 = top - (j ? 0 : 7); facade(b, f, y1, floors, { y0: lobby, wall: 'slate', glass: 'window', piers: 6, pier: 1.8, sill: 0.4 }); b.box('dark', f[0] + 1, f[2] - 1, 0, lobby, f[1] + 1, f[3] - 1);
    for (let k = 1; k < floors - (j ? 0 : 2); k++) { const y = lobby + k * step, d = k % 2 ? 2 : 1.3; for (const s of [SIDES[1], SIDES[3]]) { b.against('slate', f, s, 0.1, 0.9, 0, d, y - 0.4, y); b.against('green', f, s, 0.1, k % 2 ? 0.55 : 0.9, d - 0.6, d, y, y + 0.9); if (k % 2) { b.against('brown', f, s, 0.6, 0.88, 0, d, y, y + step * 0.9); b.against('gold', f, s, 0.14, 0.52, 0.1, 0.4, y + step - 0.8, y + step - 0.5); } } }
    for (const s of [SIDES[0], SIDES[2]]) if (!joined(EDITION.r, f, s)) for (let k = 0; k < floors - 2; k += 2) b.against('pearl', f, s, 0.72, 0.94, 0, 0.35, lobby + k * step + 0.6, lobby + (k + 1) * step); // screens
    b.box('slate', f[0], f[2], y1, y1 + (j ? 5 : 3), f[1], f[1] + 0.8); b.box('slate', f[0], f[2], y1, y1 + (j ? 5 : 3), f[3] - 0.8, f[3]);
  });
  b.box('brown', -3.4, -0.6, 0, h, -10, 10); sign(b, 'EDITION', [-17, -12, 17, 12], SIDES[1], 4.6, 2.8, 0.5, 0.6); pool(b, { at: [648, 212], turn: 27 }, 5, 12); return edgeTrees(LAND.edition, 6, 6, r);
}

// ---- Meenakshi Elan ----
const ELAN = { h: 182.85, floors: 45, lobby: 11 };
const elanTowers = [['north-west', 1264, 542], ['south-west', 1272, 599], ['east', 1332, 559]].map(([name, x, z]) => ({ name, at: [x, z], turn: 9.5, r: [[-24, -18, -8, 18], [8, -18, 24, 18]] }));
const elanClub = { of: 'elan', at: [1322, 612], turn: -26, r: mid(34, 18), h: 28 }; // seven floors. GUESS height
function buildElan(b, done, r) { // two tall slabs a tower, either side of the lifts, one home on each floor of each
  const { h, floors, lobby } = ELAN, top = h - 8, step = (top - lobby) / floors; b.at().flat(done ? 'lawn' : 'soil', LAND.elan, 0.05);
  elanTowers.forEach((t, i) => {
    b.at(t); b.box(done ? 'slate' : 'raw', -8, 8, 0, h - 3, -14, 14);
    if (!done) { for (const f of t.r) { shell(b, f, 0, floors, step, lobby); b.box('raw', f[0], f[2], top, h - 1, f[1], f[1] + 1); b.box('raw', f[0], f[2], top, h - 1, f[3] - 1, f[3]); b.box('raw', f[0] < 0 ? f[0] : f[2] - 1, f[0] < 0 ? f[0] + 1 : f[2], top, h - 1, f[1], f[3]); for (const s of SIDES) if (!joined(t.r, f, s)) b.against('net', f, s, 0, 1, 0.4, 0.7, top - 14, top - 9); } sign(b, 'ELAN', [-24, -18, 24, 18], SIDES[1], h - 5, 6, 0.8, 0.4); sign(b, 'ELAN', [-24, -18, 24, 18], SIDES[2], h - 5, 6, 0.5, 0.4); crane(b, 0, 16, h + 16, 24); return; }
    homes(b, t.r, top, floors, { y0: lobby, wall: 'sand', accent: 'brown', bay: 18, cap: 0, strip: [0.55, 0.68], rise: 4 });
    for (const f of t.r) { for (const s of SIDES) if (!joined(t.r, f, s)) for (const e of [0, 0.94]) b.against('bronze', f, s, e, e + 0.06, 0, 2, 0, h); for (let k = 3; k < floors; k += 6) for (const s of [SIDES[1], SIDES[3]]) b.against('green', f, s, 0.06, 0.46, 1, 1.8, lobby + k * step, lobby + k * step + 1.8); b.box('bronze', f[0] - 0.6, f[2] + 0.6, h - 1.4, h, f[1] - 0.6, f[3] + 0.6); b.box('glass', f[0] + 3, f[2] - 3, top + 1, h - 1.4, f[1] + 4, f[3] - 4); } // sky decks under the roof frame
    b.box('glass', -8.4, 8.4, 0, lobby - 1, -20, 20); if (i !== 2) sign(b, 'ELAN', [-24, -20, 24, 20], SIDES[2], h - 5, 6, 0.5, 2.2);
  });
  b.at(elanClub); if (!done) { shell(b, elanClub.r, 0, 3, 4); return edgeTrees(LAND.elan, 18, 5, r); }
  facade(b, elanClub.r, elanClub.h, 7, { wall: 'sand', glass: 'glass', piers: 5.6, pier: 0.8, out: 1 }); b.box('green', -16, 16, 29, 30, 6, 8); pool(b, { at: [1300, 574], turn: 9.5 }, 8, 26); return edgeTrees(LAND.elan, 7, 8, r);
}

// ---- Pavani Mirai ----
const MIRAI = { h: 211, floors: 55, lobby: 16, at: [-872, -66], turn: 2, r: [[-25, -31, -3, -3], [3, -31, 25, -3], [-25, 3, -3, 31], [3, 3, 25, 31]] }, MIRAI_NOW = 15; // GUESS: the height of the podium in the November 2026 video
function buildMirai(b, done, r) { // one broad tower of white rounded frames and blue walls, with four round pods on the roof
  const { h, floors, lobby } = MIRAI, top = h - 14; b.at().flat(done ? 'lawn' : 'soil', LAND.mirai, 0.05); b.at(MIRAI);
  if (!done) {
    for (const f of MIRAI.r) shell(b, f, 0, 4, MIRAI_NOW / 4); b.box('raw', -25, 25, MIRAI_NOW - 0.6, MIRAI_NOW, -31, 31);
    for (let u = -24; u <= 24; u += 3) for (const v of [-32.4, 32]) b.box('grey', u, u + 0.25, 0, MIRAI_NOW + 1.4, v, v + 0.25); for (let v = -31; v <= 31; v += 3) for (const u of [-26.4, 26]) b.box('grey', u, u + 0.25, 0, MIRAI_NOW + 1.4, v, v + 0.25); // scaffolding
    for (let u = -23; u <= 23; u += 4.6) for (let v = -29; v <= 29; v += 5.8) b.box('terracotta', u, u + 0.7, MIRAI_NOW, MIRAI_NOW + 2.2, v, v + 0.7); b.box('net', -26.6, 26.6, MIRAI_NOW - 3, MIRAI_NOW - 2.6, 31.4, 33.4); crane(b, 0, 0, 52, 34); tipper(b, -845, -18, 0); return edgeTrees(LAND.mirai, 14, 4, r);
  }
  b.box('slate', -4, 4, 0, top + 2, -26, 26); b.box('slate', -20, 20, 0, top + 2, -4, 4);
  facade(b, [-28, -34, 28, 34], lobby, 4, { wall: 'white', glass: 'glass', piers: 7, pier: 0.8, sill: 0.25, out: 1.6 }); b.box('green', -28.6, 28.6, lobby + 1, lobby + 2, 33, 34.6); // four levels of clubhouse
  homes(b, MIRAI.r, top, floors, { y0: lobby, wall: 'white', accent: 'blue', bay: 14, cap: 0, strip: [0.54, 0.82], rise: 0 });
  for (const f of MIRAI.r) { const sx = f[0] < 0 ? SIDES[2] : SIDES[0], sz = f[1] < 0 ? SIDES[3] : SIDES[1]; for (const s of [sx, sz]) for (const t of [0, 0.93]) b.against('white', f, s, t, t + 0.07, 0, 2.2, 0, top + 3); b.box('green', f[0] + 0.6, f[2] - 0.6, top + 1, top + 3, f[1] + 0.6, f[3] - 0.6); }
  for (const [u, v, w, y] of [[-13, -16, 11, h - 4], [13, -16, 9, h - 7], [-13, 16, 9, h - 7], [13, 16, 11, h - 1]]) { const c = turned(MIRAI)(u, v); b.at(MIRAI).box('white', u - 1.6, u + 1.6, top, y - 4, v - 1.6, v + 1.6); b.at(); b.prism('glass', 'white', circle(c, w - 1, 28, w * 0.8 - 1), y - 5, y - 1); b.prism('white', 'white', circle(c, w, 28, w * 0.8), y - 6, y - 5); b.prism('white', 'white', circle(c, w, 28, w * 0.8), y - 1, y); } // sky pods
  sign(b.at(MIRAI), 'MIRAI', [-28, -34, 28, 34], SIDES[3], 8, 5, 0.5, 1.9); pool(b, { at: [-841, -60], turn: 2 }, 5, 26); return edgeTrees(LAND.mirai, 6, 7, r);
}

// ---- Kalyani Tech Park B2 ----
const KALYANI2 = { at: [318, 535], turn: 24, h: 125, floors: 30, r: [mid(130, 60)] }; // GUESS: the footprint, drawn from the published floor space
function buildKalyani2(b, done, r) { // drawn as a larger sister of Kalyani Trident, since no picture of B2 is published
  const { h, floors } = KALYANI2, f = KALYANI2.r[0], [x0, z0, x1, z1] = f, step = h / floors; b.at().flat(done ? 'paver' : 'soil', LAND.b2, 0.05); b.at(KALYANI2);
  if (!done) { b.box('rawDark', x0 + 10, x1 - 40, 0.05, 0.12, z0 + 8, z1 - 8); digger(b, 292, 520, 30); digger(b, 345, 548, 190); digger(b, 262, 498, 120); tipper(b, 318, 505, 20); tipper(b, 330, 580, -40); tipper(b, 250, 548, 60); tipper(b, 392, 535, 110); b.at({ at: [400, 552], turn: -32 }).box('blue', -14, 14, 0, 5, -4, 4); return edgeTrees(LAND.b2, 20, 5, r); }
  b.box('pearl', x0 + 2, x1 - 2, 0, h + 3, -8, 5);
  for (const [k, side] of [[[x0, z0, x1, -7], SIDES[3]], [[x0, 4, x1, z1], SIDES[1]]]) {
    b.box('teal', k[0], k[2], 0, h, k[1], k[3]); slabs(b, 'pearl', k, 1, floors, 0, step, 0.35, flush(0.12)); b.box('dark', k[0] + 1, k[2] - 1, h, h + 0.2, k[1] + 1, k[3] - 1);
    b.against('white', k, side, 0, 1, 0, 1.4, h, h + 2); for (let t = 0; t <= 6; t++) for (let i = 1; i < floors * 2; i++) { const at = q => t / 6 * 0.985 + 0.05 * Math.sin(q / floors / 2 * 5 + t) * Math.min(1, t, 6 - t); b.against('white', k, side, Math.min(at(i), at(i + 1)), Math.max(at(i), at(i + 1)) + 0.012, 0, 0.9, i * step / 2, (i + 1) * step / 2 + 0.2); }
  }
  for (const [a, c] of [[x0 - 5, x0 + 3], [x1 - 3, x1 + 5]]) { b.box('slate', a, c, 0, h + 5, -8, 5); for (let i = 1; i < floors; i++) b.box('white', a - 0.2, c + 0.2, i * step, i * step + 0.5, -8.2, 5.2); }
  for (let u = x0 + 8; u < x1 - 8; u += 7) b.box('grey', u, u + 5, h + 3, h + 5.4, -6, 1); b.box('white', -15, 15, 6, 7.4, z0 - 12, z0); for (const u of [-13, 12]) b.box('white', u, u + 1.4, 0, 6, z0 - 10.4, z0 - 9);
  sign(b, 'KALYANI', f, SIDES[1], h - 6, 8, 0.82, 1.6); sign(b, 'KALYANI', f, SIDES[3], h - 6, 8, 0.82, 1.6); return edgeTrees(LAND.b2, 9, 7, r);
}

// ---- ASBL Bryant Park ----
// Eight towers of up to 54 floors and 183 m are in the approval filings. GUESS: everything else, since the builder has shown no plan or picture. Drawn plain on purpose
const BRYANT = { h: 183, floors: 54, lobby: 8 }, bryantWings = [[-21, -15, -4, -1.5], [-21, 1.5, -4, 15], [4, -15, 21, -1.5], [4, 1.5, 21, 15], [-5, -11, 5, 11]];
const bryantTowers = [[-47, -148], [31, -146], [-52, -62], [38, -60], [-58, 24], [44, 26], [-64, 110], [48, 112]].map(([u, v], i) => { const c = turned({ at: [-163, -32], turn: 31 })(u, v); return { name: `Tower ${i + 1}`, at: c, turn: 31, r: bryantWings }; });
const bryantNow = { of: 'bryant', at: [-163, -32], turn: 31, r: [-70, -160, 60, 160], h: 0.4 };
function buildBryant(b, done, r) {
  const { h, floors, lobby } = BRYANT, top = h - 5; b.at();
  if (!done) { b.at({ at: [-104, -182], turn: 31 }); for (const v of [-9, 0, 9]) { b.box('white', -30, 26, 0, 3, v - 3, v + 3); b.box('blue', -30.5, 26.5, 3, 3.5, v - 3.6, v + 3.6); } // site cabins
    const a = LAND.bryant, inside = ([x, z]) => a.every(([u, v], i) => { const [p, q] = a[(i + 1) % 4]; return (p - u) * (z - v) - (q - v) * (x - u) > 1500; }); // open scrub today
    return Array.from({ length: 420 }, () => [-363 + r() * 377, -232 + r() * 402, 3 + r() * 4]).filter(p => inside(p) && Math.hypot(p[0] + 104, p[1] + 182) > 42); }
  b.flat('lawn', LAND.bryant, 0.05); for (const v of [-105, -19, 67]) b.at(bryantNow).box('paver', -62, 54, 0.05, 0.14, v - 5, v + 5); b.box('paver', -12, -4, 0.05, 0.14, -165, 150);
  for (const t of bryantTowers) { b.at(t); b.box('grey', -5, 5, 0, h, -11, 11); homes(b, t.r.slice(0, 4), top, floors, { y0: lobby, wall: 'white', accent: 'pearl', bay: 17, cap: 3, strip: [0.55, 0.7], rise: 2 }); }
  pool(b, { at: turned(bryantNow)(-8, 24), turn: 31 }, 12, 34); return edgeTrees(LAND.bryant, 9, 8, r);
}

// ---- cards ----
const signs = { Microsoft: '#4a4f55', 'ICICI Bank': '#ffffff', Sheraton: '#ffffff', 'PRESTIGE SKYTECH': '#ffffff', 'Continental Hospitals': '#ffffff', OLYMPUS: '#8a6a24', 'STAR Hospitals': '#ffffff', 'FINANCIAL HUB': '#ffffff', '#337': '#ffffff', Elemental: '#ffffff', 'VYJAYANTH CHALETS': '#2f3237', 'VEDA IIT': '#ffffff', 'PNP TOWERS': '#ffffff', STORIES: '#ffffff', KAIROS: '#f3e6cf', EDITION: '#f3e6cf', ELAN: '#8f2f2a', MIRAI: '#6d5a35', KALYANI: '#ffffff' };
const row = (h, floors, ...rest) => [['Height', h, 1], ['Floors', floors], ...rest];
const planned = (s, h, guess) => [s === 'now' ? 'Planned height' : 'Height', h, guess];
const cards = {
  microsoft: { name: 'Microsoft Hyderabad campus', rows: (s, part) => part === 'Car park' ? [['Height', carPark.h, 1], ['Roof', 'solar panels'], ['Type', 'parking']] : row(MICROSOFT[part ?? 'Building 3'].h, `about ${MICROSOFT[part ?? 'Building 3'].floors}`, ['Campus', '54 acres on ISB Road'], ['Type', 'office']) },
  icici: { name: 'ICICI Bank Towers', rows: () => row(ICICI.h, '16', ['Blocks', '3, joined in a row'], ['Type', 'office']) },
  sheraton: { name: 'Sheraton Hyderabad Hotel', rows: () => row(SHERATON.h, '13', ['Rooms', '272'], ['Built', '2015'], ['Type', 'hotel']) },
  skytech: { name: 'Prestige Skytech', rows: () => row(SKYTECH.h, '19', ['Towers', '2, on a shared podium'], ['Status', 'In use'], ['Type', 'office']) },
  continental: { name: 'Continental Hospitals', rows: () => row(CONTINENTAL.h, 'about 14 above ground, 18 in all', ['Floor space', '1.4 million sq ft'], ['Beds', '585'], ['Type', 'hospital']) },
  olympus: { name: 'Sumadhura Olympus', rows: () => [['Height', OLYMPUS.h], ['Floors', 'Ground + 44'], ['Towers', '2, with 9 homes a floor'], ['Status', 'Construction complete, October 2026'], ['Type', 'apartments']] },
  star: { name: 'Star Hospitals, Financial District', rows: () => row(STAR.h, 'about 9', ['Also here', 'Rainbow Children’s Hospital, since 2023'], ['Type', 'hospital']) },
  hub: { name: 'Financial Hub', rows: () => row(STREET.hub.h, 'about 9', ['Street', 'No 2, PNP Towers Road'], ['Type', 'office']) },
  elemental: { name: 'Elemental #337', rows: () => row(STREET.elemental.h, 'about 10', ['Street', 'No 2, PNP Towers Road'], ['Type', 'office']) },
  vyjayanth: { name: 'Vyjayanth Chalets', rows: () => row(STREET.vyjayanth.h, '10', ['Homes', '60'], ['Built', '2022'], ['Street', 'No 2, PNP Towers Road'], ['Type', 'apartments']) },
  veda: { name: 'Offices of VEDA IIT, Cadence and Ocugen', rows: () => row(STREET.veda.h, 'about 9', ['Street', 'No 2, PNP Towers Road'], ['Type', 'office']) },
  pnp: { name: 'PNP Towers', rows: () => row(STREET.pnp.h, 'about 7', ['Street', 'No 2, PNP Towers Road'], ['Type', 'office']) },
  stories: { name: 'Myscape Stories', rows: () => row(STREET.stories.h, 'about 2, with a roof terrace', ['Opened', '2023'], ['Street', 'Myscape Road, at the corner of Street No 2'], ['Type', 'restaurants and shops']) },
  kairos: { name: 'Kairos by Kurra Infra', rows: s => [status(s, 'New launch, RERA approved, at ground level'), planned(s, KAIROS.h, 1), ['Floors', 'Ground + 48'], ['Towers', '2, on 3.25 acres'], ['Homes', '238'], ['Ready', 'January 2031'], ['Type', 'apartments']] },
  edition: { name: 'Myscape Edition', rows: s => [status(s, 'Under construction, at foundation level in satellite images'), planned(s, EDITION.h, 1), ['Floors', 'about 31, one home on each'], ['Homes', '31'], ['Ready', '2028'], ['Type', 'apartments']] },
  elan: { name: 'Elan by Meenakshi', rows: s => [status(s, 'At full height since September 2026, finishing under way'), ['Height', ELAN.h], ['Floors', 'Ground + 45'], ['Towers', '3, with 2 homes a floor'], ['Homes', '270'], ['Ready', '2028'], ['Type', 'apartments']] },
  mirai: { name: 'Pavani Mirai', rows: s => [status(s, 'Under construction, basements and podium built by November 2026'), s === 'now' ? ['Height so far', MIRAI_NOW, 1] : ['Height', MIRAI.h], ...s === 'now' ? [['Planned height', MIRAI.h]] : [], ['Floors', '51 to 55, sources differ'], ['Ready', 'November 2028'], ['Type', 'apartments']] },
  kalyanib2: { name: 'Kalyani Tech Park B2', rows: s => [status(s, 'Under construction, drawn at ground level'), planned(s, KALYANI2.h), ['Floors', 'Ground + 29'], ['Offices', 'about 2.4 million sq ft'], ['Look', 'guessed from its sister, Kalyani Trident'], ['Type', 'office']] },
  bryant: { name: 'ASBL Bryant Park', rows: s => [['Status', s === 'now' ? 'Proposed. Height, environment and fire approvals given, no RERA yet' : 'A guess at how it might look, no design is public'], planned(s, BRYANT.h), ['Floors', 'up to 54'], ['Towers', '8, on 16.9 acres'], ['Homes', '2,496'], ['Type', 'apartments']] },
};
const more = { cards, signs };

export const CAMPUS = make('fd-microsoft', { ...more, centre: [-90, -1925], reach: 420, replaces: 'aadfbabd-2342-4b02-b896-2de2dbb5898e 6535549b-9075-4d8b-a9e1-10eb48552177 c7b24dd9-2886-464d-9fa5-b0cbf811f718 327349fa-c319-462c-8306-b8435665e405 a62209b3-ae5c-4b60-93fd-c59c43192592 e5e8c906-fa08-43a6-8771-875f32085fa0', blocks: () => microsoft, draw: (b, done, r) => buildMicrosoft(b, r) });
export const ISB_ROAD = make('fd-icici', { ...more, centre: [-715, -970], reach: 240, replaces: '98e89d30-a4da-4d44-a5fd-4d55c32b82b2 15420350-f7cd-4732-af92-a0d12c097902 3123ac11-f499-4082-be26-1ec8fe40f20a',
  blocks: () => [...[...iciciWings, ...iciciLinks].map((r, i) => ({ of: 'icici', at: ICICI.at, turn: ICICI.turn, r, h: ICICI.h - (i > 2 ? 9 : 0) })), ...[...sheratonParts, sheratonFront].map(r => ({ of: 'sheraton', at: SHERATON.at, turn: SHERATON.turn, r, h: SHERATON.h }))],
  draw: (b, done, r) => [...buildIcici(b, r), ...buildSheraton(b, r)] });
export const SKYTECH_SITE = make('fd-skytech', { ...more, centre: [-460, -230], reach: 280, replaces: '29fd461c-3c11-452c-8610-f358b4f0e75e d5533471-981a-4201-9246-2e9c465f8f00 f2011fb7-ee2f-4a56-9f16-265be0b2293e 407e52a4-c8b5-48a5-a674-83eaa0794f2b 56bf0a2f-72b6-4db3-8ec2-18469dc2163b 3e226337-7335-4907-9b17-c05e4652f247 34a0df0e-f531-4f69-b61b-d9bc6579baae',
  blocks: () => [...solids('skytech', skyTowers, SKYTECH.h), skyPodium, ...solids('continental', [CONTINENTAL], CONTINENTAL.h)], draw: (b, done, r) => [...buildSkytech(b, r), ...buildContinental(b, r)] });
export const OLYMPUS_SITE = make('fd-olympus', { ...more, centre: [860, -590], reach: 330, replaces: 'c6e629c0-e338-430f-9938-e5ccd7dd2e7c d404d100-3e54-4d8d-939e-094d2974ec00 56ce12c7-51b7-41e8-9333-9ecf6869649c eca25c6f-3ced-492f-ac91-5d3a04e00172 325222e1-c25b-4066-bb32-9e0f9102fbca a99bedff-8033-459b-8baf-601df3c566cb 010a3238-1bbc-43d6-856f-c1310130d349 8b312d1b-0446-451e-8d13-89f99f3fee7f d6c182e5-1275-4254-95c6-c882036533b0 a2fcfc78-d6e2-4588-9bab-8da93c1d972b f7aaebf6-a8a3-453e-980b-0d9f0d353751 54f10236-6d00-471e-a6f3-9780cbf1b4db d1811ef9-c4c6-482c-9c38-60b357c55f7c 502031bf-3cdf-403b-9e15-f9f2857a2d4d 9c257d83-3940-43d9-8ef7-d49bd0388951 29526f7c-bdf6-46d1-bbf1-502df919c8f1 c025f44e-212e-433e-98a7-b3fe025be22e 8f1f8930-cdad-4bd3-b7d9-0fe6c105e877 a54c4063-4499-45c2-96cf-5632eb45bf13 357a2b3d-2486-4c1a-832b-4b3d4b313678 7999a616-eaa4-4ebb-aa59-a535b7fbf7e3 e9675ca4-0729-4ba8-add9-b69d718caa80 cce4f7d9-970e-46df-bbf4-e900f5535fa6 819ae0b6-7ca4-4bca-90bd-da18e89ac961 733f4ca7-8595-4398-ad2f-2a0d8dc42125 91bf0148-2784-4a21-8436-2190ae8c66db 9a36480e-8946-4845-8349-a605901d069b ebdf6076-ee42-487b-8e40-3292fc68d6e9 bf903e36-281e-42fe-afed-c9c7b5d62945 a68efbe7-eecd-45da-9dc9-e51358a9d01b d8a9eaa3-ef56-4e34-8e9b-f7d4c454b97c 32cb1c57-5a35-4366-8864-34a4130eb397 56ef3957-e02f-4b31-b25e-c305aa1dfc51 1c4a2152-4f91-4a93-bebe-2cbedfde2c06 1289b79a-8e27-4548-acca-932dd05525d4 5738d5af-6764-421d-8561-cafbbbea371c 9ab5371e-1f91-4298-85e6-38e3d5938189 d6f850f2-9f2c-44e9-8a6f-fc2e6f4bf86c 607cec3f-da93-4c27-b2ad-2b271ac1c01e 053e58db-9e0a-468b-a014-eae0b848d87b c738511f-a3c9-4412-821e-89f80d65215d 9b0ffda6-4069-4819-a661-f1e1b1c616d8',
  blocks: () => [...solids('olympus', olympus, OLYMPUS.h), olympusClub, ...solids('star', [STAR], STAR.h)], draw: (b, done, r) => [...buildOlympus(b, r), ...buildStar(b, r)] });
export const STREET_2 = make('fd-street2', { ...more, centre: [-45, 160], reach: 190, replaces: '752efe4d-6f85-48a7-8e96-b9b5a9e518ca 140a0543-f98a-4b83-9b36-dd0c90457ba6 6fe51c10-0c2b-43ed-b5ff-b9ca5abf7b35 e7638940-d3f3-4b6b-8031-e71f439a16d4 869689e2-fdcd-40c3-9e7f-9a9e4a06148b 439148dd-eb99-4a03-ba64-df3ee9999e5e 606072b7-4162-4df9-adb6-ab74c5f1588f a44eb3b7-b4df-40ef-86a0-fda36bce51ba 41563f5f-64cb-4437-85f3-d6179cb20513 3f26e16b-713d-464e-920e-cab47274dd27 5f17b969-4e80-424c-9502-a005295b9cd9', blocks: () => Object.entries(STREET).flatMap(([key, t]) => solids(key, [t], t.h)), draw: (b, done, r) => buildStreet(b, r) });
export const KAIROS_SITE = make('fd-kairos', { ...more, centre: [470, 20], reach: 360, states: both, stateNames: ['Now', 'Kairos and Edition finished'], replaces: '0af8020a-8712-4410-a16b-d3c3e804ee62 0516a132-fb50-4910-be1e-a66e44e6498d a1f49fe2-267d-45f1-90a2-0ac19197d580 b877e5b9-5026-47bc-b319-3dea3fa5ac11 f3bd14ec-7fec-4235-9850-c72341ef35e2 17b409af-623c-4131-adb0-31400110f158 e1cd06f9-54b6-4fcd-a3ae-6abc3a183ac3 04e6dd8b-30c3-4426-ae0b-4d3b26e87818 63792977-c046-468d-9420-33c857cc0b2a a3782b82-1e77-48e2-b89e-785693c97382 e4df58f3-63ab-4a1f-9322-8bc315ba107b aa6d2069-b2b0-49bb-8943-ed7a9dd81494 42e608ff-4ecf-4abf-91d1-fa21a9f043a3 bd86f845-1bd0-4e5a-8eca-37f5d2aceabf c646a4cf-87e1-4504-bac0-83e552ee65bc 9682ca7b-58ce-4f99-a71f-434b67a4be65 a7189e2e-4ce4-4171-8b19-1b24d8341a61 c0d4cb32-b7af-419e-89d5-32d76925bea1 f9cf1b27-aa99-4852-9d0d-31d17059dfae bc0118c7-9b97-4099-9cf0-e2d3a64ed427 334aa1ba-bd37-4c38-bb6d-b14dc2b11fff 928f49db-0211-4828-9535-244ac077c14b d0c91431-d1fa-4357-b1ca-b4e311fcedd9 8257d5e1-b9c7-43f3-afa3-8c9a9f6f3c9a 56a41651-f7bd-46c5-a9b7-706757014d0c cc3630cb-869d-4965-a3b7-ea0b76e1527e 4dc067c1-a36d-41a1-afd2-283e6369ba23 5c1dabd8-69c8-4708-8a24-757372d58e6e 38ddc0d6-859b-4ac0-b37b-fd21ed27188c a2ce59c8-b85c-4246-bcf9-c121de9edcda',
  blocks: s => [...solids('kairos', kairosTowers, s === 'done' ? KAIROS.h : 3), ...solids('edition', [EDITION], s === 'done' ? EDITION.h : 3)], draw: (b, done, r) => [...buildKairos(b, done, r), ...buildEdition(b, done, r)] });
export const ELAN_SITE = make('fd-elan', { ...more, centre: [1302, 575], reach: 230, states: both, stateNames: ['Now', 'When finished'], replaces: 'aaa3d306-776a-48f6-a4e8-528d6fb75340 d5a4b377-13d5-4107-855a-43ce0d19b782 984e8ea1-f580-4392-adf9-64a792d3a7b9 70941099-1186-45a4-bb36-4e32d681b09e a3bde0da-99f6-4cfc-be7d-afe3eb935d19', blocks: s => [...solids('elan', elanTowers, ELAN.h), { ...elanClub, h: s === 'done' ? elanClub.h : 12 }], draw: buildElan });
export const MIRAI_SITE = make('fd-mirai', { ...more, centre: [-872, -66], reach: 220, states: both, stateNames: ['Now', 'When finished'], replaces: '02c877d0-7a82-420d-99c0-46b34236e208', blocks: s => solids('mirai', [MIRAI], s === 'done' ? MIRAI.h : MIRAI_NOW), draw: buildMirai });
export const KALYANI_B2 = make('fd-kalyani2', { ...more, centre: [320, 535], reach: 230, states: both, stateNames: ['Now', 'When finished'], replaces: '35999016-eb62-4da9-9497-515363326e5f 846494cb-db4e-442a-853d-81745f74f30a c632dfed-665c-4c99-a358-7e6a5e7abc16 ab25834e-9def-448a-8196-5d1496709b71 1f54d8f1-8343-4b57-b07c-a6a70e4811c4 738f9c7f-5965-42df-b07d-45db6ad7214c 73a9e10a-6d01-41fb-aa38-fcab9ac07dbf bd770de2-1dd4-4433-8871-1e5266ee3c19 39519dd6-39ee-40ee-8ea8-8f99ab58d2b9 c90f10fe-d139-4849-9477-366714d7b2ed b0adb79a-3f08-46c7-8b0d-ac7389a6ca72 fc216223-bd68-4f33-be3d-f4e5c8da79de 3db5dd88-a9d7-4487-92d2-c52163ff2464', blocks: s => solids('kalyanib2', [KALYANI2], s === 'done' ? KALYANI2.h : 3), draw: buildKalyani2 });
export const BRYANT_SITE = make('fd-bryant', { ...more, centre: [-165, -30], reach: 340, states: both, stateNames: ['Now', 'How it might look'], replaces: '3c713208-8d16-400e-a5a5-3dba155ce035 1b6d59f2-e4d4-4c73-a4a8-8ab1bd6e080c 95b4d016-a694-4649-b9ac-4fd238abe631 a0a14445-59f7-47f2-b133-077a9c3d1344 b6c9da16-427a-48ae-b39f-2ee1e3e1f6e8 53d4458c-79aa-418d-bdba-f84cbb8ae4a1 01dff24e-e392-468f-8313-b68373766293 48169fb3-b275-4bdc-929b-f424d03e4543 f3f74854-34d6-41e5-b050-0f07eea8ac5b 24f07ef7-3e0f-4762-9d86-491afda3bf45 d881ee58-8008-43ad-a5d7-cdc0188f6526 ca637d43-7dd3-4cea-8069-c4fba3e5d52d fcc1fd4f-f439-4bc8-a609-25f2b475da7b 676deece-7dd3-4129-9c3c-25faf8752c4c c6294a77-e599-49e8-aae2-fa61dda9ee17 f228f5c3-a509-4131-bd09-ae3af1fc22cd 4f54c83d-ceb8-492b-b42f-30ebce834430 fecc6605-1180-4ca9-95ed-c234f5479228 8dcceeb3-fbde-4920-bd2c-c81b258d7e31 d920e2d9-5a06-4d74-895e-049ec6bb9be2 c547dafe-adc4-4913-bf5b-76aeaa41055d b9b8c7ef-76ae-4ec1-9990-0a10a0327433 9d0b34d4-c63f-4b42-bbc4-9ab26407d857 06253f6f-b2df-417f-9470-c2306dea019f cf5c800e-4409-42d9-8c56-b4df8c4a4541 b2ef2a27-aca9-4b4c-864a-c5f3eb0e21df 08ca6084-1200-46a5-aeaa-0e042185f8e3 47326be6-55ca-4d16-8018-9b98d3ebb72f 8304942c-ebb0-4277-8938-8b67a6812b2d', blocks: s => s === 'done' ? solids('bryant', bryantTowers, BRYANT.h) : [bryantNow], draw: buildBryant });

export const THIRD_SET = [CAMPUS, ISB_ROAD, SKYTECH_SITE, OLYMPUS_SITE, STREET_2, KAIROS_SITE, ELAN_SITE, MIRAI_SITE, KALYANI_B2, BRYANT_SITE];
// For the menu: name, building, model, zoom and bearing
export const THIRD_PLACES = [['Microsoft', 'microsoft', CAMPUS, 16, -40], ['ICICI Bank Towers', 'icici', ISB_ROAD, 16.7, 20], ['Sheraton Hyderabad', 'sheraton', ISB_ROAD, 17.2, -50], ['Prestige Skytech', 'skytech', SKYTECH_SITE, 16.5, 50], ['Continental Hospitals', 'continental', SKYTECH_SITE, 17.2, 160],
  ['Sumadhura Olympus', 'olympus', OLYMPUS_SITE, 16.6, 20], ['Star Hospitals and Rainbow Children’s Hospital', 'star', OLYMPUS_SITE, 17.6, 160], ['Financial Hub', 'hub', STREET_2, 17.7, -60], ['Elemental #337', 'elemental', STREET_2, 17.6, 70], ['Vyjayanth Chalets', 'vyjayanth', STREET_2, 17.7, 70],
  ['PNP Towers', 'pnp', STREET_2, 17.8, 150], ['VEDA IIT, Cadence and Ocugen', 'veda', STREET_2, 17.7, 60], ['Myscape Stories', 'stories', STREET_2, 18, 10], ['Kairos by Kurra Infra', 'kairos', KAIROS_SITE, 16.6, 20], ['Myscape Edition', 'edition', KAIROS_SITE, 17, 20],
  ['Elan by Meenakshi', 'elan', ELAN_SITE, 16.3, 40], ['Pavani Mirai', 'mirai', MIRAI_SITE, 16.4, 160], ['Kalyani Tech Park B2', 'kalyanib2', KALYANI_B2, 16.6, 160], ['ASBL Bryant Park', 'bryant', BRYANT_SITE, 15.9, 40]];
