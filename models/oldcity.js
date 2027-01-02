// The Old City: Charminar. It follows findist.js. Anything marked GUESS is an estimate.
import { rad } from './kit.js';
import { circle, make } from './findist.js';
import { lid } from './towers.js';

// Published: minarets of 48.7 m from the ground and four storeys, arches 11 m wide, 149 steps, four clocks of 1889, a mosque on the west of the open roof, built 1591.
// The corners stand where the open map has them, 23.4 m from minaret to minaret; the "20 m a side" of most guides is the wall between them.
// GUESS: every other height, which is measured on a photo of the front against the 48.7 m.
const SITE = { lat: 17.361603, lon: 78.474642, bearingX: 100.8, bearingZ: 190.8 }; // +X is east and +Z south, in line with the walls
const HALF = 11.7, WALL = 11.1; // from the middle to the axis of a minaret, and to the face of a wall
const ARCH = { half: 5.5, spring: 7.6, apex: 14 }, ROOF = 23.3, TOP = 27.5, TALL = 48.7;
const CORNERS = [[1, 1], [-1, 1], [-1, -1], [1, -1]].map(([i, k]) => [i * HALF, k * HALF]);

// ---- Shapes. `b` is turned so that the wall looks towards +z and x runs to the right ----
const curve = t => 0.7 * Math.sqrt(Math.max(0, 1 - t * t)) + 0.3 * (1 - Math.abs(t)); // a pointed arch, from 1 at its middle to 0 at either side
// Part of a wall from x0 to x1 with one pointed opening through it, `depth` deep
function opening(b, mat, x0, x1, y0, y1, z, { half, spring, apex, depth, sill = y0, steps = 4, both = false, inner = mat }) {
  const c = (x0 + x1) / 2, front = (m, a, e, lo, hiA, hiE) => {
    b.quad(m, [a, lo[0], z], [e, lo[1], z], [e, hiE, z], [a, hiA, z], [0, 0, 1]); if (both) b.quad(m, [e, lo[1], z - depth], [a, lo[0], z - depth], [a, hiA, z - depth], [e, hiE, z - depth], [0, 0, -1]);
  };
  front(mat, x0, c - half, [y0, y0], y1, y1); front(mat, c + half, x1, [y0, y0], y1, y1); if (sill > y0) { front(mat, c - half, c + half, [y0, y0], sill, sill); b.quad(mat, [c - half, sill, z], [c + half, sill, z], [c + half, sill, z - depth], [c - half, sill, z - depth], [0, 1, 0]); }
  b.quad(inner, [c - half, sill, z], [c - half, sill, z - depth], [c - half, spring, z - depth], [c - half, spring, z], [1, 0, 0]); b.quad(inner, [c + half, sill, z - depth], [c + half, sill, z], [c + half, spring, z], [c + half, spring, z - depth], [-1, 0, 0]);
  const at = i => { const t = -Math.cos(i / (2 * steps) * Math.PI); return [c + half * t, spring + (apex - spring) * curve(t)]; }; // closer together where the curve is steep
  for (let i = 0; i < 2 * steps; i++) { const [xa, ya] = at(i), [xe, ye] = at(i + 1), l = Math.hypot(xe - xa, ye - ya); front(mat, xa, xe, [ya, ye], y1, y1); b.quad(inner, [xa, ya, z], [xa, ya, z - depth], [xe, ye, z - depth], [xe, ye, z], [(ye - ya) / l, (xa - xe) / l, 0]); }
}
const arcade = (b, mat, x0, x1, n, y0, y1, z, o) => { const w = (x1 - x0) / n; for (let i = 0; i < n; i++) opening(b, mat, x0 + i * w, x0 + (i + 1) * w, y0, y1, z, { ...o, half: w / 2 - o.pier / 2 }); };
// A round thing from its outline, [radius, height] from the bottom up. `ribs` makes the radius go in and out.
function spun(b, mat, [cx, cz], outline, n = 24, ribs = 0) {
  const g = b.buf(mat), start = g.p.length / 3, r = i => 1 - (i % 2 ? ribs : 0);
  outline.forEach(([R, y], j) => {
    const [A, u] = outline[Math.max(0, j - 1)], [C, v] = outline[Math.min(outline.length - 1, j + 1)], l = Math.hypot(C - A, v - u) || 1;
    for (let i = 0; i <= n; i++) { const a = i / n * 2 * Math.PI; g.p.push(cx + Math.cos(a) * R * r(i), y, cz + Math.sin(a) * R * r(i)); g.n.push(Math.cos(a) * (v - u) / l, (A - C) / l, Math.sin(a) * (v - u) / l); g.u.push(0, 0); }
  });
  for (let j = 0; j + 1 < outline.length; j++) for (let i = 0; i < n; i++) { const k = start + j * (n + 1) + i; g.i.push(k, k + n + 1, k + n + 2, k, k + n + 2, k + 1); }
}
const ring = (b, mat, at, R, y0, y1, n = 24) => { spun(b, mat, at, [[R, y0], [R, y1]], n); spun(b, mat, at, [[R, y1], [0.01, y1]], n); };
// A cornice that steps out: mouldings, each wider than the one below
const flare = (b, at, r0, r1, y0, y1, n = 4) => { for (let i = 0; i < n; i++) { const r = r0 + (r1 - r0) * ((i + 1) / n) ** 1.3, lo = y0 + (y1 - y0) * i / n, hi = y0 + (y1 - y0) * (i + 1) / n; spun(b, i % 2 ? 'limeShade' : 'lime', at, [[i ? r0 + (r1 - r0) * (i / n) ** 1.3 : r0, lo], [r, lo + (hi - lo) * 0.6], [r, hi]]); } };
// A balcony round a minaret: arches in a ring of `n` flat sides
function gallery(b, at, R, n, y0, y1, { core, sill = 0.9, rail = 0 }) {
  spun(b, 'limeDark', at, [[core, y0], [core, y1]], 16); spun(b, 'limeDark', at, [[R, y0 + 0.02], [core, y0 + 0.02]], 24);
  const w = R * Math.tan(Math.PI / n), h = y1 - y0;
  for (let i = 0; i < n; i++) { b.at({ at, turn: (i + 0.5) * 360 / n }); opening(b, 'lime', -w, w, y0, y1, R, { half: w * 0.64, spring: y0 + Math.max(sill, h * 0.5), apex: y1 - h * 0.13, sill: y0 + sill, depth: 0.45, steps: 2 }); b.box('limeLight', -w, -w + 0.16, y0, y1, R, R + 0.1, false); }
  b.at(); if (rail) for (let i = 0; i < n * 2; i++) { const a = (i + 0.5) / n * Math.PI; b.at({ at: [at[0] + Math.cos(a) * (R + 0.05), at[1] + Math.sin(a) * (R + 0.05)], turn: a / rad }); b.box('lime', -0.14, 0.14, y1, y1 + rail, -0.22, 0.22, false); b.at(); } // small merlons on the rim
}
const finial = (b, at, y, s) => spun(b, 'gilt', at, [[0.3, 0], [0.34, 0.18], [0.12, 0.36], [0.34, 0.62], [0.12, 0.9], [0.26, 1.1], [0.08, 1.35], [0.16, 1.55], [0.05, 1.75], [0.02, 2.6]].map(([r, h]) => [r * s, y + h * s]), 8);
// A bulb with petals round its foot
function dome(b, at, R, y, h, ribs = 0.05) {
  spun(b, 'limeShade', at, [[0.86, 0], [0.98, 0.14], [1, 0.3], [0.95, 0.48], [0.8, 0.68], [0.56, 0.85], [0.28, 0.96], [0.06, 1]].map(([r, t]) => [r * R, y + t * h]), 32, ribs);
  for (let i = 0; i < 16; i++) { const a = i / 16 * 2 * Math.PI, w = R * 0.19; b.at({ at: [at[0] + Math.cos(a) * R * 0.9, at[1] + Math.sin(a) * R * 0.9], turn: a / rad - 90 }); b.quad('limeLight', [-w, y - 0.25 * h, 0], [w, y - 0.25 * h, 0], [w * 0.9, y + 0.1 * h, R * 0.14], [-w * 0.9, y + 0.1 * h, R * 0.14], [0, -0.2, 0.98]); } b.at();
}

