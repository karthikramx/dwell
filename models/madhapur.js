// Madhapur: the Durgam Cheruvu cable bridge and Inorbit Mall. Both follow findist.js.
// Positions come from the two carriageways and the outline on the open map. Anything marked GUESS is an estimate.
import { SIDES } from './kit.js';
import { make, sign } from './findist.js';
import { convex, edges, lid, offset, plate, wall } from './towers.js';

const SITE = { lat: 17.4344, lon: 78.3866, bearingX: 90, bearingZ: 180 }; // metres east and south of the mall

// ---- Durgam Cheruvu Bridge ----
// Published: 764 m in all, 233.85 m between the pylons, 96 m on either side of them, 25.8 m wide, pylons 50 m, 13 pairs of stays to a pylon (52 in all), which makes one line of
// stays along the middle; 4.7 m deep, three lanes each way, footpaths of 1.8 m.
// GUESS: the deck's height. The real bridge starts and ends on high ground and is about 20 m above the lake; this map is flat, so the deck is lower here and comes down on ramps
const SPAN = { main: 233.85, side: 96, total: 764, width: 25.8, pylon: 50, deck: 12, depth: 4.7, stays: 13 };
const STAYED = SPAN.main + 2 * SPAN.side, RAMP = (SPAN.total - STAYED) / 2;
const MIDDLE_AT = [360.5, 298.4], DIR = [0.96926, -0.24605]; // middle of the main span, and the way to Jubilee Hills
const onLine = s => [MIDDLE_AT[0] + DIR[0] * s, MIDDLE_AT[1] + DIR[1] * s];
// Halfway between the mapped carriageways, from the Inorbit end to the Jubilee Hills end
const WEST = [[142.3, 351.2], [127.7, 348.6], [115.7, 342.3], [105, 334], [87.5, 311.5], [60, 274], [47.5, 261.3], [21, 241.5], [-30, 206]];
const EAST = [[568, 245.3], [588.5, 236], [606, 222.7], [617, 210], [689.5, 116.6], [709.5, 91.3], [760, 39.6]];
// Stations along the whole bridge: { at, s: metres from the middle, y: height of the road, t: direction }
const stations = (() => {
  const arm = (sign, more) => {
    const out = []; let p = onLine(sign * STAYED / 2), s = STAYED / 2; const end = s + RAMP;
    for (const q of more) {
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]), n = Math.max(1, Math.round(l / 8));
      for (let k = 1; k <= n; k++) { const d = s + l * k / n, c = Math.min(d, end), f = (c - s) / l; out.push({ at: [p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f], s: sign * c }); if (d >= end) return out; }
      p = q; s += l;
    }
    return out;
  };
  const list = [...arm(-1, WEST).reverse(), ...Array.from({ length: 43 }, (_, i) => { const s = (i / 42 - 0.5) * STAYED; return { at: onLine(s), s }; }), ...arm(1, EAST)];
  list.forEach((v, i) => {
    const a = list[Math.max(0, i - 1)].at, c = list[Math.min(list.length - 1, i + 1)].at, l = Math.hypot(c[0] - a[0], c[1] - a[1]); v.t = [(c[0] - a[0]) / l, (c[1] - a[1]) / l];
    const u = Math.min(1, Math.max(0, (Math.abs(v.s) - STAYED / 2) / RAMP)), k = 0.12; // a ramp of one slope, eased at both ends
    const ease = u < k ? u * u / (2 * k) : u > 1 - k ? 1 - k - (1 - u) ** 2 / (2 * k) : u - k / 2;
    v.y = 0.25 + (SPAN.deck - 0.25) * (1 - ease / (1 - k));
  });
  return list;
})();
const across = ({ at, t }, d) => [at[0] - t[1] * d, at[1] + t[0] * d]; // d metres to the right of someone walking east
const depthAt = s => Math.abs(s) <= STAYED / 2 ? SPAN.depth : 2.2; // GUESS on the approaches
const HALF = SPAN.width / 2, SOLID = 5; // ramps stand on solid walls where the road is lower than this
const bridgeParts = () => stations.slice(1).map((b, i) => {
  const a = stations[i], h = (a.y + b.y) / 2;
  return { of: 'bridge', ring: [across(a, -HALF), across(b, -HALF), across(b, HALF), across(a, HALF)], h, base: h < SOLID ? 0 : h - depthAt((a.s + b.s) / 2), turn: 0 };
}).concat([-1, 1].map(k => { const c = { at: onLine(k * SPAN.main / 2), t: DIR }, e = d => ({ at: [c.at[0] + DIR[0] * d, c.at[1] + DIR[1] * d], t: DIR }); return { of: 'bridge', ring: [across(e(-2.4), -1.1), across(e(2.4), -1.1), across(e(2.4), 1.1), across(e(-2.4), 1.1)], h: SPAN.pylon, turn: 0 }; }));

