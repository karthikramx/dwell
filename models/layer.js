// Draws detailed building models inside the MapLibre map, sharing its WebGL context and depth buffer.
// A model is { id, site: { lat, lon, bearingX, bearingZ }, reach, states, parts(state), build(THREE, state) }:
// +X points to bearingX, +Z to bearingZ (90 degrees further round), +Y is up, in metres. parts() lists convex
// blocks { ring: [[x, z], ...], h, base = 0 } that stand in for the model in clicks and shadow sums.
// A model of several buildings also names the building of each block in `of`, lists the mapped buildings it stands in for
// in `replaces`, and has describe(state, part, side, y) for the card. `centre` is the middle of its buildings, from which the distance to the camera is measured,
// and `reach` how far they extend from there. parts() is also what is drawn while the model is far away.
import * as THREE from '../lib/three.js';
import { buildBlocks } from './kit.js';
import { Car, LENGTH } from './car.js';
import { buildTrees, MID } from './trees.js';
import { fuse } from './fuse.js';

const rad = Math.PI / 180, MIN_ZOOM = 14;
const FINE = 0.35; // parts of a building thinner than this many pixels are not drawn
const mercatorX = lng => (lng + 180) / 360, mercatorY = lat => (1 - Math.log(Math.tan(Math.PI / 4 + lat * rad / 2)) / Math.PI) / 2;

const metre = lat => 1 / (40075016.686 * Math.cos(lat * rad));

// The one map layer that holds every model: a single scene, sun and shadow map, however many models there are.
// Its frame is metres east (x), up (y) and south (z) of the first model's site.
export class City {
  constructor(id, { lite = false } = {}) {
    Object.assign(this, { id, type: 'custom', renderingMode: '3d', lite, models: new Set(), stale: false, paused: false, focus: null, chosen: null, follow: null });
  }