function minaret(b, at) {
  spun(b, 'limeLight', at, [[2.55, 0], [2.55, 0.7], [2.4, 0.8]], 24); spun(b, 'lime', at, [[2.4, 1], [2.4, 14.9]], 24);
  flare(b, at, 2.4, 3.35, 14.8, 17.6, 6); gallery(b, at, 3.15, 12, 17.6, 20.2, { core: 2.1 }); flare(b, at, 3.15, 3.35, 20.1, 20.6, 2); gallery(b, at, 3.15, 12, 20.6, 22.8, { core: 2.1, sill: 0.6 }); flare(b, at, 3.1, 3.4, 22.8, 23.5, 3); ring(b, 'lime', at, 3.4, 23.45, 23.52);
  spun(b, 'lime', at, [[1.98, 23.5], [1.94, 28.7]], 24); flare(b, at, 1.95, 2.9, 28.4, 30.2, 5); gallery(b, at, 2.72, 12, 30.2, 32.4, { core: 1.7, sill: 0.75, rail: 0.3 }); spun(b, 'limeLight', at, [[2.72, 32.1], [2.85, 32.25], [2.85, 32.4], [1.7, 32.4]]);
  spun(b, 'lime', at, [[1.82, 32.4], [1.78, 36.9]], 24); flare(b, at, 1.78, 2.5, 36.7, 38.3, 5); gallery(b, at, 2.32, 12, 38.3, 40.1, { core: 1.45, sill: 0.6, rail: 0.28 }); spun(b, 'limeLight', at, [[2.32, 39.85], [2.43, 39.97], [2.43, 40.1], [1.4, 40.1]]);
  gallery(b, at, 1.6, 8, 40.1, 42.3, { core: 1, sill: 0.5 }); for (let i = 0; i < 4; i++) spun(b, i % 2 ? 'lime' : 'limeShade', at, [[1.62 + i * 0.05, 42.3 + i * 0.36], [1.74 + i * 0.05, 42.4 + i * 0.36], [1.74 + i * 0.05, 42.66 + i * 0.36], [1.5, 42.66 + i * 0.36]]);
  dome(b, at, 1.88, 43.7, 2.5); finial(b, at, 46.1, 1);
}
function disc(b, mat, x, y, z, R, n = 20) { for (let i = 0; i < n; i += 2) { const p = k => [x + Math.cos(k / n * 2 * Math.PI) * R, y + Math.sin(k / n * 2 * Math.PI) * R, z]; b.quad(mat, [x, y, z], p(i), p(i + 1), p(i + 2), [0, 0, 1]); } }
const slim = (b, at, y, s) => { spun(b, 'lime', at, [[0.34, 0], [0.34, 1.1], [0.5, 1.25], [0.5, 1.4], [0.28, 1.5], [0.28, 2.1], [0.42, 2.25], [0.3, 2.35]].map(([r, h]) => [r * s, y + h * s]), 10); dome(b, at, 0.42 * s, y + 2.4 * s, 0.6 * s, 0); finial(b, at, y + 2.95 * s, 0.35 * s); };

