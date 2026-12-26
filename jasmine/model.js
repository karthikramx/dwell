// Approximate 3D model of Vajra's Jasmine County, Financial District, Hyderabad.
// buildJasmineCounty(THREE) returns { group, stacks, site }.
//
// Local axes, in metres: +X points to bearing 209.6 (SSW), +Z to bearing 299.6 (WNW, the main road), +Y is up.
// Plan positions were read off the published layout plan, as pixels of a 1211 px wide copy (0.25 m per pixel).

export const SITE = { lat: 17.41391, lon: 78.34428, bearingX: 209.6, bearingZ: 299.6, levels: 15, floorHeight: 3.1 };

const FH = SITE.floorHeight, N = SITE.levels, H = FH * N;
const X = px => (px - 503) * 0.25, Z = py => (py - 445) * 0.25;

// Flat stacks: [block, flat number, x0, y0, x1, y1 in plan pixels, saleable sq ft, outward style per side]
// Sides: N = -X, S = +X, W = +Z (road), E = -Z.
const STACKS = [
  ['B', 1, 222, 388, 267, 435, 1800, { N: 'side', W: 'plain' }],
  ['B', 2, 222, 335, 267, 380, 1865, { E: 'corner', N: 'corner' }],
  ['B', 3, 277, 340, 319, 380, 1545, { E: 'mid' }],
  ['B', 4, 328, 335, 373, 380, 1865, { E: 'corner', S: 'side' }],
  ['B', 5, 335, 388, 378, 435, 1730, { S: 'corner', W: 'plain' }],
  ['A', 1, 335, 460, 378, 507, 1730, { S: 'corner', E: 'plain' }],
  ['A', 2, 328, 515, 373, 560, 1865, { W: 'corner', S: 'side' }],
  ['A', 3, 277, 515, 319, 555, 1545, { W: 'mid' }],
  ['A', 4, 222, 515, 267, 560, 1865, { W: 'corner', N: 'corner' }],
  ['A', 5, 222, 460, 267, 507, 1800, { N: 'side', E: 'plain' }],
  ['C', 1, 423, 374, 468, 425, 2075, { N: 'side', W: 'corner' }],
  ['C', 2, 423, 310, 468, 362, 2075, { N: 'corner', E: 'corner' }],
  ['C', 3, 478, 386, 523, 436, 1890, { W: 'mid' }],
  ['C', 4, 478, 305, 523, 352, 1890, { E: 'mid' }],
  ['C', 5, 533, 310, 580, 362, 2075, { S: 'corner', E: 'corner' }],
  ['C', 6, 533, 374, 580, 425, 2075, { S: 'side', W: 'corner' }],
  ['D', 1, 626, 388, 670, 435, 1730, { N: 'corner', W: 'plain' }],
  ['D', 2, 631, 335, 675, 380, 1865, { E: 'corner', N: 'side' }],
  ['D', 3, 685, 340, 727, 380, 1545, { E: 'mid' }],
  ['D', 4, 737, 335, 781, 380, 1865, { E: 'corner', S: 'corner' }],
  ['D', 5, 737, 388, 785, 432, 1850, { S: 'side', W: 'plain' }],
  ['E', 1, 737, 463, 785, 507, 1850, { S: 'side', E: 'plain' }],
  ['E', 2, 737, 515, 781, 560, 1865, { W: 'corner', S: 'corner' }],
  ['E', 3, 685, 515, 727, 555, 1545, { W: 'mid' }],
  ['E', 4, 631, 515, 675, 560, 1865, { W: 'corner', N: 'side' }],
  ['E', 5, 626, 460, 670, 507, 1730, { N: 'corner', E: 'plain' }],
];

const CORES = [ // block, core box, corridor box
  ['B', [278, 388, 325, 414], [240, 379, 352, 389]],
  ['A', [278, 481, 325, 507], [240, 506, 352, 516]],
  ['C', [476, 352, 526, 387], [438, 361, 562, 375]],
  ['D', [680, 388, 727, 414], [648, 379, 758, 389]],
  ['E', [680, 481, 727, 507], [648, 506, 758, 516]],
];

// The same buildings as plain boxes in model metres, for clicks and for shadow sums. The flats keep their block, number and size.
export const BOXES = [
  ...STACKS.map(([block, no, x0, y0, x1, y1, sqft, sides]) => ({ x0: X(x0), x1: X(x1), z0: Z(y0), z1: Z(y1), h: H, block, no, sqft, outward: Object.keys(sides).filter(s => sides[s] !== 'plain') })),
  ...CORES.flatMap(([, c, w]) => [{ x0: X(c[0]), x1: X(c[2]), z0: Z(c[1]), z1: Z(c[3]), h: H + 6 }, { x0: X(w[0]), x1: X(w[2]), z0: Z(w[1]), z1: Z(w[3]), h: H }]),
  { x0: X(496), x1: X(579), z0: Z(483), z1: Z(568), h: 14.2 }, { x0: 8.2, x1: X(579) + 0.3, z0: Z(536), z1: Z(568) + 0.3, h: 19 },
];

function rng(seed) { return () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646; }

