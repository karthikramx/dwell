// The machinery behind findist5.js and findist6.js: polygon helpers, wall patterns, a whole tower from one outline, villas, cards and models of neighbours.
// Walls are patterned with small repeating textures, one tile to a floor and a bay, so that many buildings stay light;
// only what shows against the sky or catches the sun (floor edges, balconies, fins, crowns) is geometry.
import { SIDES, corners, crane, rad, turned } from './kit.js';
import { circle, make, mid, sign } from './findist.js';

// ---- Polygons. Outlines run so that the outside of the edge p to q is at (dz, -dx) ----
const cross = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
export const edges = ring => ring.map((p, i) => { const q = ring[(i + 1) % ring.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]); return { p, q, l, n: [(q[1] - p[1]) / l, (p[0] - q[0]) / l] }; }).filter(e => e.l > 0.05);
export const inside = ([x, z], ring) => { let c = false; ring.forEach(([a, b], i) => { const [s, t] = ring[(i + 1) % ring.length]; if ((b > z) !== (t > z) && x < (s - a) * (z - b) / (t - b) + a) c = !c; }); return c; };
export const middle = ring => { let A = 0, x = 0, z = 0; ring.forEach((p, i) => { const q = ring[(i + 1) % ring.length], k = p[0] * q[1] - q[0] * p[1]; A += k; x += (p[0] + q[0]) * k; z += (p[1] + q[1]) * k; }); return [x / 3 / A, z / 3 / A]; };
export function offset(ring, d) { // every edge moved outwards by d
  const e = edges(ring); return e.map((b, i) => { const a = e[(i + e.length - 1) % e.length], k = d / Math.max(0.35, 1 + a.n[0] * b.n[0] + a.n[1] * b.n[1]); return [b.p[0] + (a.n[0] + b.n[0]) * k, b.p[1] + (a.n[1] + b.n[1]) * k]; });
}
export function hull(points) {
  const p = [...points].sort((a, b) => a[0] - b[0] || a[1] - b[1]), half = q => q.reduce((h, v) => { while (h.length > 1 && cross(h.at(-2), h.at(-1), v) <= 0) h.pop(); h.push(v); return h; }, []);
  return [...half(p).slice(0, -1), ...half(p.reverse()).slice(0, -1)];
}
export function convex(ring) { // the same area as a few convex pieces: triangles cut off one by one, then joined where they stay convex
  const round = q => q.every((p, i) => cross(p, q[(i + 1) % q.length], q[(i + 2) % q.length]) > -1e-6);
  if (round(ring)) return [ring];
  const left = [...ring], out = [];
  while (left.length > 3) {
    let k = left.findIndex((b, i) => { const a = left.at(i - 1), c = left[(i + 1) % left.length]; return cross(a, b, c) > 0 && !left.some(p => p !== a && p !== b && p !== c && cross(a, b, p) >= 0 && cross(b, c, p) >= 0 && cross(c, a, p) >= 0); });
    if (k < 0) k = 0; out.push([left.at(k - 1), left[k], left[(k + 1) % left.length]]); left.splice(k, 1);
  }
  out.push(left);
  for (let i = 0; i < out.length; i++) for (let j = 0; j < out.length; j++) {
    if (i === j) continue; const a = out[i], b = out[j], u = a.findIndex((p, k) => { const m = b.indexOf(p); return m >= 0 && b.at(m - 1) === a[(k + 1) % a.length]; });
    if (u < 0) continue; const m = b.indexOf(a[u]), joint = [...a.slice(u + 1), ...a.slice(0, u + 1), ...b.slice(m + 1), ...b.slice(0, m)].filter((p, k, all) => all.indexOf(p) === k);
    if (round(joint)) { out[i] = joint; out.splice(j, 1); j = -1; if (i >= out.length) break; }
  }
  return out.filter(q => Math.abs(cross(q[0], q[1], q[2])) > 0.01 || q.length > 3);
}
// The rectangle round an outline, in line with its walls: { at, turn, r }
export function frameOf(ring) {
  let a = 0, c = 0; for (const { p, q, l } of edges(ring)) { const t = 4 * Math.atan2(q[1] - p[1], q[0] - p[0]); a += l * Math.sin(t); c += l * Math.cos(t); }
  const turn = Math.atan2(a, c) / 4 / rad, at = middle(ring), C = Math.cos(turn * rad), S = Math.sin(turn * rad), u = ring.map(([x, z]) => (x - at[0]) * C + (z - at[1]) * S), v = ring.map(([x, z]) => (z - at[1]) * C - (x - at[0]) * S);
  return { at, turn, r: [Math.min(...u), Math.min(...v), Math.max(...u), Math.max(...v)] };
}
const cut = (ring, [x, z], [nx, nz], k) => { const d = p => (p[0] - x) * nx + (p[1] - z) * nz - k; return ring.flatMap((p, i) => { const q = ring[(i + 1) % ring.length], a = d(p), b = d(q); return [...a <= 0 ? [p] : [], ...(a < 0) !== (b < 0) && a !== b ? [[p[0] + (q[0] - p[0]) * a / (a - b), p[1] + (q[1] - p[1]) * a / (a - b)]] : []]; }); };
export const between = (ring, F, lo, hi) => { const n = [Math.cos(F.turn * rad), Math.sin(F.turn * rad)]; return cut(cut(ring, F.at, n, hi), F.at, [-n[0], -n[1]], -lo); }; // the slice of an outline from lo to hi along its frame
export const rectAt = (at, turn, r) => corners(r).map(p => turned({ at, turn })(...p));

