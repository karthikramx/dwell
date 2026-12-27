// A fourth set for the Financial District: homes, offices and the US Consulate, in eight models that follow findist.js and findist2.js.
// Footprints are measured on satellite images and the builders' site plans, looks are by eye from photos and renders.
// Anything marked GUESS is an estimate, mostly heights worked out from the number of floors.
import { SIDES, crane, flush, shell, slabs, turned } from './kit.js';
import { balconies, circle, edgeTrees, facade, make, mid, pool, sign, status } from './findist.js';
import { digger, homes, joined, raft, solids, tipper } from './findist2.js';

const both = { states: ['now', 'done'], stateNames: ['Now', 'When finished'] };
const NOW = { // floors standing in December 2026
  'Tower A': 12, 'Tower B': 32, // R-One: the builder's November 2026 video shows levels 11 and 30 under way, and Tower C at its full 52
  windsor: 13, // GUESS: about nine in the background of R-One's July 2026 video
  encanto: { 'Tower 1': 7, 'Tower 2': 6, 'Tower 3': 3 }, // GUESS, from the builder's October 2026 video
  palais: 8, capital: 14, dsr: 10, sensation: 12, // GUESS: satellite images of 2026 show all four a few floors up
};
const LAND = { // plots
  rone: [[866, 745], [984, 794], [958, 984], [832, 962], [842, 870]],
  windsor: [[868, 688], [924, 564], [1072, 626], [1050, 742], [985, 742]],
  encanto: [[1398, 555], [1467, 550], [1518, 554], [1575, 598], [1524, 615], [1495, 622], [1495, 648], [1487, 699], [1361, 705], [1358, 725], [1320, 713], [1320, 633], [1341, 631], [1385, 585]],
  zenon: [[1568, 660], [1660, 640], [1700, 665], [1822, 662], [1828, 715], [1800, 768], [1738, 782], [1740, 890], [1786, 935], [1790, 1050], [1746, 1064], [1742, 1165], [1636, 1165], [1604, 1110], [1582, 1050], [1572, 900], [1575, 800]],
  palais: [[1060, 1392], [1085, 1290], [1135, 1280], [1245, 1292], [1238, 1386], [1138, 1380], [1108, 1488], [1048, 1478]],
  triton: [[1139, 1386], [1245, 1392], [1226, 1524], [1112, 1500]],
  aurum: [[221, 1189], [222, 1247], [238, 1249], [310, 1247], [341, 1252], [392, 1234], [402, 1264], [416, 1270], [428, 1358], [452, 1358], [452, 1330], [444, 1292], [444, 1280], [463, 1268], [464, 1202], [457, 1196], [457, 1114], [421, 1138], [386, 1137], [345, 1130], [324, 1174], [298, 1186], [237, 1179]],
  capital: [[-736, 20], [-640, 38], [-652, 126], [-738, 110]],
  dsr: [[-826, -104], [-765, -106], [-716, -84], [-713, 0], [-822, 2]],
  mantri: [[-373, -998], [-350, -1068], [-335, -1091], [-294, -1078], [-265, -1049], [-229, -1023], [-238, -957], [-308, -953], [-334, -963]],
  sensation: [[30, -986], [64, -984], [62, -920], [52, -909], [28, -922]],
  fidi: [[-1234, 241], [-1221, 224], [-1136, 254], [-1152, 288]],
  usa: [[-1412, -1314], [-1345, -1314], [-1330, -1296], [-1290, -1290], [-1264, -1252], [-1280, -1226], [-1246, -1150], [-1250, -1104], [-1290, -1085], [-1420, -1136], [-1428, -1160]],
};
// A tower as it stands: bare floors up to `n` of `floors`
const frame = (b, t, n, floors, h) => { b.at(t); for (const f of t.r) shell(b, f, 0, n, h / floors); };
const upTo = (t, n, floors) => t.h * n / floors;

// ---- R-One Diamond Towers ----
// Published on Wikipedia: 204.45, 174.75 and 187.35 m, with 48, 50 and 55 floors. The builder counts 52 levels in the two blocks of flats
const RONE = [
  { name: 'Tower A', at: [911, 816], turn: 14, h: 204.45, floors: 48, r: [mid(80, 84)] },
  { name: 'Tower B', at: [914, 944], turn: 12, h: 174.75, floors: 50, r: [[-19, -31, -2, -10], [2, -31, 19, -10], [-19, -8, -2, 9], [2, -8, 19, 9], [-19, 12, 19, 31]] },
  { name: 'Tower C', at: [855, 933], turn: 12, h: 187.35, floors: 52, r: [[-18, -28, -2, -3], [2, -28, 18, -3], [-18, 3, -2, 28], [2, 3, 18, 28]] },
];
const roneClub = { of: 'rone', at: [868, 881], turn: 12, r: mid(28, 20), h: 14 }; // GUESS height
const roneNow = t => t.name === 'Tower C' ? t.h - 6 : upTo(t, NOW[t.name], t.floors);
function buildRone(b, done, r) { // two ribbed cream towers and a stack of glass boxes above shops
  b.at().flat(done ? 'paver' : 'soil', LAND.rone, 0.05);
  for (const t of RONE) {
    const f = t.r[0], [x0, z0, x1, z1] = f, top = t.h - 7;
    if (!done) { frame(b, t, t.name === 'Tower C' ? 52 : NOW[t.name], t.name === 'Tower C' ? 52 : t.floors, t.name === 'Tower C' ? t.h - 6 : t.h); continue; }
    if (t.name === 'Tower A') {
      b.at(t); facade(b, f, 22, 5, { wall: 'sand', glass: 'glass', piers: 9, pier: 1, sill: 0.3, out: 1 });
      [[[-34, -36, 34, 36], 22, 92], [[-38, -32, 30, 38], 97, 150], [[-30, -36, 36, 30], 155, 198]].forEach(([k, y0, y1], i) => { // GUESS: how the glass boxes shift
        facade(b, k, y1, Math.round((y1 - y0) / 4.2), { y0, wall: 'pearl', glass: i === 1 ? 'teal' : 'blue', piers: 7, pier: 0.5, sill: 0.2 }); b.box('dark', -26, 26, y1, y1 + 5, -28, 28); b.box('green', k[0] + 1, k[2] - 1, y1 + 1, y1 + 2.4, k[3] - 4, k[3] - 1);
      });
      b.box('white', -20, 20, 198, t.h, -20, 20); sign(b, 'R-ONE', [-30, -36, 36, 30], SIDES[0], 190, 9); sign(b, 'R-ONE', [-34, -36, 34, 36], SIDES[1], 84, 9); continue;
    }
    b.at(t); homes(b, t.r, top, t.floors, { wall: 'cream', accent: 'bronze', bay: 12, cap: 0, strip: [0.55, 0.68], rise: 5 });
    b.box('slate', -2.2, 2.2, 0, t.h - 2, Math.min(...t.r.map(q => q[1])) + 4, Math.max(...t.r.map(q => q[3])) - 4);
    for (const q of t.r) { b.box('window', q[0] + 3, q[2] - 3, top + 1, t.h - 1, q[1] + 3, q[3] - 3); b.box('cream', q[0] + 1, q[2] - 1, t.h - 1, t.h, q[1] + 1, q[3] - 1); }
  }
  if (!done) { crane(b.at(), 893, 818, 96, 42); crane(b, 934, 800, 88, 34); crane(b, 885, 948, 152, 40); crane(b, 832, 930, 206, 30); tipper(b, 965, 880, 100); return edgeTrees(LAND.rone, 26, 4, r); }
  b.at(roneClub); facade(b, roneClub.r, roneClub.h - 1, 3, { wall: 'white', glass: 'glass', piers: 6, pier: 0.8 }); pool(b, { at: [900, 893], turn: 12 }, 24, 9); return edgeTrees(LAND.rone, 9, 7, r);
}

