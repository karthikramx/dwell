// Approximate model of Google's new Hyderabad campus building, designed by AHMM, in two states:
// 'now' (under construction, about half built) and 'done' (as designed).
// Shapes follow the architect's published renders and physical models, and construction photos. Sizes are estimates:
// the plan is fitted inside the mapped OpenStreetMap outline, which follows the ring road round the building.
import { leafDetail, Batch, rng } from './kit.js';

// Local axes in metres: +X (the long axis) points to bearing 214, +Z to bearing 304.
const SITE = { lat: 17.4174, lon: 78.34365, bearingX: 214, bearingZ: 304 };
const A = 70, B = 60; // half axes of the ellipse
const LOBBY = 9, PARK = 3.5, PARKS = 7, DECK = LOBBY + PARK * PARKS; // open lobby, then parking levels up to a deck
const FLOOR = 4.2, OFFICE = DECK + FLOOR * 12, TOP = OFFICE + 5; // four groups of three office floors, then a set-back floor
const TOWERS = [45.4, 134.6, 225.4, 314.6].map(d => d * Math.PI / 180), GAP = 0.15; // stair towers, and the notch round each
const PLOT = [[-81, 76], [-75, -69], [80, -79], [95, 75]];
const NOW = { core: DECK + 15, floors: 3 };

const at = (t, o) => [(A + o) * Math.cos(t), (B + o) * Math.sin(t)];
const normal = t => { const x = Math.cos(t) / A, z = Math.sin(t) / B, l = Math.hypot(x, z); return [x / l, z / l]; };
const oval = (o, n = 72) => Array.from({ length: n }, (_, i) => at(i / n * 2 * Math.PI, o));
const scaled = (pts, k) => pts.map(([x, z]) => [x * k, z * k]);
// Stretches of facade between the stair towers
const BAYS = TOWERS.map((t, i) => [t + GAP, (TOWERS[i + 1] ?? TOWERS[0] + 2 * Math.PI) - GAP]);

// Core blocks run from the centre out towards the stair towers
const cores = TOWERS.map(t => { const [x, z] = at(t, 0), l = Math.hypot(x, z); return [x / l, z / l, l]; });
const coreRing = ([c, s, l]) => [[20, -10], [l - 9, -10], [l - 9, 10], [20, 10]].map(([r, w]) => [r * c - w * s, r * s + w * c]);

