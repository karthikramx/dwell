// Shared helpers for the detailed building models.
export function rng(seed) { return () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646; }

// Collects boxes, quads and other geometry into one mesh per material.
export class Batch {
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