// ---- Western Windsor Park ----
const WINDSOR = { h: 94, floors: 21, base: 16 }; // GUESS height: 21 floors
const windsor = [['West tower', 921.5, 638.5], ['East tower', 986.6, 670]].map(([name, x, z]) => ({ name, at: [x, z], turn: 23.5, h: WINDSOR.h, r: [mid(52, 98)] }));
function buildWindsor(b, done, r) { // blue glass with white ticks, a gold-screened middle with an open slot, and a broad canopy on slanted columns
  const { h, floors, base } = WINDSOR; b.at().flat(done ? 'paver' : 'soil', LAND.windsor, 0.05);
  for (const t of windsor) {
    const f = t.r[0], [x0, z0, x1, z1] = f; if (!done) { frame(b, t, NOW.windsor, floors, h); continue; }
    b.at(t); b.box('glass', x0 + 6, x1 - 6, 0, base, z0 + 8, z1 - 8); b.box('timber', x0 - 1, x1 + 1, base, base + 1.4, z0 - 4, z1 + 4); b.box('green', x0, x1, base + 1.4, base + 2.4, z0 - 3, z1 + 3);
    for (const v of [z0 - 2, z1 + 1]) for (let u = x0 + 2; u < x1; u += 9.6) b.box('bronze', u, u + 1, 0, base, v, v + 1);
    facade(b, f, h - 7, floors - 4, { y0: base + 1.4, wall: 'pearl', glass: 'blue', piers: 5, pier: 0.4, sill: 0.14 }); b.box('blue', x0 + 5, x1 - 5, h - 7, h - 1, z0 + 4, z1 - 4); b.box('dark', x0 + 9, x1 - 9, h - 1, h - 0.4, z0 + 9, z1 - 9);
    for (const s of SIDES) for (let i = 0; i < 90; i++) { const a = 0.03 + r() * 0.92, y = base + 4 + r() * (h - base - 16); b.against('white', f, s, a, a + 0.006, 0, 0.5, y, y + 3); }
    for (const s of [SIDES[1], SIDES[3]]) { b.against('gold', f, s, 0.3, 0.7, 0, 1.8, base + 1.4, h); b.against('window', f, s, 0.43, 0.57, 1.8, 2, base + 4, h - 9); for (let k = 1; k < 6; k++) b.against('timber', f, s, 0.38, 0.62, 1.8, 2.8, base + k * 11, base + k * 11 + 1.2); sign(b, 'WESTERN', [x0, z0 - 2, x1, z1 + 2], s, h - 4.4, 4, 0.5, 0.2); }
  }
  if (!done) { crane(b.at(), 902, 628, 92, 44); crane(b, 1008, 690, 90, 40); tipper(b, 1035, 690, 60); return edgeTrees(LAND.windsor, 26, 4, r); }
  return edgeTrees(LAND.windsor, 9, 7, r);
}
// ---- Lansum Encanto ----
const ENCANTO = { h: 223.9, floors: 61 }; // published: 223.9 m, ground + 60 floors
const encantoWings = [[-24, -20, -3, -3], [3, -20, 24, -3], [-24, 3, -3, 20], [3, 3, 24, 20]];
const encantoTowers = [['Tower 1', 1464, 596], ['Tower 2', 1437, 653], ['Tower 3', 1367, 662]].map(([name, x, z]) => ({ name, at: [x, z], turn: 0, h: ENCANTO.h, r: encantoWings }));
const encantoClub = { of: 'encanto', at: [1524, 582], turn: 12, r: mid(34, 40), h: 24 }; // GUESS height
function buildEncanto(b, done, r) { // bronze and charcoal wings whose roofs tilt outwards like open wings, and a clubhouse of twisted, planted trays
  const { h, floors } = ENCANTO; b.at().flat(done ? 'lawn' : 'soil', LAND.encanto, 0.05);
  if (!done) {
    for (const t of encantoTowers) { frame(b, t, NOW.encanto[t.name], floors, h); b.box('raw', -4, 4, 0, NOW.encanto[t.name] * h / floors + 3, -9, 9); }
    crane(b.at(), 1432, 626, 58, 40); crane(b, 1395, 668, 52, 38); crane(b, 1495, 600, 56, 36); tipper(b, 1510, 640, 30); digger(b, 1525, 585, 200); return edgeTrees(LAND.encanto, 26, 4, r);
  }
  for (const t of encantoTowers) {
    b.at(t); b.box('dark', -5, 5, 0, h - 8, -19, 19); b.box('dark', -23, 23, 0, h - 14, -3.4, 3.4);
    homes(b, t.r, h - 14, floors, { wall: 'tan', accent: 'dark', bay: 11, cap: 0, strip: [0.56, 0.9], rise: 3 });
    for (const [x0, z0, x1, z1] of t.r) { const s = x0 < 0 ? -1 : 1; b.box('window', x0 + 2, x1 - 2, h - 13, h - 7, z0 + 2, z1 - 2); for (let i = 0; i < 6; i++) { const a = s < 0 ? x1 - (i + 1) * 3.9 : x0 + i * 3.9; b.box('bronze', a, a + 3.9, h - 7 + i * 1.15, h - 5.7 + i * 1.15, z0 - 1.5, z1 + 1.5); } }
  }
  for (let i = 0; i < 6; i++) { b.at({ at: encantoClub.at, turn: 12 + (i % 2 ? 9 : -5) }); b.box('glass', -13, 13, i * 4, i * 4 + 3, -16, 16); b.box('white', -17, 17, i * 4 + 3, i * 4 + 4, -20, 20); if (i > 1) b.box('green', -17.4, 17.4, i * 4 + 4, i * 4 + 4.9, 17, 20.2); }
  pool(b, { at: [1392, 628], turn: 0 }, 14, 8); b.at({ at: [1335, 675], turn: 0 }).box('clay', -7, 7, 0.05, 0.16, -14, 14); return edgeTrees(LAND.encanto, 7, 7, r);
}

// ---- Aparna Zenon ----
const ZENON = { h: 104, floors: 33 }; // GUESS height: 33 floors
const zenonPlan = [[-30, -17, -3, -2], [3, -17, 30, -2], [-30, 2, -3, 17], [3, 2, 30, 17]]; // two rows of four homes
const zenonTowers = [['C', 1611, 692], ['B', 1628, 742], ['A', 1628, 791], ['N', 1618, 869], ['M', 1621, 918], ['L', 1620, 973], ['K', 1620, 1022], ['D', 1788, 692], ['E', 1764, 742], ['F', 1729, 918], ['G', 1747, 972], ['H', 1747, 1022], ['J', 1658, 1116, 90], ['I', 1709, 1116, 90]] // GUESS: which letter goes with B, G, J, K, L and N
  .map(([n, x, z, turn = 0]) => ({ name: `Block ${n}`, at: [x, z], turn, r: zenonPlan }));