class Round extends Batch {
  face(mat, a, b, c, d, n) { // four corners in order round the face; turns them to face along n
    const u = b.map((v, i) => v - a[i]), v = c.map((w, i) => w - a[i]);
    const k = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
    k[0] * n[0] + k[1] * n[1] + k[2] * n[2] >= 0 ? this.quad(mat, a, b, c, d, n) : this.quad(mat, d, c, b, a, n);
  }
  // A curved bar following the ellipse from t0 to t1, between offsets o0 (inner) and o1 (outer)
  band(mat, t0, t1, o0, o1, y0, y1, step = 0.05) {
    const n = Math.max(1, Math.round((t1 - t0) / step)), P = (t, o, y) => { const [x, z] = at(t, o); return [x, y, z]; };
    for (let i = 0; i < n; i++) {
      const a = t0 + (t1 - t0) * i / n, b = t0 + (t1 - t0) * (i + 1) / n, [nx, nz] = normal((a + b) / 2);
      this.face(mat, P(a, o1, y0), P(b, o1, y0), P(b, o1, y1), P(a, o1, y1), [nx, 0, nz]); this.face(mat, P(a, o0, y0), P(b, o0, y0), P(b, o0, y1), P(a, o0, y1), [-nx, 0, -nz]);
      this.face(mat, P(a, o0, y1), P(b, o0, y1), P(b, o1, y1), P(a, o1, y1), [0, 1, 0]); this.face(mat, P(a, o0, y0), P(b, o0, y0), P(b, o1, y0), P(a, o1, y0), [0, -1, 0]);
    }
    if (t1 - t0 < 6.28) for (const [t, k] of [[t0, -1], [t1, 1]]) this.face(mat, P(t, o0, y0), P(t, o1, y0), P(t, o1, y1), P(t, o0, y1), [-Math.sin(t) * k, 0, Math.cos(t) * k]);
  }
  // An upright fin across the facade
  fin(mat, t, w, o0, o1, y0, y1) {
    const d = w / 2 / Math.hypot(A * Math.sin(t), B * Math.cos(t)), P = (s, o, y) => { const [x, z] = at(t + s * d, o); return [x, y, z]; }, [nx, nz] = normal(t);
    this.face(mat, P(-1, o1, y0), P(1, o1, y0), P(1, o1, y1), P(-1, o1, y1), [nx, 0, nz]);
    for (const s of [-1, 1]) this.face(mat, P(s, o0, y0), P(s, o1, y0), P(s, o1, y1), P(s, o0, y1), [-nz * s, 0, nx * s]);
  }
  pane(mat, t0, t1, o, y0, y1) {
    const P = (t, y) => { const [x, z] = at(t, o); return [x, y, z]; }, [nx, nz] = normal((t0 + t1) / 2);
    this.face(mat, P(t0, y0), P(t1, y0), P(t1, y1), P(t0, y1), [nx, 0, nz]);
  }
  // Upright walls round a ring of points, facing outwards (or inwards), with an optional lid
  prism(mat, ring, y0, y1, { lid = true, inward = false } = {}) {
    const cx = ring.reduce((s, p) => s + p[0], 0) / ring.length, cz = ring.reduce((s, p) => s + p[1], 0) / ring.length;
    ring.forEach(([x, z], i) => {
      const [u, v] = ring[(i + 1) % ring.length], l = Math.hypot(u - x, v - z) || 1; let nx = (v - z) / l, nz = (x - u) / l;
      if ((nx * ((x + u) / 2 - cx) + nz * ((z + v) / 2 - cz) < 0) !== inward) { nx = -nx; nz = -nz; }
      this.face(mat, [x, y0, z], [u, y0, v], [u, y1, v], [x, y1, z], [nx, 0, nz]);
    });
    if (lid) this.flat(mat, ring, y1);
  }
  beam(mat, a, b, w) { // a thin square bar between two points
    const T = this.T, p = new T.Vector3(...a), q = new T.Vector3(...b), d = q.clone().sub(p), g = new T.BoxGeometry(w, d.length(), w);
    const y = d.clone().normalize(), x = Math.abs(y.y) > 0.99 ? new T.Vector3(1, 0, 0) : new T.Vector3(0, 1, 0).cross(y).normalize(), z = x.clone().cross(y);
    this.add(mat, g, new T.Matrix4().makeBasis(x, y, z).setPosition(...p.add(q).multiplyScalar(0.5).toArray()));
  }
}

function materials(THREE) {
  const M = (color, o = {}) => new THREE.MeshStandardMaterial({ color, ...o }), DS = { side: THREE.DoubleSide };
  const m = {
    concrete: M('#dad7cf'), raw: M('#b3afa6'), slab: M('#c6c3bb'), inside: M('#7c7a78'), glass: M('#5b7682'), dark: M('#3a3c40'),
    gold: M('#e3b550'), goldBar: M('#eda92c'), plant: M('#bfc0be'),
    blue: M('#2f7fa8'), green: M('#3c8a68'), red: M('#cc4a35'), plum: M('#8a3a74'),
    p0: M('#74bd62'), p1: M('#5a9ecb'), p2: M('#6f74bd'), p3: M('#a867ad'), p4: M('#d2453a'), p5: M('#ec9a35'), p6: M('#e6d659'),
    soil: M('#b79f7d'), lawn: M('#86a85c'), drive: M('#6d6e72'), paver: M('#d3cec3'), mark: M('#ece9e0'),
    leafA: M('#4f7f35', { flatShading: true }), leafB: M('#6b9440', { flatShading: true }), trunk: M('#6d5644'),
    net: M('#2f8f6c', DS), scaffold: M('#a9a4a6'), rebar: M('#8b5a43'), form: M('#c08a52'), crane: M('#e8801f'), tin: M('#3f7fc0'), hut: M('#e5e7e6'), sheet: M('#9d4a3d'),
  };
  for (const k in m) m[k].name = k;
  return m;
}

