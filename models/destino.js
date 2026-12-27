// Sunshine Destino (Puppalaguda, Hyderabad) and the buildings that decide how much sun it gets, in two states:
// 'now' (December 2026) and 'done' (when the towers going up around it are finished).
// Sunshine Destino follows the builder's site plan, laid over satellite imagery. The towers around it follow their
// builders' layout plans and published heights. Facades are simplified, and heights marked GUESS are not published.
import { Batch, rng } from './kit.js';

// Local axes in metres: +X points east, +Z south. Blocks are placed by { at: [x, z], turn }, turn in degrees from +X towards +Z.
const SITE = { lat: 17.4040, lon: 78.3502, bearingX: 90, bearingZ: 180 };
export const LEVELS = 12, FLOOR = 3.1; // ground + 11
const TOP = LEVELS * FLOOR;

// Flats of each block as [x0, z0, x1, z1] in the block's own axes, with the flat numbers on the site plan (there is no C13).
// The plan does not name the blocks: D is the name on Google Maps, and A to C are inferred from the flat sizes in listings.
const BLOCKS = {
  A: { at: [-58.0, 5.4], turn: -57.2, flats: {
    1: [-23.4, -21.3, -12.9, -9.2], 2: [-9.8, -21.3, -1.5, -9.2], 3: [1.5, -21.3, 10.3, -9.2], 4: [-22.4, -6.1, -13.0, 5.7], 5: [-22.4, 8.7, -13.2, 20.5], 6: [-8.1, 10.5, 1.9, 20.5], 7: [4.9, 13.3, 15.0, 20.5], 8: [17.8, 10.5, 31.1, 20.5], 9: [10.2, -0.6, 20.8, 8.6], 10: [-3.5, -0.6, 7.1, 8.6] },
    core: [[-13.2, -9.2, 8.6, -7.0], [-13.2, -7.0, -11.0, 20.5], [-11.0, -7.0, -5.7, 8.6], [-11.0, 8.6, 27.6, 10.5], [3.0, 10.5, 16.4, 13.3]] },
  B: { at: [-20.8, 26.6], turn: -57.2, flats: {
    1: [-27.3, -12.9, -12.3, -1.8], 2: [-9.2, -12.9, 2.2, -1.8], 3: [5.2, -12.9, 16.7, -1.8], 4: [19.7, -13.1, 37.6, -2.0], 5: [25.2, 0.1, 37.5, 11.9], 6: [7.9, 3.6, 19.3, 12.2], 7: [-7.5, 0.4, 4.8, 12.2], 8: [-22.0, 3.6, -10.5, 12.2], 9: [-37.3, 0.4, -24.8, 12.2] },
    core: [[-33.3, -1.8, 36.0, 0.2], [-24.8, 0.2, -7.5, 3.6], [4.8, 0.2, 25.2, 3.6]] },
  C: { at: [7.0, 43.4], turn: -57.2, flats: {
    1: [-52.4, -10.7, -39.1, -2.1], 2: [-36.1, -10.7, -25.0, -2.1], 3: [-21.9, -10.7, -13.6, -2.1], 4: [-10.4, -10.7, -1.8, -2.1], 5: [1.1, -10.7, 9.6, -2.1], 6: [12.7, -10.7, 24.1, -2.1], 7: [27.1, -10.8, 35.5, -2.1], 8: [38.6, -10.8, 51.2, -2.1], 9: [41.3, 0.2, 51.2, 10.1], 10: [28.7, 2.9, 38.2, 10.1], 11: [13.3, 2.9, 25.7, 10.5], 12: [-0.1, 0.2, 10.2, 10.4], 14: [-13.6, 0.2, -3.1, 10.4], 15: [-26.2, 3.1, -16.6, 10.4], 16: [-38.7, 3.1, -29.2, 10.4], 17: [-51.9, 0.2, -41.7, 10.4] },
    core: [[-50.6, -2.1, 51.2, 0.2], [-41.7, 0.2, -13.6, 3.1], [-3.1, 0.2, -0.1, 2.9], [10.2, 0.2, 41.3, 2.9]] },
  D: { at: [16.3, -62.1], turn: -91.4, flats: {
    1: [-40.0, -12.8, -25.7, -0.7], 2: [-23.1, -13.2, -9.9, -1.2], 3: [-7.1, -13.0, 6.3, -1.2], 4: [9.1, -13.4, 23.4, -1.4], 5: [26.5, -13.4, 40.9, -1.5], 10: [-40.1, 5.0, -25.4, 16.6], 9: [-22.8, 5.6, -9.3, 16.8], 8: [-6.7, 4.8, 6.3, 16.7], 7: [9.3, 4.2, 23.7, 16.2], 6: [26.2, 1.3, 41.1, 12.4] },
    core: [[-38.0, -1.4, 39.0, 4.6]] },
};
const PLOT = [[-30.9, 138.6], [-39.1, 125.6], [-47.9, 83.6], [-62.9, 51.3], [-107.6, 22.5], [-75.5, -25.2], [-19.9, -21.8], [-16.0, -36.4], [-33.4, -128.9], [-10.1, -133.2], [29.1, -134.1], [65.0, -14.5], [50.3, 14.6]];
const CLUBS = [{ ring: [[-30.5, 119.6], [-37.0, 104.4], [-31.0, 95.0], [-12.7, 106.8], [-23.7, 124.0]], h: 14 }, { ring: [[49.9, 1.1], [46.2, -6.8], [44.8, -15.7], [60.8, -18.6], [61.9, -8.8], [54.1, 3.3]], h: 10 }];

const rad = Math.PI / 180;
const turned = ({ at, turn }) => { const c = Math.cos(turn * rad), s = Math.sin(turn * rad); return (x, z) => [at[0] + x * c - z * s, at[1] + x * s + z * c]; };
const corners = ([x0, z0, x1, z1]) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
const COMPASS = ['north', 'north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west'];
const compass = bearing => COMPASS[Math.round(((bearing % 360) + 360) % 360 / 45) % 8];