const zenonClub = [[-16, -13, 16, 15], [-20, 26, 20, 56]].map((r, i) => ({ of: 'zenon', at: [1711, 838], turn: 0, r, h: [16, 10][i] })); // GUESS heights
function buildZenon(b, r) { // plain white towers with dark-brown stripes, narrow balconies and raised frames on the roof
  const { h, floors } = ZENON, top = h - 5; b.at().flat('lawn', LAND.zenon, 0.05);
  for (const t of zenonTowers) {
    b.at(t); b.box('paver', -38, 38, 0.05, 0.12, -25, 25); b.box('grey', -28, 28, 0, h - 2, -2.2, 2.2); b.box('grey', -3.2, 3.2, 0, h - 3, -10, 10);
    for (const f of t.r) {
      facade(b, f, top, floors, { wall: 'white', piers: 4.5, pier: 2.3, sill: 0.5 }); const long = f[1] < 0 ? SIDES[3] : SIDES[1], end = f[0] < 0 ? SIDES[2] : SIDES[0];
      balconies(b, f, long, 0.4, 0.6, top, floors, { out: 1.5 }); for (const a of [0.08, 0.86]) b.against('brown', f, long, a, a + 0.06, 0, 0.5, 6, top + 1); b.against('brown', f, end, 0.42, 0.58, 0, 0.5, 6, top + 1);
      for (const [a, c] of [[f[0], f[0] + 9], [f[2] - 9, f[2]]]) { b.box('white', a, c, top + 1, h, f[1], f[3]); b.box('brown', a - 0.2, c + 0.2, h - 1.4, h - 0.4, f[1] - 0.3, f[3] + 0.3); }
    }
  }
  for (const k of zenonClub) { b.at(k); facade(b, k.r, k.h - 1, Math.round(k.h / 4), { wall: 'white', glass: 'glass', piers: 7, pier: 0.7, sill: 0.25, out: 1.2 }); b.box('timber', k.r[0] - 2, k.r[2] + 2, k.h, k.h + 0.7, k.r[1] - 2, k.r[3] + 2); }
  pool(b, { at: [1709, 800], turn: 0 }, 12, 30); for (const [x, z, mat] of [[1677, 970, 'azure'], [1691, 970, 'azure'], [1640, 1092, 'azure'], [1684, 1022, 'lawn'], [1692, 742, 'clay']]) b.at({ at: [x, z], turn: 0 }).box(mat, -6, 6, 0.05, 0.18, -14, 14);
  b.at({ at: [1662, 658], turn: -30 }); b.box('white', -20, 20, 7, 8.4, -5, 5); for (const u of [-18, 0, 17]) b.box('timber', u, u + 1.4, 0, 7, -3, 3); return edgeTrees(LAND.zenon, 8, 7, r);
}
// ---- Sumadhura Palais Royale ----
// Published on Wikipedia: 211, 197 and 182.9 m, with 54, 50 and 50 floors. GUESS: which tower stands where; the widest is drawn as the tallest, as in the renders
const PALAIS = [
  { name: 'Tower 1', at: [1086, 1434], turn: 11, h: 211, floors: 54, r: [[-15, -38, 15, -15], [-13, -12, 13, 12], [-15, 15, 15, 38]] },
  { name: 'Tower 2', at: [1137, 1341], turn: 11, h: 197, floors: 50, r: [[-21, -20, -3, 20], [3, -20, 21, 20]] },
  { name: 'Tower 3', at: [1203, 1346], turn: 11, h: 182.9, floors: 50, r: [[-20, -19, -3, 19], [3, -19, 20, 19]] },
];
function buildPalais(b, done, r) { // white ribs and blue glass between brown screens, joined by bridges, with a deep bronze crown
  b.at().flat(done ? 'paver' : 'soil', LAND.palais, 0.05);
  for (const t of PALAIS) {
    if (!done) { frame(b, t, NOW.palais, t.floors, t.h); b.box('raw', -3, 3, 0, upTo(t, NOW.palais, t.floors) + 4, -8, 8); continue; }
    const wide = t.r.length === 3, top = t.h - 9; b.at(t); homes(b, t.r, top, t.floors, { y0: 10, wall: 'white', accent: 'blue', bay: 13, cap: 0, strip: [0.55, 0.85], rise: 4 });
    if (wide) b.box('bronze', -9, 9, 0, t.h - 4, -36, 36); else b.box('brown', -4, 4, 0, t.h - 6, -14, 14);
    if (!wide) for (let y = 34; y < top; y += 32) b.box('bronze', -3.4, 3.4, y, y + 4, -19, 19); // bridges
    for (const q of t.r) { b.box('glass', q[0] + 2, q[2] - 2, top + 1, t.h - 2.4, q[1] + 2, q[3] - 2); b.box('bronze', q[0] - 1.4, q[2] + 1.4, t.h - 2.4, t.h, q[1] - 1.4, q[3] + 1.4); for (const s of SIDES) if (!joined(t.r, q, s)) for (const a of [0, 0.32, 0.64, 0.96]) b.against('bronze', q, s, a, a + 0.04, 0, 1.2, top - 8, t.h - 2.4); }
  }
  if (!done) { crane(b.at(), 1112, 1430, 64, 34); crane(b, 1166, 1338, 62, 38); crane(b, 1230, 1348, 60, 36); tipper(b, 1165, 1300, 0); tipper(b, 1075, 1375, 80); return edgeTrees(LAND.palais, 26, 4, r); }
  b.at({ at: [1078, 1484], turn: 11 }); b.box('terracotta', -24, 24, 0, 9, -5, -2); b.box('white', -24, 24, 9, 10, -7, 3); sign(b, 'PALAIS ROYALE', [-24, -7, 24, 3], SIDES[1], 12, 4, 0.5, 0.1);
  pool(b, { at: [1172, 1303], turn: 5 }, 30, 10); return edgeTrees(LAND.palais, 9, 7, r);
}

// ---- Phoenix Triton ----
const TRITON = { at: [1163.7, 1436.5], turn: 10.5, h: 175.1, floors: 42, base: 20, r: [mid(57, 78)] }; // published on Wikipedia: 175.1 m and 42 floors
function buildTriton(b, done, r) { // a dark blue glass tower with white fins that sweep up its corners in a curve
  const { h, floors, base } = TRITON, f = TRITON.r[0], [x0, z0, x1, z1] = f, step = h / floors; b.at().flat('paver', LAND.triton, 0.05); b.at(TRITON);
  if (!done) { shell(b, f, 0, floors, (h - 4) / floors); b.box('raw', -14, 14, h - 4, h, -22, 22); for (const s of [SIDES[1], SIDES[2]]) b.against('blue', f, s, 0.01, 0.99, 0, 0.4, base, base + step * 14); crane(b, x1 + 6, 0, h + 16, 40); tipper(b, 1218, 1430, 100); return edgeTrees(LAND.triton, 18, 4, r); } // GUESS: how far the glass has gone up
  facade(b, f, base, 5, { wall: 'dark', glass: 'glass', piers: 8, pier: 0.6, sill: 0.3, out: 1 }); b.box('blue', x0, x1, base + 1, h - 4, z0, z1); slabs(b, 'azure', f, 1, 37, base + 1, (h - 5 - base) / 37, 0.4, flush(0.1));
  for (const s of SIDES) for (let i = 1; i < 24; i++) { const t = i / 24, bend = 0.5 + 0.5 * Math.cos(t * Math.PI), y = base + (h - base - 10) * bend * bend; b.against('white', f, s, t, t + 0.007, 0, 0.9, y, h - 1); }
  b.box('blue', x0 + 1, x1 - 1, h - 4, h - 1, z0 + 1, z1 - 1); b.box('white', x0, x1, h - 1, h, z0, z1); b.box('grey', x0 + 4, x1 - 4, h, h + 0.2, z0 + 4, z1 - 4); sign(b, 'PHOENIX', f, SIDES[1], h - 12, 7, 0.24, 1.2); sign(b, 'PHOENIX', f, SIDES[2], h - 12, 7, 0.76, 1.2);
  return edgeTrees(LAND.triton, 9, 7, r);
}
// ---- Aurum by Sree Varaaha ----
// Published on Wikipedia: 229.7, 228.2, 221.6 and 221.6 m, with 56 floors
const AURUM = { floors: 56, base: 14 }, slim = (w, d) => [[-w / 2, -d / 2, -2, d / 2], [2, -d / 2, w / 2, d / 2]];
const aurumTowers = [['Tower A', 281, 1222, 229.7, 56, 22], ['Tower B', 358, 1210, 228.2, 46, 28], ['Tower C', 430, 1240, 221.6, 38, 30], ['Tower D', 428, 1183, 221.6, 38, 32]].map(([name, x, z, h, w, d]) => ({ name, at: [x, z], turn: 0, h, r: slim(w, d) }));
const aurumRafts = { of: 'aurum', at: [281, 1224], turn: 0, r: mid(76, 40), h: 5 }, aurumClub = { of: 'aurum', at: [358, 1161], turn: 0, r: mid(48, 9), h: 9 }; // GUESS height
function buildAurum(b, done, r) { // slim white towers of two homes a floor, with bronze blades between them that rise into tall crowns
  b.at().flat(done ? 'lawn' : 'soil', LAND.aurum, 0.05);
  if (!done) {
    b.at(aurumRafts); raft(b, [aurumRafts.r]); shell(b, [-38, -20, 14, 20], 0, 1, 4.6); b.at(aurumTowers[2]); raft(b, [mid(46, 38)]); b.at(aurumTowers[3]); raft(b, [mid(46, 36)]);
    b.at().flat('rawDark', [[336, 1194], [380, 1194], [380, 1226], [336, 1226]], 0.12); crane(b, 292, 1198, 46, 40); crane(b, 402, 1222, 48, 36); digger(b, 352, 1212, 40); digger(b, 370, 1180, 160); tipper(b, 372, 1235, 10); tipper(b, 330, 1200, 90);
    b.at({ at: [355, 1160], turn: 8 }).box('blue', -9, 9, 0, 5, -12, 12); return edgeTrees(LAND.aurum, 24, 4, r);
  }
  for (const t of aurumTowers) {
    const top = t.h - 14, z = t.r[0][3]; b.at(t); homes(b, t.r, top, AURUM.floors - 2, { y0: AURUM.base, wall: 'white', accent: 'tan', bay: 15, cap: 0, strip: [0.6, 0.7], rise: 6 });
    b.box('bronze', -2.4, 2.4, 0, t.h, -z - 1.6, z + 1.6); for (const q of t.r) { const e = q[0] < 0 ? q[0] : q[2] - 1; b.box('white', e, e + 1, 0, t.h - 2, -z * 0.5, z * 0.5); b.box('glass', q[0] + 3, q[2] - 3, top + 1, t.h - 5, q[1] + 3, q[3] - 3); b.box('white', q[0] + 1, q[2] - 1, t.h - 5, t.h - 4, q[1] + 1, q[3] - 1); }
    for (let i = 5; i < 54; i += 6) for (const s of [SIDES[1], SIDES[3]]) for (const q of t.r) b.against('green', q, s, 0.1, 0.46, 1, 1.6, AURUM.base + i * (top - AURUM.base) / 54, AURUM.base + i * (top - AURUM.base) / 54 + 1.3);
  }
  b.at(aurumClub); facade(b, aurumClub.r, aurumClub.h - 1, 2, { wall: 'white', glass: 'glass', piers: 7, pier: 0.7 }); pool(b, { at: [358, 1148], turn: 0 }, 34, 9); for (const [x, z, mat] of [[229, 1230, 'azure'], [229, 1207, 'azure'], [250, 1190, 'blue']]) b.at({ at: [x, z], turn: 0 }).box(mat, -6, 6, 0.05, 0.18, -8, 8);
  b.at().flat('paver', [[414, 1262], [444, 1262], [448, 1356], [430, 1356]], 0.1); b.at({ at: [440, 1350], turn: 0 }); b.box('white', -11, 11, 5, 6, -2, 2); for (const u of [-10, 9]) b.box('bronze', u, u + 1, 0, 5, -1, 1); sign(b, 'AURUM', [-11, -2, 11, 2], SIDES[1], 7.6, 3.4, 0.5, 0.1);
  return edgeTrees(LAND.aurum, 8, 7, r);
}
// ---- Capital 45 ----
const CAPITAL = { at: [-690, 74], turn: 10.5, h: 177.5, floors: 47, base: 9, r: [[-25, -24, -3, 23], [3, -20, 25, 25]] }; // published: 177.5 m and 47 floors
const capitalClub = { of: 'capital', at: [-659, 108], turn: 10.5, r: mid(14, 18), h: 6 }; // GUESS
function buildCapital(b, done, r) { // white wings wrapped in long terraces, with brown arched frames, a white lift tower between them and a pavilion roof
  const { h, floors, base } = CAPITAL, top = h - 16, step = (top - base) / floors; b.at().flat(done ? 'paver' : 'soil', LAND.capital, 0.05); b.at(CAPITAL);
  if (!done) { for (const f of CAPITAL.r) shell(b, f, 0, NOW.capital, h / floors); b.box('raw', -3.2, 3.2, 0, upTo(CAPITAL, NOW.capital, floors) + 5, -8, 8); crane(b, 0, -28, 84, 40); tipper(b, -665, 60, 100); return edgeTrees(LAND.capital, 20, 4, r); }
  b.box('sand', -26, 26, 0, base - 1, -25, 26); b.box('white', -3.4, 3.4, 0, top + 4, -17, 17);
  for (const f of CAPITAL.r) {
    facade(b, f, top, floors, { y0: base, wall: 'white', glass: 'window', piers: 7, pier: 0.9, sill: 0.2 });
    for (const s of SIDES) if (!joined(CAPITAL.r, f, s)) { balconies(b, f, s, 0, 1, top, floors, { y0: base, out: 2.2 }); for (let i = 1; i < floors - 4; i += 6) for (const a of [0.2, 0.66]) { const o = a + (i % 12 === 1 ? 0.08 : 0), y = base + i * step; b.against('brown', f, s, o, o + 0.025, 2.2, 2.6, y, y + step * 5); b.against('brown', f, s, o, o + 0.14, 2.2, 2.6, y + step * 5 - 1, y + step * 5); } }
    b.box('green', f[0] + 1, f[2] - 1, top + 1, top + 2.6, f[1] + 1, f[3] - 1);
  }
  for (let y = 40; y < top; y += 26) b.box('timber', -3.6, 3.6, y, y + 4, -19, 19); // garden decks
  b.box('tan', -16, 12, top + 1, h - 2, -14, 14); b.box('window', -16.2, 12.2, top + 5, h - 4, -8, 8); b.box('bronze', -20, 16, h - 2, h - 1, -18, 18); b.box('bronze', -15, 11, h - 1, h, -13, 13);
  b.at(capitalClub); facade(b, capitalClub.r, capitalClub.h - 1, 1, { wall: 'white', glass: 'glass', piers: 5, pier: 0.6 }); return edgeTrees(LAND.capital, 8, 6, r);
}