// A strip along the stations from `a` to `c` between the offsets d0 and d1, `y0` and `y1` above the road: its top, and its sides where they show
function strip(b, mat, from, to, d0, d1, y0, y1, { under = false, sides = true } = {}) {
  for (let i = from; i < to; i++) {
    const p = stations[i], q = stations[i + 1], P = (v, d, y) => { const [x, z] = across(v, d); return [x, v.y + y, z]; }, n = [-p.t[1], 0, p.t[0]];
    b.quad(mat, P(p, d1, y1), P(q, d1, y1), P(q, d0, y1), P(p, d0, y1), [0, 1, 0]);
    if (sides) { b.quad(mat, P(p, d1, y0), P(q, d1, y0), P(q, d1, y1), P(p, d1, y1), n); b.quad(mat, P(q, d0, y0), P(p, d0, y0), P(p, d0, y1), P(q, d0, y1), n.map(v => -v)); }
    if (under) b.quad(mat, P(p, d0, y0), P(q, d0, y0), P(q, d1, y0), P(p, d1, y0), [0, -1, 0]);
  }
}
function beam(b, mat, p, q, w) { // a thin square bar between two points
  const sub = (a, c) => a.map((v, i) => v - c[i]), cross = (a, c) => [a[1] * c[2] - a[2] * c[1], a[2] * c[0] - a[0] * c[2], a[0] * c[1] - a[1] * c[0]], unit = v => { const l = Math.hypot(...v); return v.map(x => x / l); };
  const d = unit(sub(q, p)), u = unit(cross(d, Math.abs(d[1]) > 0.95 ? [1, 0, 0] : [0, 1, 0])), v = cross(d, u), at = (o, i, j) => o.map((x, k) => x + (u[k] * i + v[k] * j) * w / 2);
  for (const [[i, j], [k, l], n] of [[[1, -1], [1, 1], u], [[1, 1], [-1, 1], v], [[-1, 1], [-1, -1], u.map(x => -x)], [[-1, -1], [1, -1], v.map(x => -x)]]) b.quad(mat, at(p, i, j), at(p, k, l), at(q, k, l), at(q, i, j), n);
}
const turnOf = Math.atan2(DIR[1], DIR[0]) * 180 / Math.PI;
function buildBridge(b) {
  const end = stations.length - 1, first = stations.findIndex(v => v.s > -STAYED / 2 - 0.1), last = end - [...stations].reverse().findIndex(v => v.s < STAYED / 2 + 0.1); b.at();
  // Road: tarmac each way, a raised middle strip, kerbs, footpaths with rails
  strip(b, 'pearl', 0, end, -HALF, HALF, -0.55, -0.02, { under: true });
  for (const k of [-1, 1]) {
    const S = (mat, x0, x1, y0, y1, o) => strip(b, mat, 0, end, ...(k > 0 ? [x0, x1] : [-x1, -x0]), y0, y1, o);
    S('tarmac', 1.5, 10.5, -0.02, 0.02, { sides: false }); S('pearl', 10.5, 10.9, 0, 0.9); S('paver', 10.9, 12.7, 0, 0.2); S('pearl', 12.7, 12.9, -0.55, 0.35); S('slate', 12.76, 12.82, 0.35, 0.5); S('slate', 12.76, 12.82, 1.2, 1.3);
    for (const d of [1.75, 10.2]) S('mark', d - 0.08, d + 0.08, 0.03, 0.04, { sides: false });
    for (let i = 0; i < end; i += 1) for (const d of [4.5, 7.5]) { // dashes between the lanes
      const p = stations[i], q = stations[i + 1], m = f => ({ at: [0, 1].map(j => p.at[j] + (q.at[j] - p.at[j]) * f), t: p.t, y: p.y + (q.y - p.y) * f }), P = (v, e) => { const [x, z] = across(v, k * d + e); return [x, v.y + 0.045, z]; };
      b.quad('mark', P(m(0.1), 0.08), P(m(0.45), 0.08), P(m(0.45), -0.08), P(m(0.1), -0.08), [0, 1, 0]);
    }
  }
  strip(b, 'pearl', 0, end, -1.5, 1.5, 0, 0.35);
  // Under the stayed deck runs a spine, deepest at the pylons, with curved ribs that carry the sides; the approaches have a plain shallow box
  const box = (from, to, deep, top, low) => { for (let i = from; i < to; i++) {
    const p = stations[i], q = stations[i + 1], P = (v, d, y) => { const [x, z] = across(v, d); return [x, v.y + y, z]; }, m = deep(p.s), n = deep(q.s), l = Math.hypot(top - low, m), N = [-p.t[1] * m / l, -(top - low) / l, p.t[0] * m / l];
    b.quad('grey', P(p, low, -m), P(q, low, -n), P(q, top, -0.5), P(p, top, -0.5), N); b.quad('grey', P(q, -low, -n), P(p, -low, -m), P(p, -top, -0.5), P(q, -top, -0.5), [-N[0], N[1], -N[2]]);
    b.quad('grey', P(p, -low, -m), P(q, -low, -n), P(q, low, -n), P(p, low, -m), [0, -1, 0]);
  } };
  box(first, last, s => SPAN.depth - 1.4 * Math.min(1, Math.abs(Math.abs(s) - SPAN.main / 2) / 60), 4.2, 2.8); box(0, first, () => 2.2, 8.5, 6.5); box(last, end, () => 2.2, 8.5, 6.5);
  const curve = [[3.4, -3.1], [6, -2], [9, -1.15], [12.7, -0.6]], ribs = Math.round(STAYED / 7);
  for (let i = 1; i < ribs; i++) { const v = { at: onLine((i / ribs - 0.5) * STAYED), t: DIR, y: SPAN.deck }, n = [DIR[0], 0, DIR[1]], P = (d, y, e) => { const [x, z] = across(v, d); return [x + DIR[0] * e, v.y + y, z + DIR[1] * e]; };
    for (const k of [-1, 1]) curve.slice(1).forEach(([d, y], j) => { const [c, w] = curve[j], f = e => [P(k * c, w, e), P(k * d, y, e), P(k * d, -0.5, e), P(k * c, -0.5, e)]; b.quad('pearl', ...(k < 0 ? f(0.15) : f(0.15).reverse()), n); b.quad('pearl', ...(k < 0 ? f(-0.15).reverse() : f(-0.15)), n.map(x => -x)); b.quad('pearl', P(k * c, w, -0.15), P(k * c, w, 0.15), P(k * d, y, 0.15), P(k * d, y, -0.15), [0, -1, 0]); }); }
  // Ramps: solid walls at the low ends, piers further up
  stations.slice(1).forEach((q, i) => {
    const p = stations[i]; if ((p.y + q.y) / 2 >= SOLID) return;
    for (const k of [-1, 1]) { const [x, z] = across(p, k * (HALF - 0.15)), [u, v] = across(q, k * (HALF - 0.15)), f = [[x, 0, z], [u, 0, v], [u, q.y - 0.5, v], [x, p.y - 0.5, z]]; b.quad('raw', ...(k > 0 ? f : f.reverse()), [-p.t[1] * k, 0, p.t[0] * k]); }
  });
  let next = -Infinity; for (const v of stations) if (Math.abs(v.s) > STAYED / 2 - 1 && v.y > SOLID && v.s - next > 28) { next = v.s; const turn = Math.atan2(v.t[1], v.t[0]) * 180 / Math.PI; b.at({ at: v.at, turn }); b.box('raw', -1, 1, 0, v.y - 2.2, -3.5, 3.5); b.box('raw', -1.3, 1.3, v.y - 3.2, v.y - 2.2, -6.5, 6.5); }
  // Pylons: a stem that opens into two arms with a pointed bud of metal panels between them, as in photos. Shares of the height above the deck. GUESS: the sizes across
  for (const k of [-1, 1]) {
    const at = onLine(k * SPAN.main / 2), y = SPAN.deck, tall = SPAN.pylon - y, foot = y - SPAN.depth; b.at({ at, turn: turnOf });
    const slab = (mat, rows, t, lidded) => rows.slice(1).forEach(([v, a1, c1, t1 = t], i) => { // rows of [height, from, to, half thickness]
      const [u, a0, c0, t0 = t] = rows[i], Y0 = u, Y1 = v, tilt = (x0, x1) => { const l = Math.hypot(x1 - x0, Y1 - Y0); return [(Y1 - Y0) / l, (x0 - x1) / l]; }, [rx, ry] = tilt(c0, c1), [lx, ly] = tilt(-a0, -a1);
      b.quad(mat, [a0, Y0, t0], [c0, Y0, t0], [c1, Y1, t1], [a1, Y1, t1], [0, 0, 1]); b.quad(mat, [c0, Y0, -t0], [a0, Y0, -t0], [a1, Y1, -t1], [c1, Y1, -t1], [0, 0, -1]);
      b.quad(mat, [c0, Y0, t0], [c0, Y0, -t0], [c1, Y1, -t1], [c1, Y1, t1], [rx, ry, 0]); b.quad(mat, [a0, Y0, -t0], [a0, Y0, t0], [a1, Y1, t1], [a1, Y1, -t1], [-lx, ly, 0]);
      if (lidded && i === rows.length - 2) b.quad(mat, [a1, Y1, t1], [c1, Y1, t1], [c1, Y1, -t1], [a1, Y1, -t1], [0, 1, 0]);
    });
    const up = f => y + tall * f;
    slab('pearl', [[0, -4, 4, 3], [foot, -3, 3, 2.4]], 3); b.box('grey', -4, 4, foot - 1.5, foot, -4.5, 4.5);
    slab('white', [[y, -2.7, 2.7], [up(0.42), -2.7, 2.7]], 1.35);
    for (const e of [-1, 1]) { const arm = [[0.42, 0, 2.7], [0.5, 0.9, 3.5], [0.58, 2.2, 5], [0.65, 3.7, 6.2], [0.72, 5, 6.4]].map(([f, i, o]) => e > 0 ? [up(f), i, o] : [up(f), -o, -i]); slab('white', arm, 1.35, true); }
    const wide = [[0.43, 0.2], [0.5, 1], [0.58, 2.4], [0.66, 3.7], [0.72, 4.3], [0.79, 4], [0.86, 3.2], [0.93, 2.1], [1, 0.9]], bud = f => { const i = Math.max(1, wide.findIndex(w => w[0] >= f - 1e-9)), [[a, v], [c, w]] = [wide[i - 1], wide[i]]; return v + (w - v) * (f - a) / (c - a); };
    for (let i = 0; i < 14; i++) { const f0 = 0.43 + 0.57 * i / 14, f1 = 0.43 + 0.57 * (i + 1) / 14, w = bud(f0), v = bud(f1); slab('pearl', [[up(f0) + 0.12, -w, w], [up(f1), -v, v]], 1.7, true); slab('slate', [[up(f0), -w * 0.97, w * 0.97], [up(f0) + 0.12, -w * 0.97, w * 0.97]], 1.6); }
    for (const e of [-1, 1]) for (let i = 0; i < SPAN.stays; i++) {
      const far = e === k ? SPAN.side - 6 : SPAN.main / 2 - 14, d = 11 + (far - 11) * i / (SPAN.stays - 1), f = 0.17 + 0.44 * i / (SPAN.stays - 1), out = f < 0.42 ? 2.7 : f < 0.5 ? 2.7 + (f - 0.42) * 10 : 3.5 + (f - 0.5) * 18.75;
      beam(b, 'white', [e * out, up(f), 0], [e * d, y + 0.3, 0], 0.34); b.box('grey', e * out - 0.35, e * out + 0.35, up(f) - 0.35, up(f) + 0.35, -0.35, 0.35); b.box('grey', e * d - 0.5, e * d + 0.5, y + 0.3, y + 0.9, -0.3, 0.3);
    }
  }
  b.at(); for (let i = 0; i < end; i++) { const v = stations[i], w = stations[i + 1]; for (const k of [-1, 1]) for (const f of [0, 0.33, 0.67]) { const [x, z] = [0, 1].map(j => across(v, k * 12.79)[j] * (1 - f) + across(w, k * 12.79)[j] * f), y = v.y * (1 - f) + w.y * f; b.box('slate', x - 0.05, x + 0.05, y + 0.35, y + 1.3, z - 0.05, z + 0.05, false); } }
  // Street lights
  b.at(); stations.forEach((v, i) => { if (i % 4 || v.y < 1) return; for (const k of [-1, 1]) { const [x, z] = across(v, k * 10.7), [u, w] = across(v, k * 8.4); b.box('lamp', x - 0.1, x + 0.1, v.y, v.y + 9, z - 0.1, z + 0.1); beam(b, 'lamp', [x, v.y + 9, z], [u, v.y + 9.4, w], 0.16); } });
  return [];
}