// Sides of a flat with open air in front of them, instead of the corridor or the gap to the next flat.
const SIDES = [['x', 1, 0], ['z', 1, 90], ['x', -1, 180], ['z', -1, 270]]; // axis, sign, degrees from the block's +X
function openSides(block, no) {
  const me = block.flats[no], [x0, z0, x1, z1] = me, rest = [...Object.entries(block.flats).filter(([k]) => k !== no).map(([, r]) => r), ...block.core];
  return SIDES.filter(([axis, sign]) => [0.25, 0.5, 0.75].every(t => [1, 4, 5.8].every(out => {
    const x = axis === 'x' ? (sign > 0 ? x1 : x0) + sign * out : x0 + (x1 - x0) * t, z = axis === 'z' ? (sign > 0 ? z1 : z0) + sign * out : z0 + (z1 - z0) * t;
    return !rest.some(([a, b, c, d]) => x > a && x < c && z > b && z < d);
  })));
}
// Every flat with its open sides: where the wall is, how long, and which way it looks.
const FLATS = Object.entries(BLOCKS).flatMap(([name, block]) => Object.entries(block.flats).map(([no, r]) => {
  const put = turned(block), walls = openSides(block, no).map(([axis, sign, deg]) => {
    const along = axis === 'x' ? r[3] - r[1] : r[2] - r[0], line = [0.2, 0.5, 0.8].map(t => axis === 'x' ? put((sign > 0 ? r[2] : r[0]) + sign * 0.3, r[1] + along * t) : put(r[0] + along * t, (sign > 0 ? r[3] : r[1]) + sign * 0.3));
    const a = (block.turn + deg) * rad;
    return { name: compass(90 + block.turn + deg), normal: [Math.cos(a), Math.sin(a)], points: line, axis, sign };
  });
  return { block: name, no: +no, rect: r, walls };
}));

// Towers next door. size is [along X, along Z] before turning; floors and h are for the finished building, now for December 2026.
const SKYMARQ = { E: [110, -77, 40.4, 45.8], F: [171, -57.8, 41.1, 57], D: [102.3, -5.6, 38.2, 57], C: [153.3, 23.9, 38, 57] };
const TWINS = { A: [247.4, -53.5], B: [233, 6.9] };
const CANDEUR = { A: [-120.5, 251.2, 34.4, 31, 20], B: [-74.3, 194.6, 22.5, 32.3, 30], C: [-104.2, 124.6, 22.2, 31.6, 30], D: [-113.8, 186.7, 25.9, 57.4, 22] }; // last: floors up now, GUESS from a September 2026 aerial photo
const CAND = { floors: 59, floor: 3.9, lobby: 6, top: 244.3 };
const ETANIA = [[[45.5, 64.6], [62.4, 61.0], [81.7, 71.9], [66.5, 79.1], [49.6, 85.2], [33.5, 85.2]], [[110.0, 86.4], [92.1, 98.4], [95.5, 112.4], [111.4, 107.1], [128.1, 103.5]], [[37.1, 113.6], [15.4, 116.0], [8.9, 137.8], [25.0, 131.0], [41.4, 128.1]], [[20.7, 163.1], [47.5, 155.1], [28.2, 181.2], [49.6, 174.4]], [[108.3, 139.0], [137.2, 130.5], [116.7, 154.6], [138.9, 150.3]], [[54.0, 211.4], [80.5, 215.0], [66.1, 201.7]], [[108.3, 205.3], [127.6, 192.5], [115.5, 187.2]]];
const YASHODA = { at: [195, 196], turn: 8, size: [62, 200], now: 18, done: 60 }; // GUESS
const EON = { at: [85.6, -274], turn: 9.6, size: [52, 190], h: 105 };

const box = (place, w, d) => corners([-w / 2, -d / 2, w / 2, d / 2]).map(([x, z]) => turned(place)(x, z));
const skyWings = (w, d) => [-1, 1].flatMap(i => [-1, 1].map(j => [i < 0 ? -w / 2 : 1, j < 0 ? -d / 2 : d * 0.14, i < 0 ? -1 : w / 2, j < 0 ? -d * 0.14 : d / 2]));
const candWings = (name, w, d) => name === 'D' ? [[-w / 2, -d / 2, w / 2, -5.7], [5, -5.7, w / 2, 8.3], [-w / 2, 8.3, w / 2, d / 2]] : [[-w / 2, -d / 2, w / 2, d / 2]];
const candHeight = (floors, state) => state === 'done' ? CAND.top : CAND.lobby + floors * CAND.floor;

const SCHOOL = { // tiled two-storey wings
  wing: [[-76.0, -126.9], [-62.1, -117.2], [-85.6, -87.1], [-97.1, -91.9]], link: [[-109.1, -87.1], [-103.1, -84.0], [-126.0, -44.8], [-132.1, -49.7]], nurseryWest: [[-129.7, -47.2], [-118.2, -44.8], [-129.7, -31.6], [-138.1, -35.2]], nurserySouth: [[-126.0, -32.2], [-107.9, -12.3], [-112.2, -7.4], [-131.5, -27.3]], nurseryEast: [[-106.7, -31.6], [-98.3, -29.8], [-104.3, -19.5], [-111.6, -23.1]],
  hallWest: [[-48.8, -126.9], [-41.6, -120.8], [-54.9, -106.4], [-61.5, -111.2]], hallEast: [[-43.4, -125.7], [-34.3, -125.7], [-30.7, -90.7], [-37.4, -90.7]], hallSouth: [[-58.5, -102.7], [-36.8, -104.0], [-36.8, -97.9], [-57.3, -93.7]], shed: [[-47.0, -58.1], [-33.1, -58.1], [-33.1, -33.4], [-47.0, -33.4]],
};
const TURF = [[-94.7, -61.7], [-53.0, -61.7], [-53.0, -34.6], [-94.7, -34.6]], COURT = [[-49.4, -87.1], [-27.1, -87.1], [-27.1, -70.2], [-49.4, -70.2]], ANNEX = [[-101.9, -14.1], [-93.5, -8.6], [-103.7, 8.2], [-110.4, -1.4]];

