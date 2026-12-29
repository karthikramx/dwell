// The red Ferrari that laps the drive of Jayabheri Orange County. Its nose points to +X, +Y is up, in metres.
// It is modelled by eye on their mid-engined coupes. Only its place along the path changes from frame to frame, so it costs next to nothing.
import { Batch } from './kit.js';

export const LENGTH = 4.6;
const WHEELS = [[1.34, 0.345], [-1.3, 0.36]], TRACK = 0.86; // [along, radius] of the axles, and half the distance between left and right

function buildBody(THREE) {
  const M = (color, more) => new THREE.MeshLambertMaterial({ color, ...more });
  const mats = { paint: M('#d40f14'), glass: M('#15191e'), trim: M('#1b1b1d'), lamp: M('#f3f6f8'), tail: M('#ff3b2a'), steel: M('#a9adb2'), badge: M('#ffd21f') };
  const b = new Batch(THREE, mats, 'car');
  // Skins the space between rows of points: rows run nose to tail, points from the left sill over the top to the right one.
  const skin = (mat, rows) => {
    const g = new THREE.BufferGeometry(), n = rows[0].length, i = [];
    for (let r = 0; r + 1 < rows.length; r++) for (let k = 0; k + 1 < n; k++) { const a = r * n + k, c = a + n; i.push(a, c, a + 1, a + 1, c, c + 1); }
    g.setAttribute('position', new THREE.Float32BufferAttribute(rows.flat(2), 3)); g.setIndex(i); g.computeVertexNormals(); b.add(mat, g);
  };
  const mirror = half => [...half, ...half.slice(0, -1).reverse().map(([x, y, z]) => [x, y, -z])];
  // Body: along, half width, shoulder height, height on the centre line
  const body = [[2.3, 0.62, 0.42, 0.44], [2.22, 0.84, 0.5, 0.53], [1.9, 0.95, 0.63, 0.6], [1.34, 0.98, 0.76, 0.69], [0.8, 0.94, 0.76, 0.77], [0.1, 0.92, 0.76, 0.8], [-0.6, 0.96, 0.82, 0.85], [-1.3, 1, 0.9, 0.9], [-1.9, 0.98, 0.9, 0.92], [-2.2, 0.93, 0.88, 0.92], [-2.27, 0.88, 0.8, 0.84]];
  skin('paint', body.map(([x, w, s, c]) => mirror([[x, 0.16, -w * 0.96], [x, s * 0.6, -w], [x, s * 0.92, -w * 0.96], [x, s, -w * 0.8], [x, (s + c) / 2, -w * 0.5], [x, c, 0]])));
  // Cabin: dark glass under a red roof that runs back over the engine
  const cabin = [[0.98, 0.7, 0.74, 0.76], [0.35, 0.68, 1.06, 0.8], [0, 0.62, 1.17, 0.8], [-0.45, 0.6, 1.19, 0.82], [-1.05, 0.58, 1.08, 0.86], [-1.85, 0.52, 0.93, 0.88]];
  skin('glass', cabin.map(([x, w, top, foot]) => mirror([[x, foot - 0.06, -w * 1.16], [x, top - 0.05, -w * 0.88], [x, top, 0]])));
  skin('paint', cabin.slice(2, 5).map(([x, w, top]) => mirror([[x, top - 0.06, -w * 0.92], [x, top + 0.012, -w * 0.7], [x, top + 0.025, 0]])));
  for (const z of [-1, 1]) {
    skin('paint', [[-0.42, 1.14, 0.6], [-0.75, 1.1, 0.66], [-1.5, 0.9, 0.76]].map(([x, y, w]) => { const row = [[x, y, z * (w - 0.12)], [x, y - 0.02, z * w], [x, 0.82, z * (w + 0.12)]]; return z > 0 ? row : row.reverse(); })); // rear pillars
    b.box('trim', -0.95, -0.5, 0.42, 0.7, z * 0.93, z * 0.985); // air intake behind the door
    b.box('trim', -0.9, 0.95, 0.13, 0.2, z * 0.86, z * 0.97); // sill
    b.box('paint', 0.5, 0.68, 0.9, 1, z * 0.86, z * 1.06); b.box('trim', 0.54, 0.62, 0.7, 0.94, z * 0.8, z * 0.92); // mirrors
    b.box('lamp', 1.72, 2.1, 0.585, 0.655, z * 0.6, z * 0.8);
    b.add('tail', new THREE.CylinderGeometry(0.095, 0.095, 0.06, 14), new THREE.Matrix4().makeRotationZ(Math.PI / 2).setPosition(-2.28, 0.7, z * 0.62));
    b.add('steel', new THREE.CylinderGeometry(0.06, 0.06, 0.12, 10), new THREE.Matrix4().makeRotationZ(Math.PI / 2).setPosition(-2.29, 0.36, z * 0.36));
    b.box('badge', 0.86, 1, 0.56, 0.7, z * 0.95, z * 0.99); // shield on the front wing
    for (const [x, r] of WHEELS) b.add('trim', new THREE.CylinderGeometry(r + 0.06, r + 0.06, 0.1, 20), new THREE.Matrix4().makeRotationX(Math.PI / 2).setPosition(x, r, z * 0.945)); // wheel arches
  }
  b.box('paint', -2.26, -2.1, 0.45, 0.8, -0.84, 0.84); b.box('paint', 2.1, 2.29, 0.28, 0.43, -0.6, 0.6); // tail and nose
  b.box('trim', 2.05, 2.31, 0.13, 0.32, -0.72, 0.72); b.box('trim', -2.29, -2, 0.16, 0.5, -0.8, 0.8); b.box('trim', -2.275, -2.2, 0.62, 0.79, -0.78, 0.78);
  b.box('trim', -2, 2.1, 0.12, 0.17, -0.85, 0.85); b.box('steel', -2.3, -2.27, 0.68, 0.73, -0.1, 0.1);
  return b.build();
}