const ramps = [Math.PI / 2, -Math.PI / 2].map(t => at(t, -21)); // the two spiral parking ramps, between the cores
const circle = ([x, z], r, n = 32) => Array.from({ length: n }, (_, i) => [x + r * Math.cos(i / n * 2 * Math.PI), z + r * Math.sin(i / n * 2 * Math.PI)]);

function trees(b, r, spots) {
  const T = b.T;
  for (const [x, z, h, y = 0] of spots) {
    b.add('trunk', new T.CylinderGeometry(0.15, 0.25, h * 0.5, 5), new T.Matrix4().makeTranslation(x, y + h * 0.25, z));
    for (let i = 0; i < 3; i++) b.add(r() < 0.5 ? 'leafA' : 'leafB', new T.IcosahedronGeometry(h * (0.2 + r() * 0.1), leafDetail()).scale(1, 0.8, 1),
      new T.Matrix4().makeTranslation(x + (r() - 0.5) * h * 0.3, y + h * (0.55 + i * 0.13), z + (r() - 0.5) * h * 0.3));
  }
}
// Points in the corners of the plot, outside the ring road
function corners(r, count) {
  const out = [];
  while (out.length < count) {
    const u = r(), v = r(), mix = (p, q, k) => [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k], [x, z] = mix(mix(PLOT[0], PLOT[1], v), mix(PLOT[3], PLOT[2], v), u);
    if (Math.hypot(x / (A + 17), z / (B + 17)) > 1 && Math.hypot(x, z) < 112) out.push([x, z]);
  }
  return out;
}

// Lobby columns, core blocks and the parking levels, which both states share
function base(b, done) {
  const stone = done ? 'concrete' : 'raw';
  b.flat('paver', oval(-0.5), 0.1);
  for (const o of [-3, -17]) for (let i = 0; i < 44; i++) {
    const [x, z] = at(i / 44 * 2 * Math.PI, o), m = new b.T.Matrix4().makeTranslation(x, LOBBY / 2, z);
    b.add(stone, new b.T.CylinderGeometry(0.75, 0.75, LOBBY, 10), m); b.add(stone, new b.T.CylinderGeometry(2.4, 0.75, 1.8, 12), m.clone().setPosition(x, LOBBY - 0.9, z));
  }
  for (const c of cores) b.prism('inside', coreRing(c), 0, DECK, { lid: false });
  for (const p of ramps) b.prism('inside', circle(p, 13), 0, DECK, { lid: false });
  for (let i = 0; i <= PARKS; i++) {
    const y = LOBBY + i * PARK;
    b.band('slab', 0, 2 * Math.PI, -24, -0.4, y - 0.35, y);
    for (const [t0, t1] of BAYS) b.band(stone, t0, t1, -0.35, 0, y - 0.45, y + 1.05); // parapet
    for (const t of TOWERS) b.band(stone, t - GAP, t + GAP, -5, -4.6, y - 0.45, y + 1.05);
  }
  b.prism('dark', oval(-24, 48), LOBBY, DECK, { lid: false });
}