function makeMaterials(THREE) {
  const canvas = (w, h, draw) => {
    const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
  };
  const rail = canvas(128, 128, (g, w, h) => {
    g.clearRect(0, 0, w, h); g.fillStyle = '#eef0ee';
    g.fillRect(0, 0, w, 14); g.fillRect(0, h - 16, w, 10);
    for (let i = 0; i < 4; i++) g.fillRect(i * 32 + 10, 0, 11, h);
  });
  rail.wrapS = THREE.RepeatWrapping;
  // Perforated screen strips between the balconies
  const jaali = canvas(128, 256, (g, w, h) => {
    g.fillStyle = '#e9e6de'; g.fillRect(0, 0, w, h); g.fillStyle = '#4a4744';
    const r = rng(7);
    for (let y = 0; y < 12; y++) for (let x = 0; x < 3; x++) g.fillRect(6 + x * 41 + r() * 6, 5 + y * 21.2, 22 + r() * 10, 11);
  });
  jaali.wrapS = jaali.wrapT = THREE.RepeatWrapping;
  const petals = (g, x, y, s) => {
    g.save(); g.translate(x, y); g.scale(s, s); g.fillStyle = '#f0a51e';
    for (const [a, l, w] of [[-1.9, 60, 22], [-2.6, 52, 18], [2.7, 42, 16]]) {
      g.save(); g.rotate(a); g.beginPath(); g.ellipse(l * 0.55, 0, l * 0.55, w * 0.6, 0, 0, 7); g.fill(); g.restore();
    }
    g.restore();
  };
  const sign = canvas(1024, 384, (g, w, h) => {
    g.clearRect(0, 0, w, h); petals(g, 250, 250, 3); g.fillStyle = '#fff';
    g.font = '600 54px Georgia,serif'; g.fillText("VAJRA'S", 330, 130);
    g.font = 'italic 600 170px Georgia,serif'; g.fillText('Jasmine', 300, 265);
    g.font = 'italic 64px Georgia,serif'; g.fillText('County', 660, 345);
  });
  const clubSign = canvas(512, 128, (g, w, h) => {
    g.clearRect(0, 0, w, h); g.fillStyle = '#d98a12'; g.font = '700 88px Georgia,serif'; g.textBaseline = 'middle'; g.fillText('Club Vajra', 24, 66);
  });
  const M = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.85, metalness: 0, ...o });
  const DS = THREE.DoubleSide;
  const m = {
    white: M('#f0ede6'), cream: M('#e6dcb8'), tan: M('#cfa27c'), shade: M('#d9d5cc'), slab: M('#e4e1da'), brown: M('#8a5a3c'),
    concrete: M('#b9b6af'), post: M('#a7a6a3'),
    glass: M('#566b78', { roughness: 0.25, metalness: 0.2 }), lit: M('#5f6a70', { roughness: 0.3, emissive: '#ffc774', emissiveIntensity: 0 }),
    rail: M('#ffffff', { map: rail, transparent: true, alphaTest: 0.05, depthWrite: false, side: DS }), jaali: M('#ffffff', { map: jaali }),
    solar: M('#2c3d5c', { roughness: 0.35, metalness: 0.3 }), steel: M('#5b5a58', { roughness: 0.5, metalness: 0.4 }),
    stone: M('#8f8b85'), wood: M('#4b3a30'), deck: M('#9a6a48'), blueGlass: M('#1f5f86', { roughness: 0.15, metalness: 0.35 }),
    clear: M('#cfe6e6', { transparent: true, opacity: 0.35, roughness: 0.1, side: DS, depthWrite: false }),
    water: M('#2fa9c9', { roughness: 0.12, metalness: 0.1 }), sand: M('#d8c49a'), dark: M('#3b3c3f'),
    lawn: M('#86a85c'), hedge: M('#4d7a35'), soil: M('#87996a'), drive: M('#b5aea3'), paver: M('#cdc6b8'), asphalt: M('#77787b'), mark: M('#e9e7df'), kerb: M('#c9c6bf'),
    courtBlue: M('#3f6f95'), courtRed: M('#b0543f'), play: M('#3c9a62'), temple: M('#c8553d'),
    leafA: M('#4f7f35', { flatShading: true }), leafB: M('#6b9440', { flatShading: true }), leafC: M('#3c6a34', { flatShading: true }), palm: M('#5b8d3c', { side: DS }), trunk: M('#6d5644'),
    sign: M('#ffffff', { map: sign, transparent: true, alphaTest: 0.1, emissive: '#ffffff', emissiveMap: sign, emissiveIntensity: 0.15 }),
    clubSign: M('#ffffff', { map: clubSign, transparent: true, alphaTest: 0.1 }),
  };
  for (const k in m) m[k].name = k;
  return m;
}