// ---- DSR Tech Park ----
const DSR = { at: [-776, -42.5], turn: 5, h: 104, floors: 25, base: 17, r: [mid(65, 72)] }; // GUESS: height and floors, counted on the builder's picture
function buildDsr(b, done, r) { // blue glass over a grey car-park base, cut by planted ledges, with a boxed frame round the upper floors
  const { h, floors, base } = DSR, f = DSR.r[0], [x0, z0, x1, z1] = f; b.at().flat(done ? 'paver' : 'soil', LAND.dsr, 0.05); b.at(DSR);
  if (!done) { shell(b, f, 0, NOW.dsr, h / floors); crane(b, 0, z0 - 5, 66, 40); crane(b, x1 + 4, 20, 62, 34); tipper(b, -724, -40, 90); return edgeTrees(LAND.dsr, 20, 4, r); }
  b.box('slate', x0, x1, 0, base, z0, z1); for (const s of SIDES) for (let k = 1; k < 4; k++) for (const [a, c] of [[0.04, 0.46], [0.54, 0.96]]) b.against('dark', f, s, a, c, 0, 0.2, k * 4, k * 4 + 2.2);
  for (const [y0, y1, k] of [[base + 2, 48, 0], [50, 59, 1.6], [61, 88, 0], [90, 99, 1.6]]) {
    const q = [x0 - k, z0 - k, x1 + k, z1 + k]; facade(b, q, y1, Math.round((y1 - y0) / 3.9), { y0, wall: 'pearl', glass: 'blue', piers: 4.5, pier: 0.25, sill: 0.12 }); b.box('slate', q[0] - 1.2, q[2] + 1.2, y1, y1 + 1, q[1] - 1.2, q[3] + 1.2); b.box('green', x0 - 0.6, x1 + 0.6, y1 + 1, y1 + 2, z0 - 0.6, z1 + 0.6);
  }
  for (const s of SIDES) b.against('slate', f, s, 0.48, 0.55, 0, 2, 0, 50); b.box('slate', -14, 14, 100, h, -12, 12); b.box('clay', -14.4, 14.4, h - 5, h, -12.4, 12.4); sign(b, 'DSR', [-14.4, -12.4, 14.4, 12.4], SIDES[3], h - 2.5, 5, 0.5, 0.2); sign(b, 'DSR', [-14.4, -12.4, 14.4, 12.4], SIDES[0], h - 2.5, 5, 0.5, 0.2);
  return edgeTrees(LAND.dsr, 9, 6, r);
}
// ---- Mantri Celestia ----
const MANTRI = { h: 76, floors: 24 }; // GUESS height: 24 floors
const mantriPlan = [[-20, -14, -4, -2], [4, -14, 20, -2], [-20, 2, -4, 14], [4, 2, 20, 14]];
const mantriTowers = [[-342, -1004], [-310.5, -975], [-263, -975], [-253, -1015], [-286.5, -1040], [-318.5, -1071]].map(at => ({ at, turn: 16.5, r: mantriPlan }));
const mantriClub = { of: 'mantri', at: [-338, -1040], turn: 16.5, r: mid(24, 13), h: 8 }; // GUESS height
function buildMantri(b, r) { // six cream towers in two rows round a garden, with paired balconies and grey recesses
  const { h, floors } = MANTRI, top = h - 4; b.at().flat('lawn', LAND.mantri, 0.05);
  for (const t of mantriTowers) {
    b.at(t); b.box('grey', -5, 5, 0, h, -11, 11); b.box('grey', -18, 18, 0, top, -2.2, 2.2);
    for (const f of t.r) { facade(b, f, top, floors, { wall: 'cream', piers: 4, pier: 1.9, sill: 0.45 }); const s = f[1] < 0 ? SIDES[3] : SIDES[1], e = f[0] < 0 ? SIDES[2] : SIDES[0]; balconies(b, f, s, 0.32, 0.68, top, floors, { slab: 'cream', out: 1.3 }); b.against('tan', f, e, 0.4, 0.6, 0, 0.5, 0, top + 1); b.box('white', f[0] + 1, f[2] - 1, top + 1, top + 2, f[1] + 1, f[3] - 1); }
  }
  b.at(mantriClub); facade(b, mantriClub.r, mantriClub.h - 1, 2, { wall: 'white', glass: 'glass', piers: 6 }); pool(b, { at: [-319, -1034], turn: 16.5 }, 9, 13); return edgeTrees(LAND.mantri, 7, 7, r);
}

