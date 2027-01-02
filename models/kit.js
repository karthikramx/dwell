// Shared helpers for the detailed building models.
export function rng(seed) { return () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646; }

// Set by index.html on phones, for trees with fewer faces.
export const LITE = { on: false };
export const leafDetail = () => LITE.on ? 0 : 1;

// A list of numbers that grows in a typed array: a city has tens of millions of them, too many for plain arrays.
class Numbers {
  constructor(Type) { this.a = new Type(256); this.length = 0; }
  room(n) { // makes space for n more and says where they go
    const at = this.length, need = at + n; this.length = need;
    if (need > this.a.length) { const a = new this.a.constructor(Math.max(need, this.a.length * 2)); a.set(this.a.subarray(0, at)); this.a = a; }
    return at;
  }
  push(...v) { const at = this.room(v.length); this.a.set(v, at); }
  get used() { return this.a.slice(0, this.length); }
}
class Normals extends Numbers { // directions, kept as whole numbers up to 127, with a fourth one so that each takes four bytes
  constructor() { super(Int8Array); }
  push(...v) { for (let i = 0; i < v.length; i += 3) this.put(this.room(4), v[i], v[i + 1], v[i + 2]); }
  put(k, x, y, z) { const { a } = this; a[k] = Math.round(x * 127); a[k + 1] = Math.round(y * 127); a[k + 2] = Math.round(z * 127); }
}