// ---- Inorbit Mall ----
// Published: five levels of shops over three of parking; about 17,100 sq m on the lowest level, which the mapped outline matches. Looks follow an aerial photo from the lake:
// pale yellow walls, a row of framed posters on the eastern wall, curved open decks in the bay beside it and a higher block behind. GUESS: both heights, the higher block's outline, and the front on Inorbit Mall Road
const MALL = { h: 25, high: 33, floors: 5 };
const mallRing = [[81.3, -105.7], [62.5, -30], [56.2, -22], [39.1, -11.2], [35.7, -7.7], [28.3, 16.2], [22.6, 28.1], [22.6, 32.7], [30.6, 50.4], [31.7, 57.8], [36.3, 60], [36.8, 61.2], [34, 71.4], [28.9, 80.6], [20.3, 83.4], [11.2, 81.7], [-5.3, 88.5], [-20.1, 92.5], [-28.7, 93.1], [-42.9, 91.4], [-46.9, 95.9], [-53.2, 96.5], [-60.6, 89.7], [-61.1, 84.5], [-38.4, 17.9], [-18.4, -48.8], [4.9, -128.5]];
const highRing = [[41, -108], [22, -40], [4, 22], [-34, 12], [-14, -51], [6, -119]];
const onWall = e => { const u = [(e.q[0] - e.p[0]) / e.l, (e.q[1] - e.p[1]) / e.l]; return [(s, d, y) => [e.p[0] + u[0] * s + e.n[0] * d, y, e.p[1] + u[1] * s + e.n[1] * d], u]; };
function buildMall(b) {
  const { h, high, floors } = MALL, step = h / floors, rim = offset(mallRing, 0.35), all = edges(mallRing), bay = all.slice(1, 9), front = all.slice(13, 21), east = all[0]; lid(b, 'paver', offset(mallRing, 7), 0.06);
  wall(b, 'butter', mallRing, 0, h); wall(b, 'cream', rim, h, h + 1.3); lid(b, 'roof', rim, h + 1.3);
  const put = (e, mat, s0, s1, y0, y1, d) => { const [P, u] = onWall(e); plate(b, mat, P, e.n, u, s0, s1, y0, y1, 0, d); };
  // East wall: posters in white frames over a strip of windows
  for (let i = 0; i < 5; i++) { const s = 7 + i * 13.4; put(east, 'white', s, s + 11, 9.5, 21.5, 0.5); put(east, i === 1 ? 'slate' : 'pearl', s + 0.5, s + 10.5, 10, 21, 0.6); } put(east, 'window', 4, east.l - 4, 3.6, 6, 0.1); put(east, 'cream', 0, east.l, 7.4, 8, 0.4);
  for (let s = 8; s < east.l - 4; s += 4) put(east, 'butter', s, s + 0.7, 3.6, 6, 0.3);
  // The bay and the front: glass set between floor edges that stick out
  for (const e of [...bay, ...front]) { put(e, 'glass', 0, e.l, 0.3, h - 2.4, 0.12); for (let i = 1; i < floors; i++) { put(e, 'cream', -0.3, e.l + 0.3, i * step - 0.9, i * step + 0.7, 1.5); } }
  // West and north walls: plain, with piers, a cornice and narrow windows
  for (const e of all.slice(23)) { for (let s = 6; s < e.l - 4; s += 9) { put(e, 'cream', s, s + 1.4, 0, h, 0.5); put(e, 'window', s + 3.2, s + 7.2, 5.6, 7.6, 0.1); put(e, 'window', s + 3.2, s + 7.2, 15.6, 17.6, 0.1); } put(e, 'cream', 0, e.l, 10, 10.6, 0.4); }
  // Name over the front, and the canopy of its door
  const door = front.reduce((a, e) => e.l > a.l ? e : a), c = [(door.p[0] + door.q[0]) / 2, (door.p[1] + door.q[1]) / 2], turn = Math.atan2(door.n[1], door.n[0]) * 180 / Math.PI;
  b.at({ at: c, turn }); b.box('butter', -1, 1.7, 0, h + 5, -9.5, 9.5); b.box('glass', 1.7, 1.9, 1, h - 6, -7.5, 7.5); b.box('white', 1, 8, 5.2, 5.9, -10, 10); sign(b, 'INORBIT', [-1, -9.5, 1.9, 9.5], SIDES[0], h + 0.2, 4.6, 0.5, 0.2);
  const [Q] = onWall(east); b.at({ at: [Q(east.l / 2, 0, 0)[0], Q(east.l / 2, 0, 0)[2]], turn: Math.atan2(east.n[1], east.n[0]) * 180 / Math.PI }); sign(b, 'INORBIT', [-1, -30, 0, 30], SIDES[0], 23.4, 3, 0.1, 0.5);
  // The higher block, and machines and rooflights on the roofs
  const y = h + 1.3; wall(b, 'butter', highRing, y, high); wall(b, 'cream', offset(highRing, 0.3), high, high + 1); lid(b, 'roof', offset(highRing, 0.3), high + 1);
  const T = { at: [4, -50], turn: -73 }; b.at(T); for (let i = 0; i < 7; i++) b.box(i % 3 ? 'pearl' : 'grey', -60 + i * 17, -52 + i * 17, high + 1, high + 3 + i % 2, -8, -2);
  b.at({ at: [47, -62], turn: -76 }); for (let i = 0; i < 5; i++) b.box('grey', -30 + i * 13, -23 + i * 13, y, y + 2.2, -6, 0);
  b.at({ at: [-16, 58], turn: -73 }); b.box('white', -16, 16, y, y + 1, -11, 11); b.box('blue', -15, 15, y + 1, y + 2.4, -10, 10); for (let i = -2; i < 3; i++) b.box('white', i * 6 - 0.2, i * 6 + 0.2, y + 2.4, y + 2.7, -10, 10);
  b.at(); return [[-10, 101], [-28, 103], [6, 99], [44, 68], [45, 82], [32, 92]].map(([x, z]) => [x, z, 6]);
}