// ---- Sensation Hyderabad One ----
const SENSATION = { at: [47.5, -957], turn: 2, h: 165, floors: 47, base: 18, r: [mid(23, 46)] }; // GUESS height: 47 floors
function buildSensation(b, done, r) { // a thin slab of cream panels with a sheet of green glass down each long side, rising to a point at one end
  const { h, floors, base } = SENSATION, f = SENSATION.r[0], [x0, z0, x1, z1] = f; b.at().flat(done ? 'paver' : 'soil', LAND.sensation, 0.05); b.at(SENSATION);
  if (!done) { shell(b, f, 0, NOW.sensation, h / floors); b.box('raw', -4, 4, 0, upTo(SENSATION, NOW.sensation, floors) + 7, -9, 9); crane(b, x0 - 4, -10, 70, 26); tipper(b, 45, -918, 20); return edgeTrees(LAND.sensation, 14, 4, r); }
  facade(b, [x0 + 1, z0 + 1, x1 - 1, z1 - 1], base, 5, { wall: 'slate', glass: 'glass', piers: 2.4, pier: 0.4, sill: 0.15 });
  b.box('cream', x0, x1, base, h - 16, z0, z1); for (let y = base + 6; y < h - 16; y += 6) b.box('tan', x0 - 0.04, x1 + 0.04, y, y + 0.14, z0 - 0.04, z1 + 0.04);
  for (let i = 0; i < 8; i++) b.box('cream', x0, x1, h - 16, h - 14 + i * 2, z0 + i * 2.6, z0 + (i + 1) * 2.6); b.box('cream', x0, x1, h - 16, h, z0 + 20.8, z0 + 26);
  for (const s of [SIDES[0], SIDES[2]]) { b.against('teal', f, s, 0.16, 0.8, 0, 0.8, base - 2, h - 15); for (let k = 0; k <= 14; k++) b.against('eave', f, s, 0.16 + k * 0.0455, 0.165 + k * 0.0455, 0.8, 1.5, base - 2, h - 13); }
  for (const s of [SIDES[1], SIDES[3]]) { b.against('window', f, s, 0.42, 0.58, 0, 0.3, base, h - 18); for (let k = 0; k < 6; k++) b.against('eave', f, s, 0.38, 0.6, 0.2, 1.4, base + 8 + k * 23, base + 19 + k * 23); } sign(b, 'HYDERABAD ONE', f, SIDES[1], base - 3, 4, 0.5, 0.8);
  return edgeTrees(LAND.sensation, 8, 6, r);
}
// ---- 9 FiDi by Terminus ----
const FIDI = { at: [-1190, 252], turn: 25, h: 86, floors: 19, base: 13, r: [mid(66, 26)] }; // GUESS height: ground + 19 floors
// ---- US Consulate General ----
// Only what can be seen from the street and in published photos. GUESS: all heights
const USA_H = 21, usaBars = [{ at: [-1360, -1231], turn: 0, r: mid(24, 46), h: USA_H + 5 }, { at: [-1345, -1188], turn: 35.5, r: mid(100, 29), h: USA_H }, { at: [-1301, -1146], turn: 2, r: mid(20, 52), h: USA_H }];
const usa = [...usaBars, { at: [-1388, -1163], turn: 1, r: mid(21, 38), h: 9 }].map(k => ({ of: 'usa', ...k }));
const ribbon = (b, points, w, y) => points.slice(1).forEach((p, i) => { const q = points[i], l = Math.hypot(p[0] - q[0], p[1] - q[1]), turn = Math.atan2(p[1] - q[1], p[0] - q[0]) * 180 / Math.PI; b.at({ at: [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], turn }); b.box('white', -l / 2 - w * 0.2, l / 2 + w * 0.2, y, y + 0.4, -w / 2, w / 2); for (const u of [-l / 4, l / 4]) b.box('grey', u - 0.15, u + 0.15, 0, y, -0.15, 0.15); });
// ---- cards and menu ----
const signs = { 'R-ONE': '#ffffff', WESTERN: '#b3202e', 'PALAIS ROYALE': '#6d5a35', PHOENIX: '#ffffff', AURUM: '#8a6a24', DSR: '#ffffff', 'HYDERABAD ONE': '#ffffff', '9 FiDi': '#f3c6dc', 'UNITED STATES OF AMERICA': '#5b4a35' };
const height = (s, h, guess) => [s === 'done' ? 'Height' : 'Planned height', h, guess];
const pick = (list, part) => list.find(t => t.name === part);
const cards = {
  rone: { name: 'R-One Diamond Towers', rows: (s, part) => { const t = pick(RONE, part) ?? RONE[0]; return [status(s, t.name === 'Tower C' ? 'At full height since July 2026, finishing under way' : `About ${NOW[t.name]} floors up`), height(s, t.h), ['Floors', t.name === 'Tower C' ? '55, of which 52 are flats' : `${t.floors}`], ...t.name === 'Tower A' ? [['Ready', '2028']] : [], ['Type', t.name === 'Tower A' ? 'office and shops' : 'apartments']]; } },
  windsor: { name: 'Western Windsor Park', rows: s => [status(s, `About ${NOW.windsor} floors up, a guess`), height(s, WINDSOR.h, 1), ['Floors', '21'], ['Towers', '2, on 7.95 acres'], ['Ready', 'December 2027'], ['Type', 'office']] },
  encanto: { name: 'Lansum Encanto', rows: (s, part) => [status(s, `About ${NOW.encanto[part] ?? 6} floors up`), height(s, ENCANTO.h), ['Floors', 'Ground + 60'], ['Towers', '3, on 5.7 acres'], ['Ready', 'December 2029 to April 2030'], ['Type', 'apartments']] },
  zenon: { name: 'Aparna Zenon', rows: () => [['Height', ZENON.h, 1], ['Floors', '33'], ['Towers', '14, on 30 acres'], ['Homes', '3,664'], ['Status', 'Towers up, last work under way'], ['Ready', 'September 2027'], ['Type', 'apartments']] },
  palais: { name: 'Sumadhura Palais Royale', rows: (s, part) => { const t = pick(PALAIS, part) ?? PALAIS[0]; return [status(s, `About ${NOW.palais} floors up, a guess`), height(s, t.h), ['Floors', `${t.floors}`], ['Homes', '523, on 7.35 acres'], ['Ready', 'December 2029 to April 2030'], ['Type', 'apartments']]; } },
  triton: { name: 'Phoenix Triton', rows: s => [status(s, 'At full height, glass going on'), ['Height', TRITON.h], ['Floors', '42'], ['Type', 'office']] },
  aurum: { name: 'Aurum by Sree Varaaha', rows: (s, part) => [status(s, 'Foundations and basements'), height(s, (pick(aurumTowers, part) ?? aurumTowers[0]).h), ['Floors', '56'], ['Towers', '4, on 6 acres'], ['Ready', 'December 2030'], ['Type', 'apartments']] },
  capital: { name: 'Capital 45 by Varma', rows: s => [status(s, `About ${NOW.capital} floors up, a guess`), height(s, CAPITAL.h), ['Floors', '47'], ['Homes', '90, on 1.9 acres'], ['Ready', 'October 2027 to January 2028'], ['Type', 'apartments']] },
  dsrtech: { name: 'DSR Tech Park', rows: s => [status(s, `About ${NOW.dsr} floors up, a guess`), height(s, DSR.h, 1), ['Floors', `about ${DSR.floors}, not published`], ['Plot', '3.07 acres'], ['Ready', 'December 2027'], ['Type', 'office']] },
  mantri: { name: 'Mantri Celestia', rows: () => [['Height', MANTRI.h, 1], ['Floors', '24'], ['Towers', '6'], ['Homes', '1,152'], ['Status', 'Complete'], ['Type', 'apartments']] },
  sensation: { name: 'Sensation Hyderabad One', rows: s => [status(s, `About ${NOW.sensation} floors up, a guess`), height(s, SENSATION.h, 1), ['Floors', '47'], ['Units', '1,942 studios and offices'], ['Ready', 'October 2027 to February 2028'], ['Type', 'office']] },
  fidi: { name: '9 FiDi by Terminus', rows: s => [status(s, 'Basements done, first floors starting'), height(s, FIDI.h, 1), ['Floors', 'Ground + 19'], ['Plot', '1 acre'], ['Ready', '2028 to 2030, sources differ'], ['Type', 'office']] },
  usa: { name: 'US Consulate General Hyderabad', rows: () => [['Height', USA_H, 1], ['Opened', 'March 2023'], ['Plot', '12.2 acres'], ['Architects', 'Richärd Kennedy and Integrus'], ['Type', 'consulate']] },
};

