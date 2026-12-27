// The rest of the Financial District list: homes, offices, hospitals, a hotel, schools, public buildings and a temple, in many small models of neighbours.
// Outlines are in findist5-outlines.js. Walls are patterned with small repeating textures, one tile to a floor and a bay, so that sixty buildings stay light;
// only what shows against the sky or catches the sun (floor edges, balconies, fins, crowns) is geometry. Colours are by eye from photos.
// Heights marked with a trailing 1 in the cards are estimates from the number of floors.
import { SIDES, corners, crane, rad, turned } from './kit.js';
import { circle, make, mid, pool, sign, status } from './findist.js';
import { OUTLINES, STANDS_FOR, VILLAS } from './findist5-outlines.js';

// ---- Polygons. Outlines run so that the outside of the edge p to q is at (dz, -dx) ----
const cross = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
const edges = ring => ring.map((p, i) => { const q = ring[(i + 1) % ring.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]); return { p, q, l, n: [(q[1] - p[1]) / l, (p[0] - q[0]) / l] }; }).filter(e => e.l > 0.05);
const inside = ([x, z], ring) => { let c = false; ring.forEach(([a, b], i) => { const [s, t] = ring[(i + 1) % ring.length]; if ((b > z) !== (t > z) && x < (s - a) * (z - b) / (t - b) + a) c = !c; }); return c; };
const middle = ring => { let A = 0, x = 0, z = 0; ring.forEach((p, i) => { const q = ring[(i + 1) % ring.length], k = p[0] * q[1] - q[0] * p[1]; A += k; x += (p[0] + q[0]) * k; z += (p[1] + q[1]) * k; }); return [x / 3 / A, z / 3 / A]; };
function offset(ring, d) { // every edge moved outwards by d
  const e = edges(ring); return e.map((b, i) => { const a = e[(i + e.length - 1) % e.length], k = d / Math.max(0.35, 1 + a.n[0] * b.n[0] + a.n[1] * b.n[1]); return [b.p[0] + (a.n[0] + b.n[0]) * k, b.p[1] + (a.n[1] + b.n[1]) * k]; });
}
function hull(points) {
  const p = [...points].sort((a, b) => a[0] - b[0] || a[1] - b[1]), half = q => q.reduce((h, v) => { while (h.length > 1 && cross(h.at(-2), h.at(-1), v) <= 0) h.pop(); h.push(v); return h; }, []);
  return [...half(p).slice(0, -1), ...half(p.reverse()).slice(0, -1)];
}
function convex(ring) { // the same area as a few convex pieces: triangles cut off one by one, then joined where they stay convex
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
function frameOf(ring) {
  let a = 0, c = 0; for (const { p, q, l } of edges(ring)) { const t = 4 * Math.atan2(q[1] - p[1], q[0] - p[0]); a += l * Math.sin(t); c += l * Math.cos(t); }
  const turn = Math.atan2(a, c) / 4 / rad, at = middle(ring), C = Math.cos(turn * rad), S = Math.sin(turn * rad), u = ring.map(([x, z]) => (x - at[0]) * C + (z - at[1]) * S), v = ring.map(([x, z]) => (z - at[1]) * C - (x - at[0]) * S);
  return { at, turn, r: [Math.min(...u), Math.min(...v), Math.max(...u), Math.max(...v)] };
}
const cut = (ring, [x, z], [nx, nz], k) => { const d = p => (p[0] - x) * nx + (p[1] - z) * nz - k; return ring.flatMap((p, i) => { const q = ring[(i + 1) % ring.length], a = d(p), b = d(q); return [...a <= 0 ? [p] : [], ...(a < 0) !== (b < 0) && a !== b ? [[p[0] + (q[0] - p[0]) * a / (a - b), p[1] + (q[1] - p[1]) * a / (a - b)]] : []]; }); };
const between = (ring, F, lo, hi) => { const n = [Math.cos(F.turn * rad), Math.sin(F.turn * rad)]; return cut(cut(ring, F.at, n, hi), F.at, [-n[0], -n[1]], -lo); }; // the slice of an outline from lo to hi along its frame
const rectAt = (at, turn, r) => corners(r).map(p => turned({ at, turn })(...p));

// ---- Wall patterns: two floors by two bays to a tile. [kind, wall, glass, metres to a bay, third colour] ----
const SKINS = {
  flatsWhite: ['flats', '#efece5', '#5d6d78', 7], flatsCream: ['flats', '#e6d9bf', '#64686a', 7], flatsGrey: ['flats', '#cfd0cc', '#55626c', 7], flatsBeige: ['flats', '#dccbac', '#5f6a63', 7], flatsDark: ['flats', '#6b6d70', '#8fa0aa', 7],
  stripeBrown: ['flats', '#eeeae2', '#5d6d78', 8, '#7a5138'], stripeOrange: ['flats', '#ece8df', '#5d6d78', 8, '#b5673a'], stripePink: ['flats', '#efe9e0', '#6a7479', 6, '#d79a86'], stripeGrey: ['flats', '#ebebe8', '#56687a', 7, '#8795a3'], stripeTan: ['flats', '#e9e1d2', '#5d6468', 7, '#8d6a4c'],
  blueBands: ['bands', '#eceeed', '#4d7fa3', 4], blueSlim: ['bands', '#e6e9ea', '#3f7196', 3, 0.22], darkBands: ['bands', '#d9dcdd', '#46586a', 4], creamBands: ['bands', '#e9dfca', '#5b7180', 5, 0.5], greyBands: ['bands', '#c9ccce', '#4b5f6e', 4, 0.5], tealBands: ['bands', '#edf0ee', '#4a8d92', 4, 0.26],
  blueGlass: ['glass', '#a9c6d8', '#3e77a0', 3.4], darkGlass: ['glass', '#5f7a90', '#2c4c69', 3.2], tealGlass: ['glass', '#a4cdcb', '#3b8286', 3.4], deepTeal: ['glass', '#6e9597', '#285458', 3], greyGlass: ['glass', '#93a5b3', '#4b667c', 3.2], blackGlass: ['glass', '#5a646d', '#2b3640', 3.2],
  blueGrid: ['grid', '#e9ecec', '#4580aa', 4, 0.82], tealGrid: ['grid', '#eef0ee', '#45878d', 4.2, 0.8], stoneGrid: ['grid', '#d6d5cf', '#5c7688', 3.6, 0.6], whiteGrid: ['grid', '#f0efeb', '#51636f', 4, 0.5], creamGrid: ['grid', '#e8dcc3', '#61727b', 4.4, 0.52], sandGrid: ['grid', '#cdb48f', '#5b6f7d', 4.4, 0.5], irdaiGrid: ['grid', '#ecebe5', '#3f8488', 4.4, 0.66], greyGrid: ['grid', '#aeb1b3', '#50646f', 4.2, 0.62], brick: ['grid', '#a85e48', '#6d8794', 4, 0.46],
  blueRibs: ['ribs', '#c9d3d8', '#3f7196', 3], summitRibs: ['ribs', '#9aa2a8', '#24394d', 2.6], hubRibs: ['ribs', '#6f8496', '#27496a', 2.4], stoneRibs: ['ribs', '#cdbb9a', '#4f7f9d', 5, 0.55], tanRibs: ['ribs', '#d09a69', '#476f93', 5, 0.6], towerRibs: ['ribs', '#54777c', '#1f4a50', 2.6], oneRibs: ['ribs', '#8fa3b1', '#4a6b84', 2.6], wideRibs: ['ribs', '#d5d6d1', '#55788f', 5.5, 0.55],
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
const skins = keys => THREE => Object.fromEntries(keys.map(k => { const m = new THREE.MeshStandardMaterial({ color: '#ffffff', map: picture(THREE, k) }); m.name = k; return [k, m]; }));

// ---- Building ----
// Walls round any outline. A pattern gets one tile to each floor and bay; a plain colour is just stretched
function wall(b, mat, ring, y0, y1, floors = 1, out = 0) {
  b.at(); for (const { p, q, l, n } of edges(out ? offset(ring, out) : ring)) { const bay = SKINS[mat]?.[3] ?? 4, k = l < bay * 0.7 ? l / bay : Math.max(1, Math.round(l / bay)); b.quad(mat, [q[0], y0, q[1]], [p[0], y0, p[1]], [p[0], y1, p[1]], [q[0], y1, q[1]], [n[0], 0, n[1]], [0, 0, k / 2, floors / 2]); }
}
const lid = (b, mat, ring, y) => b.at().flat(mat, ring, y);
const block = (b, mat, ring, y0, y1, top = 'roof', floors = 1) => { wall(b, mat, ring, y0, y1, floors); lid(b, top, ring, y1); };
// Thin things along the walls: `each` gets the edge and gives [from, to] in metres along it
function along(b, ring, least, each) { for (const e of edges(ring)) if (e.l >= least) { const u = [(e.q[0] - e.p[0]) / e.l, (e.q[1] - e.p[1]) / e.l], P = (s, d, y) => [e.p[0] + u[0] * s + e.n[0] * d, y, e.p[1] + u[1] * s + e.n[1] * d]; each(e, P, u); } }
function plate(b, mat, P, n, u, s0, s1, y0, y1, d0, d1) { // a box on a wall, without its back
  b.quad(mat, P(s1, d1, y0), P(s0, d1, y0), P(s0, d1, y1), P(s1, d1, y1), [n[0], 0, n[1]]); b.quad(mat, P(s0, d1, y0), P(s0, d0, y0), P(s0, d0, y1), P(s0, d1, y1), [-u[0], 0, -u[1]]);
  b.quad(mat, P(s1, d0, y0), P(s1, d1, y0), P(s1, d1, y1), P(s1, d0, y1), [u[0], 0, u[1]]); b.quad(mat, P(s1, d1, y1), P(s0, d1, y1), P(s0, d0, y1), P(s1, d0, y1), [0, 1, 0]);
}
const bandsOut = (b, mat, ring, y0, step, from, to, thick, out) => { const o = offset(ring, out), A = edges(ring), B = edges(o); for (let i = from; i < to; i++) { const y = y0 + i * step; wall(b, mat, o, y - thick, y); if (A.length === B.length) A.forEach((e, k) => b.quad(mat, [B[k].q[0], y, B[k].q[1]], [B[k].p[0], y, B[k].p[1]], [e.p[0], y, e.p[1]], [e.q[0], y, e.q[1]], [0, 1, 0])); } };
const fins = (b, mat, ring, gap, y0, y1, out = 0.7, w = 0.35) => along(b, ring, gap, (e, P, u) => { const n = Math.round(e.l / gap); for (let k = 0; k <= n; k++) { const s = Math.min(e.l - w, k * e.l / n); plate(b, mat, P, e.n, u, Math.max(0, s), s + w, y0, y1, 0, out); } });

// A whole tower. `skin` its wall pattern; `base` [pattern, height, step out]; `trim` floor edges [colour, thickness, step out, every nth]; `rail` balconies [slab colour, bay, depth];
// `stripe` upright strips [colour, gap, width]; `fin` [colour, gap, depth]; `crown` [colour, height, step out]; `top` the parapet's colour
function tower(b, ring, { h, floors, y0 = 0, skin, base, trim, rail, stripe, fin, crown, top = 'white', plant = true, apron = true }) {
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
const facing = (F, dx, dz) => SIDES.map(s => { const c = Math.cos(F.turn * rad), k = Math.sin(F.turn * rad), n = s[0] === 'x' ? [s[1] * c, s[1] * k] : [-s[1] * k, s[1] * c]; return [n[0] * dx + n[1] * dz, s]; }).sort((a, b) => b[0] - a[0])[0][1]; // the side that looks most towards (dx, dz)
const letters = (b, F, text, [dx, dz], y, size, d = 1) => sign(b.at(F), text, F.r, facing(F, dx, dz), y, size, 0.5, d);
function dome(b, mat, at, turn, rx, rz, y0, h, n = 24, m = 6) {
  const P = turned({ at, turn }), v = (i, j) => { const a = i / n * 2 * Math.PI, t = j / m * Math.PI / 2, [x, z] = P(rx * Math.cos(t) * Math.cos(a), rz * Math.cos(t) * Math.sin(a)); return [x, y0 + h * Math.sin(t), z]; }; b.at();
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const a = (i + 0.5) / n * 2 * Math.PI, t = (j + 0.5) / m * Math.PI / 2, [ux, uz] = turned({ at: [0, 0], turn })(Math.cos(t) * Math.cos(a) / rx, Math.cos(t) * Math.sin(a) / rz), uy = Math.sin(t) / h, l = Math.hypot(ux, uy, uz); b.quad(mat, v(i + 1, j), v(i, j), v(i, j + 1), v(i + 1, j + 1), [ux / l, uy / l, uz / l]); }
}
const O = OUTLINES, middles = Object.fromEntries(Object.entries(O).map(([k, rings]) => [k, rings.map(frameOf)]));
const named = text => text.split('');

// ---- The buildings: `of` part names, `h` heights, `style` for tower() or one for each part, `draw` for anything more ----
const B = {
  acropolis: { h: 99, floors: 32, style: { skin: 'stripeBrown', rail: ['white', 16, 1.4], stripe: ['brown', 30, 1.6], base: ['stoneBase', 7, 0], crown: ['cream', 4, 0.6] } },
  golfedge: { names: ['Tower A', 'Tower B'], h: 100, floors: 30, style: { skin: 'stripeGrey', rail: ['white', 14, 1.6], stripe: ['blue', 20, 2.4], base: ['stoneBase', 8, 0] },
    draw: b => middles.golfedge.forEach(F => { lid(b, 'grey', circle(F.at, 11, 24), 107); wall(b, 'white', [...circle(F.at, 11, 24)], 105.6, 107); b.at(F).box('grey', -3, 3, 100, 105.6, -3, 3); }) },
  golfview: { names: named('ABCDE').map(n => `Block ${n}`), h: 48, floors: 15, style: { skin: 'stripeGrey', rail: ['white', 14, 1.4], crown: ['pearl', 3, 0.4] } },
  winz: { names: [...named('ABCDEFG').map(n => `Block ${n}`), 'Clubhouse'], h: [33, 33, 33, 33, 33, 33, 33, 9], floors: [10, 10, 10, 10, 10, 10, 10, 2], style: { skin: 'stripePink', rail: ['white', 14, 1.3], crown: ['green', 2.6, 0.7], plant: false }, draw: b => pool(b, { at: [322, -836], turn: 24 }, 12, 6) },
  peak: { names: ['Tower A', 'Tower B', 'Tower C'], h: 104.95, floors: 30, style: { skin: 'flatsWhite', rail: ['white', 13, 1.6], base: ['stoneBase', 8, 0], crown: ['slate', 7, 1] } },
  jsummit: { names: ['Block A', 'Block B', 'Block C', 'Clubhouse'], h: [105.07, 105.07, 105.07, 12], floors: [31, 31, 31, 3], style: { skin: 'stripeGrey', rail: ['white', 14, 1.5], crown: ['white', 4, 0.5] } },
  vertex: { names: [...named('ABCDEF').map(n => `Block ${n}`), 'Clubhouse'], h: [40, 40, 40, 40, 40, 40, 12], floors: [13, 13, 13, 13, 13, 13, 3], style: { skin: 'stripeTan', rail: ['white', 16, 1.3] } },
  avatar: { names: [...Array.from({ length: 10 }, (_, i) => `Tower ${i + 1}`), 'Clubhouse'], h: [...Array(10).fill(94), 13], floors: [...Array(10).fill(30), 3], style: { skin: 'stripeOrange', rail: ['white', 20, 1.5], stripe: ['clay', 24, 2], base: ['stoneBase', 7, 0] } },
  northstar: { names: ['The District', 'District One'], h: [52, 54], floors: [16, 13], style: [{ skin: 'flatsWhite', rail: ['white', 11, 1.8], crown: ['brown', 4, 0.8] }, { skin: 'blueSlim', trim: ['white', 0.5, 0.6], base: ['lobby', 5, 0] }] },
  atlantis: { h: 35, floors: 11, style: { skin: 'flatsWhite', rail: ['white', 12, 1.5] }, draw: b => { const F = middles.atlantis[0], [x0, , x1] = F.r; b.at(F); for (const x of [x0 + 12, 0, x1 - 12]) for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI, c = (i + 1) / 8 * Math.PI, X = t => x - 9 * Math.cos(t), Y = t => 36 + 7 * Math.sin(t); for (const s of [1, -1]) { const q = [[X(a), Y(a), s], [X(c), Y(c), s], [X(c), Y(c) - 1.3, s], [X(a), Y(a) - 1.3, s]]; b.quad('white', ...(s > 0 ? q.reverse() : q), [0, 0, s]); } b.quad('white', [X(a), Y(a), 1], [X(c), Y(c), 1], [X(c), Y(c), -1], [X(a), Y(a), -1], [-Math.cos((a + c) / 2), Math.sin((a + c) / 2), 0]); } } },
  gptrends: { h: 76, floors: 24, style: { skin: 'stripeTan', rail: ['cream', 13, 1.5], stripe: ['brown', 16, 1.8], base: ['stoneBase', 7, 0] } },
  atria: { names: Array.from({ length: 8 }, (_, i) => `Block ${i + 1}`), h: 47, floors: 15, style: { skin: 'flatsCream', rail: ['cream', 14, 1.4], stripe: ['tan', 20, 2.2] }, draw: b => { b.at({ at: [-451, 2586], turn: 0 }).box('cream', -16, 16, 0, 8, -9, 9); b.box('lobby', -16.2, 16.2, 1, 6, -9.2, 9.2); pool(b, { at: [-420, 2584], turn: 0 }, 16, 9); } },
  shriya: { h: 19, floors: 6, style: { skin: 'flatsGrey', rail: ['white', 12, 1.3] } },
  o2: { names: ['Tower 1', 'Tower 2', 'Tower 3'], h: 21, floors: 6, style: { skin: 'flatsDark', rail: ['white', 12, 1.6], base: ['stoneBase', 3.6, 0], trim: ['white', 0.4, 0.5, 2] } },
  sukhii: { names: ['Tower A', 'Tower B', 'Tower C'], h: [], floors: [] },

  waverock: { names: ['Tower 1', 'Tower 2.1', 'Tower 2.2', 'Tower 2.3'], h: [62, 46, 46, 46], floors: [16, 11, 11, 11], style: [null, ...Array(3).fill({ skin: 'stoneGrid', fin: ['pearl', 11, 0.8], base: ['lobby', 6, 0], top: 'pearl' })],
    draw(b, r) { // Tower 1 is one long bar of blue glass with a square opening high in its middle
      const ring = O.waverock[0], F = middles.waverock[0], [x0, , x1] = F.r, w = (x1 - x0) * 0.09, style = { skin: 'blueGlass', apron: false, plant: false, top: 'pearl' };
      tower(b, between(ring, F, x0, -w), { ...style, h: 62, floors: 16 }); tower(b, between(ring, F, w, x1), { ...style, h: 62, floors: 16 }); const gap = between(ring, F, -w, w);
      tower(b, gap, { ...style, h: 34, floors: 9 }); block(b, 'blueGlass', gap, 52, 62, 'pearl', 2.5); b.at().flat('pearl', gap, 52.05); letters(b, middles.waverock[1], 'WAVEROCK', [-1, 1], 42, 4.4, 1.4);
      for (let i = 0; i < 9; i++) { const at = [x0 + (i + 0.5) * (x1 - x0) / 9, F.r[3] + 9 + r() * 5], s = 1.5 + r() * 2; b.at({ ...F, at: turned(F)(...at) }); b.box('granite', -s, s, 0, s * 1.1, -s * 0.8, s * 0.8); }
    } },
  kavuri: { h: 50, floors: 12, style: { skin: 'kavuri', base: ['blackGlass', 9, -0.6], top: 'slate' }, draw: b => { const F = middles.kavuri[0], [x0, z0, x1, z1] = F.r; b.at(F).box('dark', x0 - 3, x1 + 3, 8.4, 9.4, z0 - 3, z1 + 3); b.box('blue', x1 - 14, x1 + 0.6, 9.4, 50, z1 - 14, z1 + 0.6); b.box('dark', x1 - 14, x1 + 0.7, 50, 51.4, z1 - 14, z1 + 0.7); } },
  kapil: { h: 76, floors: 18, style: { skin: 'greyGrid', base: ['lobby', 8, 0], fin: ['grey', 14, 0.8], top: 'grey' }, draw: b => { const F = middles.kapil[0], [x0, z0, x1, z1] = F.r, w = (x1 - x0) * 0.22; b.at(F); for (const [a, c] of [[z1 - 3, z1 + 1.2], [z0 - 1.2, z0 + 3]]) b.box('blue', -w, w, 10, 81, a, c); b.box('white', -w - 5, w + 5, 7, 8, z1, z1 + 9); letters(b, F, 'KAPIL TOWERS', [0, 1], 79, 3.6, 1.6); } },
  jyothi: { h: 92, floors: 23, style: { skin: 'tealGlass', stripe: ['pearl', 34, 6], base: ['lobby', 8, 0], top: 'pearl' } },
  vsd: { h: 128, floors: 32, style: { skin: 'blueGlass', trim: ['pearl', 0.9, 0.8, 6], base: ['lobby', 9, 0], top: 'pearl' }, draw: b => { const F = middles.vsd[0], [x0, z0, x1, z1] = F.r; b.at(F); b.box('dark', -5, 5, 9, 126, z0 - 0.4, z0 + 2); b.box('dark', -5, 5, 9, 126, z1 - 2, z1 + 0.4); } },
  bsr: { names: ['Tower A', 'Tower B'], h: [92, 88], floors: [22, 21], style: { skin: 'tealGrid', stripe: ['white', 38, 5], base: ['lobby', 9, 0] }, draw: b => middles.bsr.forEach((F, i) => letters(b, F, 'BSR TECH PARK', [0, 1], [95.4, 91.4][i], 4)) },
  sohini: { h: 74, floors: 18, style: { skin: 'tealGlass', trim: ['white', 0.5, 0.5, 3], base: ['lobby', 8, 0] }, draw: b => { const F = middles.sohini[0], [x0, z0, x1, z1] = F.r; b.at(F); b.box('whiteGrid', x0 - 0.5, x0 + 9, 8, 74, z0 - 0.5, z1 + 0.5); b.quad('white', [x0, 75.4, z1], [x1, 82, z1], [x1, 82, z0], [x0, 75.4, z0], [-0.1, 0.99, 0]); for (const z of [z0 + 0.5, z1 - 0.5]) for (let k = 0; k < 6; k++) { const x = x0 + (k + 0.5) * (x1 - x0) / 6; b.box('white', x - 0.4, x + 0.4, 74, 75.2 + (x - x0) / (x1 - x0) * 6.6, z - 0.4, z + 0.4); } } },
  qcity: { h: 42, floors: 10, style: { skin: 'blueBands', trim: ['white', 0.8, 0.7], base: ['lobby', 5, 0] } },
  wipro: { names: ['Building 1', 'Building 2', 'Building 3', 'Building 4', 'Building 5', 'Building 6'], h: [22, 30, 18, 22, 22, 9], floors: [5, 7, 4, 5, 5, 2], style: [{ skin: 'brick', trim: ['cream', 0.9, 0.4, 2], top: 'cream' }, { skin: 'blueBands', trim: ['white', 0.8, 0.8], base: ['lobby', 5, 0] }, { skin: 'creamGrid', top: 'cream' }, { skin: 'brick', trim: ['cream', 0.9, 0.4, 2], top: 'cream' }, { skin: 'brick', trim: ['cream', 0.9, 0.4, 2], top: 'cream' }, { skin: 'creamBands', top: 'cream', plant: false }], draw: b => letters(b, middles.wipro[1], 'WIPRO', [0, -1], 26, 5, 1.4) },
  infosys: { names: ['Building 1', 'Building 2', 'Building 3', 'Building 4', 'Building 5', 'Building 6', 'Building 7', 'Building 8', 'Shell hall', 'Car park'], h: [20, 20, 18, 18, 18, 18, 20, 18, 9, 45], floors: [5, 5, 4, 4, 4, 4, 5, 4, 2, 14], style: [...Array(8).fill({ skin: 'creamBands', trim: ['cream', 0.8, 0.5], top: 'cream' }), { skin: 'tealGlass', plant: false, top: 'pearl' }, { skin: 'louvre', plant: false, top: 'pearl' }],
    draw: b => { const F = middles.infosys[8], [x0, z0, x1, z1] = F.r; dome(b, 'pearl', F.at, F.turn, (x1 - x0) * 0.46, (z1 - z0) * 0.46, 8, 17); letters(b, middles.infosys[0], 'INFOSYS', [0, -1], 17, 5, 1.2); } },
  franklin: { names: ['Building 1', 'Building 2'], h: 22, floors: 5, style: { skin: 'stoneRibs', trim: ['sand', 0.6, 0.4, 2], base: ['stoneBase', 5, 0], top: 'sand' }, draw: b => letters(b, middles.franklin[1], 'FRANKLIN TEMPLETON', [1, 0], 19, 4, 1) },
  cognizant: { h: 29, floors: 7, style: { skin: 'greyBands', trim: ['pearl', 0.7, 0.5], base: ['lobby', 5, 0], top: 'pearl' }, draw: b => { const F = middles.cognizant[0], [x0, , x1, z1] = F.r; b.at(F).box('louvre', x0 + (x1 - x0) * 0.6, x1 - 2, 5, 32, z1 - 1, z1 + 1.2); letters(b, F, 'COGNIZANT', [0, 1], 26, 4, 1.5); } },
  technova: { h: 43, floors: 10, style: { skin: 'tealBands', stripe: ['slate', 22, 4], trim: ['white', 0.4, 1], base: ['lobby', 6, 0], crown: ['white', 6, 2], top: 'slate' } },
  cosmos: { h: 76, floors: 18, style: { skin: 'blueBands', trim: ['white', 0.9, 0.7], stripe: ['grey', 40, 7], base: ['lobby', 8, 0] } },
  paradigm: { h: 80, floors: 19, style: { skin: 'blueSlim', trim: ['white', 0.6, 1], base: ['lobby', 8, 0] }, draw: b => { const F = middles.paradigm[0], [x0, z0, , z1] = F.r; b.at(F).box('slate', x0 - 1.2, x0 + 8, 0, 86, z0 * 0.4, z1 * 0.4); } },
  rsummit: { h: 50, floors: 12, style: { skin: 'summitRibs', fin: ['grey', 5, 0.9], base: ['lobby', 7, 0], top: 'grey' } },
  centaurus: { h: 90, floors: 23, style: { skin: 'blueRibs', base: ['louvre', 20, 0.8], stripe: ['sand', 30, 4], trim: ['pearl', 0.5, 0.4, 4], top: 'pearl' } },
  aquila: { names: ['Block A', 'Block B'], h: [94, 70], floors: [23, 17], style: { skin: 'tealGlass', trim: ['white', 1, 0.8, 8], stripe: ['white', 50, 2.4], base: ['lobby', 9, 0] } },
  primea: { h: 32, floors: 8, style: { skin: 'primea', base: ['lobby', 5, 0], top: 'slate' } },
  bizhub: { names: ['Tower 1', 'Tower 2'], h: 127.9, floors: 30, style: { skin: 'hubRibs', fin: ['slate', 6, 0.8], base: ['lobby', 11, 0], top: 'slate' } },
  p285: { names: ['Tower 6', 'Tower 1', 'Tower 2'], h: [64, 78, 78], floors: [16, 19, 19], style: { skin: 'darkGlass', trim: ['white', 1.2, 1, 5], base: ['blueBands', 12, 1.5] } },
  ramky: { names: ['Block A', 'Block B'], h: 38, floors: 9, style: { skin: 'tanRibs', base: ['stoneBase', 5, 0], top: 'sand' } },
  brigade: { h: 34, floors: 8, style: { skin: 'creamBands', stripe: ['slate', 9, 1.2], base: ['lobby', 5, 0], crown: ['terracotta', 3, 1], top: 'cream' } },
  onewest: { h: 98, floors: 24, style: { skin: 'oneRibs', fin: ['pearl', 7, 0.8], base: ['lobby', 10, 0], top: 'pearl' }, draw: b => { const F = middles.onewest[0], [x0, , x1, z1] = F.r; b.at(F); for (const x of [x0 + 10, x1 - 14]) b.box('white', x, x + 3, 0, 24, z1 - 1, z1 + 4); b.box('white', x0 + 10, x1 - 11, 21, 24, z1 - 1, z1 + 4); letters(b, F, 'ONE WEST', [0, 1], 28, 5, 1.4); } },
  avk: { h: 44, floors: 11, style: { skin: 'blueGrid', base: ['lobby', 5, 0] } },
  elegans: { h: 43, floors: 11, style: { skin: 'tealGlass', trim: ['white', 0.5, 1], base: ['lobby', 6, 0], crown: ['white', 4, 1] } },
  acetech: { h: 58, floors: 14, style: { skin: 'blueGlass', base: ['lobby', 6, 0], trim: ['pearl', 0.5, 0.4, 4] }, draw: b => { const F = middles.acetech[0], [, z0, , z1] = F.r; b.at(F); b.box('white', -13, 13, 6, 62, z0 - 1, z0 + 2); b.box('white', -13, 13, 6, 62, z1 - 2, z1 + 1); for (let i = 0; i < 12; i++) for (const x of [-9, -3, 3, 9]) for (const [a, c] of [[z1 + 0.9, z1 + 1.1], [z0 - 1.1, z0 - 0.9]]) b.box('blue', x - 2, x + 2, 9 + i * 4.2, 11.8 + i * 4.2, a, c); } },
  goldenmile: { h: 66, floors: 16, style: { skin: 'blueGlass', stripe: ['sand', 24, 3], trim: ['pearl', 0.5, 0.4, 4], base: ['lobby', 7, 0] }, draw: b => { const F = middles.goldenmile[0], [x0, , , z1] = F.r; b.at(F); const a = [x0 + 12, 1, z1 + 2], c = [x0 + 30, 5, z1 + 6], d = [x0 + 16, 18, z1 + 1.5]; b.quad('screen', a, c, d, d, [0.1, 0.3, 0.95]); b.quad('screen', c, a, d, d, [-0.1, -0.3, -0.95]); } },
  mahaveer: { h: 62, floors: 15, style: { skin: 'blueBands', trim: ['white', 0.9, 1], base: ['lobby', 7, 0] } },
  divyasree: { h: 40, floors: 10, style: { skin: 'greyBands', stripe: ['white', 16, 2], base: ['lobby', 5, 0] } },
  itower: { names: ['Block A', 'Block B'], h: [153.95, 95], floors: [37, 23], style: { skin: 'towerRibs', fin: ['grey', 6, 0.9], base: ['lobby', 12, 1], top: 'slate' } },
  wave: { names: ['Tower 1', 'Tower 2'], h: 56, floors: 13 },

  apollo: { h: 42, floors: 10, style: { skin: 'lattice', base: ['lobby', 6, 0] }, draw: b => letters(b, middles.apollo[0], 'APOLLO', [0, -1], 39, 5, 1) },
  lemon: { h: 30, floors: 8, style: { skin: 'whiteGrid', base: ['lobby', 5, 0] }, draw: b => letters(b, middles.lemon[0], 'LEMON TREE', [1, 0], 27.6, 4) },
  fairfield: { h: 72, floors: 20, style: { skin: 'whiteGrid', base: ['lobby', 8, 1.5], stripe: ['timber', 40, 3] }, draw: b => letters(b, middles.fairfield[0], 'FAIRFIELD', [0, -1], 69, 5) },
  irdai: { names: ['Building 1', 'Building 2'], h: [22, 10], floors: [5, 2], style: { skin: 'irdaiGrid', trim: ['white', 0.6, 0.4], base: ['stoneBase', 4, 0] } },
  iirm: { names: ['Building 1', 'Building 2', 'Building 3', 'Building 4', 'Building 5'], h: [19, 19, 12, 12, 12], floors: [5, 5, 3, 3, 3], style: { skin: 'creamGrid', trim: ['gold', 0.5, 0.3], top: 'cream' } },
  fire: { names: ['Building 1', 'Building 2', 'Building 3'], h: [16, 12, 12], floors: [4, 3, 3], style: { skin: 'brick', base: ['greyGrid', 4.4, 0], top: 'grey', plant: false }, draw: b => { const F = middles.fire[0], [x0, z0, x1, z1] = F.r; b.at(F); for (let z = z0 + 3; z < z1 - 3; z += 3.4) b.quad('slate', [x0 + 2, 17.6, z + 2.6], [x1 - 2, 17.6, z + 2.6], [x1 - 2, 18.5, z], [x0 + 2, 18.5, z], [0, 0.94, 0.33]); } },
  shriram: { h: 14, floors: 3, style: { skin: 'creamGrid', trim: ['terracotta', 0.8, 0.4], crown: ['terracotta', 2.6, 0.9], top: 'cream' } },
  gaudium: { names: ['Building 1', 'Building 2', 'Building 3'], h: 9, floors: 2, style: { skin: 'whiteGrid', trim: ['brown', 0.9, 0.3], plant: false } },
  isb: { names: ['Academic Centre', 'Student housing', 'Recreation Centre', 'Admissions'], h: [18, 14, 10, 10], floors: [4, 4, 2, 2], style: { skin: 'sandGrid', trim: ['sand', 0.6, 0.4, 2], top: 'sand', plant: false }, draw: b => { const F = middles.isb[0]; b.at(); wall(b, 'lobby', circle(F.at, 17, 28).reverse(), 0, 1); block(b, 'sandGrid', round(F.at, 19, 28), 0, 21, 'sand', 5); dome(b, 'glass', F.at, 0, 17, 17, 21, 9); } },
  temple: { h: 0, floors: 1 },
};
function round(at, r, n) { const q = circle(at, r, n); return cross(q[0], q[1], q[2]) > 0 ? q : q.reverse(); }
const pick = (v, i) => Array.isArray(v) ? v[i] : v;

// Sukhii Ubuntu: three towers on one podium, two of them joined by a bridge in the sky
const SUKHII = { h: 130, floors: 36, towers: [['Tower A', [2110, 716]], ['Tower B', [2087, 767]], ['Tower C', [2063, 818.5]]], wings: [[-16, -25, 6, 0], [-6, 0, 16, 25]] }; // GUESS height
const sukhiiRings = SUKHII.towers.flatMap(([n, at]) => SUKHII.wings.map(r => [n, rectAt(at, 23.5, r)]));
function buildSukhii(b) {
  tower(b, O.sukhii[0], { h: 9, floors: 2, skin: 'stoneBase', top: 'sand', plant: false }); lid(b, 'lawn', offset(O.sukhii[0], -6), 10.2);
  for (const [, ring] of sukhiiRings) tower(b, ring, { h: SUKHII.h, floors: SUKHII.floors, skin: 'flatsBeige', rail: ['cream', 12, 2], stripe: ['green', 25, 2.2], crown: ['cream', 4, 0.6], top: 'cream', apron: false });
  const [B1, C] = [SUKHII.towers[1][1], SUKHII.towers[2][1]]; b.at({ at: [(B1[0] + C[0]) / 2, (B1[1] + C[1]) / 2], turn: 23.5 }).box('timber', -5, 5, 122, 127, -16, 16); b.box('lawn', -5, 5, 127, 127.3, -16, 16);
}
// West Wave: plot and towers are placed by guess, and drawn at ground level for now
const waveRings = [[592, -272], [694, -264]].map(at => { const f = turned({ at, turn: 5 }), q = []; for (const [x, z, a] of [[14, -12, -90], [14, 12, 0], [-14, 12, 90], [-14, -12, 180]]) for (let k = 0; k <= 4; k++) { const t = (a + k * 22.5) * rad; q.push(f(x + 13 * Math.cos(t), z + 10 * Math.sin(t))); } return q; });
function buildWave(b, done) {
  lid(b, done ? 'paver' : 'soil', O.wave[0], 0.06);
  for (const q of waveRings) if (done) { tower(b, q, { h: 56, floors: 13, skin: 'blueSlim', trim: ['white', 0.7, 0.9], base: ['stoneBase', 9, 1.5], crown: ['white', 4, 0.6] }); } else { block(b, 'raw', q, 0, 3, 'rawDark'); }
  if (!done) crane(b.at(), 642, -262, 50, 34);
}
function buildItower(b, done) {
  tower(b, O.itower[0], { ...B.itower.style, h: 153.95, floors: 37 });
  if (done) return void tower(b, O.itower[1], { ...B.itower.style, h: 95, floors: 23 });
  tower(b, O.itower[1], { h: 41, floors: 10, skin: 'bare', trim: ['raw', 0.4, 0.8], top: 'raw' }); crane(b.at(), 1762, -556, 72, 34); // GUESS: how far Block B has risen
}
// The temple: a walled court with a tiered gate tower in many colours, a shrine under a red roof, and a tank
function buildTemple(b) {
  const F = middles.temple[0], [x0, z0, x1, z1] = F.r; lid(b, 'paver', O.temple[0], 0.08); b.at(F);
  for (const [a, c, d, e] of [[x0, x1, z0, z0 + 0.6], [x0, x1, z1 - 0.6, z1], [x0, x0 + 0.6, z0, z1], [x1 - 0.6, x1, z0, z1]]) b.box('cream', a, c, 0, 3, d, e);
  b.box('cream', -9, 9, 0, 5, -8, 8); b.box('clay', -10.5, 10.5, 5, 5.8, -9.5, 9.5); b.box('clay', -7, 7, 5.8, 7.4, -6, 6);
  const gate = (x, z, w, d, h, n) => { b.box('cream', x - w, x + w, 0, h * 0.3, z - d, z + d); b.box('dark', x + w - 0.1, x + w + 0.1, 0, h * 0.2, z - 1.6, z + 1.6); for (let i = 0; i < n; i++) { const k = 1 - i / n * 0.55, y = h * (0.3 + i / n * 0.6), s = h * 0.6 / n; b.box(['terracotta', 'azure', 'screen', 'teal', 'clay'][i % 5], x - w * k, x + w * k, y, y + s * 0.7, z - d * k, z + d * k); b.box('cream', x - w * k - 0.3, x + w * k + 0.3, y + s * 0.7, y + s, z - d * k - 0.3, z + d * k + 0.3); } b.box('gold', x - 0.5, x + 0.5, h * 0.9, h, z - d * 0.4, z + d * 0.4); };
  gate(x1 - 3, 0, 3, 6, 16, 5); gate(-13, 0, 3, 3, 12, 4); b.box('sand', x0 + 4, x0 + 14, 0, 0.6, -7, 7); b.box('pool', x0 + 5, x0 + 13, 0.5, 0.65, -6, 6);
}
// Villas: a white box, a part-width upper floor under a flat roof, timber screens and a strip of windows
const villas = key => { const [turn, ...list] = VILLAS[key]; return list.map(([x, z, w, d]) => ({ at: [x, z], turn, r: mid(w, d) })); };
function buildVillas(b, key, accent, r) {
  const spots = [];
  villas(key).forEach((v, i) => {
    const [x0, z0, x1, z1] = v.r, s = i % 2 ? 1 : -1, a = x0 * 0.72; b.at(v);
    b.box('lawn', x0 - 3, x1 + 3, 0.02, 0.1, z0 - 3, z1 + 3); b.box('white', x0, x1, 0, 6.6, z0, z1); b.box('window', x0 - 0.08, x1 + 0.08, 1, 2.6, z0 + 2, z1 - 2); b.box('window', x0 - 0.08, x1 + 0.08, 4.1, 5.7, z0 + 2, z1 - 2); b.box('window', x0 + 2, x1 - 2, 4.1, 5.7, z0 - 0.08, z1 + 0.08); b.box('window', x0 + 2, x1 - 2, 0.9, 2.7, z0 - 0.08, z1 + 0.08);
    b.box(accent, s > 0 ? x1 - 4.4 : x0 + 1, s > 0 ? x1 - 1 : x0 + 4.4, 0.4, 7.4, z0 - 0.25, z1 + 0.25); b.box('white', x0 - 0.7, x1 + 0.7, 6.6, 7, z0 - 0.7, z1 + 0.7);
    b.box('pearl', s > 0 ? a : -a, s > 0 ? x1 - 1 : x0 + 1, 7, 9.8, z0 + 2, z1 - 3); b.box('white', s > 0 ? a - 0.8 : -a + 0.8, s > 0 ? x1 : x0, 9.8, 10.2, z0 + 1, z1 - 2);
    if (i % 2) spots.push([...turned(v)(x0 - 2, z1 + 1.5), 4 + r() * 2]);
  });
  return spots;
}

// ---- Cards: name, whether the height is an estimate, floors as published, further rows ----
const flats = ['Type', 'apartments'], office = ['Type', 'office'], use = ['Status', 'In use'];
const heights = (key, part) => { const e = B[key], all = [e.h].flat(); if (part && e.names) return pick(e.h, Math.max(0, e.names.indexOf(part))); return Math.max(...all); };
const card = (key, name, guess, floors, ...rest) => [key, { name, rows: (state, part) => [['Height', heights(key, part), ...guess ? [1] : []], ['Floors', part && Array.isArray(B[key].floors) ? `about ${pick(B[key].floors, Math.max(0, B[key].names.indexOf(part)))}` : floors], ...rest] }];
const cards = Object.fromEntries([
  card('acropolis', 'Sumadhura Acropolis', 1, '31 to 32', ['Towers', '2, joined'], ['Homes', '564'], ['Ready', '2019'], flats),
  card('golfedge', 'Phoenix Golf Edge', 0, '30', ['Towers', '2'], ['Homes', '487'], ['Ready', '2019'], flats),
  card('golfview', 'Golf View', 1, '15', ['Blocks', '5, on 4 acres'], ['Homes', 'about 380'], ['Ready', '2016'], flats),
  card('winz', 'Trendset Winz', 1, '10', ['Blocks', '7, on 6.6 acres'], ['Homes', '280'], ['Ready', '2013'], flats),
  card('shriya', 'Shriya Serenity', 1, 'about 6', ['Homes', '70'], ['Ready', '2014'], flats),
  card('o2', 'O2 Square Residences', 1, 'about 6', ['Towers', '3'], ['Homes', '120 to 132, sources differ'], ['Ready', '2021'], flats),
  ['courtyard', { name: 'Myscape Courtyard', rows: () => [['Height', 10, 1], ['Floors', '2 to 3'], ['Homes', '73 villas on 17 acres'], ['Type', 'villas']] }],
  ['ektha', { name: 'Ektha Highland Park', rows: () => [['Height', 10, 1], ['Floors', '2 to 3'], ['Homes', '54 villas on 16 acres'], ['Type', 'villas']] }],
  ['sukhii', { name: 'Sukhii Ubuntu', rows: () => [['Status', 'Structure complete, being finished'], ['Height', SUKHII.h, 1], ['Floors', '36'], ['Towers', '3, two of them joined by a sky bridge'], ['Homes', '855, on 5.25 acres'], ['Ready', 'from November 2026'], flats] }],
  card('peak', 'Jayabheri The Peak', 0, '30', ['Towers', '3, on 4 acres'], ['Homes', 'about 145'], ['Status', 'Complete'], flats),
  card('jsummit', 'Jayabheri The Summit', 0, '30 to 31', ['Blocks', '3'], ['Homes', '450'], ['Ready', '2022'], flats),
  card('vertex', 'Vertex Panache', 1, 'Ground + 12', ['Blocks', '6, on 5 acres'], ['Homes', '521'], ['Status', 'Complete'], flats),
  card('avatar', 'My Home Avatar', 1, '30', ['Towers', '10, on 22.6 acres'], ['Homes', '2,790'], ['Ready', '2020'], flats),
  ['northstar', { name: 'Northstar District One', rows: () => [['Height', B.northstar.h[0], 1], ['Floors', '15 to 17, sources differ'], ['Homes', 'about 150, on 2 acres'], ['Status', 'Complete'], flats] }],
  ['district', { name: 'Northstar offices, Myscape Road', rows: () => [['Height', B.northstar.h[1], 1], ['Floors', 'about 13'], office] }],
  card('atlantis', 'Ace Atlantis', 1, '10 to 11', ['Homes', '190, on 2.2 acres'], ['Ready', '2018'], flats),
  card('gptrends', 'Vasavi GP Trends', 1, '24', ['Homes', '321, on 2.2 acres'], ['Status', 'Complete'], flats),
  card('atria', 'Rajapushpa Atria', 1, 'Ground + 14', ['Blocks', '10 listed, on 14.3 acres. 8 outlines are drawn, from satellite images'], ['Homes', '1,110'], ['Ready', '2018'], flats),

  card('waverock', 'Waverock', 1, '10 to 16, sources differ', ['Buildings', '4'], use, office),
  card('kavuri', 'Kapil Kavuri Hub', 1, 'Ground + 11', ['Also called', 'World Trade Center on some maps'], ['Offices', '0.76 million sq ft'], ['Ready', '2021'], office),
  card('kapil', 'Kapil Towers', 1, 'Ground + 17', ['Offices', '0.6 million sq ft, on 2.5 acres'], use, office),
  card('jyothi', 'Vamsiram Jyothi Tech Park', 1, 'about 23', use, office), card('vsd', 'Vamsiram SD Tech Park', 1, 'about 32', use, office), card('bsr', 'BSR Tech Park', 1, '21 and 22', ['Towers', '2'], use, office), card('sohini', 'Sohini Tech Park', 1, 'about 18', use, office),
  card('qcity', 'Q-City', 1, 'about 10', use, office), card('wipro', 'Wipro campus', 1, '2 to 7', ['Buildings', '6 drawn, their numbers are ours'], use, office),
  card('infosys', 'Infosys, ISB Road campus', 1, '4 to 5, car park 14', ['Buildings', '10 drawn, their numbers are ours'], use, office),
  card('franklin', 'Franklin Templeton', 1, 'about 5', ['Buildings', '2'], use, office), card('cognizant', 'Cognizant', 1, 'about 7', use, office), card('technova', 'Meenakshi Technova', 1, 'about 10', use, office), card('cosmos', 'Mantri Cosmos', 1, '18', use, office),
  card('paradigm', 'Rajapushpa Paradigm', 1, 'Ground + 18', ['Offices', '1.05 million sq ft, on 2.6 acres'], use, office), card('rsummit', 'Rajapushpa Summit', 1, 'Ground + 11', ['Offices', '0.5 million sq ft, on 2.2 acres'], use, office),
  card('centaurus', 'Phoenix Centaurus', 0, '23', use, office), card('aquila', 'Phoenix Aquila', 0, '17 and 23', ['Blocks', '2'], ['Ready', '2020 to 2021'], office), card('primea', 'Phoenix Primea', 1, '6 to 9, sources differ', ['Ready', '2017'], office),
  card('bizhub', 'Phoenix Business Hub', 0, 'Ground + 29', ['Towers', '2 so far, more are planned'], ['Status', 'Both at full height'], office),
  card('p285', 'Phoenix 285', 0, 'Ground + 17 to 18', ['Towers', '3 built: 1, 2 and 6'], use, office), card('ramky', 'Ramky Selenium', 1, '8 to 9', ['Blocks', '2, on 3.4 acres'], use, office), card('brigade', 'Brigade Towers', 1, 'about 8', use, office),
  card('onewest', 'One West by Terminus', 1, '24', use, office), card('avk', 'AVK Sri Harsha Icon', 1, '11', ['Offices', '0.31 million sq ft'], ['Built', '2009'], office), card('elegans', 'Elegans Emperia', 1, '10 to 11', use, office), card('acetech', 'Ace Tech Park', 1, 'Ground + 13', ['Ready', '2023'], office),
  card('goldenmile', 'One Golden Mile', 0, '16', use, office), card('mahaveer', 'Mahaveer Gateway', 1, 'Ground + 14', ['Plot', '2.4 acres'], use, office), card('divyasree', 'Divyasree', 1, 'about 10, a guess', use, office),
  ['itower', { name: 'SAS iTower', rows: (s, part) => part === 'Block B' ? [status(s, 'Under construction, floors so far are a guess'), s === 'now' ? ['Height so far', 41, 1] : ['Height', 95, 1], office] : [['Height', 153.95], ['Floors', '37'], ['Status', s === 'now' ? 'Block A complete in 2026, Block B under construction' : 'Both blocks complete'], ['Plot', '10.5 acres'], office] }],
  ['wave', { name: 'West Wave by PVR', rows: s => [status(s, 'Under construction, drawn at ground level'), [s === 'now' ? 'Planned height' : 'Height', B.wave.h, 1], ['Floors', '13 to 15, sources differ'], ['Towers', '2, on 5 acres. Their place on the map is a guess'], ['Ready', 'December 2026 to November 2027, sources differ'], office] }],

  card('apollo', 'Apollo Hospitals', 1, 'about 10', ['Type', 'hospital']), card('lemon', 'Lemon Tree Premier', 1, 'about 8', ['Type', 'hotel']), card('fairfield', 'Fairfield by Marriott', 1, 'about 20', ['Type', 'hotel']),
  card('irdai', 'IRDAI, the insurance regulator', 1, '2 to 5', ['Type', 'public building']), card('iirm', 'Institute of Insurance and Risk Management', 1, '3 to 5', ['Type', 'college']), card('fire', 'Telangana Fire Services headquarters', 1, '3 to 4', ['Type', 'public building']),
  card('shriram', 'The Shri Ram Universal School', 1, 'about 3', ['Type', 'school']), card('gaudium', 'The Gaudium School', 1, 'about 2', ['Type', 'school']), card('isb', 'Indian School of Business', 1, '2 to 4', ['Drawn', 'the academic centre and three more buildings'], ['Type', 'college']),
  ['temple', { name: 'Sri Ranganathaswamy Temple', rows: () => [['Height', 16, 1], ['Type', 'temple']] }],
]);
const signs = Object.fromEntries(['WAVEROCK', 'KAPIL TOWERS', 'BSR TECH PARK', 'WIPRO', 'INFOSYS', 'FRANKLIN TEMPLETON', 'COGNIZANT', 'ONE WEST', 'APOLLO', 'LEMON TREE', 'FAIRFIELD'].map(t => [t, ['WAVEROCK', 'BSR TECH PARK', 'WIPRO', 'LEMON TREE', 'FAIRFIELD', 'FRANKLIN TEMPLETON', 'KAPIL TOWERS'].includes(t) ? '#2b5f9e' : '#ffffff']));

// ---- Models: neighbours together ----
const special = {
  sukhii: { solids: () => [{ of: 'sukhii', ring: O.sukhii[0], h: 9 }, ...sukhiiRings.map(([n, ring]) => ({ of: `sukhii-${n}`, ring, h: SUKHII.h }))], draw: buildSukhii },
  itower: { solids: s => O.itower.map((ring, i) => ({ of: `itower-Block ${'AB'[i]}`, ring, h: i ? s === 'done' ? 95 : 41 : 153.95 })), draw: buildItower },
  wave: { solids: s => waveRings.map((ring, i) => ({ of: `wave-Tower ${i + 1}`, ring, h: s === 'done' ? B.wave.h : 3 })), draw: buildWave },
  temple: { solids: () => [{ of: 'temple', ring: O.temple[0], h: 3 }, { of: 'temple', ring: rectAt(middles.temple[0].at, middles.temple[0].turn, mid(18, 16)), h: 7 }], draw: buildTemple },
  courtyard: { solids: () => [...villas('courtyard').map(v => ({ of: 'courtyard', ring: rectAt(v.at, v.turn, v.r), h: 7 })), { of: 'courtyard', ring: rectAt([-361, 313], 11.4, mid(26, 18)), h: 8 }], draw(b, done, r) { const spots = buildVillas(b, 'courtyard', 'timber', r); b.at({ at: [-361, 313], turn: 11.4 }).box('glass', -13, 13, 0, 7, -9, 9); for (let i = 0; i < 10; i++) { const u = -14 + i * 2.8, y = t => 7.4 + Math.sin(t * 0.45) * 1.1; b.quad('white', [u, y(u), 10.5], [u + 2.8, y(u + 2.8), 10.5], [u + 2.8, y(u + 2.8), -10.5], [u, y(u), -10.5], [0, 1, 0]); } return spots; } },
  ektha: { solids: () => villas('ektha').map(v => ({ of: 'ektha', ring: rectAt(v.at, v.turn, v.r), h: 7 })), draw: (b, done, r) => buildVillas(b, 'ektha', 'brown', r) },
};
const keyOf = (key, i) => key === 'northstar' ? ['northstar', 'district'][i] : B[key].names ? `${key}-${B[key].names[i]}` : key;
const solidsOf = (key, state) => special[key]?.solids(state) ?? O[key].map((ring, i) => ({ of: keyOf(key, i), ring, h: pick(B[key].h, i) }));
const pieces = {}; // convex pieces of each outline, worked out once
const site = (id, keys, more = {}) => {
  const points = keys.flatMap(k => [...O[k] ?? [], ...villas_(k)]).flat(), [x0, x1, z0, z1] = [0, 1].flatMap(k => [Math.min(...points.map(p => p[k])), Math.max(...points.map(p => p[k]))]), centre = [Math.round((x0 + x1) / 2), Math.round((z0 + z1) / 2)];
  const used = [...new Set(keys.flatMap(k => [B[k]?.style ?? []].flat().filter(Boolean).flatMap(s => [s.skin, s.base?.[0]])).concat(EXTRA[id] ?? []))].filter(k => SKINS[k]);
  return make(id, { cards, signs, centre, reach: Math.round(Math.hypot(x1 - x0, z1 - z0) / 2 + 20), replaces: keys.map(k => STANDS_FOR[k] ?? '').join(' '), extra: skins(used), ...more,
    blocks: state => keys.flatMap(k => solidsOf(k, state).flatMap(({ of, ring, h }) => (pieces[`${of} ${ring[0]}`] ??= convex(ring)).map(q => ({ of, ring: q, h, turn: frameOf(ring).turn })))),
    draw(b, done, r) {
      const spots = [];
      for (const k of keys) {
        if (special[k]) { spots.push(...special[k].draw(b, done, r) ?? []); continue; }
        O[k].forEach((ring, i) => { const style = pick(B[k].style, i); if (style) tower(b, ring, { ...style, h: pick(B[k].h, i), floors: pick(B[k].floors, i) }); });
        B[k].draw?.(b, r); b.at();
      }
      for (const k of keys) for (const ring of O[k] ?? []) for (const { p, q, l, n } of edges(hull(ring))) for (let s = 9; s < l - 5; s += 18) { const at = [p[0] + (q[0] - p[0]) * s / l + n[0] * 6, p[1] + (q[1] - p[1]) * s / l + n[1] * 6]; if (!keys.some(j => (O[j] ?? []).some(o => inside(at, o)))) spots.push([...at, 5 + r() * 3]); }
      return spots;
    } });
};
const villas_ = k => VILLAS[k] ? villas(k).map(v => rectAt(v.at, v.turn, v.r)) : [];
const EXTRA = { 'fd-waverock': ['blueGlass', 'lobby'], 'fd-sukhii': ['flatsBeige', 'stoneBase'], 'fd-westwave': ['blueSlim', 'stoneBase'], 'fd-itower': ['towerRibs', 'lobby', 'bare'], 'fd-kavuri': ['blackGlass'], 'fd-vsd': ['whiteGrid'], 'fd-atria': ['lobby'], 'fd-isb': ['lobby', 'sandGrid'], 'fd-cognizant': ['louvre'] };
const both = name => ({ states: ['now', 'done'], stateNames: ['Now', name] });
const S = Object.fromEntries([
  ['winz', ['winz']], ['vsd', ['vsd', 'sohini', 'jyothi']], ['bsr', ['bsr', 'temple', 'bizhub']], ['golfedge', ['golfedge', 'fairfield']], ['kavuri', ['kavuri', 'shriya', 'gaudium']], ['waverock', ['waverock']], ['acropolis', ['acropolis', 'golfview']],
  ['elegans', ['elegans', 'mahaveer']], ['itower', ['itower'], both('Block B finished')], ['westwave', ['wave', 'shriram'], both('West Wave finished')], ['apollo', ['apollo', 'avk', 'onewest', 'gptrends', 'acetech']], ['o2', ['o2']],
  ['wipro', ['wipro']], ['kapil', ['kapil', 'rsummit', 'technova']], ['cosmos', ['cosmos', 'centaurus']], ['aquila', ['paradigm', 'aquila']], ['cognizant', ['cognizant', 'franklin']], ['ramky', ['ramky', 'brigade', 'primea']],
  ['irdai', ['irdai', 'iirm', 'fire', 'lemon']], ['qcity', ['qcity']], ['infosys', ['infosys']], ['isb', ['isb']], ['northstar', ['northstar']], ['courtyard', ['courtyard']], ['ektha', ['ektha']], ['p285', ['p285']], ['goldenmile', ['goldenmile']],
  ['atlantis', ['atlantis']], ['divyasree', ['divyasree']], ['sukhii', ['sukhii']], ['jayabheri', ['peak', 'jsummit']], ['vertex', ['vertex']], ['avatar', ['avatar']], ['atria', ['atria']],
].map(([id, keys, more]) => [id, site(`fd-${id}`, keys, more)]));
export const FIFTH_SET = Object.values(S);
// For the menu: name, building, model, zoom and bearing
export const FIFTH_PLACES = [
  ['Sumadhura Acropolis', 'acropolis', S.acropolis, 17, 160], ['Phoenix Golf Edge', 'golfedge', S.golfedge, 16.8, 20], ['Golf View', 'golfview', S.acropolis, 16.8, 60], ['Trendset Winz', 'winz', S.winz, 16.8, 20], ['Shriya Serenity', 'shriya', S.kavuri, 17.8, 20], ['O2 Square Residences', 'o2', S.o2, 17.6, 20],
  ['Myscape Courtyard', 'courtyard', S.courtyard, 16.3, 20], ['Ektha Highland Park', 'ektha', S.ektha, 16.6, 20], ['Sukhii Ubuntu', 'sukhii', S.sukhii, 16.5, 50], ['Jayabheri The Peak', 'peak', S.jayabheri, 16.7, 20], ['Jayabheri The Summit', 'jsummit', S.jayabheri, 16.7, 20], ['Vertex Panache', 'vertex', S.vertex, 17, 30],
  ['My Home Avatar', 'avatar', S.avatar, 15.9, 30], ['Northstar District One', 'northstar', S.northstar, 17.3, 40], ['Northstar offices, Myscape Road', 'district', S.northstar, 17.4, 40], ['Ace Atlantis', 'atlantis', S.atlantis, 17.4, 20], ['Vasavi GP Trends', 'gptrends', S.apollo, 17.1, 40], ['Rajapushpa Atria', 'atria', S.atria, 16.4, 30],
  ['Waverock', 'waverock', S.waverock, 16.5, 20], ['Kapil Kavuri Hub (World Trade Center)', 'kavuri', S.kavuri, 17.2, 40], ['Kapil Towers', 'kapil', S.kapil, 17.1, 30], ['Vamsiram Jyothi Tech Park', 'jyothi', S.vsd, 17, 20], ['Vamsiram SD Tech Park', 'vsd', S.vsd, 16.8, 40], ['BSR Tech Park', 'bsr', S.bsr, 16.6, 10], ['Sohini Tech Park', 'sohini', S.vsd, 17.2, 60],
  ['Q-City', 'qcity', S.qcity, 17, 20], ['Wipro', 'wipro', S.wipro, 16.4, 160], ['Infosys', 'infosys', S.infosys, 15.9, 20], ['Franklin Templeton', 'franklin', S.cognizant, 17, 40], ['Cognizant', 'cognizant', S.cognizant, 17.2, 20], ['Meenakshi Technova', 'technova', S.kapil, 17.3, 60], ['Mantri Cosmos', 'cosmos', S.cosmos, 17.2, 40],
  ['Rajapushpa Paradigm', 'paradigm', S.aquila, 17.1, 30], ['Rajapushpa Summit', 'rsummit', S.kapil, 17.3, 30], ['Phoenix Centaurus', 'centaurus', S.cosmos, 17, 40], ['Phoenix Aquila', 'aquila', S.aquila, 16.8, 30], ['Phoenix Primea', 'primea', S.ramky, 17.5, 40], ['Phoenix Business Hub', 'bizhub', S.bsr, 16.7, 40], ['Phoenix 285', 'p285', S.p285, 16.2, 20],
  ['Ramky Selenium', 'ramky', S.ramky, 17.3, 40], ['Brigade Towers', 'brigade', S.ramky, 17.6, 40], ['One West by Terminus', 'onewest', S.apollo, 17, 30], ['AVK Sri Harsha Icon', 'avk', S.apollo, 17.6, 60], ['Elegans Emperia', 'elegans', S.elegans, 17.4, 40], ['Ace Tech Park', 'acetech', S.apollo, 17.2, 20], ['One Golden Mile', 'goldenmile', S.goldenmile, 17.2, 30], ['Mahaveer Gateway', 'mahaveer', S.elegans, 17.2, -30],
  ['Divyasree', 'divyasree', S.divyasree, 17.5, 30], ['SAS iTower', 'itower', S.itower, 16.4, 40], ['West Wave by PVR', 'wave', S.westwave, 17, 20],
  ['Apollo Hospitals', 'apollo', S.apollo, 17.5, 160], ['Lemon Tree Premier', 'lemon', S.irdai, 17.7, -60], ['Fairfield by Marriott', 'fairfield', S.golfedge, 17.3, 160], ['IRDAI', 'irdai', S.irdai, 17.5, 30], ['Institute of Insurance and Risk Management', 'iirm', S.irdai, 17.4, 40], ['Telangana Fire Services', 'fire', S.irdai, 17.4, 40],
  ['The Shri Ram Universal School', 'shriram', S.westwave, 17.8, 20], ['The Gaudium School', 'gaudium', S.kavuri, 17.8, 30], ['Indian School of Business', 'isb', S.isb, 16.4, 20], ['Sri Ranganathaswamy Temple', 'temple', S.bsr, 18, -60]];