// ---- Wall patterns: two floors by two bays to a tile. [kind, wall, glass, metres to a bay, third colour] ----
const SKINS = {
  flatsWhite: ['flats', '#efece5', '#5d6d78', 7], flatsCream: ['flats', '#e6d9bf', '#64686a', 7], flatsGrey: ['flats', '#cfd0cc', '#55626c', 7], flatsBeige: ['flats', '#dccbac', '#5f6a63', 7], flatsDark: ['flats', '#6b6d70', '#8fa0aa', 7],
  stripeBrown: ['flats', '#eeeae2', '#5d6d78', 8, '#7a5138'], stripeOrange: ['flats', '#ece8df', '#5d6d78', 8, '#b5673a'], stripePink: ['flats', '#efe9e0', '#6a7479', 6, '#d79a86'], stripeGrey: ['flats', '#ebebe8', '#56687a', 7, '#8795a3'], stripeTan: ['flats', '#e9e1d2', '#5d6468', 7, '#8d6a4c'],
  blueBands: ['bands', '#eceeed', '#4d7fa3', 4], blueSlim: ['bands', '#e6e9ea', '#3f7196', 3, 0.22], darkBands: ['bands', '#d9dcdd', '#46586a', 4], creamBands: ['bands', '#e9dfca', '#5b7180', 5, 0.5], greyBands: ['bands', '#c9ccce', '#4b5f6e', 4, 0.5], tealBands: ['bands', '#edf0ee', '#4a8d92', 4, 0.26],
  blueGlass: ['glass', '#a9c6d8', '#3e77a0', 3.4], darkGlass: ['glass', '#5f7a90', '#2c4c69', 3.2], tealGlass: ['glass', '#a4cdcb', '#3b8286', 3.4], deepTeal: ['glass', '#6e9597', '#285458', 3], greyGlass: ['glass', '#93a5b3', '#4b667c', 3.2], blackGlass: ['glass', '#5a646d', '#2b3640', 3.2],
  blueGrid: ['grid', '#e9ecec', '#4580aa', 4, 0.82], tealGrid: ['grid', '#eef0ee', '#45878d', 4.2, 0.8], stoneGrid: ['grid', '#d6d5cf', '#5c7688', 3.6, 0.6], whiteGrid: ['grid', '#f0efeb', '#51636f', 4, 0.5], creamGrid: ['grid', '#e8dcc3', '#61727b', 4.4, 0.52], sandGrid: ['grid', '#cdb48f', '#5b6f7d', 4.4, 0.5], irdaiGrid: ['grid', '#ecebe5', '#3f8488', 4.4, 0.66], greyGrid: ['grid', '#aeb1b3', '#50646f', 4.2, 0.62], brick: ['grid', '#a85e48', '#6d8794', 4, 0.46],
  blueRibs: ['ribs', '#c9d3d8', '#3f7196', 3], summitRibs: ['ribs', '#9aa2a8', '#24394d', 2.6], hubRibs: ['ribs', '#6f8496', '#27496a', 2.4], stoneRibs: ['ribs', '#cdbb9a', '#4f7f9d', 5, 0.55], tanRibs: ['ribs', '#d09a69', '#476f93', 5, 0.6], towerRibs: ['ribs', '#54777c', '#1f4a50', 2.6], oneRibs: ['ribs', '#8fa3b1', '#4a6b84', 2.6], wideRibs: ['ribs', '#d5d6d1', '#55788f', 5.5, 0.55],
  stripeGreen: ['flats', '#eeebe2', '#5d6d78', 7, '#7f9a72'], stripeBlue: ['flats', '#eceded', '#56687a', 8, '#5f7f9f'], stripeMaroon: ['flats', '#efe7dc', '#5d6468', 7, '#8b4a44'], flatsPeach: ['flats', '#ebcfb4', '#66706c', 7], flatsRose: ['flats', '#d9a892', '#5f6a68', 7],
  greenGlass: ['glass', '#a9c9b8', '#3f7d6b', 3.4], terraBands: ['bands', '#c98f6c', '#4f6a78', 4, 0.42], whiteBands: ['bands', '#f3f2ee', '#50707f', 4, 0.4], ivoryRibs: ['ribs', '#e6dcc6', '#4f7488', 5, 0.42], campus: ['grid', '#ece0c8', '#5a6b70', 4, 0.42], campusRed: ['grid', '#c07a5c', '#5d6f77', 4, 0.42], showroom: ['glass', '#e8ebec', '#364754', 5],
  lattice: ['lattice', '#f0f4f3', '#3d8b90', 5], kavuri: ['panels', '#6b4a38', '#33424c', 9, ['#a4532f', '#8a8d8d', '#5b3f33', '#b9b6ae', '#c17a45']], primea: ['panels', '#3a4045', '#26313a', 8, ['#c2512f', '#7b8085', '#32383d', '#a9adb0', '#32383d']],
  louvre: ['louvre', '#e4e6e4', '#7d8a90', 5], lobby: ['glass', '#d7dcdc', '#3b4c57', 4], bare: ['bare', '#b9b5ac', '#55524e', 6], stoneBase: ['grid', '#b7a68c', '#4d5a62', 5, 0.55],
};
const drawn = {}; // one small picture for each pattern, shared by every model
function picture(THREE, key) {
  if (drawn[key]) return drawn[key];
  const [kind, wall, glass, , extra] = SKINS[key], S = 128, c = Object.assign(document.createElement('canvas'), { width: S, height: S }), g = c.getContext('2d'), H = 64;
  const fill = (colour, x, y, w, h) => { g.fillStyle = colour; g.fillRect(x, y, w, h); }, shade = k => k > 0 ? `rgba(255,255,255,${k})` : `rgba(0,0,0,${-k})`;
  for (const [i, j, tint] of [[0, 0, 0.05], [1, 0, -0.06], [0, 1, -0.03], [1, 1, 0.09]]) {
    const x = i * H, y = j * H, pane = (a, b, w, h) => { fill(glass, x + a, y + b, w, h); fill(shade(tint), x + a, y + b, w, h); };
    if (kind === 'bands') { const k = Math.round(H * (extra ?? 0.36)); pane(0, 0, H, H - k); fill(shade(-0.22), x, y, H, 4); fill(shade(0.3), x + 31, y, 2, H - k); fill(shade(0.3), x, y, 1, H - k); fill(wall, x, y + H - k, H, k); }
    if (kind === 'glass') { pane(0, 0, H, H); fill(shade(-0.16), x, y + 48, H, 16); fill(wall, x, y + 46, H, 2); fill(wall, x, y, 2, H); fill(wall, x, y + 62, H, 2); }
    if (kind === 'grid') { const k = H * extra, m = (H - k) / 2; fill(wall, x, y, H, H); pane(m, m, k, k); fill(shade(-0.3), x + m, y + m, k, 4); fill(shade(0.25), x + 31, y + m, 2, k); }
    if (kind === 'ribs') { const k = Math.round(H * (extra ?? 0.24)); pane(0, 0, H, H); fill(shade(-0.2), x, y + 50, H, 14); fill(wall, x, y, k, H); fill(shade(-0.25), x + k, y, 4, H); }
    if (kind === 'flats') {
      fill(wall, x, y, H, H); pane(5, 16, 17, 28); fill(shade(-0.35), x + 5, y + 16, 17, 3); fill(shade(0.5), x + 13, y + 16, 1, 28);
      if (typeof extra === 'string') fill(extra, x + 24, y, 8, H);
      fill(shade(-0.42), x + 34, y + 4, 28, 58); pane(38, 14, 20, 48); fill(shade(0.35), x + 47, y + 14, 2, 48); fill(shade(0.42), x + 34, y + 40, 28, 18); fill(wall, x + 32, y + 58, 32, 6);
    }
    if (kind === 'lattice') { pane(0, 0, H, H); fill(shade(0.28), x, y + 60, H, 3); }
    if (kind === 'panels') { fill(extra[(i * 3 + j * 2) % 5], x, y, 22, H); pane(22, 0, 14, H); fill(extra[(i * 2 + j + 1) % 5], x + 36, y, 16, H); pane(52, 0, 12, H); fill(shade(-0.3), x, y + 60, H, 4); }
    if (kind === 'louvre') { pane(0, 0, H, H); for (let k = 0; k < H; k += 8) fill(wall, x, y + k, H, 5); }
    if (kind === 'bare') { fill(glass, x, y, H, H); fill(shade(tint), x, y, H, H); fill(wall, x, y + 52, H, 12); fill(wall, x, y, 9, H); }
  }
  if (kind === 'lattice') { g.strokeStyle = wall; g.lineWidth = 7; for (const k of [-S, 0, S]) { g.beginPath(); g.moveTo(k, 0); g.lineTo(k + S, S); g.moveTo(k + S, 0); g.lineTo(k, S); g.stroke(); } }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; t.userData.shared = true; return drawn[key] = t;
}
export const skins = keys => THREE => Object.fromEntries(keys.map(k => { const m = new THREE.MeshStandardMaterial({ color: '#ffffff', map: picture(THREE, k) }); m.name = k; return [k, m]; }));