// Collects boxes, quads and other geometry into one mesh per material.
class Batch {
  constructor(THREE, mats, name) { this.T = THREE; this.m = mats; this.name = name; this.d = {}; }
  buf(mat) { return this.d[mat] ??= { p: [], n: [], u: [], i: [] }; }
  quad(mat, a, b, c, d, n, uv = [0, 0, 1, 1]) { // a,b,c,d run counter-clockwise seen from the normal side
    const g = this.buf(mat), k = g.p.length / 3;
    g.p.push(...a, ...b, ...c, ...d); g.n.push(...n, ...n, ...n, ...n);
    g.u.push(uv[0], uv[1], uv[2], uv[1], uv[2], uv[3], uv[0], uv[3]); g.i.push(k, k + 1, k + 2, k, k + 2, k + 3);
  }
  box(mat, x0, x1, y0, y1, z0, z1, bottom = true) {
    if (x0 > x1) [x0, x1] = [x1, x0]; if (z0 > z1) [z0, z1] = [z1, z0];
    this.quad(mat, [x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], [0, 0, 1]);
    this.quad(mat, [x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], [0, 0, -1]);
    this.quad(mat, [x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [1, 0, 0]);
    this.quad(mat, [x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], [-1, 0, 0]);
    this.quad(mat, [x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], [0, 1, 0]);
    if (bottom) this.quad(mat, [x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], [0, -1, 0]);
  }
  add(mat, geo, matrix) {
    const g = this.buf(mat), k = g.p.length / 3; if (matrix) geo.applyMatrix4(matrix);
    const P = geo.attributes.position, q = geo.attributes.normal, U = geo.attributes.uv;
    for (let i = 0; i < P.count; i++) { g.p.push(P.getX(i), P.getY(i), P.getZ(i)); g.n.push(q.getX(i), q.getY(i), q.getZ(i)); g.u.push(U ? U.getX(i) : 0, U ? U.getY(i) : 0); }
    if (geo.index) for (const i of geo.index.array) g.i.push(k + i); else for (let i = 0; i < P.count; i++) g.i.push(k + i);
  }
  flat(mat, pts, y, holes = []) { // horizontal polygon
    const T = this.T, V = a => a.map(([x, z]) => new T.Vector2(x, -z)), s = new T.Shape(V(pts));
    s.holes = holes.map(h => new T.Path(V(h)));
    this.add(mat, new T.ShapeGeometry(s, 8), new T.Matrix4().makeRotationX(-Math.PI / 2).setPosition(0, y, 0));
  }
  build() {
    const T = this.T, grp = new T.Group(); grp.name = this.name;
    for (const [k, g] of Object.entries(this.d)) {
      const b = new T.BufferGeometry();
      b.setAttribute('position', new T.Float32BufferAttribute(g.p, 3)); b.setAttribute('normal', new T.Float32BufferAttribute(g.n, 3));
      if (this.m[k].map) b.setAttribute('uv', new T.Float32BufferAttribute(g.u, 2));
      b.setIndex(g.i); const mesh = new T.Mesh(b, this.m[k]); mesh.name = `${this.name}_${k}`;
      mesh.castShadow = !['clear', 'sign', 'clubSign', 'lawn', 'soil', 'asphalt', 'drive', 'mark'].includes(k); mesh.receiveShadow = true; grp.add(mesh);
    }
    return grp;
  }
}

// One side of a box: u runs along the face, n points outward from it.
class Face {
  constructor(batch, side, r) {
    this.b = batch; this.side = side; this.alongX = side === 'W' || side === 'E';
    [this.u0, this.u1] = this.alongX ? [r.x0, r.x1] : [r.z0, r.z1];
    this.o = { W: r.z1, E: r.z0, S: r.x1, N: r.x0 }[side]; this.s = side === 'W' || side === 'S' ? 1 : -1; this.w = this.u1 - this.u0;
  }
  u(t) { return this.u0 + t * this.w; }
  box(mat, u0, u1, y0, y1, n0, n1) {
    const a = this.o + this.s * n0, b = this.o + this.s * n1;
    this.alongX ? this.b.box(mat, u0, u1, y0, y1, a, b) : this.b.box(mat, a, b, y0, y1, u0, u1);
  }
  pt(u, y, n) { const k = this.o + this.s * n; return this.alongX ? [u, y, k] : [k, y, u]; }
  quad(mat, u0, u1, y0, y1, n, uv) {
    const nn = this.alongX ? [0, 0, this.s] : [this.s, 0, 0];
    const a = this.pt(u0, y0, n), b = this.pt(u1, y0, n), c = this.pt(u1, y1, n), d = this.pt(u0, y1, n);
    this.side === 'W' || this.side === 'N' ? this.b.quad(mat, a, b, c, d, nn, uv) : this.b.quad(mat, b, a, d, c, nn, uv);
  }
  cheek(u, y0, y1, n0, n1) { // railing return at the end of a balcony
    const nn = this.alongX ? [1, 0, 0] : [0, 0, 1];
    this.b.quad('rail', this.pt(u, y0, n0), this.pt(u, y0, n1), this.pt(u, y1, n1), this.pt(u, y1, n0), nn, [0, 0, Math.abs(n1 - n0) / 0.6, 1]);
  }
}

function buildTowers(THREE, mats) {
  const batches = {}, stacks = [], rand = rng(4217);
  for (const k of 'ABCDE') batches[k] = new Batch(THREE, mats, `Block_${k}`);
  const pane = (f, u0, u1, y0, y1, n = 0.03) => {
    f.quad('white', u0 - 0.09, u1 + 0.09, y0 - 0.09, y1 + 0.09, n); f.quad(rand() < 0.4 ? 'lit' : 'glass', u0, u1, y0, y1, n + 0.03);
  };
  const balcony = (f, u0, u1, y, d, base = 0) => {
    f.box('slab', u0, u1, y - 0.18, y + 0.04, base, d);
    f.quad('rail', u0, u1, y + 0.04, y + 1.12, d - 0.05, [0, 0, Math.abs(u1 - u0) / 0.6, 1]);
    f.cheek(u0 + 0.05, y + 0.04, y + 1.12, base, d - 0.05); f.cheek(u1 - 0.05, y + 0.04, y + 1.12, base, d - 0.05);
    const c = (u0 + u1) / 2, w = Math.min(2.4, (u1 - u0) * 0.66) / 2; pane(f, c - w, c + w, y + 0.06, y + 2.25, base + 0.03);
  };
  const STYLES = {
    // Beige centre stack with a white two-bay box projecting around the top four floors
    mid(f) {
      const D = 1.5, top = N - 4, a = f.u(0.3), b = f.u(0.74);
      f.quad('cream', f.u0, f.u1, 0, top * FH, 0.02);
      for (let i = 1; i < N; i++) {
        const y = i * FH;
        if (i < top) { balcony(f, a, b, y, D); pane(f, f.u(0.13), f.u(0.13) + 0.55, y + 0.9, y + 2.2); pane(f, f.u(0.82), f.u(0.82) + 1.1, y + 0.9, y + 2.2); }
        else { balcony(f, f.u0 + 0.4, f.u(0.5), y, D); balcony(f, f.u(0.5), f.u1 - 0.4, y, D); }
      }
      const P = D + 0.35, y0 = top * FH - 0.45, y1 = H + 2.9;
      f.box('white', f.u0 - 0.1, f.u0 + 0.4, y0, y1, 0, P); f.box('white', f.u1 - 0.4, f.u1 + 0.1, y0, y1, 0, P);
      f.box('white', f.u0 - 0.1, f.u1 + 0.1, y0, y0 + 0.5, 0, P); f.box('white', f.u0 - 0.1, f.u1 + 0.1, y1 - 0.45, y1, 0, P);
      f.box('white', f.u0, f.u1, H - 0.2, H + 0.15, 0, P); f.box('post', f.u(0.5) - 0.1, f.u(0.5) + 0.1, y0, y1, D - 0.1, D + 0.12);
      f.box('post', a, a + 0.18, FH, y0, D - 0.12, D + 0.06);
      pane(f, f.u(0.3), f.u(0.7), 0.5, 2.5);
    },
    // Two balcony bays either side of a perforated screen, wrapped by offset white frames
    corner(f) {
      const D = 1.5, a = f.u(0.4), b = f.u(0.57), split = N - 6, up = N - 4;
      f.quad('tan', b, f.u1, split * FH, H, 0.02);
      f.box('white', a, a + 0.25, 0, H, 0, D); f.box('white', b - 0.25, b, 0, H, 0, D);
      f.box('white', a, b, 0, H + 2.6, 0, D + 0.05);
      f.quad('jaali', a + 0.18, b - 0.18, 1, H + 2.2, D + 0.09, [0, 0, 1, (H + 1.2) / 3.1]);
      for (let i = 1; i < N; i++) { balcony(f, f.u0 + 0.3, a, i * FH, D); balcony(f, b, f.u1 - 0.3, i * FH, D); }
      const P = D + 0.35, frame = (u0, u1, y0, y1) => {
        f.box('white', u0, u0 + 0.35, y0, y1, 0, P); f.box('white', u1 - 0.35, u1, y0, y1, 0, P);
        f.box('white', u0, u1, y0, y0 + 0.4, 0, P); f.box('white', u0, u1, y1 - 0.4, y1, 0, P);
      };
      frame(f.u0 - 0.1, a + 0.2, up * FH - 0.3, H + 0.3); frame(f.u0 + 0.1, f.u1 - 0.05, FH - 0.3, split * FH);
      f.box('post', f.u1 - 0.5, f.u1 - 0.3, split * FH, H + 2.6, D - 0.15, D + 0.05);
      f.box('post', f.u(0.2) - 0.09, f.u(0.2) + 0.09, FH, H, D - 0.14, D + 0.02);
      pane(f, f.u(0.1), f.u(0.32), 0.4, 2.5); pane(f, f.u(0.66), f.u(0.9), 0.4, 2.5);
    },
    // Flank: small windows, a balcony column and a tan strip with bedroom windows
    side(f) {
      const D = 1.3, a = f.u(0.28), b = f.u(0.62), c = f.u(0.9);
      f.quad('tan', b, c, 0, H, 0.02);
      for (let i = 0; i < N; i++) {
        const y = i * FH; if (i) balcony(f, a, b, y, D); else pane(f, a + 0.6, b - 0.6, 0.4, 2.5);
        pane(f, f.u(0.12), f.u(0.12) + 0.55, y + 0.9, y + 2.2); pane(f, b + 0.55, c - 0.55, y + 0.85, y + 2.25);
      }
      f.box('post', b - 0.24, b - 0.06, FH, H, D - 0.14, D + 0.02);
    },
    plain(f) {
      for (let i = 0; i < N; i++) for (const t of [0.22, 0.62]) pane(f, f.u(t), f.u(t) + (t < 0.5 ? 0.7 : 1.3), i * FH + 0.9, i * FH + 2.2);
    },
    blank(f) { for (let i = 0; i < N; i++) pane(f, f.u(0.45), f.u(0.45) + 0.6, i * FH + 1.2, i * FH + 2.1); },
  };
  for (const [block, no, px0, py0, px1, py1, sqft, sides] of STACKS) {
    const b = batches[block], full = { x0: X(px0), x1: X(px1), z0: Z(py0), z1: Z(py1) }, r = { ...full };
    // Projecting balconies are part of the plan outline, so pull the wall line in behind them
    const inset = { corner: 1.4, mid: 1.4, side: 1.2, plain: 0, blank: 0 };
    if (sides.N) r.x0 += inset[sides.N]; if (sides.S) r.x1 -= inset[sides.S]; if (sides.E) r.z0 += inset[sides.E]; if (sides.W) r.z1 -= inset[sides.W];
    b.box('white', r.x0, r.x1, 0, H, r.z0, r.z1, false);
    for (const s of 'NSEW') STYLES[sides[s] ?? 'blank'](new Face(b, s, r));
    for (const s of 'NSEW') { // parapet, plus the tan roof canopy on the show sides
      const f = new Face(b, s, r); f.box('white', f.u0, f.u1, H, H + 1.1, -0.2, 0);
      if (sides[s] === 'corner') {
        f.box('tan', f.u0, f.u1, H + 2.6, H + 2.95, -1.4, 1.7);
        for (const u of [f.u0 + 0.1, f.u1 - 0.3]) f.box('white', u, u + 0.2, H + 1, H + 2.6, -0.2, 0);
      }
    }
    // Roof-top solar, tilted to the south
    const tilt = 0.18, pw = 1.9;
    for (let x = r.x0 + 1.8; x + pw < r.x1 - 1.2; x += 2.25) {
      const y = H + 2, h = pw * tilt, z0 = r.z0 + 1.2, z1 = r.z1 - 1.2, n = Math.hypot(1, tilt);
      b.quad('solar', [x, y + h, z1], [x + pw, y, z1], [x + pw, y, z0], [x, y + h, z0], [tilt / n, 1 / n, 0]);
      b.quad('post', [x, y + h - 0.04, z0], [x + pw, y - 0.04, z0], [x + pw, y - 0.04, z1], [x, y + h - 0.04, z1], [-tilt / n, -1 / n, 0]);
      for (const z of [z0 + 0.3, z1 - 0.3]) b.box('steel', x + 0.9, x + 0.98, H, y + h / 2 - 0.03, z, z + 0.08, false);
    }
    stacks.push({ block, no, sqft, ...full, outward: Object.keys(sides).filter(s => sides[s] !== 'plain') });
  }
  for (const [k, c, w] of CORES) {
    const b = batches[k], [cx0, cz0, cx1, cz1] = [X(c[0]), Z(c[1]), X(c[2]), Z(c[3])], [x0, z0, x1, z1] = [X(w[0]), Z(w[1]), X(w[2]), Z(w[3])];
    b.box('shade', cx0, cx1, 0, H + 3.4, cz0, cz1, false);
    b.box('white', cx0 + 1.2, cx1 - 1.2, H + 3.4, H + 6.2, cz0 + 0.8, cz1 - 0.8); // lift room and tank
    const r = { x0: cx0, x1: cx1, z0: cz0, z1: cz1 };
    for (const s of k === 'C' ? 'EW' : k === 'A' || k === 'E' ? 'E' : 'W') {
      const f = new Face(b, s, r); for (let i = 0; i < N; i++) for (const t of [0.12, 0.76]) pane(f, f.u(t), f.u(t) + 1.3, i * FH + 1, i * FH + 2);
    }
    for (let i = 1; i <= N; i++) { // open corridors
      b.box('slab', x0, x1, i * FH - 0.2, i * FH, z0, z1);
      if (i < N) for (const s of 'NS') { const f = new Face(b, s, { x0, x1, z0, z1 }); f.quad('rail', f.u0, f.u1, i * FH, i * FH + 1.1, 0, [0, 0, f.w / 0.6, 1]); }
    }
  }
  // Steel sky bridges joining A to B and D to E at different levels
  for (const [k, px] of [['B', 303], ['D', 704]]) for (const lv of [3, 6, 9, 12]) {
    const b = batches[k], x0 = X(px) - 1.1, x1 = x0 + 2.2, y = lv * FH, z0 = Z(414), z1 = Z(481), n = 9;
    b.box('steel', x0, x1, y - 0.35, y, z0, z1);
    for (const x of [x0, x1 - 0.1]) {
      b.box('steel', x, x + 0.1, y + 1.2, y + 1.32, z0, z1);
      for (let i = 0; i <= n; i++) { const z = z0 + (z1 - z0) * i / n; b.box('steel', x, x + 0.1, y, y + 1.2, z - 0.05, z + 0.05, false); }
      for (let i = 0; i < n; i++) {
        const s = (z1 - z0) / n, g = new THREE.BoxGeometry(0.07, 0.07, Math.hypot(s, 1.2)); g.rotateX(i % 2 ? Math.atan2(1.2, s) : -Math.atan2(1.2, s));
        b.add('steel', g, new THREE.Matrix4().makeTranslation(x + 0.05, y + 0.6, z0 + (i + 0.5) * s));
      }
    }
  }
  return { groups: Object.values(batches).map(b => b.build()), stacks };
}

function buildClub(THREE, mats) {
  const b = new Batch(THREE, mats, 'Clubhouse'), x0 = X(496), x1 = X(579), z0 = Z(483), z1 = Z(568), R = 14.2;
  const V = a => a.map(p => new THREE.Vector2(...p));
  const panel = (mat, pts, hole, depth, side, at) => {
    const s = new THREE.Shape(V(pts)); if (hole) s.holes.push(new THREE.Path(V(hole)));
    const g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: false }), m = new THREE.Matrix4();
    if (side === 'N') m.makeRotationY(-Math.PI / 2).setPosition(at, 0, 0); else m.makeTranslation(0, 0, at);
    b.add(mat, g, m);
  };
  // Recessed glass ground floor on columns, then the main body
  b.box('stone', x0 + 3.5, x1, 0, 4.2, z0, z1 - 3.5, false);
  const gf = new Face(b, 'W', { x0: x0 + 3.5, x1, z0, z1: z1 - 3.5 }); for (let i = 0; i < 5; i++) gf.quad(i % 2 ? 'lit' : 'blueGlass', gf.u(i / 5) + 0.15, gf.u((i + 1) / 5) - 0.15, 0.3, 3.8, 0.04);
  for (const [x, z] of [[x0 + 0.8, z1 - 0.8], [x0 + 7, z1 - 0.8], [x0 + 0.8, z1 - 8], [x0 + 13, z1 - 0.8]]) b.add('white', new THREE.CylinderGeometry(0.35, 0.35, 4.2, 12), new THREE.Matrix4().makeTranslation(x, 2.1, z));
  b.box('white', x0, x1, 4.2, 4.7, z0, z1); b.box('dark', x0 + 0.8, x1 - 0.6, 4.7, R - 0.4, z0 + 0.5, z1 - 1);
  const wf = new Face(b, 'W', { x0: x0 + 0.8, x1: x1 - 0.6, z0, z1: z1 - 1 }), nf = new Face(b, 'N', { x0: x0 + 0.8, x1, z0: z0 + 0.5, z1: z1 - 1 });
  for (const f of [wf, nf]) for (let i = 0; i < 9; i++) f.quad(i % 3 ? 'blueGlass' : 'lit', f.u(i / 9) + 0.08, f.u((i + 1) / 9) - 0.08, 8.3, 10, 0.04);
  b.box('white', x0, x1, R - 0.4, R, z0, z1);
  // Folded white frames with slanted openings
  panel('white', [[x0 - 0.8, 4.2], [11.4, 4.2], [12.6, 8.5], [x0 - 0.3, 8.5]], [[1.6, 5], [9.3, 5], [10.6, 7.8], [0.6, 7.8]], 1.2, 'W', z1 - 0.6);
  panel('white', [[x0 - 1.4, 9.8], [8.6, 9.8], [6.6, 14.9], [x0 - 0.2, 14.9]], null, 1.2, 'W', z1 - 0.6);
  panel('white', [[z0 + 3, 4.2], [z1 + 0.6, 4.2], [z1 + 0.6, 8.5], [z0 + 6.5, 8.5]], null, 1, 'N', x0 + 0.2);
  panel('white', [[z0 - 0.4, 9.6], [z1 + 0.6, 9.8], [z1 + 0.6, 14.9], [z0 + 2, 14.6]], [[z0 + 1.6, 10.3], [z1 - 1.8, 10.5], [z1 - 0.6, 14], [z0 + 3, 13.8]], 1.6, 'N', x0 + 0.2);
  for (let z = z0 + 2; z < z1 - 1; z += 0.55) b.box('brown', x0 + 0.5, x0 + 0.7, 10, 14, z, z + 0.25);
  b.quad('clear', [x0 - 1, 10.4, z0 + 2], [x0 - 1, 10.4, z1 - 2], [x0 - 1, 11.6, z1 - 2], [x0 - 1, 11.6, z0 + 2], [-1, 0, 0]);
  const s1 = new Face(b, 'W', { x0, x1, z0, z1: z1 + 0.6 }); s1.quad('clubSign', -0.4, 6, 11.4, 13, 0.05);
  const s2 = new Face(b, 'N', { x0: x0 - 0.8, x1, z0, z1 }); s2.quad('sign', z1 - 11, z1 - 3, 4.8, 7.8, 0.05);
  // Stone-clad service tower with a blue glass strip, and white fins
  const tz = Z(536); b.box('stone', 8.2, x1 + 0.3, 0, 19, tz, z1 + 0.3, false);
  const tw = new Face(b, 'W', { x0: 8.2, x1: x1 + 0.3, z0: tz, z1: z1 + 0.3 }), ts = new Face(b, 'S', { x0: 8.2, x1: x1 + 0.3, z0: tz, z1: z1 + 0.3 });
  tw.quad('blueGlass', tw.u(0.5), tw.u(0.85), 1, 17, 0.05); for (let y = 1; y <= 17; y += 2) tw.box('white', tw.u(0.5), tw.u(0.85), y, y + 0.08, 0, 0.12);
  for (const y of [9.5, 13, 16]) ts.quad('glass', ts.u(0.35), ts.u(0.65), y, y + 1.4, 0.04);
  for (let i = 0; i < 6; i++) tw.box('white', 8.6 + i * 0.55, 8.75 + i * 0.55, 8.6, 17.5, 0, 0.7);
  b.box('white', 10, 17, 19, 20.6, tz + 1.5, z1 - 1.5); b.box('concrete', 12, 15, 20.6, 22, tz + 2.5, z1 - 3);
  for (const [f, y] of [[4.7, 5.4], [9.9, 5]]) { b.box('white', x1 - 0.6, x1 + 1.4, f, f + 0.3, z0 + 1, tz - 0.5); b.quad('clear', [x1 + 1.4, f + 0.3, tz - 0.5], [x1 + 1.4, f + 0.3, z0 + 1], [x1 + 1.4, f + 1.4, z0 + 1], [x1 + 1.4, f + 1.4, tz - 0.5], [1, 0, 0]); }
  // Roof deck: pool on the north side, timber deck, party lawn
  b.box('dark', x0 + 0.3, X(523) + 0.4, R, R + 0.35, z0 + 0.3, z1 - 1); b.box('water', x0 + 0.7, X(523), R + 0.1, R + 0.38, z0 + 0.7, z1 - 1.4);
  b.box('deck', X(523) + 0.4, X(545), R, R + 0.15, z0 + 0.3, z1 - 1); b.box('lawn', X(545), x1 - 0.4, R, R + 0.2, z0 + 0.4, tz);
  for (let i = 0; i < 4; i++) b.box('white', X(528), X(528) + 2, R + 0.15, R + 0.5, z0 + 2 + i * 2.6, z0 + 2.8 + i * 2.6);
  const g = (a, c, n) => b.quad('clear', [a[0], R, a[1]], [c[0], R, c[1]], [c[0], R + 1.5, c[1]], [a[0], R + 1.5, a[1]], n);
  g([x1, z0], [x0, z0], [0, 0, -1]); g([x0, z0], [x0, z1], [-1, 0, 0]); g([x1, tz], [x1, z0], [1, 0, 0]);
  return b.build();
}