// Collects boxes, quads and other geometry into one mesh per material.
// `thin` holds the smaller side, in metres, of the box face that each triangle belongs to, or Infinity: layer.js leaves thin ones out from afar.
export class Batch {
  constructor(THREE, mats, name) { this.T = THREE; this.m = mats; this.name = name; this.d = {}; this.width = Infinity; }
  buf(mat) { return this.d[mat] ??= { p: new Numbers(Float32Array), n: new Normals(), u: new Numbers(Float32Array), i: new Numbers(Uint32Array), thin: new Numbers(Float32Array) }; }
  quad(mat, a, b, c, d, n, uv) { // a,b,c,d run counter-clockwise seen from the normal side
    const g = this.buf(mat), k = g.p.length / 3, at = g.p.room(12), p = g.p.a, m = g.n.room(16), w = g.u.room(8), u = g.u.a, e = g.i.room(6), i = g.i.a, t = g.thin.room(2);
    p[at] = a[0]; p[at + 1] = a[1]; p[at + 2] = a[2]; p[at + 3] = b[0]; p[at + 4] = b[1]; p[at + 5] = b[2];
    p[at + 6] = c[0]; p[at + 7] = c[1]; p[at + 8] = c[2]; p[at + 9] = d[0]; p[at + 10] = d[1]; p[at + 11] = d[2];
    for (let j = 0; j < 16; j += 4) g.n.put(m + j, n[0], n[1], n[2]);
    const u0 = uv ? uv[0] : 0, v0 = uv ? uv[1] : 0, u1 = uv ? uv[2] : 1, v1 = uv ? uv[3] : 1;
    u[w] = u0; u[w + 1] = v0; u[w + 2] = u1; u[w + 3] = v0; u[w + 4] = u1; u[w + 5] = v1; u[w + 6] = u0; u[w + 7] = v1;
    i[e] = k; i[e + 1] = k + 1; i[e + 2] = k + 2; i[e + 3] = k; i[e + 4] = k + 2; i[e + 5] = k + 3;
    g.thin.a[t] = g.thin.a[t + 1] = this.width;
  }
  box(mat, x0, x1, y0, y1, z0, z1, bottom = true) {
    if (x0 > x1) [x0, x1] = [x1, x0]; if (z0 > z1) [z0, z1] = [z1, z0];
    const w = x1 - x0, h = Math.abs(y1 - y0), d = z1 - z0;
    this.width = Math.min(w, h);
    this.quad(mat, [x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], [0, 0, 1]);
    this.quad(mat, [x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], [0, 0, -1]);
    this.width = Math.min(d, h);
    this.quad(mat, [x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [1, 0, 0]);
    this.quad(mat, [x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], [-1, 0, 0]);
    this.width = Math.min(w, d);
    this.quad(mat, [x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], [0, 1, 0]);
    if (bottom) this.quad(mat, [x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], [0, -1, 0]);
    this.width = Infinity;
  }
  add(mat, geo, matrix) {
    const g = this.buf(mat), k = g.p.length / 3; if (matrix) geo.applyMatrix4(matrix);
    const P = geo.attributes.position, q = geo.attributes.normal, U = geo.attributes.uv, n = P.count, at = g.p.room(n * 3), m = g.n.room(n * 4), w = g.u.room(n * 2);
    for (let i = 0; i < n; i++) {
      g.p.a[at + i * 3] = P.getX(i); g.p.a[at + i * 3 + 1] = P.getY(i); g.p.a[at + i * 3 + 2] = P.getZ(i); g.n.put(m + i * 4, q.getX(i), q.getY(i), q.getZ(i));
      if (U) { g.u.a[w + i * 2] = U.getX(i); g.u.a[w + i * 2 + 1] = U.getY(i); }
    }
    const index = geo.index?.array, count = index ? index.length : n, e = g.i.room(count); for (let i = 0; i < count; i++) g.i.a[e + i] = k + (index ? index[i] : i);
    const t = g.thin.room(count / 3); g.thin.a.fill(Infinity, t, g.thin.length);
  }
  flat(mat, pts, y, holes = []) { // horizontal polygon
    const T = this.T, V = a => a.map(([x, z]) => new T.Vector2(x, -z)), s = new T.Shape(V(pts));
    s.holes = holes.map(h => new T.Path(V(h)));
    this.add(mat, new T.ShapeGeometry(s, 8), new T.Matrix4().makeRotationX(-Math.PI / 2).setPosition(0, y, 0));
  }
  build() {
    const T = this.T, grp = new T.Group(); grp.name = this.name;
    for (const [k, g] of Object.entries(this.d)) {
      const b = new T.BufferGeometry(), A = attribute(T), m = this.m[k];
      b.setAttribute('position', new A(g.p.used, 3)); b.setAttribute('normal', new A(g.n.used, 4, true));
      if (m.map) b.setAttribute('uv', new A(g.u.used, 2));
      b.setIndex(new A(g.i.used, 1)); b.userData.thin = g.thin; b.computeBoundingSphere(); this.d[k] = null; freeAfterUpload(b);
      const mesh = new T.Mesh(b, m); mesh.name = `${this.name}_${k}`;
      mesh.castShadow = !['clear', 'sign', 'clubSign', 'lawn', 'soil', 'asphalt', 'drive', 'mark'].includes(k); mesh.receiveShadow = true; grp.add(mesh);
    }
    return grp;
  }
}
export const attribute = T => Object.getPrototypeOf(T.Float32BufferAttribute); // the cut-down three.js does not export BufferAttribute itself
// The graphics card has its own copy once a mesh is drawn, so the one in main memory can go.
export function freeAfterUpload(geometry) { for (const a of [...Object.values(geometry.attributes), geometry.index]) a.onUpload(function () { this.array = new this.array.constructor(0); }); }

// Placing and drawing groups of buildings.
export const rad = Math.PI / 180;
export const turned = ({ at, turn = 0 }) => { const c = Math.cos(turn * rad), s = Math.sin(turn * rad); return (x, z) => [at[0] + x * c - z * s, at[1] + x * s + z * c]; };
export const corners = ([x0, z0, x1, z1]) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
export const COMPASS = ['north', 'north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west'];
export const compass = bearing => COMPASS[Math.round(((bearing % 360) + 360) % 360 / 45) % 8];

export const SIDES = [['x', 1, 0], ['z', 1, 90], ['x', -1, 180], ['z', -1, 270]]; // axis, sign, degrees from the block's +X

export const box = (place, w, d) => corners([-w / 2, -d / 2, w / 2, d / 2]).map(([x, z]) => turned(place)(x, z));

export class Placed extends Batch { // a Batch that can turn and move what is added to it
  at(place) { const { at: [x, z], turn = 0 } = place ?? { at: [0, 0] }; this.c = Math.cos(turn * rad); this.s = Math.sin(turn * rad); this.x = x; this.z = z; return this; }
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

// Floor slabs round a rectangle, all the way up. out(i) gives how far the slab of floor i sticks out on [-X, +X, -Z, +Z].
export function slabs(b, mat, [x0, z0, x1, z1], from, to, y0, step, thick, out) {
  for (let i = from; i <= to; i++) { const [a, c, d, e] = out(i), y = y0 + i * step; b.box(mat, x0 - a, x1 + c, y - thick, y, z0 - d, z1 + e); }
}
export const flush = v => () => [v, v, v, v];
// Bare concrete: slabs, dark openings and columns
export function shell(b, r, y0, floors, step, lobby = 0) {
  const top = y0 + lobby + floors * step;
  b.box('rawDark', r[0] + 0.9, r[2] - 0.9, y0, top - 0.3, r[1] + 0.9, r[3] - 0.9);
  slabs(b, 'raw', r, 0, floors, y0 + lobby, step, 0.45, flush(0.2));
  for (const s of SIDES) { const l = s[0] === 'x' ? r[3] - r[1] : r[2] - r[0], n = Math.max(2, Math.round(l / 5)); for (let k = 0; k <= n; k++) { const w = 0.9 / l, t = k / n * (1 - w); b.against('raw', r, s, t, t + w, -0.9, 0, y0, top); } }
}
export function crane(b, x, z, h, reach) {
  b.box('crane', x - 0.8, x + 0.8, 0, h, z - 0.8, z + 0.8); b.box('crane', x - 14, x + reach, h - 1.6, h - 0.6, z - 0.6, z + 0.6); b.box('raw', x - 14, x - 10, h - 4, h - 1.6, z - 1.2, z + 1.2);
}

// Plain neighbours: glass with a light band at every floor
export function banded(b, place, w, d, h, floors, body, band) {
  const r = [-w / 2, -d / 2, w / 2, d / 2]; b.at(place); b.box(body, r[0], r[2], 0, h, r[1], r[3]); slabs(b, band, r, 1, floors, 0, h / floors, h / floors * 0.36, flush(0.4)); b.box(band, r[0], r[2], h, h + 0.8, r[1], r[3]);
}

export function trees(b, spots) {
  const T = b.T, r = rng(19);
  for (const [x, z, h] of spots) {
    b.add('trunk', new T.CylinderGeometry(0.15, 0.25, h * 0.5, 5), new T.Matrix4().makeTranslation(x, h * 0.25, z));
    for (let i = 0; i < 2; i++) b.add(r() < 0.5 ? 'leafA' : 'leafB', new T.IcosahedronGeometry(h * (0.24 + r() * 0.1), leafDetail()), new T.Matrix4().makeTranslation(x + (r() - 0.5) * h * 0.3, h * (0.6 + i * 0.14), z + (r() - 0.5) * h * 0.3));
  }
}

// A light stand-in for a whole model: its blocks with a pattern of windows, one floor high and four metres wide.
let windows = null;
export function buildBlocks(THREE, parts) {
  if (!windows) {
    const c = Object.assign(document.createElement('canvas'), { width: 32, height: 32 }), g = c.getContext('2d');
    g.fillStyle = '#e9e4d9'; g.fillRect(0, 0, 32, 32); g.fillStyle = '#7f909b'; g.fillRect(5, 7, 22, 16);
    windows = new THREE.CanvasTexture(c); windows.colorSpace = THREE.SRGBColorSpace; windows.wrapS = windows.wrapT = THREE.RepeatWrapping; windows.userData.shared = true;
  }
  const materials = { block: new THREE.MeshStandardMaterial({ name: 'block', map: windows }), lid: new THREE.MeshStandardMaterial({ name: 'lid', color: '#d8d2c6' }) }, b = new Batch(THREE, materials, 'blocks');
  for (const { ring, h, base = 0 } of parts) {
    if (h - base < 0.1) continue;
    const turn = Math.sign(ring.reduce((s, [x, z], i) => { const [u, v] = ring[(i + 1) % ring.length]; return s + x * v - u * z; }, 0));
    ring.forEach(([x, z], i) => {
      const [u, v] = ring[(i + 1) % ring.length], l = Math.hypot(u - x, v - z); if (l < 0.01) return;
      const q = [[x, base, z], [u, base, v], [u, h, v], [x, h, z]], uv = [0, 0, Math.max(1, Math.round(l / 4)), Math.max(1, Math.round((h - base) / 3.3))];
      b.quad('block', ...turn > 0 ? [q[1], q[0], q[3], q[2]] : q, [(v - z) / l * turn, 0, (x - u) / l * turn], uv);
    });
    b.flat('lid', ring, h);
  }
  return { group: b.build(), materials };
}