// ---- Building ----
// Walls round any outline. A pattern gets one tile to each floor and bay; a plain colour is just stretched
export function wall(b, mat, ring, y0, y1, floors = 1, out = 0) {
  b.at(); for (const { p, q, l, n } of edges(out ? offset(ring, out) : ring)) { const bay = SKINS[mat]?.[3] ?? 4, k = l < bay * 0.7 ? l / bay : Math.max(1, Math.round(l / bay)); b.quad(mat, [q[0], y0, q[1]], [p[0], y0, p[1]], [p[0], y1, p[1]], [q[0], y1, q[1]], [n[0], 0, n[1]], [0, 0, k / 2, floors / 2]); }
}
export const lid = (b, mat, ring, y) => b.at().flat(mat, ring, y);
export const block = (b, mat, ring, y0, y1, top = 'roof', floors = 1) => { wall(b, mat, ring, y0, y1, floors); lid(b, top, ring, y1); };
// Thin things along the walls: `each` gets the edge and gives [from, to] in metres along it
export function along(b, ring, least, each) { for (const e of edges(ring)) if (e.l >= least) { const u = [(e.q[0] - e.p[0]) / e.l, (e.q[1] - e.p[1]) / e.l], P = (s, d, y) => [e.p[0] + u[0] * s + e.n[0] * d, y, e.p[1] + u[1] * s + e.n[1] * d]; each(e, P, u); } }
export function plate(b, mat, P, n, u, s0, s1, y0, y1, d0, d1) { // a box on a wall, without its back
  const w = Math.abs(s1 - s0), h = Math.abs(y1 - y0), d = Math.abs(d1 - d0);
  b.width = Math.min(w, h); b.quad(mat, P(s1, d1, y0), P(s0, d1, y0), P(s0, d1, y1), P(s1, d1, y1), [n[0], 0, n[1]]);
  b.width = Math.min(d, h); b.quad(mat, P(s0, d1, y0), P(s0, d0, y0), P(s0, d0, y1), P(s0, d1, y1), [-u[0], 0, -u[1]]); b.quad(mat, P(s1, d0, y0), P(s1, d1, y0), P(s1, d1, y1), P(s1, d0, y1), [u[0], 0, u[1]]);
  b.width = Math.min(w, d); b.quad(mat, P(s1, d1, y1), P(s0, d1, y1), P(s0, d0, y1), P(s1, d0, y1), [0, 1, 0]); b.width = Infinity;
}
export const bandsOut = (b, mat, ring, y0, step, from, to, thick, out) => { const o = offset(ring, out), A = edges(ring), B = edges(o); for (let i = from; i < to; i++) { const y = y0 + i * step; b.width = thick; wall(b, mat, o, y - thick, y); b.width = Math.abs(out); if (A.length === B.length) A.forEach((e, k) => b.quad(mat, [B[k].q[0], y, B[k].q[1]], [B[k].p[0], y, B[k].p[1]], [e.p[0], y, e.p[1]], [e.q[0], y, e.q[1]], [0, 1, 0])); b.width = Infinity; } };
export const fins = (b, mat, ring, gap, y0, y1, out = 0.7, w = 0.35) => along(b, ring, gap, (e, P, u) => { const n = Math.round(e.l / gap); for (let k = 0; k <= n; k++) { const s = Math.min(e.l - w, k * e.l / n); plate(b, mat, P, e.n, u, Math.max(0, s), s + w, y0, y1, 0, out); } });