const signs = { INORBIT: '#d8352a' };
const cards = {
  bridge: { name: 'Durgam Cheruvu Bridge', rows: () => [['Height', SPAN.pylon], ['Length', '764 m with its approaches'], ['Main span', '233.85 m'], ['Width', '25.8 m, 3 lanes each way and 2 footpaths'], ['Cables', '52 stays on 2 pylons'], ['Built by', 'L&T'], ['Status', 'Open since September 2020'], ['Type', 'bridge']], sunless: true },
  inorbit: { name: 'Inorbit Mall Cyberabad', rows: () => [['Height', MALL.high, 1], ['Floors', '5, over 3 levels of parking'], ['Status', 'Open'], ['Type', 'mall']] },
};
const base = make('mp-bridge', { cards, signs, site: SITE, centre: MIDDLE_AT, reach: 400, replaces: '9f1a528a-6899-4912-bb9b-aea4525db5c2 3f95ea7c-9a09-4061-9f55-fdd6da8832c5', blocks: bridgeParts, draw: buildBridge,
  extra: THREE => { const m = new THREE.MeshStandardMaterial({ color: '#54595f' }); m.name = 'tarmac'; return { tarmac: m }; } });
// The strip of lake under the deck, as [longitude, latitude]: the map draws the bridge's road flat on the water, and index.html covers it with this
export const UNDER = [[-82, -17], [72, -17], [72, 17], [-82, 17]].map(([s, d]) => { const [x, z] = across({ at: onLine(s), t: DIR }, d); return [SITE.lon + x / (111320 * Math.cos(SITE.lat * Math.PI / 180)), SITE.lat - z / 111320]; });
export const BRIDGE = { ...base, describe: (...a) => ({ ...base.describe(...a), at: MIDDLE_AT }) };
export const MALL_SITE = make('mp-inorbit', { cards, signs, site: SITE, centre: [5, -5], reach: 130, replaces: '0edd573e-b8d2-4cff-bfe8-a9473ad4eab1', extra: THREE => { const m = new THREE.MeshStandardMaterial({ color: '#efe7c6' }); m.name = 'butter'; return { butter: m }; },
  blocks: () => [[mallRing, MALL.h], [highRing, MALL.high]].flatMap(([r, h]) => convex(r).map(ring => ({ of: 'inorbit', ring, h, turn: 17 }))), draw: buildMall });
// For the menu: name, building, model, zoom and bearing
export const MADHAPUR_PLACES = [['Durgam Cheruvu Bridge', 'bridge', BRIDGE, 16.7, -15], ['Inorbit Mall', 'inorbit', MALL_SITE, 17, 20]];