function front(b, k) { // one of the four sides, between the minarets
  const turn = k * 90, E = HALF - 1.9; b.at({ at: [0, 0], turn });
  // The great arch, in a tall sunk panel
  opening(b, 'lime', -7.2, 7.2, 0, 15.4, WALL - 0.35, { half: ARCH.half, spring: ARCH.spring, apex: ARCH.apex, depth: 5.2, steps: 9, both: true, inner: 'limeShade' });
  const rim = (t0, t1, out, z) => { const P = (t, o) => [(ARCH.half + o) * t, ARCH.spring + (ARCH.apex - ARCH.spring + o * 1.15) * curve(t), z]; b.quad('limeLight', P(t0, 0), P(t1, 0), P(t1, out), P(t0, out), [0, 0, 1]); };
  for (let i = 0; i < 20; i++) rim(-Math.cos(i / 20 * Math.PI), -Math.cos((i + 1) / 20 * Math.PI), 0.55, WALL - 0.3);
  for (const s of [-1, 1]) { const [p, q] = s > 0 ? [ARCH.half, ARCH.half + 0.55] : [-ARCH.half - 0.55, -ARCH.half]; b.quad('limeLight', [p, 0, WALL - 0.3], [q, 0, WALL - 0.3], [q, ARCH.spring, WALL - 0.3], [p, ARCH.spring, WALL - 0.3], [0, 0, 1]); }
  b.box('limeLight', -0.28, 0.28, 14.5, 15.25, WALL - 0.35, WALL - 0.1, false); b.box('limeShade', -0.12, 0.12, 15.2, 15.7, WALL - 0.35, WALL, false);
  for (const s of [-1, 1]) {
    disc(b, 'limeShade', s * 4.1, 13.5, WALL - 0.3, 0.68); disc(b, 'limeLight', s * 4.1, 13.5, WALL - 0.24, 0.5); disc(b, 'limeDark', s * 4.1, 13.5, WALL - 0.18, 0.3); // rosettes
    const [p, q] = s > 0 ? [7.2, E] : [-E, -7.2]; b.box('lime', p, q, 0, 15.4, WALL - 5.5, WALL); b.box('limeLight', p, q, 0, 1, WALL, WALL + 0.2);
    for (const [lo, hi] of [[2.2, 4.8], [5.9, 8.5], [9.4, 11.8], [12.5, 14.9]]) { const c = s * 8.55; opening(b, 'limeLight', c - 1.05, c + 1.05, lo - 0.3, hi + 0.3, WALL + 0.12, { half: 0.66, spring: lo + (hi - lo) * 0.55, apex: hi - 0.1, sill: lo, depth: 0.14, steps: 3 }); b.quad('limeDark', [c - 0.8, lo, WALL + 0.07], [c + 0.8, lo, WALL + 0.07], [c + 0.8, hi, WALL + 0.07], [c - 0.8, hi, WALL + 0.07], [0, 0, 1]); }
    b.box('limeLight', s * 7.2 - 0.14, s * 7.2 + 0.14, 0, 15.4, WALL - 0.3, WALL + 0.14, false);
  }
  // Cornice on brackets, then the first gallery: seven bays with the clock in the middle one
  b.box('limeShade', -E, E, 15.4, 16.2, WALL - 5.5, WALL + 0.1); for (let i = 0; i < 26; i++) { const x = -E + (i + 0.5) * 2 * E / 26; b.box('limeLight', x - 0.13, x + 0.13, 15.9, 16.7, WALL, WALL + 0.6); } b.box('limeLight', -E, E, 16.7, 17.1, WALL - 5.5, WALL + 0.85); b.box('limeShade', -E, E, 17.1, 17.35, WALL - 5.5, WALL + 0.6);
  const bay = 2 * 9.3 / 7, z = WALL + 0.25; b.box('limeDark', -E, E, 17.35, 22.6, WALL - 5.3, WALL - 2.6);
  for (let i = 0; i < 7; i++) {
    const c = (i - 3) * bay, l = c - bay / 2, r = c + bay / 2;
    if (i === 3) { b.box('lime', l, r, 17.35, 22.2, z - 0.8, z); disc(b, 'limeLight', c, 19.35, z + 0.06, 1.02, 24); disc(b, 'dark', c, 19.35, z + 0.12, 0.88, 24); disc(b, 'white', c, 19.35, z + 0.18, 0.76, 24); for (const [x, y] of [[0.1, 0.55], [-0.36, 0.12]]) { const d = Math.hypot(x, y), w = 0.05; b.quad('dark', ...[[c - y / d * -w, 19.35 - x / d * w, z + 0.25], [c - y / d * w, 19.35 + x / d * w, z + 0.25], [c + x - y / d * w, 19.35 + y + x / d * w, z + 0.25], [c + x + y / d * w, 19.35 + y - x / d * w, z + 0.25]].reverse(), [0, 0, 1]); } b.box('limeLight', l + 0.3, r - 0.3, 20.7, 20.9, z, z + 0.12, false); } else { opening(b, 'lime', l, r, 17.35, 22.2, z, { half: 0.9, spring: 19.3, apex: 20.5, depth: 0.8, steps: 4 }); b.box('limeShade', c - 0.9, c + 0.9, 17.35, 18.15, z - 0.55, z - 0.4); }
    for (const x of [l, r]) { b.box('limeLight', x - 0.2, x + 0.2, 17.35, 22.2, z, z + 0.22, false); b.box('limeShade', x - 0.3, x + 0.3, 18.5, 18.75, z, z + 0.3); }
    for (const x of [-0.75, 0, 0.75]) { b.box('limeDark', c + x - 0.2, c + x + 0.2, 21.1, 21.7, z - 0.02, z + 0.02, false); b.box('limeLight', c + x - 0.24, c + x + 0.24, 21.75, 22.3, z, z + 0.55); }
  }
  b.box('limeShade', -E, E, 22.2, 22.5, WALL - 5.5, WALL + 0.45); b.box('limeLight', -E, E, 22.5, 22.85, WALL - 5.5, WALL + 0.95); b.box('limeShade', -E, E, 22.85, ROOF, WALL - 5.5, WALL + 0.7);
  for (let i = 0; i < 44; i++) { const x = -E + (i + 0.5) * 2 * E / 44; b.box('lime', x - 0.13, x + 0.13, ROOF, ROOF + 0.28, WALL + 0.45, WALL + 0.65, false); } // small merlons
  // The double screen on the roof: fifteen arches, and fifteen panels of pierced stone over them
  arcade(b, 'lime', -E, E, 15, ROOF, 25.6, WALL, { pier: 0.42, spring: 24.4, apex: 25.15, depth: 0.5, steps: 2, both: true }); for (let i = 0; i < 15; i++) if (i % 4 !== 2) { const w = 2 * E / 15, x = -E + i * w; b.quad('jali', [x + 0.2, ROOF, WALL - 0.3], [x + w - 0.2, ROOF, WALL - 0.3], [x + w - 0.2, 25.1, WALL - 0.3], [x + 0.2, 25.1, WALL - 0.3], [0, 0, 1], [0, 0, 1, 1.5]); }
  b.box('limeShade', -E, E, 25.6, 25.9, WALL - 0.7, WALL + 0.25); b.box('limeLight', -E, E, TOP - 0.25, TOP, WALL - 0.6, WALL + 0.12);
  for (let i = 0; i < 15; i++) { const w = 2 * E / 15, x = -E + i * w; b.box('lime', x - 0.22, x + 0.22, 25.9, TOP - 0.25, WALL - 0.45, WALL + 0.05, false); b.quad('jali', [x + 0.2, 25.9, WALL - 0.2], [x + w - 0.2, 25.9, WALL - 0.2], [x + w - 0.2, TOP - 0.25, WALL - 0.2], [x + 0.2, TOP - 0.25, WALL - 0.2], [0, 0, 1], [0, 0, 1, 1.25]); }
  b.at();
}