// Blocks for clicks and shadow sums. `of` says which building a block belongs to.
const partsIn = {};
function parts(state) {
  if (partsIn[state]) return partsIn[state];
  const out = [], add = (of, ring, h, more) => out.push({ of, ring, h, base: 0, ...more });
  for (const [name, b] of Object.entries(BLOCKS)) for (const c of b.core) add(`destino-${name}`, corners(c).map(p => turned(b)(...p)), TOP + 0.6);
  for (const f of FLATS) add(`destino-${f.block}`, corners(f.rect).map(p => turned(BLOCKS[f.block])(...p)), TOP + 0.9, { flat: f });
  for (const c of CLUBS) add('clubs', c.ring, c.h);
  for (const [name, [x, z, w, d]] of Object.entries(SKYMARQ)) {
    const put = turned({ at: [x, z], turn: 12.5 });
    for (const r of [...skyWings(w, d), [-w / 2 + 6, -d * 0.14, w / 2 - 2, d * 0.14]]) add(`skymarq-${name}`, corners(r).map(p => put(...p)), 154);
  }
  for (const [name, at] of Object.entries(TWINS)) add(`twins-${name}`, box({ at, turn: 13.5 }, 29.5, 43), 181.7);
  for (const [name, [x, z, w, d, up]] of Object.entries(CANDEUR)) for (const r of candWings(name, w, d)) add(`candeur-${name}`, corners(r).map(p => turned({ at: [x, z], turn: 9.7 })(...p)), candHeight(up, state));
  ETANIA.forEach((tower, i) => tower.forEach(at => add(`etania-${i + 1}`, box({ at, turn: -14 }, 16, 16), 65)));
  add('yashoda', box(YASHODA, ...YASHODA.size), YASHODA[state]); add('eon', box(EON, ...EON.size), EON.h);
  for (const ring of Object.values(SCHOOL)) add('school', ring, 8);
  add('school', ANNEX, 7);
  return partsIn[state] = out;
}

class Placed extends Batch { // a Batch that can turn and move what is added to it
  at(place) { const { at: [x, z], turn } = place ?? { at: [0, 0], turn: 0 }; this.c = Math.cos(turn * rad); this.s = Math.sin(turn * rad); this.x = x; this.z = z; return this; }
  quad(mat, a, b, c, d, n, uv) {
    const P = ([x, y, z]) => [this.x + x * this.c - z * this.s, y, this.z + x * this.s + z * this.c], N = ([x, y, z]) => [x * this.c - z * this.s, y, x * this.s + z * this.c];
    super.quad(mat, P(a), P(b), P(c), P(d), N(n), uv);
  }
  prism(mat, lid, ring, y0, y1) { // upright walls round a convex ring, with a lid; not turned
    const cx = ring.reduce((s, p) => s + p[0], 0) / ring.length, cz = ring.reduce((s, p) => s + p[1], 0) / ring.length;
    ring.forEach(([x, z], i) => {
      const [u, v] = ring[(i + 1) % ring.length], l = Math.hypot(u - x, v - z), nx = (v - z) / l, nz = (x - u) / l, out = nx * ((x + u) / 2 - cx) + nz * ((z + v) / 2 - cz) > 0;
      const q = [[x, y0, z], [u, y0, v], [u, y1, v], [x, y1, z]]; if (out) q.reverse();
      super.quad(mat, ...q, out ? [nx, 0, nz] : [-nx, 0, -nz]);
    });
    this.flat(lid, ring, y1);
  }
  // A box against one side of a rectangle: from `a` to `b` along it (0 to 1), `d0` to `d1` metres out from the wall
  against(mat, [x0, z0, x1, z1], [axis, sign], a, b, d0, d1, y0, y1) {
    if (axis === 'x') { const e = sign > 0 ? x1 : x0, l = z1 - z0; this.box(mat, e + sign * d0, e + sign * d1, y0, y1, z0 + l * a, z0 + l * b); } else { const e = sign > 0 ? z1 : z0, l = x1 - x0; this.box(mat, x0 + l * a, x0 + l * b, y0, y1, e + sign * d0, e + sign * d1); }
  }
}

function materials(THREE) {
  const M = (color, o = {}) => new THREE.MeshStandardMaterial({ color, ...o });
  const m = {
    wall: M('#ece3d2'), white: M('#f3f0e9'), terra: M('#b4704c'), roof: M('#c9c1b3'), glass: M('#4f6876'), rail: M('#a9bcc0'), green: M('#5f8a3e'), inside: M('#6f6c69'),
    raw: M('#b9b5ac'), rawDark: M('#6b6967'), net: M('#2f8f6c'), form: M('#dd9430'), crane: M('#e8b01f'), dark: M('#2f3237'),
    bronze: M('#a5713f'), bronzeDark: M('#6d4a2e'), blue: M('#3f7196'), pearl: M('#dfe3e4'), black: M('#25282d'), pad: M('#c4584a'),
    tile: M('#b3603f'), cream: M('#efe9db'), window: M('#5c7280'), turf: M('#3f7f57'), courtBlue: M('#3f6f95'), courtRed: M('#b0543f'),
    soil: M('#b79f7d'), lawn: M('#86a85c'), paver: M('#cbbfae'), leafA: M('#4f7f35', { flatShading: true }), leafB: M('#6b9440', { flatShading: true }), trunk: M('#6d5644'),
  };
  for (const k in m) m[k].name = k;
  return m;
}