export const DIAMOND = make('fd-diamond', { cards, signs, centre: [935, 775], reach: 230, ...both, replaces: '76f1db08-ee97-49e3-9415-3c02428e84d1 6d892aa7-151d-4147-84b8-de19f2429da2 53cf92ab-5fd7-44a7-8410-c05002e271b0 847bb93c-d253-4b94-b391-241de8ebcd70 c568ff7b-b084-4a58-afe6-fa8a27aa0fbe 9eae492e-ad1a-4a20-87b2-00f34354c9e3 2cccf7e0-5dae-4a2f-a0ce-db026a8f5a3e d1b50001-8127-4432-8e4c-f502c98eee6a 164df745-56f8-4ef2-aaff-bd74aeff2220 99eecbd2-d105-4432-96ed-58d788f750e3 4a9e1168-dd36-4cce-8167-51768fcd99ad 5ab39725-d1fa-4b37-bf54-8237439529f8 9fce92f0-4982-4853-bc97-612661300e21 adb06f4a-9df6-49a8-bf4b-f079b1afddff 73eb52c1-1146-4d9a-a6bb-96b6efbb7b53 1bfc9535-4916-49eb-a40d-3cc4a4f2d01a 07804681-40bb-4e95-a04d-1cbf02285781 d11c57db-76b4-4435-81c4-026dd01f731b b222b6e5-c5e5-4669-9eb8-0975cc011cf5 fc55b090-d0b9-4536-995f-623273dc5d89 3b1e20b3-affa-4f03-a188-5f643f131eff b551aaa5-33be-47a9-9a14-f4ffad198a9d dec9973d-a564-4053-a3c5-98ac609e2639 cf3dc3f1-2aa8-42ef-b5af-65c76eb9ba74 cbb1975f-f6e7-4eff-a9b8-041a4cc2ab6c 52b6b749-0005-450c-9baf-dbf9ac96d42f 01d12ced-1dc8-4a13-8268-7601f0cd2ca6 86eb51ff-3918-41b5-835a-d28ea597dd4e 34b39c30-d5bd-4dfa-a0f2-9bc0ff5a0e23',
  blocks: s => [...solids('rone', RONE, t => s === 'done' ? t.h : roneNow(t)), ...s === 'done' ? [roneClub] : [], ...solids('windsor', windsor, s === 'done' ? WINDSOR.h : upTo(WINDSOR, NOW.windsor, WINDSOR.floors))],
  draw: (b, done, r) => [...buildRone(b, done, r), ...buildWindsor(b, done, r)] });
export const PUPPALAGUDA = make('fd-puppalaguda', { cards, signs, centre: [1590, 850], reach: 350, ...both, stateNames: ['Now', 'Encanto finished'], replaces: '27e4f325-11ac-4c07-9a93-b81a0ae01854 5778c9a1-7aae-4e2a-bae2-104256daea93 89e02170-6447-4af9-b736-e98d44a82ed7 8c7722b2-ecb7-45d6-9a3b-fd8c4b314b86 2144097a-cc74-44f5-aece-af51c556c9ea 30cf728d-8516-4b3d-af77-c1f9bc7b3383 2067ed5d-763c-4f21-b69c-9c0a150c42e2 ef98f5cf-2d7a-4be8-85aa-3c912a3230cd feb4cb73-d89f-4d3c-93e2-eb89b86d393a 555cc743-71ed-42b9-8e35-9d309e25c759 5ff8e02e-e4eb-4428-9258-dd7d4ff4c484 55a078d4-2651-440c-8466-bbc2364e4366 5a3a3262-ca02-42e7-9572-809bbd175644 3a71c23b-fb74-46e0-ba90-8e645c5cfab4 27444fb2-52c7-4945-b785-17d437c65d8f b8b5f0a0-40d5-4f93-baa8-0a9e034be238 449a02c5-3dbf-47e6-a08f-31c3210bc2f8 82c7c536-5966-4aea-a959-8d38000112a1 4c8b8825-9c10-49ea-96a5-da1159e1f295 b9e147b8-3308-47dd-928b-aa84c3ed5e5e 6a8386a0-1aac-470a-bc9b-8a466e1da73b 6ac5f2ac-5e2d-4ed4-a5ca-1487185127a6 7f503477-1a9b-42cc-8faa-24d4d4afddfb 5d7a26d8-2ed5-4df3-9f24-f9bc6094f7d7 307734ba-1d21-4a19-bf3c-03a3a7c26413 b07957f5-5808-44ae-a415-198d56047311 25ef1619-0ec5-40f8-ad87-8dd8073d054f 7cad0671-ae8d-4bf6-9e35-4740fd6c17a8 bf68963d-3c7b-43b3-bbb1-6d2a0fbb9770 f0edbad5-3d75-4329-a9ba-fd07f81ab3b7 9dc05cb7-287f-4a5b-bbb1-d14ef13fd20b 6b9ec080-66fb-45fc-9c9b-4c6eed3ecf71 804b300b-52ff-4d05-ae27-37d441f76e2b 277df34c-ae0c-4508-a6fd-7447593a6b7b cde68777-4edf-43f8-b4b0-3090369a3458 2df30c79-47ed-4e66-863e-bfeb6fd3ccdd 5b9bfb36-9101-4a1c-bf46-af28afc687a5 3f11df41-9d27-49f2-b320-65d25efdb67d d3c15456-7c90-4795-967a-1ff503a8bcc5 5c852dd5-06db-4309-9c6a-c59d232161da 182d946f-b61e-4134-b053-9bbd0a407008 4b67f155-58f9-48c0-a69b-0e7e6de6f8bb 3c893de5-df0e-4dd4-9b43-bd8f21b88ab3 2e9d641c-bf7c-48ac-a24f-275f18deaac3 bd801b60-047a-44f3-a07c-fc615a711ac1 613e2113-99a8-4cb7-80eb-4d2786cd9f70 bd7c610f-6b78-45fe-b09c-5050481ea618 3a590fd3-05be-4c0b-ad28-2a98df604ed4 8ca18023-f18e-4fe7-a81c-80f416ac7f3d 114fd7f4-b9f1-4841-9cea-d5ac7ec4e139 c2dc7d6d-a992-4229-ae7b-aa57b8ae0ecb 3377c8ba-2d18-4bb9-b718-98cb9f5a3879 ce9b9968-3c56-49f8-82c7-f07c050d55d6 e60ef3d2-166d-47fa-9640-83001f74d869 0a8954cc-b1d0-4683-8d04-b855d98a0eef 073e422a-f410-497a-a649-1c557bac57e0 478c97fe-fa3c-4787-8c83-80b3ff810d65 8a97bf73-852c-42f6-8370-00672e7bb166 0c7c61eb-2003-48bb-81ea-83e261c8dd49 e0605869-1568-4b2d-b208-a08a516f0012 7a19880f-40a4-4551-9144-f3d1b10756df 049ef7a1-d1f1-459d-b57c-a763b9eb49c4 696ef84c-9322-4b9f-b421-6468b367e42b 1911272e-bb28-44cb-ae03-947e60cb3e65 616b4d63-061c-4327-a80e-1746c4aab729 5347367a-f338-42a0-b372-ac2ce8cdeba3 46e0776c-ea3b-460c-a1a2-931bdd95323a 9fefc336-586f-4986-8202-96f5877ef104 505be114-c2b3-4d6a-b659-106085a88f79 9cc3870c-ebc9-4ac3-a309-f4fa48220ae9 cc3a3f32-a77f-4145-88f3-20e8e09fd267 e42f0176-5688-4cea-91f8-34a2ff52cb81 c26a830b-0096-4f0c-b355-03687c1914d2 7b19ec02-a2be-459d-b180-f6679821a836 b7ca56c2-4d3f-4cf0-b2a5-2909b3f79571 37349015-9efc-4c7b-8e9b-515732750cb4 a92334e9-b590-4faa-ba2b-3c0382b95590 12423191-61d4-4147-a384-abb78de7a724 fc31205e-16eb-497d-ba34-425f92729cfe 0c17ac50-1691-4a7f-a1d8-3ff1b5ac5f03 13cdd954-c48f-4ef7-a8d8-e501c7b47187 a8bad4f8-25f9-4a3e-a5da-140f75a62c4f 2ceab39f-f5f8-4c1c-a646-01c5435ba967 d3050b5c-9fd5-4dbf-9f43-93ceaf597f79 48b0a2a2-6d10-4ed7-8c20-3db6c5a277d2 fe2218a3-0eab-47e6-939c-90defef94bd4 1dd1b711-30ce-43dd-82dc-599eef6667c3 4f9691f0-184f-47fe-b8bd-27e254ac7a61 657dae5f-3221-43bb-ae73-988449aa6e66 d1e7ae92-f420-47dc-95e4-d6ed17c19301 c5dd0797-4c75-47d2-9906-e62d8e09c9bc d5cbc423-ccce-46bc-99bf-b831c87d3d69 6dda8996-630b-400b-bf7e-bb5fe3210f76 9c3818b7-ab28-440e-8a2b-5cf098dcbf90 f82a00ac-fcf6-4b65-b93d-270706dd1a36 ea98a20f-752e-470c-9343-55aeac460d7f e35d2197-8a74-4944-b7a2-1a9da1bc718b 80e36689-6251-4ab2-af9b-d6eda2eee7df dc2a05dd-c87b-40b5-ad1b-5c4083daf244 b2a13f71-e3e5-4932-b2e9-3d9f64f76ffc e0c06139-184c-4427-8473-62870ea30dea c5dce2e6-8fce-42ba-84de-17b3a1948bb4 eb370b48-cd24-4b88-a1fe-146eecb3c846 a3d47ead-5f40-441b-9251-11e8e088d99d 6f6716ab-21b7-4a54-b5d4-e40c26fae13a dd8a8408-6d92-4fb8-8e98-b4290320b09d bfab7943-839f-4efd-994a-b1fc0508e5df 095ec6d6-26c7-42bf-8a48-801bdb48d6d3 f34b67e9-09c9-4677-a684-7755bfa5d16c 670c5e31-c337-433d-956a-947d2b50f7d3 2d49bd4b-27bb-4e20-8717-fe4de5cd963d fbe30c9f-9da8-4fe1-8cda-21f5d1cd922e 5083d30a-4fbb-4e64-bbe2-bedee80501be 8672de67-370d-4030-aed2-80c792183c26 bfe5d10c-7942-401c-bf40-61e824bff212 531c59b9-a0fc-4fec-b87d-116ebec531ba 470a4990-7aa8-481d-b9bb-86ccb0695c8f 37fe6ac6-2d87-4a07-8796-accdaa8336c0 1ae73433-f50e-4140-989f-a7a1be7ba6cd 4b043fce-729a-46e0-827f-408ea60eae0b af72273e-7eb5-488a-863a-483105efec70 f22044b2-fa9f-494e-9f3c-fdb31c4330e8 2c76646a-5299-4099-947f-d912ca4affbb 0cf5d3b6-2f11-4f0b-be0e-6912ddb295fd 2b17270a-4425-4777-8428-34f22907bfe3 20b3f125-9312-447e-8991-54da96ecc5b2 5c375500-80ad-4d93-a8aa-1d929805faaa 3e4ca48a-e11a-44fd-90d2-c89475d35634 5c013b65-40e0-494d-a655-c929f537afa7 9ddffdd6-c24c-4a22-8776-d817b1771447 d8896a3a-d366-4825-85af-f4f9afe6a818 49577a33-7a42-4499-9b91-d2d3607eccb7 feec6359-82a5-42fa-bdd2-a5b8b18b91d7 60aecb6e-da0c-4443-976c-d1db79d97e16 7e3d37d2-ec5d-496a-a87f-2f6cb58055b1 ba44ac8b-9354-407d-b029-f646dabb2348 7924abf4-427a-486b-9551-ea5e7acbf29f 88c6ab2e-29d6-4b8d-b67b-3f966f9b6f84 1ff7b1fe-866b-45b8-be0c-e67c9e988769 49dc5fe5-2246-4e31-b623-11f8a914a1f0 8c705fdb-6e4d-4a4f-9b81-47ed8211f8e3 5e80bb71-623e-4a85-bed9-6108fecb8edf 5206d897-bbde-48e5-bdd0-c8e7b3f9f02e 0158b4c8-a2fd-4eb1-b053-5faf3da3ee99 882a8a42-a943-4645-8507-489a0f8bd562 d84c13db-5755-4122-a544-54fc2a11621a f684fefa-1d63-4bfd-9db7-ecae4c11bde5',
  blocks: s => [...solids('encanto', encantoTowers, t => s === 'done' ? t.h : upTo(t, NOW.encanto[t.name], ENCANTO.floors)), ...s === 'done' ? [encantoClub] : [], ...solids('zenon', zenonTowers, ZENON.h), ...zenonClub],
  draw: (b, done, r) => [...buildEncanto(b, done, r), ...buildZenon(b, r)] });