function buildSite(THREE, mats, roads) {
  const b = new Batch(THREE, mats, 'Site'), P = a => a.map(([x, y]) => [X(x), Z(y)]), r = rng(99);
  const site = P([[118, 300], [185, 268], [500, 236], [815, 208], [843, 606], [170, 606], [165, 470]]);
  const outer = P([[190, 345], [205, 318], [235, 303], [500, 272], [795, 308], [812, 335], [812, 575], [795, 600], [215, 600], [190, 575]]);
  const inner = P([[214, 350], [222, 330], [240, 325], [500, 297], [780, 329], [789, 345], [789, 565], [780, 572], [225, 572], [214, 562]]);
  b.flat('soil', site, 0.02); b.flat('drive', outer, 0.06, [inner]); b.flat('lawn', inner, 0.05);
  // Paving around the towers, garden path and stepping stones
  for (const q of [[272, 415, 332, 480], [674, 415, 733, 480], [388, 318, 414, 560], [590, 318, 616, 560]]) b.box('paver', X(q[0]), X(q[2]), 0.05, 0.1, Z(q[1]), Z(q[3]), false);
  const path = new THREE.CatmullRomCurve3([[330, 440], [380, 424], [430, 438], [480, 446], [512, 470], [560, 462], [600, 452], [650, 446], [690, 450]].map(([x, y]) => new THREE.Vector3(X(x), 0.13, Z(y))));
  for (const p of path.getSpacedPoints(70)) b.add('sand', new THREE.CylinderGeometry(1, 1, 0.08, 10), new THREE.Matrix4().makeTranslation(p.x, p.y, p.z));
  for (const x of [401, 603]) for (let y = 322; y < 556; y += 6) b.box('kerb', X(x) - 1, X(x) + 1, 0.1, 0.15, Z(y), Z(y) + 0.9, false);
  // Roads: divided main road to the west, side road to the north
  const W0 = Z(612), W1 = Z(702);
  if (roads) {
  b.box('asphalt', -230, 230, -0.05, 0.03, W0, W1, false); b.box('kerb', -84, 230, 0.03, 0.2, Z(653), Z(659), false); b.box('hedge', -84, 230, 0.2, 0.9, Z(654.5), Z(657.5), false);
  for (let x = -225; x < 228; x += 9) for (const z of [Z(632), Z(680)]) b.box('mark', x, x + 3.5, 0.03, 0.045, z, z + 0.15, false);
  b.flat('asphalt', P([[150, 612], [78, 612], [30, 300], [30, 60], [100, 60], [112, 300], [150, 440]]), 0.025);
  }
  // Boundary wall, open at the west gate and the north gate
  const wall = (a, c, h = 1.9) => { const [p, q] = P([a, c]), L = Math.hypot(q[0] - p[0], q[1] - p[1]), g = new THREE.BoxGeometry(L, h, 0.25); g.rotateY(-Math.atan2(q[1] - p[1], q[0] - p[0])); b.add('white', g, new THREE.Matrix4().makeTranslation((p[0] + q[0]) / 2, h / 2, (p[1] + q[1]) / 2)); };
  wall([118, 300], [185, 268]); wall([185, 268], [500, 236]); wall([500, 236], [815, 208]); wall([815, 208], [843, 606]); wall([843, 606], [492, 606]); wall([286, 606], [170, 606]); wall([170, 606], [165, 470]);
  // Play area, half court and checkered amphitheatre along the east edge
  b.flat('play', P([[640, 232], [722, 225], [724, 282], [690, 284], [640, 276]]), 0.1);
  for (const [x, y, m, h] of [[655, 250, 'temple', 2.4], [676, 244, 'water', 1.8], [700, 262, 'sand', 1.2], [706, 240, 'courtRed', 2]]) { b.box(m, X(x), X(x) + 2, 0.1, h, Z(y), Z(y) + 1.6); b.box('steel', X(x) + 2, X(x) + 4, h * 0.6, h * 0.6 + 0.12, Z(y) + 0.6, Z(y) + 0.9); }
  b.box('courtBlue', X(727), X(772), 0.05, 0.12, Z(224), Z(288), false); b.box('courtRed', X(740), X(759), 0.12, 0.14, Z(224), Z(246), false);
  for (const q of [[729, 226, 770, 227], [729, 285, 770, 286], [729, 226, 730, 286], [769, 226, 770, 286], [740, 246, 759, 247]]) b.box('mark', X(q[0]), X(q[2]), 0.12, 0.15, Z(q[1]), Z(q[3]), false);
  b.box('steel', X(749), X(749) + 0.15, 0, 3.6, Z(223), Z(223) + 0.15); b.box('white', X(749) - 0.9, X(749) + 1, 2.8, 3.9, Z(225), Z(225) + 0.08);
  for (let i = 0; i < 6; i++) for (let j = 0; j < 12; j++) b.box((i + j) % 2 ? 'stone' : 'white', X(774) + i * 1, X(774) + i * 1 + 1, 0.05, 0.13, Z(230) + j * 1.15, Z(230) + (j + 1) * 1.15, false);
  for (let i = 0; i < 4; i++) { b.box('courtRed', X(799) + i, X(799) + i + 1, 0.05, 0.4 + i * 0.4, Z(230), Z(285), false); }
  // Small temple in the north-east corner
  b.box('white', X(158), X(176), 0, 3, Z(290), Z(306)); b.add('temple', new THREE.ConeGeometry(3.6, 2.6, 4, 1).rotateY(Math.PI / 4).toNonIndexed(), new THREE.Matrix4().makeTranslation(X(167), 4.3, Z(298)));
  // Greenery
  const leaves = ['leafA', 'leafB', 'leafC'];
  const tree = (x, z, h = 7) => {
    b.add('trunk', new THREE.CylinderGeometry(0.12, 0.2, h * 0.5, 5), new THREE.Matrix4().makeTranslation(x, h * 0.25, z));
    const m = leaves[Math.floor(r() * 3)];
    for (let i = 0; i < 3; i++) {
      const s = h * (0.2 + r() * 0.1), g = new THREE.IcosahedronGeometry(s, 1); g.scale(1, 0.8, 1); g.rotateY(r() * 6);
      b.add(m, g, new THREE.Matrix4().makeTranslation(x + (r() - 0.5) * h * 0.3, h * (0.55 + i * 0.13), z + (r() - 0.5) * h * 0.3));
    }
  };
  const palm = (x, z, h = 5) => {
    b.add('trunk', new THREE.CylinderGeometry(0.1, 0.16, h, 5), new THREE.Matrix4().makeTranslation(x, h / 2, z));
    for (let i = 0; i < 9; i++) {
      const a = i / 9 * 6.283 + r(), c = Math.cos(a), s = Math.sin(a), w = 0.35, L = 1.1 + r() * 0.3;
      const at = (d, y, k) => [x + c * d - s * k, h + y, z + s * d + c * k];
      b.quad('palm', at(0, 0, -0.1), at(0, 0, 0.1), at(L, 0.5, w), at(L, 0.5, -w), [0, 1, 0]); b.quad('palm', at(L, 0.5, -w), at(L, 0.5, w), at(L * 2, -0.5, 0.05), at(L * 2, -0.5, -0.05), [0, 1, 0]);
    }
  };
  const row = (a, c, step, f) => { const [p, q] = P([a, c]), L = Math.hypot(q[0] - p[0], q[1] - p[1]), k = Math.max(1, Math.round(L / step)); for (let i = 0; i <= k; i++) f(p[0] + (q[0] - p[0]) * i / k + r() - 0.5, p[1] + (q[1] - p[1]) * i / k + r() - 0.5); };
  row([196, 286], [500, 254], 5.5, (x, z) => tree(x, z, 7 + r() * 2.5)); row([520, 254], [632, 244], 5.5, (x, z) => tree(x, z, 7 + r() * 2));
  row([830, 310], [828, 590], 5.5, (x, z) => tree(x, z, 6 + r() * 2.5)); row([178, 450], [180, 595], 6, (x, z) => tree(x, z, 6 + r() * 2));
  row([500, 621], [835, 621], 8, (x, z) => tree(x, z, 5 + r() * 2)); row([175, 621], [280, 621], 8, (x, z) => tree(x, z, 5.5 + r() * 2));
  if (roads) row([230, 656], [900, 656], 9, (x, z) => tree(x, z, 4 + r() * 1.5));
  row([389, 330], [389, 555], 4, (x, z) => palm(x, z, 3.5 + r() * 2)); row([415, 330], [415, 420], 5, (x, z) => tree(x, z, 3.5 + r()));
  row([588, 330], [588, 470], 4.5, (x, z) => palm(x, z, 3.5 + r() * 2)); row([618, 330], [618, 550], 5, (x, z) => tree(x, z, 3.5 + r()));
  row([500, 576], [578, 576], 3, (x, z) => palm(x, z, 2.8 + r())); row([584, 490], [584, 570], 3.4, (x, z) => palm(x, z, 2.8 + r()));
  for (const q of [[386, 330, 388, 558], [417, 330, 419, 430], [584, 330, 586, 430], [619, 330, 621, 558], [225, 565, 372, 569], [632, 565, 780, 569], [420, 566, 492, 570], [217, 340, 219, 555], [785, 340, 787, 555]]) b.box('hedge', X(q[0]), X(q[2]), 0.05, 0.8, Z(q[1]), Z(q[3]), false);
  return b.build();
}