function buildDone(THREE, mats) {
  const b = new Round(THREE, mats, 'Google_done'), r = rng(51);
  base(b, true);
  // Rainbow fins, one colour for each parking level
  for (let i = 0; i < PARKS; i++) for (const [t0, t1] of BAYS) { const n = Math.round((t1 - t0) * 65 / 2.1); for (let k = 0; k <= n; k++) b.fin(`p${i}`, t0 + (t1 - t0) * k / n, 0.5, -1.4, -0.45, LOBBY + i * PARK + 1.05, LOBBY + (i + 1) * PARK - 0.45); }
  b.flat('paver', oval(-0.4), DECK + 0.02, [circle([0, 0], 15)]);
  // Office floors: deep frames, with coloured window bars that change from quarter to quarter
  const tint = ['blue', 'plum', 'green', 'red'], O = -3.5;
  BAYS.forEach(([t0, t1], q) => {
    const n = Math.round((t1 - t0) * 63 / 5.4), T = k => t0 + (t1 - t0) * k / n;
    for (let g = 0; g < 4; g++) {
      const y0 = DECK + g * 3 * FLOOR, y1 = y0 + 3 * FLOOR;
      b.band('concrete', t0 - 0.07, t1 + 0.07, O - 4, O + 0.2, y1 - 0.5, y1 + 0.1); // ledge running into the notches
      for (let k = 0; k <= n; k++) b.fin('concrete', T(k), 0.9, O - 3, O + (g % 2 ? 0.1 : 0.5), y0, y1);
      for (let f = 0; f < 3; f++) {
        const y = y0 + f * FLOOR;
        b.band('concrete', t0, t1, O - 3, O - 0.6, y - 0.2, y + 0.75);
        for (let k = 0; k < n; k++) {
          const open = f === 0 && r() < 0.35; // an open terrace here and there
          b.pane(open ? 'dark' : 'glass', T(k), T(k + 1), O - (open ? 3 : 1.6), y + 0.75, y + FLOOR - 0.2);
          if (!open) { for (const s of [0.33, 0.66]) b.fin(tint[q], T(k + s), 0.16, O - 1.6, O - 1.35, y + 0.75, y + FLOOR - 0.2); b.band(tint[q], T(k), T(k + 1), O - 1.6, O - 1.35, y + 2.3, y + 2.45, 1); }
        }
      }
    }
    // Set-back top floor with golden bars
    b.band('concrete', t0, t1, O - 8, O - 0.4, OFFICE, OFFICE + 1);
    const w = Math.round((t1 - t0) * 24); for (let k = 0; k < w; k++) { const a = t0 + (t1 - t0) * k / w, c = t0 + (t1 - t0) * (k + 1) / w; b.pane('glass', a, c, O - 5, OFFICE, TOP); b.fin('goldBar', a, 0.35, O - 5, O - 4.5, OFFICE, TOP); }
    b.band('goldBar', t0, t1, O - 5, O - 4.5, OFFICE + 2.7, OFFICE + 3);
  });
  for (const t of TOWERS) {
    b.band('concrete', t - GAP, t + GAP, -16, -13, DECK, TOP); // blank wall behind each stair tower
    for (const s of [-1, 1]) for (let i = 0; i < 12; i++) b.band(i % 3 === 2 ? 'concrete' : 'slab', t + s * GAP - 0.03, t + s * GAP + 0.03, -14, O - 0.6, DECK + (i + 1) * FLOOR - 0.35, DECK + (i + 1) * FLOOR);
    tower(b, t, TOP + 3.5, 'concrete', true);
  }
  // Roof with a round light well over the garden
  b.flat('concrete', oval(-8.5), TOP, [circle([0, 0], 15)]);
  b.prism('concrete', circle([0, 0], 15), DECK, TOP, { lid: false, inward: true });
  for (let i = 0; i < 40; i++) { const t = i / 40 * 2 * Math.PI, c = Math.cos(t), s = Math.sin(t); b.beam('goldBar', [c * 14.6, DECK + 4, s * 14.6], [c * 14.6, TOP, s * 14.6], 0.3); }
  for (let y = DECK + FLOOR; y < TOP; y += FLOOR) b.prism('slab', circle([0, 0], 14.8), y, y + 1.1, { lid: false, inward: true });
  b.prism('goldBar', circle([0, 0], 15.6), TOP, TOP + 2.4, { lid: false }); b.prism('goldBar', circle([0, 0], 15), TOP, TOP + 2.4, { lid: false, inward: true });
  b.flat('lawn', circle([0, 0], 14.5), DECK + 0.2);
  trees(b, r, [[-6, 4, 11, DECK], [6, 5, 12, DECK], [5, -6, 10, DECK], [-6, -6, 11, DECK]]);
  for (const c of cores) { b.prism('concrete', coreRing(c), TOP, TOP + 4); }
  for (const [x, z] of [[40, 0], [-40, 0], [0, 33], [0, -33], [28, 4], [-28, -4]]) for (let i = 0; i < 4; i++) b.box('plant', x - 7 + i * 3.6, x - 4.4 + i * 3.6, TOP, TOP + 2.6, z - 4, z + 4);
  // The halo, a shading ring held above the roof
  const y = TOP + 4.6; b.band('gold', 0, 2 * Math.PI, -11, 3.5, y, y + 0.9); b.band('gold', 0, 2 * Math.PI, 3.5, 4.2, y + 0.2, y + 0.7);
  for (let i = 0; i < 56; i++) { const t = i / 56 * 2 * Math.PI, [x, z] = at(t, -9.5); b.beam('gold', [x, TOP, z], [x, y, z], 0.35); }
  // Grounds: ring road with a wall, lawns and trees
  b.flat('lawn', PLOT, 0.03); b.flat('drive', oval(12), 0.06, [oval(1.5)]); b.band('concrete', 0, 2 * Math.PI, 12, 12.6, 0, 1.3);
  for (let i = 0; i < 70; i++) b.band('mark', i / 70 * 6.283, i / 70 * 6.283 + 0.035, 6.6, 6.85, 0.06, 0.09, 1);
  for (const [x, z] of [[84, 70], [-74, -64]]) { const k = x > 0 ? 1 : -1; b.flat('drive', [[x, z], [x - 12 * k, z + 2 * k], [52 * k, 52 * k], [60 * k, 42 * k]], 0.05); }
  trees(b, r, corners(r, 60).map(([x, z]) => [x, z, 6 + r() * 4]));
  return b.build();
}