function buildWheel(THREE, r) {
  const mats = { tyre: new THREE.MeshLambertMaterial({ color: '#17181a' }), rim: new THREE.MeshLambertMaterial({ color: '#c3c7cc' }) }, b = new Batch(THREE, mats, 'wheel');
  const lie = () => new THREE.Matrix4().makeRotationX(Math.PI / 2);
  b.add('tyre', new THREE.CylinderGeometry(r, r, 0.29, 22), lie());
  for (let i = 0; i < 5; i++) b.add('rim', new THREE.BoxGeometry(0.075, r * 1.5, 0.31), new THREE.Matrix4().makeRotationZ(i * Math.PI / 5));
  return b.build();
}

// Times the lap: slower through the bends, with gentle braking and pulling away. Returns when(t) -> metres along the path.
function timing(curve, length, top) {
  const n = 600, step = length / n, v = [], at = i => curve.getTangentAt((i % n) / n);
  for (let i = 0; i < n; i++) { const bend = at((i + n - 4) % n).angleTo(at(i + 4)) / (8 * step); v.push(Math.min(top, Math.sqrt(2.6 / Math.max(bend, 1e-4)))); }
  for (let k = 0; k < 2 * n; k++) { const i = k % n, j = (i + 1) % n; v[j] = Math.min(v[j], Math.sqrt(v[i] ** 2 + 2 * 2.2 * step)); }
  for (let k = 2 * n; k > 0; k--) { const j = k % n, i = (k - 1) % n; v[i] = Math.min(v[i], Math.sqrt(v[j] ** 2 + 2 * 3 * step)); }
  const clock = [0]; for (let i = 0; i < n; i++) clock.push(clock[i] + 2 * step / (v[i] + v[(i + 1) % n]));
  return t => {
    t %= clock[n]; let lo = 0, hi = n; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (clock[m] <= t) lo = m; else hi = m; }
    return (lo + (t - clock[lo]) / (clock[hi] - clock[lo])) * step;
  };
}

// A smooth closed curve through [x, z] points
export const loop = (THREE, points) => { const c = new THREE.CatmullRomCurve3(points.map(([x, z]) => new THREE.Vector3(x, 0, z)), true, 'centripetal'); c.arcLengthDivisions = 1200; return c; };

export class Car {
  constructor(THREE, points, { scale = 1, top = 12 } = {}) {
    this.curve = loop(THREE, points); this.length = this.curve.getLength(); this.when = timing(this.curve, this.length, top); this.scale = scale;
    this.stops = this.curve.getSpacedPoints(24);
    const g = this.group = new THREE.Group(); g.name = 'ferrari'; g.scale.setScalar(scale); g.add(buildBody(THREE));
    this.wheels = WHEELS.flatMap(([x, r], i) => [-1, 1].map(s => {
      const hub = new THREE.Group(); hub.position.set(x, r, s * TRACK); const wheel = buildWheel(THREE, r); hub.add(wheel); g.add(hub); return { hub, wheel, r, front: !i };
    }));
    // The city's shadows are only drawn again when the camera or the sun moves, so the car brings its own soft patch instead.
    for (const [w, d, o] of [[4.9, 2.3, 0.2], [4.3, 1.8, 0.28]]) {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, 0.01, d), new THREE.MeshBasicMaterial({ color: '#000000', transparent: true, opacity: o, depthWrite: false })); m.position.y = 0.02; g.add(m);
    }
    g.traverse(o => { if (o.isMesh) o.castShadow = false; }); this.pose(0);
  }

  // Put the car where it is `t` seconds after the start.
  pose(t) {
    const s = this.when(t), along = d => (((s + d) / this.length) % 1 + 1) % 1, axle = WHEELS[0][0] * this.scale;
    const back = this.curve.getPointAt(along(-axle)), front = this.curve.getPointAt(along(axle)), dir = front.clone().sub(back), ahead = this.curve.getTangentAt(along(axle));
    const yaw = Math.atan2(-dir.z, dir.x), steer = Math.atan2(-ahead.z, ahead.x) - yaw;
    this.group.position.set((front.x + back.x) / 2, 0.06, (front.z + back.z) / 2); this.group.rotation.y = yaw;
    for (const w of this.wheels) { w.wheel.rotation.z = -(s / this.scale / w.r) % (2 * Math.PI); if (w.front) w.hub.rotation.y = Math.atan2(Math.sin(steer), Math.cos(steer)); }
  }
}