function buildDestino(b) {
  for (const [name, block] of Object.entries(BLOCKS)) {
    b.at(block);
    for (const c of block.core) { b.box('wall', c[0], c[2], 0, TOP + 0.6, c[1], c[3]); }
    for (const f of FLATS) if (f.block === name) {
      const r = f.rect, IN = 1.5, open = f.walls.map(w => [w.axis, w.sign]), has = (a, s) => open.some(o => o[0] === a && o[1] === s);
      const inner = [r[0] + (has('x', -1) ? IN : 0), r[1] + (has('z', -1) ? IN : 0), r[2] - (has('x', 1) ? IN : 0), r[3] - (has('z', 1) ? IN : 0)];
      b.box('wall', inner[0], inner[2], 0, TOP, inner[1], inner[3]);
      b.box('roof', r[0], r[2], TOP, TOP + 0.3, r[1], r[3]);
      for (const s of SIDES) b.against('terra', r, s, 0, 1, -0.35, 0, TOP - 0.5, TOP + 0.9); // parapet
      for (const s of open) {
        for (const t of [0, 1]) b.against('terra', r, s, t ? 0.95 : 0, t ? 1 : 0.05, -IN, 0, 0, TOP); // frame at both ends
        for (let i = 0; i < LEVELS; i++) {
          const y = i * FLOOR;
          b.against('glass', inner, s, 0.1, 0.9, 0, 0.06, y + 0.25, y + 2.5);
          if (i) { b.against('white', r, s, 0, 1, -IN, 0.05, y - 0.15, y + 0.12); b.against('rail', r, s, 0.05, 0.95, -0.08, 0, y + 0.12, y + 1.05); b.against('green', r, s, (i + f.no) % 2 ? 0.05 : 0.55, (i + f.no) % 2 ? 0.45 : 0.95, -0.5, -0.1, y + 0.12, y + 1.2); }
        }
      }
    }
  }
  b.at(); b.flat('paver', PLOT, 0.05);
  CLUBS.forEach(({ ring, h }) => { b.prism('blue', 'roof', ring, 0, h); for (let y = 4; y < h; y += 4) b.prism('white', 'white', ring.map(([x, z]) => { const cx = ring.reduce((s, p) => s + p[0], 0) / ring.length, cz = ring.reduce((s, p) => s + p[1], 0) / ring.length; return [cx + (x - cx) * 1.05, cz + (z - cz) * 1.05]; }), y, y + 0.7); });
}

// Floor slabs round a rectangle, all the way up. out(i) gives how far the slab of floor i sticks out on [-X, +X, -Z, +Z].
function slabs(b, mat, [x0, z0, x1, z1], from, to, y0, step, thick, out) {
  for (let i = from; i <= to; i++) { const [a, c, d, e] = out(i), y = y0 + i * step; b.box(mat, x0 - a, x1 + c, y - thick, y, z0 - d, z1 + e); }
}
const flush = v => () => [v, v, v, v];
// Bare concrete: slabs, dark openings and columns
function shell(b, r, y0, floors, step, lobby = 0) {
  const top = y0 + lobby + floors * step;
  b.box('rawDark', r[0] + 0.9, r[2] - 0.9, y0, top - 0.3, r[1] + 0.9, r[3] - 0.9);
  slabs(b, 'raw', r, 0, floors, y0 + lobby, step, 0.45, flush(0.2));
  for (const s of SIDES) { const l = s[0] === 'x' ? r[3] - r[1] : r[2] - r[0], n = Math.max(2, Math.round(l / 5)); for (let k = 0; k <= n; k++) { const w = 0.9 / l, t = k / n * (1 - w); b.against('raw', r, s, t, t + w, -0.9, 0, y0, top); } }
}
function crane(b, x, z, h, reach) {
  b.box('crane', x - 0.8, x + 0.8, 0, h, z - 0.8, z + 0.8); b.box('crane', x - 14, x + reach, h - 1.6, h - 0.6, z - 0.6, z + 0.6); b.box('raw', x - 14, x - 10, h - 4, h - 1.6, z - 1.2, z + 1.2);
}