function mosque(b) { // on the west of the roof: a hall behind five arches, with small domes. GUESS: its size
  const x0 = -WALL + 0.3, x1 = x0 + 5, l = 8.2; b.at(); b.box('lime', x0, x1 - 0.5, ROOF, 27.6, -l, l); b.box('limeDark', x1 - 0.5, x1 - 0.4, ROOF, 27, -l + 0.2, l - 0.2);
  b.at({ at: [0, 0], turn: -90 }); arcade(b, 'lime', -l, l, 5, ROOF, 27.6, x1, { pier: 0.7, spring: 25.4, apex: 26.8, depth: 0.5, steps: 4 }); b.box('limeLight', -l - 0.3, l + 0.3, 27.6, 27.95, x0, x1 + 0.4);
  b.at(); for (let i = 0; i < 6; i++) slim(b, [x1, -l + i * 2 * l / 5], 27.95, 0.55); dome(b, [x0 + 2.2, 0], 1.3, 28.6, 2.2); spun(b, 'lime', [x0 + 2.2, 0], [[1.25, 27.9], [1.25, 28.6]]); finial(b, [x0 + 2.2, 0], 30.7, 0.4);
  // The kiosk over the east side
  const at = [WALL - 1.6, 0]; spun(b, 'lime', at, [[1.5, ROOF], [1.5, 27.2]], 8); gallery(b, at, 1.4, 8, 27.2, 28.8, { core: 0.6, sill: 0.1 }); dome(b, at, 1.55, 29, 2.2, 0.08); finial(b, at, 31.1, 0.5);
}