// A whole tower. `skin` its wall pattern; `base` [pattern, height, step out]; `trim` floor edges [colour, thickness, step out, every nth]; `rail` balconies [slab colour, bay, depth];
// `stripe` upright strips [colour, gap, width]; `fin` [colour, gap, depth]; `crown` [colour, height, step out]; `top` the parapet's colour
export function tower(b, ring, { h, floors, y0 = 0, skin, base, trim, rail, stripe, fin, crown, top = 'white', plant = true, apron = true }) {
  const step = (h - y0) / floors, F = frameOf(ring), [x0, z0, x1, z1] = F.r;
  if (apron) { const a = offset(hull(ring), 4); wall(b, 'paver', a, 0, 0.12); lid(b, 'paver', a, 0.12); }
  if (base) { const r = base[2] ? offset(ring, base[2]) : ring; wall(b, base[0], r, y0, y0 + base[1], Math.max(1, Math.round(base[1] / 4.5))); if (base[2]) lid(b, top, r, y0 + base[1]); y0 += base[1]; floors = Math.max(1, Math.round((h - y0) / step)); }
  wall(b, skin, ring, y0, h, floors); const each = (h - y0) / floors;
  if (trim) for (let i = trim[3] ?? 1; i < floors; i += trim[3] ?? 1) bandsOut(b, trim[0], ring, y0 + i * each, 0, 0, 1, trim[1], trim[2]);
  if (rail) along(b, ring, 6, (e, P, u) => { const n = Math.max(1, Math.round(e.l / rail[1])), bay = e.l / n; for (let k = 0; k < n; k++) for (let i = 1; i < floors; i++) { const y = y0 + i * each, a = (k + 0.5) * bay, c = (k + 0.97) * bay; plate(b, rail[0], P, e.n, u, a, c, y - 0.3, y, 0, rail[2]); b.quad('rail', P(c, rail[2], y), P(a, rail[2], y), P(a, rail[2], y + 1.05), P(c, rail[2], y + 1.05), [e.n[0], 0, e.n[1]]); } });
  if (stripe) along(b, ring, stripe[1] * 0.6, (e, P, u) => { const n = Math.max(1, Math.round(e.l / stripe[1])); for (let k = 0; k < n; k++) { const s = (k + 0.2) * e.l / n; plate(b, stripe[0], P, e.n, u, s, s + stripe[2], y0, h + 1.8, 0, 0.5); } });
  if (fin) fins(b, fin[0], ring, fin[1], y0, h + 0.8, fin[2]);
  const edge = offset(ring, 0.25); wall(b, top, edge, h, h + 1.1); lid(b, top, edge, h + 1.1); const roof = offset(ring, -0.7); lid(b, 'roof', roof, h + 1.14);
  if (plant && inside(F.at, ring)) { const w = Math.min(8, (x1 - x0) * 0.2), d = Math.min(6, (z1 - z0) * 0.2); b.at(F).box(top, -w, w, h + 1, h + 4, -d, d); b.box('grey', -w * 0.5, w * 0.5, h + 4, h + 5.4, -d * 0.5, d * 0.5); }
  if (crown) { const r = offset(ring, crown[2]); bandsOut(b, crown[0], r, h + crown[1], 0, 0, 1, 0.9, 0.2); lid(b, crown[0], r, h + crown[1]); along(b, ring, 7, (e, P, u) => { for (const s of [0.2, e.l / 2, e.l - 0.9]) plate(b, crown[0], P, e.n, u, s, s + 0.7, h, h + crown[1], -0.7, 0); }); }
  b.at(); return F;
}
export const facing = (F, dx, dz) => SIDES.map(s => { const c = Math.cos(F.turn * rad), k = Math.sin(F.turn * rad), n = s[0] === 'x' ? [s[1] * c, s[1] * k] : [-s[1] * k, s[1] * c]; return [n[0] * dx + n[1] * dz, s]; }).sort((a, b) => b[0] - a[0])[0][1]; // the side that looks most towards (dx, dz)
export const letters = (b, F, text, [dx, dz], y, size, d = 1) => sign(b.at(F), text, F.r, facing(F, dx, dz), y, size, 0.5, d);
export function dome(b, mat, at, turn, rx, rz, y0, h, n = 24, m = 6) {
  const P = turned({ at, turn }), v = (i, j) => { const a = i / n * 2 * Math.PI, t = j / m * Math.PI / 2, [x, z] = P(rx * Math.cos(t) * Math.cos(a), rz * Math.cos(t) * Math.sin(a)); return [x, y0 + h * Math.sin(t), z]; }; b.at();
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const a = (i + 0.5) / n * 2 * Math.PI, t = (j + 0.5) / m * Math.PI / 2, [ux, uz] = turned({ at: [0, 0], turn })(Math.cos(t) * Math.cos(a) / rx, Math.cos(t) * Math.sin(a) / rz), uy = Math.sin(t) / h, l = Math.hypot(ux, uy, uz); b.quad(mat, v(i + 1, j), v(i, j), v(i, j + 1), v(i + 1, j + 1), [ux / l, uy / l, uz / l]); }
}