function buildSkymarq(b, done) {
  for (const [x, z, w, d] of Object.values(SKYMARQ)) {
    b.at({ at: [x, z], turn: 12.5 }); const H = 154, floors = 43, step = (H - 7) / floors;
    const core = [-w / 2 + 6, -d * 0.14, w / 2 - 2, d * 0.14];
    if (!done) { for (const r of skyWings(w, d)) shell(b, r, 0, floors, step, 7); b.box('raw', core[0], core[2], 0, H + 3, core[1], core[3]); continue; }
    b.box('bronzeDark', core[0], core[2], 0, H, core[1], core[3]);
    for (const r of skyWings(w, d)) {
      b.box('glass', r[0] + 0.8, r[2] - 0.8, 0, H, r[1] + 0.8, r[3] - 0.8); slabs(b, 'bronze', r, 0, floors, 7, step, 0.7, flush(0));
      slabs(b, 'green', r, 0, 4, 7 + step * 4, step * 9, 0.9, flush(0.35));
      for (const s of SIDES) { const n = 6; for (let k = 0; k <= n; k++) b.against('bronze', r, s, k / n * 0.93, k / n * 0.93 + (k % n ? 0.05 : 0.07), -0.8, 0.25, 0, H); }
      b.box('bronze', r[0], r[2], H - 9, H, r[1], r[3]);
    }
  }
}
function buildTwins(b, done) {
  const w = 27.3, d = 41.5, r = [-w / 2, -d / 2, w / 2, d / 2], floors = 43, step = 3.95, H = 181.7;
  Object.values(TWINS).forEach((at, k) => {
    b.at({ at, turn: 13.5 }); const wave = i => { const s = Math.sin(i * 0.33 + k * 1.6); return [1.3 + s, 1.3 - s, 0.5, 0.5]; };
    if (done) { b.box('blue', r[0], r[2], 0, H - 4, r[1], r[3]); slabs(b, 'pearl', r, 0, floors, 6, step, 0.55, wave); slabs(b, 'green', r, 0, 4, 6 + 6 * step, 8 * step, 1.1, i => wave(6 + i * 8).map(v => v + 0.1)); slabs(b, 'bronze', r, 1, 1, H - 1.2, 1.2, 1.4, flush(2.2)); } else {
      shell(b, r, 0, floors, step, 6); slabs(b, 'raw', r, 0, floors, 6, step, 0.3, wave); b.box('raw', -5, 5, H - 6, H, -7, 7);
    }
  });
}
function buildCandeur(b, done) {
  Object.entries(CANDEUR).forEach(([name, [x, z, w, d, up]], k) => {
    const place = { at: [x, z], turn: 9.7 }, { floors, floor, lobby, top } = CAND;
    b.at(place);
    for (const r of candWings(name, w, d)) {
      if (done) {
        const wave = i => { const s = 1.9 * Math.sin(i * 0.24 + k * 1.3 + r[1] * 0.05); return [2 + s, 2 - s, 1.6 + s * 0.7, 1.6 - s * 0.7]; };
        b.box('blue', r[0], r[2], 0, top - 9, r[1], r[3]); slabs(b, 'pearl', r, 0, floors - 1, lobby, floor, 0.8, wave);
        b.box('black', r[0] - 0.8, r[2] + 0.8, top - 11, top - 0.6, r[1] - 0.8, r[3] + 0.8);
      } else {
        shell(b, r, 0, up, floor, lobby); const y = lobby + up * floor; // climbing screens round the floors being cast
        for (const s of SIDES) b.against(up >= 30 ? 'form' : 'net', r, s, 0, 1, 0.3, 0.6, y - 11, y + 2.5);
      }
    }
    if (done) { const c = turned(place)(0, name === 'D' ? -d / 4 : 0), ring = Array.from({ length: 24 }, (_, i) => [c[0] + 8 * Math.cos(i * Math.PI / 12), c[1] + 8 * Math.sin(i * Math.PI / 12)]); b.at().prism('dark', 'pad', ring, top - 0.6, top); }
    else crane(b, w / 2 + 3, 0, candHeight(up, 'now') + 22, 26);
  });
  b.at().flat(done ? 'lawn' : 'soil', [[-138, 268], [-111, 112], [-104, 98], [-84, 118], [-78, 150], [-52, 182], [-52, 212], [-92, 224], [-100, 274]], 0.04);
}
// Plain neighbours: glass with a light band at every floor
function banded(b, place, w, d, h, floors, body, band) {
  const r = [-w / 2, -d / 2, w / 2, d / 2]; b.at(place); b.box(body, r[0], r[2], 0, h, r[1], r[3]); slabs(b, band, r, 1, floors, 0, h / floors, h / floors * 0.36, flush(0.4)); b.box(band, r[0], r[2], h, h + 0.8, r[1], r[3]);
}
function gable(b, ring, wall, rise) { // a tiled roof along the longer side of a four-cornered block
  const [p, q, , s] = ring, long = Math.hypot(q[0] - p[0], q[1] - p[1]), wide = Math.hypot(s[0] - p[0], s[1] - p[1]), [m, n] = long > wide ? [q, s] : [s, q], L = Math.max(long, wide) / 2, W = Math.min(long, wide) / 2;
  const at = [0, 1].map(k => ring.reduce((t, c) => t + c[k], 0) / 4); b.at({ at, turn: Math.atan2(m[1] - p[1], m[0] - p[0]) / rad });
  b.box('cream', -L, L, 0, wall, -W, W);
  for (const y of [0.9, 4.1]) if (y + 2 < wall) { b.box('window', -L + 0.8, L - 0.8, y, y + 1.7, -W - 0.05, W + 0.05); for (let x = -L + 3; x < L - 1; x += 3.4) b.box('cream', x, x + 0.6, y, y + 1.7, -W - 0.12, W + 0.12); }
  const e = 0.9, y0 = wall - 0.2, y1 = wall + rise, l = Math.hypot(rise, W + e), a = -L - e, c = L + e, v = W + e, up = (W + e) / l, side = rise / l;
  b.quad('tile', [a, y0, v], [c, y0, v], [c, y1, 0], [a, y1, 0], [0, up, side]); b.quad('tile', [c, y0, -v], [a, y0, -v], [a, y1, 0], [c, y1, 0], [0, up, -side]);
  b.quad('cream', [c, y0, v], [c, y0, -v], [c, y1, 0], [c, y1, 0], [1, 0, 0]); b.quad('cream', [a, y0, -v], [a, y0, v], [a, y1, 0], [a, y1, 0], [-1, 0, 0]);
}
function buildSchool(b) {
  for (const [name, ring] of Object.entries(SCHOOL)) gable(b, ring, name === 'link' || name === 'shed' ? 3.4 : 6.6, 2);
  b.at().prism('cream', 'roof', ANNEX, 0, 7); b.flat('turf', TURF, 0.08); b.flat('courtBlue', COURT, 0.08);
  const [[x0, z0], , [x1, z1]] = COURT; for (const x of [x0 + 1, x1 - 6]) b.box('courtRed', x, x + 5, 0.09, 0.12, z0 + 5, z1 - 5);
}
function trees(b, spots) {
  const T = b.T, r = rng(19);
  for (const [x, z, h] of spots) {
    b.add('trunk', new T.CylinderGeometry(0.15, 0.25, h * 0.5, 5), new T.Matrix4().makeTranslation(x, h * 0.25, z));
    for (let i = 0; i < 2; i++) b.add(r() < 0.5 ? 'leafA' : 'leafB', new T.IcosahedronGeometry(h * (0.24 + r() * 0.1), 1), new T.Matrix4().makeTranslation(x + (r() - 0.5) * h * 0.3, h * (0.6 + i * 0.14), z + (r() - 0.5) * h * 0.3));
  }
}