function buildCharminar(b) {
  // The square round it is paved and closed to cars; the map still has the old traffic circle, which this covers
  lid(b, 'plaza', circle([0, 0], 36, 48), 0.05); b.at(); b.box('limeShade', -15.5, 15.5, 0, 0.35, -15.5, 15.5); b.box('paver', -14.9, 14.9, 0.35, 0.6, -14.9, 14.9);
  CORNERS.forEach(at => minaret(b, at)); for (let k = 0; k < 4; k++) front(b, k);
  // Inside: a dome over the crossing, seen from the street, and the floor of the roof
  b.at(); b.box('limeDark', -6.5, 6.5, 15.2, 15.5, -6.5, 6.5); b.box('roof', -WALL + 0.1, WALL - 0.1, ROOF - 0.5, ROOF + 0.08, -WALL + 0.1, WALL - 0.1);
  mosque(b); return TREES.map(([x, z], i) => [x, z, 7 + i % 4 * 1.3]);
}

// The garden on the east, by eye from an aerial photo, clear of mapped buildings and roads
const TREES = [[42.9, -22.3], [49.6, -18.4], [65.1, -13.4], [44.8, 10.1], [65.1, 16.2], [61.4, -18.8], [67.9, 7.4], [43.2, -14.4], [52.8, 9.5], [53.3, -24.3], [58.1, -11.3], [58.2, 14.9], [44.9, 21.8], [49.5, -11.9], [62.1, 3], [50.3, 16.5], [49.7, 3.6]];
// Booths and stalls on the traffic circle, which the map would draw 6 m tall for want of a height; left out
const STALLS = 'baf09cc2-95fe-4ebb-b459-ec924205710e 923da3db-aa34-403d-9d82-2c9f3a1323b9 1dacf878-b318-4415-a629-3982366b4699 868a89be-ee5d-40c0-90fd-fae304b9ab9e 60d9c375-8573-4d8d-9ec2-a0f0f49f63bf a3c4bd3f-e571-4bf6-b6dd-4d8005a6e339 a71c6881-68d3-45f4-b885-b7006be4cf99 a0f00e5f-541c-4ee6-8ccc-7f6dee599f10';
const cards = { charminar: { name: 'Charminar', rows: () => [['Height', TALL], ['Built', '1591, by Muhammad Quli Qutb Shah'], ['Minarets', '4, each with 149 steps inside'], ['Arches', '4, each 11 m wide'], ['Inside', 'Mosque on the roof'], ['Status', 'Open to visitors, kept by the Archaeological Survey of India'], ['Type', 'monument']] } };
export const CHARMINAR = make('oc-charminar', { cards, signs: { CHARMINAR: '#333333' }, site: SITE, centre: [0, 0], reach: 75,
  replaces: 'd2aca0fc-58e4-46e2-8ec6-d89d8abe14c8 9581e28a-b0f8-3bcf-b777-c2a76b060a92 4ae2dba8-34f8-3d83-8f47-e702faa56345 10ef6645-10d5-328f-98f4-b1fa9ed44c12 b7d88e18-7634-3b4e-8395-d92285dfdc94 eefb8a03-89e6-3237-b523-1314f73ffcc4 735dfe11-4ff3-33c3-9fef-bd32646305dd 364db64b-ae12-333d-86e8-095a81ed72e3 ' + STALLS,
  blocks: () => { const E = HALF - 1.9, P = (r, h, base = 0) => ({ of: 'charminar', at: [0, 0], turn: 0, r, h, base }); return [
    ...[[1, 1], [-1, 1], [-1, -1], [1, -1]].map(([i, k]) => P([i > 0 ? ARCH.half : -E, k > 0 ? ARCH.half : -E, i > 0 ? E : -ARCH.half, k > 0 ? E : -ARCH.half], 12)), P([-WALL, -WALL, WALL, WALL], ROOF, 12),
    ...[[-E, WALL - 0.5, E, WALL], [-E, -WALL, E, -WALL + 0.5], [WALL - 0.5, -E, WALL, E], [-WALL, -E, -WALL + 0.5, E]].map(r => P(r, TOP, ROOF)),
    ...CORNERS.flatMap(at => [[2.4, 0, 16], [3.2, 16, 23.5], [1.9, 23.5, TALL - 4.5], [1.6, TALL - 4.5, TALL - 2.5]].map(([R, base, h]) => ({ of: 'charminar', ring: circle(at, R, 8), h, base, turn: 0 })))]; },
  draw: buildCharminar,
  extra: THREE => {
    const M = (color, o = {}) => new THREE.MeshStandardMaterial({ color, ...o }), c = Object.assign(document.createElement('canvas'), { width: 64, height: 64 }), g = c.getContext('2d'); // pierced stone: the holes are see-through
    g.fillStyle = '#e0d3bb'; g.fillRect(0, 0, 64, 64); g.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { const x = 10.7 + i * 21.3, y = 10.7 + j * 21.3; g.beginPath(); for (let k = 0; k < 6; k++) g.lineTo(x + 7.6 * Math.cos(k * Math.PI / 3), y + 7.6 * Math.sin(k * Math.PI / 3)); g.fill(); }
    const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace; map.wrapS = map.wrapT = THREE.RepeatWrapping;
    const own = { lime: M('#e0d3bb'), limeLight: M('#efe6d3'), limeShade: M('#c2b297'), limeDark: M('#5e5140'), plaza: M('#b7a193'), gilt: M('#c9973a'), jali: M('#ffffff', { map, alphaTest: 0.5, side: THREE.DoubleSide }) }; for (const k in own) own[k].name = k; return own;
  } });
// For the menu: name, building, model, zoom and bearing
export const OLD_CITY_PLACES = [['Charminar', 'charminar', CHARMINAR, 18, -12]];