export const PALAIS_SITE = make('fd-palais', { cards, signs, centre: [1148, 1395], reach: 170, ...both, replaces: '9714bee9-7512-431a-abfb-e2ab0ec68b08 5ab4e6c9-1bd7-4075-86bf-66ff5f9dba34 c4b0c735-27c3-44d6-bf90-ecdc7609cd9b 9094e0e6-4d43-4456-808a-d9177ab4b049 966bc8f2-54f6-44b8-a7b1-eca722159328 d5f105f4-cfee-45b9-a834-85a73bdc39cc e6c4a251-3778-41c1-bda4-168f636c6f2b 740d09a0-11a0-4ea0-8a1f-0aedf9c1dffa 3c79fd1f-837a-4f11-84fe-070b27e07c31 908684f2-2514-4d76-a561-87876f8af4ef 61db43e1-fe71-4839-ad2a-8665143ec89d 535ca909-b482-434d-9a05-e7b542d33934 c67eaf51-69f7-4324-b919-7d401b1d6cec f4e34514-c872-4fb9-b938-3a2fe299365b',
  blocks: s => [...solids('palais', PALAIS, t => s === 'done' ? t.h : upTo(t, NOW.palais, t.floors)), ...solids('triton', [TRITON], TRITON.h)],
  draw: (b, done, r) => [...buildPalais(b, done, r), ...buildTriton(b, done, r)] });
export const AURUM_SITE = make('fd-aurum', { cards, signs, centre: [350, 1215], reach: 170, ...both, replaces: 'd8be5bbd-c3fa-4b97-bb73-a842c1e74eba c9573552-527c-4943-951c-d5085fbd96bb f230bcd7-f680-447d-b582-f829a77cbfa7 0392dee9-b092-4bbb-98b5-94415e6b8b0d cd598579-29ed-4470-bb38-459c84250c67 b4c5a2e4-be83-4f5e-a1ab-e9174d6f99fd 859735bd-ce8b-40ed-ad3a-dc0e72ca4967 bee5c92c-57d1-413c-8794-b4853e7ae66d 0e6f59aa-431f-4d04-b0cd-f3d4d0b213c8 c1ed55f2-daea-4f52-bdba-9d42658388e4 9dc73ca6-d8de-4260-bf4b-56f04701c0ac',
  blocks: s => s === 'done' ? [...solids('aurum', aurumTowers, t => t.h), aurumClub] : [aurumRafts, ...solids('aurum', [aurumTowers[2], aurumTowers[3]], 3)], draw: buildAurum });
export const CAPITAL_SITE = make('fd-capital', { cards, signs, centre: [-735, 14], reach: 140, ...both, replaces: '5b1c681d-a795-495f-b6a7-04699f032ac5 a6daad47-053b-4ac8-a555-67c33bd1ab3b a5a13a17-34d7-4eb8-ae9d-6f0ddeb9c16d 0a75b038-28c2-4f9b-ac95-9f1b699aff9d 804d0273-be50-4707-8006-427ee913f971 cc001b32-33f8-4501-9044-a2aaa20249be 07884f8f-98c8-49cc-8bb6-2c971fbce2a3 1f52d32e-08a8-4a1b-ac65-fa56e2858dc3',
  blocks: s => [...solids('capital', [CAPITAL], s === 'done' ? CAPITAL.h : upTo(CAPITAL, NOW.capital, CAPITAL.floors)), ...s === 'done' ? [capitalClub] : [], ...solids('dsrtech', [DSR], s === 'done' ? DSR.h : upTo(DSR, NOW.dsr, DSR.floors))],
  draw: (b, done, r) => [...buildCapital(b, done, r), ...buildDsr(b, done, r)] });
export const CELESTIA = make('fd-celestia', { cards, signs, centre: [-165, -985], reach: 250, ...both, stateNames: ['Now', 'Hyderabad One finished'], replaces: 'f378e3b6-ae56-43e5-a180-a25bd9d6d7f2 58a0fa69-1898-4b1e-b2f2-8da0e1c802c4 27747d30-a136-40fe-80ee-c82155d8ba96 3712bbaa-8fba-4cb2-adf1-7b97242e2b47 bfd29882-07e5-4871-a20f-ced42c44362f 112a41e4-d3e6-47de-8b81-67f6465ea63e baf050b8-1014-44b0-833a-76a156a2f81a 7e6da583-d976-40dc-87e2-d065c8712a37 3f12138a-07df-44cb-a431-8811f3d02833 ef8224bf-a8ff-4148-96e1-ed5a3c4b33c1',
  blocks: s => [...solids('mantri', mantriTowers, MANTRI.h), mantriClub, ...solids('sensation', [SENSATION], s === 'done' ? SENSATION.h : upTo(SENSATION, NOW.sensation, SENSATION.floors))],
  draw: (b, done, r) => [...buildMantri(b, r), ...buildSensation(b, done, r)] });