function build(THREE, state) {
  const mats = materials(THREE), b = new Placed(THREE, mats, `Destino_${state}`).at(), done = state === 'done', r = rng(5);
  buildDestino(b); buildSkymarq(b, done); buildTwins(b, done); buildCandeur(b, done); buildSchool(b);
  ETANIA.forEach(tower => tower.forEach(at => banded(b, { at, turn: -14 }, 16, 16, 65, 20, 'window', 'white')));
  banded(b, EON, ...EON.size, EON.h, 24, 'blue', 'pearl');
  if (done) banded(b, YASHODA, ...YASHODA.size, YASHODA.done, 15, 'blue', 'white'); else { b.at(YASHODA); const [w, d] = YASHODA.size; shell(b, [-w / 2, -d / 2, w / 2, d / 2], 0, 4, YASHODA.now / 4); crane(b, 0, -20, 45, 40); }
  b.at();
  const line = (p, q, n, h) => Array.from({ length: n }, (_, i) => [p[0] + (q[0] - p[0]) * (i + 0.5) / n + (r() - 0.5) * 3, p[1] + (q[1] - p[1]) * (i + 0.5) / n + (r() - 0.5) * 3, h * (0.8 + r() * 0.4)]);
  // Trees along the plot edge, the stream to the west and the school
  trees(b, [...PLOT.flatMap((p, i) => { const q = PLOT[(i + 1) % PLOT.length]; return line(p, q, Math.round(Math.hypot(q[0] - p[0], q[1] - p[1]) / 9), 4.5); }),
    ...line([-150, -10], [-112, 30], 9, 8), ...line([-112, 30], [-66, 62], 9, 8), ...line([-66, 62], [-45, 140], 11, 8), ...line([-24, -125], [-24, -40], 10, 8), ...line([-72, -90], [-62, -72], 4, 8)]);
  return { group: b.build(), materials: mats };
}

// What the map shows on a building's card.
const CARDS = {
  destino: { name: 'Sunshine Destino', rows: () => [['Height', TOP, 1], ['Floors', `Ground + ${LEVELS - 1}`], ['Blocks', '4, with about 540 flats'], ['Type', 'apartments']] },
  clubs: { name: 'Sunshine Destino clubhouse', rows: () => [['Height', 14, 1], ['Type', 'clubhouse']] },
  skymarq: { name: 'DSR Skymarq', rows: s => [['Status', s === 'now' ? 'Full height reached November 2025, facade under way' : 'As designed, when finished'], ['Height', 154], ['Floors', '41 to 43'], ['Ready', '2026 to 2028, sources differ'], ['Type', 'apartments']] },
  twins: { name: 'DSR The Twins', rows: s => [['Status', s === 'now' ? 'Tower A reached full height January 2026, facade under way' : 'As designed, when finished'], ['Height', 181.7], ['Floors', '44'], ['Ready', '2027'], ['Type', 'apartments, one a floor']] },
  candeur: { name: 'Candeur Skyline', rows: (s, t) => [['Status', s === 'now' ? 'Under construction' : 'As designed, when finished'], s === 'now' ? ['Height so far', candHeight(CANDEUR[t][4], s), 1] : ['Height', CAND.top], ['Floors', s === 'now' ? `about ${CANDEUR[t][4]} of 59 up` : '59'], ['Ready', '2029'], ['Type', 'apartments']] },
  etania: { name: 'Lansum Etania', rows: () => [['Height', 65], ['Floors', 'Ground + 19'], ['Type', 'apartments']] },
  yashoda: { name: 'Yashoda Hospitals', rows: s => [['Status', s === 'now' ? 'Under construction' : 'When finished, height is a guess'], ['Height', YASHODA[s], 1], ['Type', 'hospital']] },
  eon: { name: 'Navanaami Eon', rows: () => [['Height', EON.h], ['Floors', '24'], ['Type', 'office']] },
  school: { name: "The Future Kid's School", rows: () => [['Height', 8, 1], ['Floors', '2'], ['Type', 'school']] },
};
// Which building or tower a click hit; without a hit, the whole of Sunshine Destino.
function describe(state, part, side, y) {
  const of = part?.of ?? 'destino', [key, tower] = of.split('-'), card = CARDS[key], flat = side && y < TOP ? part.flat : null, floor = flat && Math.min(LEVELS - 1, Math.max(0, Math.floor(y / FLOOR)));
  const rows = card.rows(state, tower), own = parts(state).filter(p => p.of === of || p.of.startsWith(of + '-')), all = own.flatMap(p => p.ring), mid = k => (Math.min(...all.map(p => p[k])) + Math.max(...all.map(p => p[k]))) / 2;
  const out = { of, rows, at: [mid(0), mid(1)], bearing: tower ? (BLOCKS[tower]?.turn ?? 0) + 90 : 0, name: card.name + (tower && key !== 'etania' ? key === 'destino' || key === 'skymarq' || key === 'candeur' ? `, Block ${tower}` : `, Tower ${tower}` : '') };
  if (key !== 'destino') out.bearing = 0;
  if (flat) {
    const block = BLOCKS[flat.block], [x0, z0, x1, z1] = flat.rect, [cx, cz] = turned(block)((x0 + x1) / 2, (z0 + z1) / 2), storey = floor ? `floor ${floor}` : 'ground floor';
    out.name += `: flat ${flat.no}, ${storey}`;
    rows.unshift(['Flat', `${flat.no}, ${storey}`], ['Open sides', flat.walls.map(w => w.name).join(' and ')]);
    out.mark = { x0: cx - (x1 - x0) / 2, x1: cx + (x1 - x0) / 2, z0: cz - (z1 - z0) / 2, z1: cz + (z1 - z0) / 2, y0: floor * FLOOR, y1: (floor + 1) * FLOOR, turn: block.turn };
    out.walls = flat.walls.map(w => ({ name: w.name, normal: w.normal, points: w.points.map(([x, z]) => [x, (floor + 0.5) * FLOOR, z]) }));
  }
  return out;
}