// Stair tower: a round shaft with portholes
function tower(b, t, top, mat, holes) {
  const T = b.T, [x, z] = at(t, -1.5), [nx, nz] = normal(t), R = 4.3, turn = Math.atan2(nx, nz);
  b.add(mat, new T.CylinderGeometry(R, R, top, 28), new T.Matrix4().makeTranslation(x, top / 2, z));
  if (holes) for (const a of [-0.75, 0, 0.75]) for (let y = a ? 5 : 3; y < top - 3; y += 4.2) {
    const s = a ? 0.85 : 0.5, g = new T.CylinderGeometry(s, s, 0.12, 14); g.rotateX(Math.PI / 2);
    b.add('dark', g, new T.Matrix4().makeRotationY(turn + a).setPosition(x + Math.sin(turn + a) * (R + 0.02), y, z + Math.cos(turn + a) * (R + 0.02)));
  }
}

function crane(b, x, z, y0, height, aim, reach) {
  const W = 2, top = y0 + height, c = Math.cos(aim), s = Math.sin(aim), step = 4;
  const legs = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => [x + i * W / 2, z + j * W / 2]);
  for (const [u, v] of legs) b.beam('crane', [u, y0, v], [u, top, v], 0.28);
  for (let y = y0, i = 0; y < top - 1; y += step, i++) legs.forEach(([u, v], k) => { const [p, q] = legs[(k + 1) % 4]; b.beam('crane', i % 2 ? [u, y, v] : [p, y, q], i % 2 ? [p, y + step, q] : [u, y + step, v], 0.14); });
  const P = (d, w, y) => [x + c * d - s * w, y, z + s * d + c * w];
  for (const w of [-0.8, 0.8]) b.beam('crane', P(-15, w, top), P(reach, w, top), 0.25);
  b.beam('crane', P(-2, 0, top + 1.6), P(reach, 0, top + 1.6), 0.25);
  for (let d = 0, i = 0; d < reach - 1; d += 3, i++) for (const w of [-0.8, 0.8]) b.beam('crane', P(d, w, i % 2 ? top : top), P(d + 1.5, 0, top + 1.6), 0.12), b.beam('crane', P(d + 1.5, 0, top + 1.6), P(d + 3, w, top), 0.12);
  b.beam('crane', P(0, 0, top), P(0, 0, top + 9), 0.6); b.beam('dark', P(0, 0, top + 9), P(reach * 0.7, 0, top + 1.6), 0.1); b.beam('dark', P(0, 0, top + 9), P(-14, 0, top), 0.1);
  b.beam('raw', P(-15, 0, top - 0.8), P(-11, 0, top - 0.8), 2.4); b.beam('hut', P(1.6, 1.6, top - 2.2), P(1.6, 1.6, top), 1.6);
  const hook = reach * 0.6; b.beam('dark', P(hook, 0, top), P(hook, 0, top - 22), 0.1); b.beam('rebar', P(hook - 3, 0, top - 22.5), P(hook + 3, 0, top - 22.5), 0.5);
}