  onAdd(map, gl) {
    this.map = map; this.scene = new THREE.Scene(); this.camera = new THREE.Camera(); this.camera.matrixAutoUpdate = false;
    const r = this.renderer = new THREE.WebGLRenderer({ canvas: map.getCanvas(), context: gl, antialias: true });
    r.autoClear = false; r.toneMapping = THREE.NoToneMapping; r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap; r.shadowMap.autoUpdate = false;
    this.sun = new THREE.DirectionalLight('#fff4e2', 2.8); this.scene.add(this.sun, this.sun.target, new THREE.HemisphereLight('#eef4fa', '#b8ae9c', 2));
    this.sun.shadow.mapSize.setScalar(this.lite ? 2048 : 4096); this.sun.castShadow = !this.lite;
    // Buildings that the map draws; here they only cast shadows on the models.
    this.casters = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false, side: THREE.DoubleSide }));
    this.casters.castShadow = true; this.casters.frustumCulled = false; this.casters.visible = false; this.scene.add(this.casters);
    this.target = new THREE.WebGLRenderTarget(1, 1);
    this.setSun(null); map.on('move', () => this.aim());
  }

  add(model) {
    const { lat, lon } = model.model.site;
    if (!this.origin) { this.origin = [mercatorX(lon), mercatorY(lat)]; this.perMetre = metre(lat); }
    this.models.add(model); model.join(this);
  }

  local([mx, my]) { return [(mx - this.origin[0]) / this.perMetre, (my - this.origin[1]) / this.perMetre]; }

  // Sun as given by sun.js, or null for a fixed afternoon light.
  setSun(sun) {
    const { az, alt } = sun ?? { az: 255 * rad, alt: 42 * rad }, flat = Math.cos(alt);
    this.towards = new THREE.Vector3(flat * Math.sin(az), Math.sin(alt), -flat * Math.cos(az));
    this.sun.color.set('#ff9a55').lerp(new THREE.Color('#fff4e2'), Math.min(1, alt / rad / 25));
    this.focus = null; this.aim();
  }

  // The mapped buildings listed by sun.js that shade the models, or null for none.
  setNeighbours(frame, buildings) {
    const p = [], at = (x, y) => this.local([frame.mx + x * frame.perMetre, frame.my - y * frame.perMetre]);
    for (const b of buildings ?? []) for (let i = 0; i < b.edges.length; i += 4) {
      const [ax, az] = at(b.edges[i], b.edges[i + 1]), [bx, bz] = at(b.edges[i + 2], b.edges[i + 3]);
      p.push(ax, b.base, az, bx, b.base, bz, bx, b.h, bz, ax, b.base, az, bx, b.h, bz, ax, b.h, az);
    }
    this.casters.geometry.dispose(); this.casters.geometry = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
    this.casters.visible = p.length > 0; this.refreshShadows();
  }

  // The selected model, or null. On a phone there are shadows only while one is selected, to save memory.
  select(model) {
    if (model === this.chosen) return;
    this.chosen?.select(false); this.chosen = model; model?.select(true);
    if (this.lite) { this.sun.castShadow = !!model; if (!model) { this.sun.shadow.map?.dispose(); this.sun.shadow.map = null; } }
    this.focus = null; this.aim();
  }

  // Point the shadow map at what is on screen. The closer the camera, the smaller the area and the finer the shadows.
  aim() {
    if (!this.origin || !this.sun.castShadow || this.map.getZoom() < MIN_ZOOM) return;
    const c = this.map.getCenter(), at = this.local([mercatorX(c.lng), mercatorY(c.lat)]);
    let half = Math.min(1800, Math.max(260, 1500 * 2 ** (15.3 - this.map.getZoom())));
    if (this.lite) { const { model } = this.chosen, m = this.local(this.chosen.toMercator(model.centre ?? [0, 0])); at[0] = m[0]; at[1] = m[1]; half = model.reach; }
    if (this.follow) ({ at: [at[0], at[1]], half } = this.follow); // air.js says where to look when the camera is inside the city
    const f = this.focus;
    // Moving a little keeps the shadows as they are: drawing them again takes a moment.
    if (f && half / f.half < 1.3 && f.half / half < 1.5 && Math.hypot(at[0] - f.at[0], at[1] - f.at[1]) < f.half * 0.25) return;
    this.focus = { at, half };
    const far = half + 700, texel = 2 * half / this.sun.shadow.mapSize.x, cam = this.sun.shadow.camera;
    this.sun.target.position.set(at[0], 0, at[1]); this.sun.position.copy(this.towards).multiplyScalar(far).add(this.sun.target.position);
    Object.assign(cam, { left: -half, right: half, top: half, bottom: -half, near: 1, far: 2 * far }); cam.updateProjectionMatrix();
    this.sun.shadow.normalBias = Math.max(0.12, texel * 0.8); this.sun.shadow.bias = -0.4 / (2 * far);
    this.refreshShadows();
  }

  // Street and park trees, from the numbers in data/trees.bin.
  addTrees(data, options) {
    const o = this.local([mercatorX(MID.lon), mercatorY(MID.lat)]), k = metre(MID.lat) / this.perMetre;
    this.scene.add(this.trees = buildTrees(data, (x, z) => [o[0] + x * k, o[1] + z * k], { lite: this.lite, ...options })); this.map.triggerRepaint();
  }

  // A car that laps the closed path `points`, in metres of `model`. With `still` it stays parked.
  addCar(model, points, { still = false, ...options } = {}) {
    this.car = new Car(THREE, points, options); this.car.still = still; this.car.holder = model.holder; model.holder.add(this.car.group); this.map.triggerRepaint();
  }

  // Move the car on, and ask for another frame only while part of its path is on screen and near enough to see it: a map at rest should cost nothing.
  drive() {
    const { car } = this; if (!car || car.still) return;
    car.pose(performance.now() / 1000);
    const m = this.matrix.clone().multiply(car.holder.matrix), el = this.map.getCanvas(), W = el.clientWidth / 2, H = el.clientHeight / 2;
    const e = m.elements, seen = car.stops.some(p => {
      if (e[3] * p.x + e[11] * p.z + e[15] <= 0) return false; // behind the camera
      const [a, b, c] = [[0, 0], [LENGTH, 0], [0, LENGTH]].map(([x, z]) => new THREE.Vector3(p.x + x, 0, p.z + z).applyMatrix4(m));
      return Math.abs(a.x) < 1.1 && Math.abs(a.y) < 1.1 && Math.max(...[b, c].map(q => Math.hypot((q.x - a.x) * W, (q.y - a.y) * H))) > 4; // pixels
    });
    if (!seen) return;
    if (!this.lite) this.map.triggerRepaint(); else this.waiting ??= setTimeout(() => { this.waiting = null; this.map.triggerRepaint(); }, 30); // fewer frames on phones, for the battery
  }

  // The balcony that the camera stands on: a floor and a glass rail against a wall at x, y, z that faces the bearing `facing`. Null takes it away.
  setBalcony(spot) {
    if (this.balcony) { this.scene.remove(this.balcony); this.balcony.traverse(o => { if (o.isMesh) { o.geometry.dispose(); o.material.dispose(); } }); this.balcony = null; }
    if (spot) {
      const g = this.balcony = new THREE.Group(), look = o => new THREE.MeshLambertMaterial(o), floor = look({ color: '#cfc8bb' }), metal = look({ color: '#3b4046' }), glass = look({ color: '#cfe3ea', transparent: true, opacity: 0.16, depthWrite: false });
      const box = (m, x0, x1, y0, y1, z0, z1) => { const o = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), m); o.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); g.add(o); };
      box(floor, -3, 3, -0.2, 0, -4.2, 0); // out from the wall is -z here
      box(glass, -2.95, 2.95, 0.08, 1, -4.13, -4.1); for (const x of [-2.95, 2.95]) { box(glass, x - 0.015, x + 0.015, 0.08, 1, -4.1, 0); box(metal, x - 0.03, x + 0.03, 1, 1.05, -4.15, 0); }
      box(metal, -2.98, 2.98, 1, 1.05, -4.15, -4.08); for (const x of [-2.95, -1, 1, 2.95]) box(metal, x - 0.025, x + 0.025, 0, 1, -4.14, -4.09);
      g.position.set(spot.x, spot.y, spot.z); g.rotation.y = -spot.facing * rad; this.scene.add(g);
    }
    this.map.triggerRepaint();
  }

  // The line of sight through a screen point: { x, y, z, dx, dy, dz } in this frame, or null.
  ray(point) {
    if (!this.matrix || this.map.getZoom() < MIN_ZOOM) return null;
    const el = this.map.getCanvas(), nx = point.x / el.clientWidth * 2 - 1, ny = 1 - point.y / el.clientHeight * 2, inv = this.matrix.clone().invert();
    const a = new THREE.Vector3(nx, ny, -1).applyMatrix4(inv), d = new THREE.Vector3(nx, ny, 1).applyMatrix4(inv).sub(a).normalize();
    return { x: a.x, y: a.y, z: a.z, dx: d.x, dy: d.y, dz: d.z };
  }

  refreshShadows() { this.stale = this.sun.castShadow; if (!this.paused) this.map.triggerRepaint(); }

  // While paused nothing is drawn, so that many models can be added without drawing all of them again after each one.
  pause(on) { this.paused = on; if (!on) this.refreshShadows(); }

  // Shadows go in their own pass, because the map narrows the depth range while it draws 3D layers.
  prerender(gl) {
    if (!this.stale || this.paused || this.map.getZoom() < MIN_ZOOM) return;
    this.stale = false;
    const r = this.renderer; r.resetState(); gl.depthRange(0, 1);
    this.skipThin(() => 2 * this.sun.shadow.camera.right / this.sun.shadow.mapSize.x);
    r.shadowMap.needsUpdate = true; r.setRenderTarget(this.target); r.render(this.scene, this.camera); r.setRenderTarget(null); r.resetState();
  }

  // Sets how much of each model is drawn. size(distance) is the size of a pixel, in metres.
  skipThin(size, eye) {
    const c = new THREE.Vector3();
    for (const { holder, fused } of this.models) for (const mesh of fused) {
      const ball = mesh.geometry.boundingSphere; if (eye) c.copy(ball.center).applyMatrix4(holder.matrix);
      mesh.geometry.setDrawRange(0, mesh.keep(FINE * size(eye ? Math.max(1, c.distanceTo(eye) - ball.radius) : 0)));
    }
  }

  lookFrom(el) {
    const e = this.camera.projectionMatrixInverse.elements, eye = new THREE.Vector3(e[8], e[9], e[10]).multiplyScalar(1 / e[11]); // where all lines of sight meet
    const pixel = 2 * Math.tan(this.map.getVerticalFieldOfView() * rad / 2) / el.height; // at one metre
    this.skipThin(d => d * pixel, eye); this.trees?.userData.look(eye, pixel);
  }

  render(gl, args) {
    // The map grows its buildings from flat between zoom 14 and 14.6; follow it.
    const grow = Math.min(1, (this.map.getZoom() - MIN_ZOOM) / 0.6); if (grow <= 0 || !this.origin || this.paused) return;
    const s = this.perMetre, el = this.map.getCanvas();
    this.matrix = new THREE.Matrix4().fromArray(args.defaultProjectionData.mainMatrix).multiply(new THREE.Matrix4().set(
      s, 0, 0, this.origin[0], 0, 0, s, this.origin[1], 0, s * grow, 0, 0, 0, 0, 0, 1));
    this.camera.projectionMatrix.copy(this.matrix); this.camera.projectionMatrixInverse.copy(this.matrix).invert(); this.drive();
    this.lookFrom(el);
    const r = this.renderer; r.resetState(); r.setViewport(0, 0, el.width, el.height); r.render(this.scene, this.camera); r.resetState();
  }
}