export const FIDI_SITE = make('fd-fidi', { cards, signs, centre: [-1186, 254], reach: 80, ...both, replaces: '9e4e1402-aa66-4ea1-a302-7dcaa3d9dea2',
  blocks: s => solids('fidi', [FIDI], s === 'done' ? FIDI.h : 5),
  draw: (b, done, r) => { // dark glass in two boxes, with a lit terrace floor between them and shops below
    const { h, base } = FIDI, f = FIDI.r[0], [x0, z0, x1, z1] = f; b.at().flat(done ? 'paver' : 'soil', LAND.fidi, 0.05); b.at(FIDI);
    if (!done) { raft(b, [f]); shell(b, [x0, z0, 4, z1], 0, 1, 4.6); crane(b, 12, z0 - 4, 44, 34); tipper(b, -1158, 266, 25); return edgeTrees(LAND.fidi, 16, 4, r); } // GUESS: at ground level
    b.box('timber', x0 + 3, x1 - 3, 0, base - 1, z0 + 3, z1 - 3); b.box('glass', x0 + 2.6, x1 - 2.6, 1, base - 2, z0 + 2.6, z1 - 2.6); b.box('white', x0 - 3, x1 + 3, base - 5, base - 4, z0 - 3, z1 + 3); b.box('green', x0 - 1, x1 + 1, base - 1, base + 0.6, z0 - 1, z1 + 1);
    for (const [q, y0, y1] of [[f, base + 0.6, 50], [[x0 + 2, z0 + 1, x1 + 1, z1 - 1], 55, h - 1]]) { b.box('window', q[0], q[2], y0, y1, q[1], q[3]); slabs(b, 'slate', q, 1, Math.round((y1 - y0) / 4), y0, 4, 0.3, flush(0.1)); for (const s of SIDES) { const n = Math.round((s[0] === 'x' ? 26 : 66) / 1.9); for (let i = 0; i <= n; i++) b.against('grey', q, s, i / n * 0.99, i / n * 0.99 + 0.1 / n, 0, 0.4, y0, y1 + 1); } }
    b.box('gold', x0 + 3, x1 - 1, 50, 55, z0 + 3, z1 - 3); b.box('green', x0 + 0.6, x1 - 0.6, 50, 51.4, z1 - 2, z1 - 0.6); b.box('glass', x0 + 4, x1, h - 1, h, z0 + 2, z1 - 2); sign(b, '9 FiDi', [x0 + 2, z0, x1 + 1, z1 - 1], SIDES[1], h - 9, 7, 0.8, 0.8); sign(b, '9 FiDi', f, SIDES[2], h - 9, 5, 0.5, 0.2); return edgeTrees(LAND.fidi, 8, 6, r);
  } });
export const CONSULATE = make('fd-consulate', { cards, signs, centre: [-1338, -1200], reach: 150, replaces: 'be3066f1-d2fe-40ab-b1a6-9f0247dbf88e a6e296fd-c274-4591-b795-7a0bca6a41ba 55617a06-0325-4a4c-a02e-33d4d6c371ee c5eb789f-0766-4043-856e-69837f67396b 5b3be5c7-632c-427e-923e-e9234a0f7215 12551ed6-01ee-4b04-8038-80b025e98969 1e808185-76b1-48bf-bc55-da362af3fe9a 58d6da7e-ce56-4dde-9457-de7a732eacd5', blocks: () => usa,
  draw: (b, done, r) => { // white board-marked concrete, bent twice, with a pierced brass screen along the lake side and white fabric canopies over the path
    b.at().flat('lawn', LAND.usa, 0.05);
    usa.forEach((k, i) => {
      const f = k.r, [x0, z0, x1, z1] = f, h = k.h; b.at(k); b.box('pearl', x0, x1, 0, h, z0, z1); b.box('white', x0 - 0.3, x1 + 0.3, h, h + 1.2, z0 - 0.3, z1 + 0.3); b.box('roof', x0 + 1, x1 - 1, h + 1.2, h + 1.26, z0 + 1, z1 - 1);
      for (let y = 3; y < h; y += 3) b.box('grey', x0 - 0.03, x1 + 0.03, y, y + 0.08, z0 - 0.03, z1 + 0.03);
      if (i === 3) { b.box('grey', -2, 8, h + 1.2, h + 2.4, z0 + 4, z1 - 4); return; }
      const lake = i === 1 ? SIDES[3] : SIDES[0], town = i === 1 ? SIDES[1] : SIDES[2]; // brass screen over dark glass, and small windows on the other side
      if (i) { b.against('dark', f, lake, 0.02, 0.98, 0, 0.3, 4, h - 2); const n = i === 1 ? 44 : 24; for (let a = 0; a < n; a++) for (let c = 0; c < 6; c++) if ((a + c) % 2) b.against('bronze', f, lake, 0.02 + a / n * 0.96, 0.02 + (a + 1.25) / n * 0.96, 0.6, 0.9, 6 + c * 2.1, 8.3 + c * 2.1); for (const y of [5.4, h - 2.4]) b.against('bronze', f, lake, 0.02, 0.98, 0.5, 1.1, y, y + 0.6); }
      for (let a = 0.08; a < 0.94; a += i === 1 ? 0.07 : 0.14) b.against('window', f, town, a, a + 0.02, 0, 0.12, 5 + (a * 100 % 3) * 2, 11 + (a * 100 % 3) * 2);
      if (!i) { b.box('white', -2, 8, h, h + 5, -21, 14); b.box('window', -1, 7, h + 5, h + 5.2, -19, 12); for (const u of [-8, -2, 5]) b.box('window', u, u + 0.9, 6, 15, z0 - 0.1, z0); }
      if (i === 1) { b.box('window', 2, 34, h + 1.3, h + 2, -7, 4); b.box('pearl', -20, 0, h + 1.2, h + 4, -9, 5); }
    });
    ribbon(b, [[-1294, -1262], [-1297, -1276], [-1290, -1283], [-1281, -1278], [-1272, -1260]], 7, 4.5); ribbon(b, [[-1281, -1236], [-1318, -1258], [-1298, -1230], [-1331, -1233], [-1340, -1226], [-1332, -1212]], 6, 4.5); ribbon(b, [[-1291, -1224], [-1296, -1210], [-1293, -1196]], 5, 4.5);
    b.at().flat('paver', [[-1284, -1262], [-1266, -1252], [-1282, -1230], [-1300, -1244]], 0.1); pool(b, { at: [-1266, -1140], turn: 28 }, 26, 9);
    b.at({ at: [-1288, -1254], turn: 30 }); b.box('sand', -7, 7, 0, 3, -16, -15); sign(b, 'UNITED STATES OF AMERICA', [-7, -16, 7, -15], SIDES[3], 1.7, 2.4, 0.5, 0.1);
    const inside = p => !usa.some(k => { const a = k.turn * Math.PI / 180, dx = p[0] - k.at[0], dz = p[1] - k.at[1], u = dx * Math.cos(a) + dz * Math.sin(a), v = dz * Math.cos(a) - dx * Math.sin(a); return u > k.r[0] - 4 && u < k.r[2] + 4 && v > k.r[1] - 4 && v < k.r[3] + 4; });
    return [...edgeTrees(LAND.usa, 8, 6, r), ...Array.from({ length: 90 }, () => [-1410 + r() * 150, -1290 + r() * 180, 3 + r() * 4]).filter(p => inside(p) && p[0] + p[1] * 0.45 > -1975 && p[0] < -1262 - (p[1] + 1225 > 0 ? 0 : 60))];
  } });
export const FOURTH_SET = [DIAMOND, PUPPALAGUDA, PALAIS_SITE, AURUM_SITE, CAPITAL_SITE, CELESTIA, FIDI_SITE, CONSULATE];
// For the menu: name, building, model, zoom and bearing
export const FOURTH_PLACES = [['R-One Diamond Towers', 'rone', DIAMOND, 16.3, -60], ['Western Windsor Park', 'windsor', DIAMOND, 16.7, 25], ['Lansum Encanto', 'encanto', PUPPALAGUDA, 16.2, 0], ['Aparna Zenon', 'zenon', PUPPALAGUDA, 15.9, 30],
  ['Sumadhura Palais Royale', 'palais', PALAIS_SITE, 16.2, 40], ['Phoenix Triton', 'triton', PALAIS_SITE, 16.4, 35], ['Aurum by Sree Varaaha', 'aurum', AURUM_SITE, 16.1, 20], ['Capital 45', 'capital', CAPITAL_SITE, 16.4, 20], ['DSR Tech Park', 'dsrtech', CAPITAL_SITE, 16.9, 150],
  ['Mantri Celestia', 'mantri', CELESTIA, 16.7, 30], ['Sensation Hyderabad One', 'sensation', CELESTIA, 16.5, 60], ['9 FiDi by Terminus', 'fidi', FIDI_SITE, 17, 60], ['US Consulate General', 'usa', CONSULATE, 17, 230]];