export default {
  id: 'sunshine-destino', site: SITE, centre: [60, 80], reach: 330, states: ['now', 'done'], stateNames: ['Now', 'All towers finished'], parts, build, describe,
  // Mapped outlines that this model stands in for.
  replaces: ('bd606b57-d371-42e9-983c-35e03ce09e8a 6aa41489-c5c0-4bb8-ab78-526153a7a9ed 49a631ba-77ae-4e28-b1a1-c5419a5f1995 f10e3b8d-7f16-40d9-8418-cfd5abaec1ea d90f566b-cea0-483d-8a12-61710bb3bab2 5696c9f0-87fd-4559-8b95-00a8e031071b e8266468-ac6f-4b26-857b-c6c0ffc6620a 9b630244-c47e-4683-be9a-2cb096252318 110ac537-5430-4ef2-a5fb-b349a4fadef3 34f3be6b-7d52-4369-93de-7b2879a60322 8ee5a05c-1e8e-4b5c-9016-88ede5f7ca60 7639dc9e-9342-4fbd-b6e5-cd9a8a628bce e4aac25c-9332-4425-9262-55a94436a6bd a6b5b13a-da9e-4cd2-8d80-a13e8b907627 c9170be1-70fd-4732-aedc-abf04de05c7c a56461a4-37c9-408e-9921-674ae3be7e65 1772db49-99b6-433a-b348-98f9f8e41708 b2acaa48-a274-4397-987a-3c940c3e3418 18a36482-afc3-4773-a41f-71bdcf38eef2 8e643b70-af94-47b1-839e-8a3ba6e68607 849edb34-e387-4c18-8dc2-42ae61849339 e0161285-ed4a-476f-80ca-f7fe1f3c9eee e4ffe7ba-d5dc-4a33-91bc-6d4c6507faf4 a39203da-a536-4f37-ac47-75483b1eac56 33329be3-935c-4624-b8fc-d8b8ca99448d bc865b7c-a76e-4a69-873b-e4493522708b 3d8b1273-71b2-4497-8fdc-dd3ea2bed642 00345251-853b-46dc-96e5-dd76ac581e49 3ef6a1ee-8f84-42b0-9184-03fbf77f1785 06a41651-6146-4344-85ea-e594825168c3 6dc19e4e-bc38-4f39-a403-7d2dadf1756a 4308fc7f-33de-4cee-a39f-6ba0867da487 e1898b24-1eeb-4eab-aadf-7eec85e9488c d6e381da-3a7b-4f9a-bb16-bebf73adea55 c253bd78-2f80-4705-a71c-a1e53901f948 1cad6998-1924-4d68-8bfc-f338c669ea27 8c585371-5ada-4d69-98f9-7763cb052ae4 40f3fe19-4b7d-4857-be32-bf18367a4086 af3ef375-81f8-48a6-b7a6-a919440864f0 d462adf9-f80a-4ffc-9da3-ceebdd347503 a113546a-80f0-4e2f-93ff-ca75f2684b8f 11ab31dc-8c95-44f1-bef9-abc34d3cf10e a9b3553f-afc0-421b-92ca-eaa330a07ec4 1d7654e4-1522-4e1c-8eac-0dd2bbd81073 df765657-0c59-4521-b58d-4a7b553275da 43a814b6-adf2-4b5e-8e0b-320f19355510 d54293c1-633a-411d-b5aa-810730cc4695 431ef03e-da6e-4a7a-b191-437216269ea3 6a801740-7734-4be4-9d0e-d8482da3db4e 184f0556-344e-4891-a62b-6f3688573fde 01456ae1-fa0a-40ff-9463-1b877ebcc5bb 2bda20d6-012d-49fd-8657-0887c5024686 4a8edfb3-f412-425b-89d0-ab2a4ec24732 0d9eb7cc-f212-46ea-a3c7-7a7b627c63f6 9b2a308f-bc06-4e4f-a50e-ca084144efc5 2b8e8d24-83a1-40a9-b2d1-6666bc24cba4 3d76ec2b-e1a2-477a-8528-74cea2b35924 62dd0d7f-806e-45f8-a6d4-16cbed1c7cd4 029c2925-f425-4553-af19-71c44b09e37a fdfbb428-b35b-465e-b608-7c1fdfd97f00 bdc3be1b-76aa-42b5-8d04-9af529979d1b 45a5b987-2b81-4cd9-a76e-10f1fecd46c5 a8140c5e-baec-4403-b7b4-6487daaa1b61 f1c7a856-0da0-4eea-b2ef-2a76a9ab9739 9868ab90-0451-4636-b595-8b2fc8721257 81c39a51-7057-4d81-9b5c-a7609a6d1ca2 bdb3ff8a-b618-4b9f-a7c8-0b79f0d22020 37d4f008-dc9f-46bd-8ba4-f61a0661c02e 776d170a-6e7d-45eb-915d-0073b41cd81d 7029ad8a-ae0b-47cf-8500-418336280ec2 109a02fd-c326-45f7-bfa9-42756ecc30ff 62b0bad9-75e5-47ca-97e6-9c8439e8b21a 3761c6f6-23af-4753-a34f-4aa46a1bba56 b1d3abbb-433c-4f20-8acf-08fd35d355c4 1eef6e12-0cb1-4d23-b275-7a4d68d98bb6 00fb3a83-4468-47c6-8d35-61af63e0e470 4c283d82-6bd1-4b51-8582-5d27ab35cfd1 f73548b5-2b12-49d7-89da-401a12bb3ab3 d6a9dbc0-49f3-4dfc-bca8-8d375d454773 53ee7a6b-9d0e-49d0-85a0-5c3ef4453185 d22ae725-6aec-40bf-94d0-42024ace14cc 92a9b956-af66-4700-95e3-28fb7a36af5f 8f5419f9-4af4-44e4-9fd8-7a1da0d0ba2c a72e57b0-5b1a-4c12-b203-31280daf1a78 8fcbaa1f-cdc7-4ee5-bce3-458ff39f5411 ae0e3891-fa7c-40dd-a18b-12f952438d76 c277d409-0813-476b-93c6-ae3ae5cc05e9 c6883279-1b0f-46a6-b2d8-02ed302feba5 98c29661-81ad-452e-af9e-c614765fdef2 19ccb5bc-7b61-414a-925a-0927db7d1348 0f8a0d6d-e145-4dc1-9ff7-1e934ac5000d ae51451d-f8d7-4c96-b2f0-0279e1c2c316 e6b00fc9-2fa1-4499-bab6-12fb2bf07982 7117ec30-6ff5-4155-9f85-6c6ceab3f148 927b5262-c823-456b-baa3-e54619ef7da7 57c8bf3f-d6ac-4ba0-b813-b5e7b15e2183 78e3229c-1452-40a9-aa43-0cb161f780da 81118ed4-457c-43e6-833f-0163cc6e07d7 17c98ca0-6ed8-45b0-b36e-cc0e675c5ee6 6aac9a23-129e-48d0-84b1-3b3aed666db0 5521e795-c0e9-4d93-9a20-1ee80fc5d456 13fc50a6-e612-4d83-8c6a-580049ab7e99 0d6ef2fc-0a7a-4b5e-a5c6-df64ee5e7c07 a7730ef1-00dc-4aea-b8f4-a74076a790f0 535c6129-2c0c-4564-a383-a6a3bec235d5 aa27e287-f358-42b8-b0c2-43ae9287f34c 1d94ca2f-7f60-49d5-85ae-711769785006 c010a4a5-005e-4326-a89e-45d9587b73b6 fcc113b9-97a8-4df4-85ec-7d7ebdd06c4b eaf675ef-4d97-409a-b913-ca1a13aeb2eb 8b0df1a9-a724-459a-95b1-96e60578edd4 61bc62c2-553f-4171-865e-9a2a038f4c48 1c54e1f3-8e83-495f-9908-a82b7456d045 0f79c745-6fcd-465b-8e4b-02830967eb28 cb192559-5870-4a1d-a642-1718b6e3ea71 b9face73-0735-4d74-bed9-876856ec5c2f 9e9c6b56-320f-43f2-ab48-062a89d1c0bb 4d9afa42-ddce-4ba0-8b97-a9f967148ca4 c6e67af2-886b-4708-b6bd-3785bacc0762 0623b86d-157c-4c06-accb-95376a79410c 475dc5cf-6296-4d44-ae02-12ec77c48420 d78a2e83-668d-4810-9938-4d6aa19a070d 70a90976-91e5-40ea-b04f-2a3682c75f71 8c0eecb9-f547-4dc7-b870-1291d6594f19 2a30ff49-4001-495d-9c0c-e116c9f11363 817f8801-f24c-4a95-b329-ae875b9f30b5 fd486278-d37b-429b-843b-d6e777620c61 84487358-e314-4b29-b8aa-675b2611de1b 93d972a3-231e-438f-b04e-2880a23737b2 5c970969-ea13-4875-ba23-5afef504a886 e0e061bc-803a-40be-83bb-6335a8eeddd5 ef2ad26e-48b8-49b9-8eba-695220c1eeb8 8a3980e4-70f9-4c68-8364-e8f4474dfdb6 ba963a88-408b-4ffe-91da-d3e4b2d390a0 f74de102-1a51-4e35-bfc5-717fdf358bb5 bff3ffec-28e7-4f29-ac83-6e2ac9c40f78 b439d5ba-2974-42f7-a3e4-4544c99d9387 36af453a-61c4-44c8-bcb7-7635422cd5a2 22643b2f-decc-4001-b558-d22ab0a2de4a c8413388-5cee-4c52-806c-60785d08f71f 700317d4-0f42-427d-90bf-770ec0d0dcee f447705a-0115-48d8-94b4-c13c46cdf51f 0f9e38cc-fcc8-4e47-9e37-854822f6ba1e ce0cdb3e-4246-443e-805a-489ee0abf955 6e7024e1-debb-4f50-8514-706c7e1b9d15 23dc59b7-d6c5-4573-81e3-e893edf63459 5280659e-6030-45ae-af9a-c1a7f662a62e a16a460c-a573-48de-9b1b-0b0ed1f636da 6d064bb8-ca1a-4aa4-aa33-cf9a3fc2af49 38f12c94-ee07-4410-bd46-5a343b706a88 4f136c3d-0b0f-4764-9fb3-ee062b335717 9a7c0773-bc16-4474-872d-69b642f14a7b 58e7b5ff-0828-42e4-b66e-7999c3970d0d 0d65007f-44b4-458c-b723-4de8e18d9918 74f5823f-ea68-44d9-93f4-31482ff4d048 32d0a943-493d-4950-a059-a89784866866 2a9d7b4d-e3cd-47f4-bd18-c527d0810065 621a2755-383c-4d82-9b04-74030d9918cc 71688d15-cdfb-41b3-aee2-bc7027e5a36c 894d4d6d-e7f4-4463-855c-020bca9939a4 fdd92f6b-d0e4-4782-92f9-eff398fffb35 3a15a263-c069-40be-9108-e8dd9a3f0e09 1699108f-e08a-481a-a756-aff99f0fa62f 9207c0aa-8744-46e1-8567-8cb9fd983014 ade8fc3d-00c2-4509-9167-02e5d158b955 45e17f0b-7e73-48de-834b-777740c9a79f 4488af22-f8e7-455d-a8e3-0f1bdf68d1e8 6ceba057-a2ef-42b0-90f7-620ec537697b d81c8479-83d5-42d5-b6d1-5600ee503f12 5a1200b5-8f00-47ac-91e0-5dd269b8eade 82a60db0-4dff-402c-a424-2719215d8428 0c33ff00-cfb7-45b1-80af-a5ae8dc7286c f26ddd48-8a41-457e-8353-d9d43416f32a a1af1b29-6332-43ca-a4c7-5e36f13706e5 1a5651fe-54c6-440e-a0c0-44cc2406a49a fe7c9736-49a4-45c1-85e6-6205db2a6ccb 71e9178c-9d09-4e03-8048-0a591a0d9ae8 8193e6c8-d135-4876-bd17-be61f7368d94 cf2a551d-c51c-4375-a477-426e5b006c29 a50f3433-5f14-4800-9c58-3969808499e4 988826f3-44f7-408b-b98d-b00f262f887f 3d01c83c-1ee6-421e-9721-b72aa52260ec').split(' '),
};