export function round(at, r, n) { const q = circle(at, r, n); return cross(q[0], q[1], q[2]) > 0 ? q : q.reverse(); }
export const pick = (v, i) => Array.isArray(v) ? v[i] : v;
// Villas: a white box, a part-width upper floor under a flat roof, timber screens and a strip of windows. A fifth number is a villa's own turn
export const villasOf = ([turn, ...list]) => list.map(([x, z, w, d, own]) => ({ at: [x, z], turn: own ?? turn, r: mid(w, d) }));
export function buildVillas(b, list, accent, r) {
  const spots = [];
  list.forEach((v, i) => {
    const [x0, z0, x1, z1] = v.r, s = i % 2 ? 1 : -1, a = x0 * 0.72; b.at(v);
    b.box('lawn', x0 - 3, x1 + 3, 0.02, 0.1, z0 - 3, z1 + 3); b.box('white', x0, x1, 0, 6.6, z0, z1); b.box('window', x0 - 0.08, x1 + 0.08, 1, 2.6, z0 + 2, z1 - 2); b.box('window', x0 - 0.08, x1 + 0.08, 4.1, 5.7, z0 + 2, z1 - 2); b.box('window', x0 + 2, x1 - 2, 4.1, 5.7, z0 - 0.08, z1 + 0.08); b.box('window', x0 + 2, x1 - 2, 0.9, 2.7, z0 - 0.08, z1 + 0.08);
    b.box(accent, s > 0 ? x1 - 4.4 : x0 + 1, s > 0 ? x1 - 1 : x0 + 4.4, 0.4, 7.4, z0 - 0.25, z1 + 0.25); b.box('white', x0 - 0.7, x1 + 0.7, 6.6, 7, z0 - 0.7, z1 + 0.7);
    b.box('pearl', s > 0 ? a : -a, s > 0 ? x1 - 1 : x0 + 1, 7, 9.8, z0 + 2, z1 - 3); b.box('white', s > 0 ? a - 0.8 : -a + 0.8, s > 0 ? x1 : x0, 9.8, 10.2, z0 + 1, z1 - 2);
    if (i % 2) spots.push([...turned(v)(x0 - 2, z1 + 1.5), 4 + r() * 2]);
  });
  return spots;
}