// One model in the city. It starts as plain blocks; index.html asks for the detail of the ones near the camera.
export class ModelLayer {
  constructor(model) {
    Object.assign(this, { model, first: false, detail: false, groups: {}, fused: [], solid: {}, state: model.states[0] });
    const { lat, lon, bearingX: a, bearingZ: b } = model.site;
    this.axes = { ex: Math.sin(a * rad), nx: Math.cos(a * rad), ez: Math.sin(b * rad), nz: Math.cos(b * rad) };
    this.origin = [mercatorX(lon), mercatorY(lat)];
    this.perMetre = metre(lat); // Mercator units per metre here
  }

  join(city) {
    this.city = city; this.holder = new THREE.Group();
    const { ex, nx, ez, nz } = this.axes, k = this.perMetre / city.perMetre, [x, z] = city.local(this.origin);
    this.holder.matrixAutoUpdate = false; this.holder.matrix.set(ex * k, 0, ez * k, x, 0, k, 0, 0, -nx * k, 0, -nz * k, z, 0, 0, 0, 1); this.holder.matrixWorldNeedsUpdate = true;
    this.mark = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial({ color: '#ff7a1a', transparent: true, opacity: 0.5, depthWrite: false }));
    this.mark.visible = false; this.holder.add(this.mark); city.scene.add(this.holder); this.setState(this.state);
  }

  fromMercator(mx, my) {
    const { ex, nx, ez, nz } = this.axes, e = (mx - this.origin[0]) / this.perMetre, n = (this.origin[1] - my) / this.perMetre;
    return [e * ex + n * nx, e * ez + n * nz];
  }

  // Model metres to Mercator units, and to metres east and north in a frame of sun.js.
  toMercator([x, z]) { const { ex, nx, ez, nz } = this.axes; return [this.origin[0] + (x * ex + z * ez) * this.perMetre, this.origin[1] - (x * nx + z * nz) * this.perMetre]; }
  toFrame(frame) {
    const { ex, nx, ez, nz } = this.axes, ox = (this.origin[0] - frame.mx) / frame.perMetre, oy = (frame.my - this.origin[1]) / frame.perMetre;
    return { point: ([x, z]) => [ox + x * ex + z * ez, oy + x * nx + z * nz], direction: ([x, z]) => [x * ex + z * ez, x * nx + z * nz] };
  }

  // The building in the form sun.js uses, so shadow sums follow the model and not the rough mapped outline.
  solids(frame) {
    const { point } = this.toFrame(frame), model = this.model.id;
    return this.model.parts(this.state).map(({ ring: r, h, base = 0, of }) => {
      const id = of ? `${model}/${of}` : model, ring = r.map(p => [...point(p), false]);
      const xs = ring.map(p => p[0]), ys = ring.map(p => p[1]), lo = [Math.min(...xs), Math.min(...ys)], hi = [Math.max(...xs), Math.max(...ys)];
      return { id, group: id, model, rings: [ring], edges: ring.flatMap((p, i) => { const q = ring[(i + 1) % ring.length]; return [p[0], p[1], q[0], q[1]]; }),
        cut: false, cx: (lo[0] + hi[0]) / 2, cy: (lo[1] + hi[1]) / 2, r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1]) / 2, h, base, known: true };
    });
  }

  // Show another version of the model, built the first time it is needed.
  setState(state) {
    this.state = state;
    this.discardAll(state); // one version at a time: with both in memory, phones run out and close the page
    if (!this.groups[state]) {
      const { group, materials } = this.detail ? this.model.build(THREE, state) : buildBlocks(THREE, this.model.parts(state));
      // The map supplies one combined matrix and no eye position, so use materials without highlights.
      const plain = {}, lift = { soil: 4, lawn: 3, drive: 2, paver: 1, mark: -1 };
      for (const [k, m] of Object.entries(materials)) {
        plain[k] = new THREE.MeshLambertMaterial({ name: k, color: m.color, map: m.map, transparent: m.transparent, opacity: m.opacity, alphaTest: m.alphaTest, side: m.side, depthWrite: m.depthWrite, flatShading: m.flatShading });
        if (lift[k]) Object.assign(plain[k], { polygonOffset: true, polygonOffsetFactor: lift[k], polygonOffsetUnits: lift[k] });
        m.dispose();
      }
      group.traverse(o => { if (o.isMesh) o.material = plain[o.material.name]; });
      this.fused = fuse(group);
      this.holder.add(this.groups[state] = group);
    }
    this.city.refreshShadows();
  }

  // How many triangles the version on screen has.
  get size() { let n = 0; this.groups[this.state]?.traverse(o => { if (o.isMesh) n += o.geometry.index.count / 3; }); return n; }

  discardAll(except) { for (const k in this.groups) if (k !== except) { this.discard(this.groups[k]); delete this.groups[k]; } }
  discard(group) {
    this.holder.remove(group);
    group.traverse(o => {
      if (!o.isMesh) return;
      if (!o.material.map?.userData.shared) o.material.map?.dispose();
      o.geometry.dispose(); if (!o.material.userData.shared) o.material.dispose();
    });
  }

  // The selected model always has its detail.
  select(on) { this.first = on; if (on) this.setDetail(true); }

  setDetail(on) { if (on !== this.detail) { this.detail = on; this.discardAll(); this.setState(this.state); } }

  // The blocks of one state with the box that holds them, kept because the pointer asks for them at every move.
  measure(parts) {
    const box = { x: [Infinity, -Infinity], y: [0, 0], z: [Infinity, -Infinity] };
    for (const { ring, h } of parts) { box.y[1] = Math.max(box.y[1], h); for (const [x, z] of ring) { box.x = [Math.min(box.x[0], x), Math.max(box.x[1], x)]; box.z = [Math.min(box.z[0], z), Math.max(box.z[1], z)]; } }
    return { parts, box };
  }

  // The first block under a screen point: { distance, part, y, side }, or null. side is false on a roof.
  pick(point) {
    const ray = this.city.ray(point); if (!ray) return null;
    this.inverse ??= this.holder.matrix.clone().invert();
    const a = new THREE.Vector3(ray.x, ray.y, ray.z), d = new THREE.Vector3(ray.x + ray.dx, ray.y + ray.dy, ray.z + ray.dz).applyMatrix4(this.inverse).sub(a.applyMatrix4(this.inverse)).normalize();
    const { parts, box } = this.solid[this.state] ??= this.measure(this.model.parts(this.state)); let best = null, from = 0, to = Infinity;
    for (const k of ['x', 'y', 'z']) { // most models are nowhere near the line of sight
      const p = (box[k][0] - a[k]) / d[k], q = (box[k][1] - a[k]) / d[k]; from = Math.max(from, Math.min(p, q)); to = Math.min(to, Math.max(p, q));
    }
    if (from > to) return null;
    this.eye = a;
    for (const part of parts) {
      const { ring, h } = part, p = -a.y / d.y, q = (h - a.y) / d.y; let t0 = Math.max(0, Math.min(p, q)), t1 = Math.max(p, q), side = false;
      const turn = Math.sign(ring.reduce((s, [x, z], i) => { const [u, v] = ring[(i + 1) % ring.length]; return s + x * v - u * z; }, 0));
      ring.forEach(([x, z], i) => { // clip the ray by each wall
        const [u, v] = ring[(i + 1) % ring.length], nx = (v - z) * turn, nz = (x - u) * turn, along = nx * d.x + nz * d.z, gap = nx * (x - a.x) + nz * (z - a.z);
        if (Math.abs(along) < 1e-12) { if (gap < 0) t1 = -1; } else if (along < 0) { if (gap / along > t0) { t0 = gap / along; side = true; } } else t1 = Math.min(t1, gap / along);
      });
      if (t0 < t1 && (!best || t0 < best.distance)) best = { distance: t0, part, side, y: a.y + d.y * t0 };
    }
    return best;
  }

  // Distance from the eye used by the last pick() to the nearest corner of a map feature.
  distanceTo(geometry) {
    let best = Infinity;
    for (const poly of geometry.type === 'Polygon' ? [geometry.coordinates] : geometry.coordinates) for (const c of poly[0]) {
      const [x, z] = this.fromMercator(mercatorX(c[0]), mercatorY(c[1])); best = Math.min(best, Math.hypot(x - this.eye.x, this.eye.y, z - this.eye.z));
    }
    return best;
  }

  // Tint a slab { x0, x1, y0, y1, z0, z1, turn } of the building, or nothing. `turn` is in degrees round its centre.
  highlight(b) {
    this.mark.visible = !!b;
    if (b) { this.mark.position.set((b.x0 + b.x1) / 2, (b.y0 + b.y1) / 2, (b.z0 + b.z1) / 2); this.mark.rotation.y = -(b.turn ?? 0) * rad; this.mark.scale.set(b.x1 - b.x0 + 1.2, b.y1 - b.y0, b.z1 - b.z0 + 1.2); }
    this.city.map.triggerRepaint();
  }
}