function buildGates(THREE, mats) {
  const b = new Batch(THREE, mats, 'Gates');
  // West gate: curved timber-slat wall that lifts into a beam over the entry, white canopy, beige wall
  const n = 150, at = t => [X(290) + t * 33, Z(603) + 2.2 * Math.sin(t * 2.6)], lo = t => t < 0.58 ? 0.4 : 0.4 + 4.1 * Math.min(1, (t - 0.58) / 0.03), hi = t => 7 - 1.6 * t;
  for (let i = 0; i < n; i++) { const t = i / n, [x, z] = at(t); b.box('wood', x, x + 0.13, lo(t), hi(t), z - 0.12, z + 0.12); b.box('dark', x, x + 0.24, lo(t) + 0.05, hi(t) - 0.1, z - 0.22, z - 0.14); }
  const s = new Face(b, 'W', { x0: X(290), x1: 0, z0: 0, z1: Z(603) + 2.45 }); s.quad('sign', X(290) + 5, X(290) + 16, 2.1, 6.2, 0);
  const cx = X(290) + 19.4; b.box('white', cx, cx + 19, 4.2, 4.8, Z(603) - 4.5, Z(603) + 4);
  for (const d of [0.3, 9.2, 18.2]) b.box('white', cx + d, cx + d + 0.5, 0, 4.2, Z(603) - 1, Z(603) - 0.4);
  b.box('clear', cx + 8.2, cx + 10.6, 0.2, 3.6, Z(603) - 2.4, Z(603) + 0.6); b.box('cream', cx + 14, X(492), 0, 4.4, Z(603) + 0.6, Z(603) + 1.1);
  for (const [x, w] of [[cx + 1, 7.2], [cx + 10.8, 6.8]]) { b.box('courtRed', x, x + w, 1, 1.12, Z(603) + 0.2, Z(603) + 0.3); }
  b.box('stone', X(290), X(290) + 17, 0, 0.7, Z(603) + 2.5, Z(603) + 4); b.box('hedge', X(290) + 0.2, X(290) + 16.8, 0.7, 1.1, Z(603) + 2.7, Z(603) + 3.8, false);
  // North gate: portal hidden behind hanging creepers, with two tiled pavilions on top
  const x0 = X(126), x1 = X(160), z0 = Z(318), z1 = Z(452), r = rng(31);
  b.box('concrete', x0, x1, 5.2, 5.8, z0, z1); for (const z of [z0, (z0 + z1) / 2, z1 - 0.6]) b.box('white', x0 + 0.4, x1, 0, 5.2, z, z + 0.6);
  for (let z = z0; z < z1; z += 0.35) { const d = 1.6 + r() * 1.1 + (Math.abs(z - (z0 + z1) / 2) < 2 ? 1.4 : 0); b.box(['leafA', 'leafB', 'hedge'][Math.floor(r() * 3)], x0 - 0.3 - r() * 0.3, x0 + 0.1, 5.9 - d, 6 + r() * 0.3, z, z + 0.36); }
  const f = new Face(b, 'N', { x0: x0 - 0.7, x1, z0, z1 }); f.box('dark', z1 - 13, z1 - 5, 4.3, 6.9, -0.1, 0); f.quad('sign', z1 - 12.8, z1 - 5.2, 4.4, 6.8, 0.03);
  for (const z of [z0 + 5, z1 - 5]) {
    for (const [i, j] of [[0, 0], [0, 1], [1, 0], [1, 1]]) b.box('deck', x0 + 2 + i * 4, x0 + 2.2 + i * 4, 5.8, 8.2, z - 2 + j * 4, z - 1.8 + j * 4);
    b.add('temple', new THREE.ConeGeometry(4, 1.5, 4, 1).rotateY(Math.PI / 4).toNonIndexed(), new THREE.Matrix4().makeTranslation(x0 + 4.1, 8.9, z));
  }
  return b.build();
}

// Pass roads: false when the model stands on a map that already has them.
export function buildJasmineCounty(THREE, { roads = true } = {}) {
  const mats = makeMaterials(THREE), group = new THREE.Group(); group.name = 'Vajras_Jasmine_County';
  const t = buildTowers(THREE, mats);
  group.add(...t.groups, buildClub(THREE, mats), buildGates(THREE, mats), buildSite(THREE, mats, roads));
  return { group, stacks: t.stacks, materials: mats, site: SITE };
}