function buildNow(THREE, mats) {
  const b = new Round(THREE, mats, 'Google_now'), r = rng(77);
  base(b, false);
  b.flat('raw', oval(-0.4), DECK + 0.02);
  // Decking and reinforcement laid out ready for the next pour
  b.band('sheet', BAYS[0][0], BAYS[0][1], -36, -6, DECK + 0.02, DECK + 0.25); b.band('sheet', BAYS[3][0], BAYS[3][0] + 0.55, -30, -6, DECK + 0.02, DECK + 0.25);
  // The first office floors: further along on one side than the other
  const rows = [-5, -13, -21, -29];
  BAYS.forEach(([t0, t1], q) => {
    const up = [1, NOW.floors, 1, 2][q], n = Math.round((t1 - t0) * 60 / 7.5);
    for (let f = 0; f < up; f++) {
      const y = DECK + (f + 1) * FLOOR, cut = f === up - 1 && up > 1 ? 0.62 : 1, e = t0 + (t1 - t0) * cut;
      b.band('raw', t0, e, -32, -4, y - 0.35, y); b.band('form', t0, e, -4, -3.6, y - 0.6, y + 0.25);
    }
    for (let k = 0; k <= n; k++) for (const o of rows) { // columns, then bare bars where the next lift starts
      const [x, z] = at(t0 + (t1 - t0) * k / n, o), done = k / n <= 0.62 || up === 1 ? up : up - 1, y = DECK + done * FLOOR;
      b.box('raw', x - 0.45, x + 0.45, DECK, y + (r() < 0.45 ? 2.8 : 0.1), z - 0.45, z + 0.45); b.box('rebar', x - 0.3, x + 0.3, y, y + 3.9, z - 0.3, z + 0.3);
    }
    if (q % 2) for (let k = 0; k < n * 2; k++) { const [x, z] = at(t0 + (t1 - t0) * k / n / 2 * 0.62, -5); b.box('scaffold', x - 0.06, x + 0.06, DECK + (up - 1) * FLOOR, DECK + up * FLOOR, z - 0.06, z + 0.06); }
    // Green safety net round part of the edge
    b.band('net', t0 + 0.05, t0 + (t1 - t0) * [0.9, 0.5, 0.95, 0.7][q], 0.3, 0.4, DECK - 2.2, DECK + 2.4);
  });
  // Cores climb ahead of the floors, wrapped in formwork and scaffolding
  cores.forEach((c, i) => {
    const h = NOW.core - [0, 4, 2, 6][i], ring = coreRing(c); b.prism('raw', ring, DECK, h); b.prism('form', scaled(ring, 1.012), h - 3.6, h + 0.9, { lid: false });
    for (let k = 0; k < 46; k++) { const [p, q] = [ring[k % 4], ring[(k + 1) % 4]], u = r(), x = p[0] + (q[0] - p[0]) * u, z = p[1] + (q[1] - p[1]) * u; b.box('rebar', x - 0.08, x + 0.08, h, h + 2.6, z - 0.08, z + 0.08); }
    for (const o of [[24, -5], [34, 5], [42, -4]]) { const x = o[0] * c[0] - o[1] * c[1], z = o[0] * c[1] + o[1] * c[0]; b.box('dark', x - 2.4, x + 2.4, h, h + 0.06, z - 2.4, z + 2.4); }
  });
  for (const p of ramps) { b.prism('raw', circle(p, 13), DECK, DECK + 4, { lid: false }); b.prism('net', circle(p, 13.3), DECK + 0.6, DECK + 5.4, { lid: false }); b.flat('dark', circle(p, 12.6), DECK + 0.1); }
  // Stair towers stop just above the deck, inside a scaffold
  for (const t of TOWERS) {
    tower(b, t, DECK + 3, 'raw', false);
    const [x, z] = at(t, -1.5), S = 6, top = DECK + 7;
    for (let i = 0; i <= 5; i++) for (let j = 0; j <= 5; j++) if (i % 5 === 0 || j % 5 === 0) {
      const u = x - S + i * S * 0.4, v = z - S + j * S * 0.4; b.box('scaffold', u - 0.07, u + 0.07, 0, top, v - 0.07, v + 0.07);
    }
    for (let y = 2; y < top; y += 2.2) { for (const s of [-S, S]) { b.box('scaffold', x - S, x + S, y, y + 0.12, z + s - 0.06, z + s + 0.06); b.box('scaffold', x + s - 0.06, x + s + 0.06, y, y + 0.12, z - S, z + S); } }
    b.prism('net', [[x - S - 0.2, z - S - 0.2], [x + S + 0.2, z - S - 0.2], [x + S + 0.2, z + S + 0.2], [x - S - 0.2, z + S + 0.2]], DECK - 3, DECK + 5, { lid: false });
  }
  crane(b, 12, 24, DECK, 58, 2.5, 46); crane(b, -34, -8, DECK, 44, -0.6, 42); crane(b, 40, -14, DECK, 50, 0.5, 40); crane(b, -10, B + 16, 0, 92, 3.6, 44);
  // Site: bare earth, the ring road trench, tin hoarding, huts and stacked materials
  b.flat('soil', PLOT, 0.03); b.flat('paver', oval(12), 0.05, [oval(1.5)]); b.band('raw', 0, 2 * Math.PI, 12, 12.6, 0, 1.2);
  PLOT.forEach((p, i) => {
    const q = PLOT[(i + 1) % 4], n = Math.round(Math.hypot(q[0] - p[0], q[1] - p[1]) / 6);
    for (let k = 0; k < n; k++) if (!(i === 3 && k > 3 && k < 6)) { const u = s => p.map((v, j) => v + (q[j] - v) * s), [x0, z0] = u(k / n), [x1, z1] = u((k + 1) / n), l = Math.hypot(x1 - x0, z1 - z0), nx = (z1 - z0) / l, nz = (x0 - x1) / l;
      for (const s of [1, -1]) b.face(k % 7 === 3 ? 'hut' : 'tin', [x0 + nx * s * 0.05, 0, z0 + nz * s * 0.05], [x1 + nx * s * 0.05, 0, z1 + nz * s * 0.05], [x1 + nx * s * 0.05, 3, z1 + nz * s * 0.05], [x0 + nx * s * 0.05, 3, z0 + nz * s * 0.05], [nx * s, 0, nz * s]); }
  });
  corners(r, 34).forEach(([x, z], i) => {
    if (i % 4 === 0) { const h = i % 8 ? 2.6 : 5.2; b.box(i % 3 ? 'hut' : 'tin', x - 3, x + 3, 0, h, z - 1.2, z + 1.2); }
    else if (i % 4 === 1) for (let k = 0; k < 4; k++) b.box('rebar', x - 3, x + 3, 0.1 + k * 0.3, 0.3 + k * 0.3, z - 1 + k * 0.2, z + 1 - k * 0.2);
    else if (i % 4 === 2) b.add('soil', new THREE.ConeGeometry(2.6, 1.8, 9).toNonIndexed(), new THREE.Matrix4().makeTranslation(x, 0.9, z));
    else { b.box('crane', x - 1.2, x + 0.6, 0.6, 2.6, z - 1, z + 1); b.box('hut', x + 0.7, x + 5, 0.7, 2.2, z - 1.1, z + 1.1); }
  });
  return b.build();
}

// Stand-in blocks for clicks and shadow sums. The unfinished upper floors are left out: they are thin and open.
const PARTS = {
  now: [{ ring: oval(0, 36), h: DECK + 1 }, ...cores.map((c, i) => ({ ring: coreRing(c), h: NOW.core - [0, 4, 2, 6][i], base: DECK + 1 }))],
  done: [{ ring: oval(-1, 36), h: TOP }],
};

export const HEIGHT = { now: NOW.core, done: TOP + 5.5 };
export default {
  id: '47c30359-5a58-4b61-849c-7b535e387722', site: SITE, reach: 135, states: ['now', 'done'], parts: s => PARTS[s],
  build(THREE, state) { const m = materials(THREE); return { group: state === 'now' ? buildNow(THREE, m) : buildDone(THREE, m), materials: m }; },
};