// ---- Models: neighbours together ----
// A batch of buildings from its tables. `outlines`, `villas` and `standsFor` are keyed like `B`, which holds for each building
// `names` of its parts, `h` heights, `floors`, `style` for tower() or one for each part, `draw` for anything more, `now` the floors standing on parts that are still going up,
//  `special` replaces solids and drawing altogether; `extra` lists more wall patterns a model needs; `keyOf` names a part
export const both = name => ({ states: ['now', 'done'], stateNames: ['Now', name] });
export const soFar = (e, i) => { const n = pick(e.now, i), floors = pick(e.floors, i), h = pick(e.h, i); return n === undefined || n >= floors ? h : n ? n * h / floors : 3; }; // height today
// Height and floors for the first rows of a card
export const cardsFor = B => {
  const heights = (key, part) => { const e = B[key], all = [e.h].flat(); if (part && e.names) return pick(e.h, Math.max(0, e.names.indexOf(part))); return Math.max(...all); };
  return (key, name, guess, floors, ...rest) => [key, { name, rows: (state, part) => [['Height', heights(key, part), ...guess ? [1] : []], ['Floors', part && Array.isArray(B[key].floors) ? `about ${pick(B[key].floors, Math.max(0, B[key].names.indexOf(part)))}` : floors], ...rest] }];
};
export function family({ outlines: O, villas: V, standsFor, B, special = {}, cards, signs, extra = {}, keyOf = (key, i) => B[key].names ? `${key}-${B[key].names[i]}` : key }) {
  const villas_ = k => V[k] ? villasOf(V[k]).map(v => rectAt(v.at, v.turn, v.r)) : [], pieces = {}; // convex pieces of each outline, worked out once
  const solidsOf = (key, state) => special[key]?.solids(state) ?? O[key].map((ring, i) => ({ of: keyOf(key, i), ring, h: state === 'done' ? pick(B[key].h, i) : soFar(B[key], i) }));
  return (id, keys, more = {}) => {
    const points = keys.flatMap(k => [...O[k] ?? [], ...villas_(k)]).flat(), [x0, x1, z0, z1] = [0, 1].flatMap(k => [Math.min(...points.map(p => p[k])), Math.max(...points.map(p => p[k]))]), centre = [Math.round((x0 + x1) / 2), Math.round((z0 + z1) / 2)];
    const used = [...new Set(keys.flatMap(k => [B[k]?.style ?? []].flat().filter(Boolean).flatMap(s => [s.skin, s.base?.[0]]).concat(B[k]?.now ? 'bare' : [])).concat(extra[id] ?? []))].filter(k => SKINS[k]);
    return make(id, { cards, signs, centre, reach: Math.round(Math.hypot(x1 - x0, z1 - z0) / 2 + 20), replaces: keys.map(k => standsFor[k] ?? '').join(' '), extra: skins(used), ...more,
      blocks: state => keys.flatMap(k => solidsOf(k, state).flatMap(({ of, ring, h }) => (pieces[`${of} ${ring[0]}`] ??= convex(ring)).map(q => ({ of, ring: q, h, turn: frameOf(ring).turn })))),
      draw(b, done, r) {
        const spots = [];
        for (const k of keys) {
          if (special[k]) { spots.push(...special[k].draw(b, done, r) ?? []); continue; }
          O[k].forEach((ring, i) => {
            const style = pick(B[k].style, i), h = pick(B[k].h, i), floors = pick(B[k].floors, i), now = done ? floors : pick(B[k].now, i) ?? floors; if (!style) return;
            if (now >= floors) return void tower(b, ring, { ...style, h, floors });
            const F = frameOf(ring), at = turned(F)(F.r[2] + 5, 0), high = soFar(B[k], i);
            if (now) tower(b, ring, { h: high, floors: now, skin: 'bare', trim: ['raw', 0.4, 0.6, now > 12 ? 2 : 1], top: 'raw', plant: false, apron: false }); else block(b, 'raw', ring, 0, 3, 'rawDark');
            crane(b.at(), ...at, high + 24, 32);
          });
          B[k].draw?.(b, r, done); b.at();
        }
        for (const k of keys) for (const ring of O[k] ?? []) for (const { p, q, l, n } of edges(hull(ring))) for (let s = 9; s < l - 5; s += 18) { const at = [p[0] + (q[0] - p[0]) * s / l + n[0] * 6, p[1] + (q[1] - p[1]) * s / l + n[1] * 6]; if (!keys.some(j => (O[j] ?? []).some(o => inside(at, o)))) spots.push([...at, 5 + r() * 3]); }
        return spots;
      } });
  };
}
