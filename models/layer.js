// Draws a detailed building model inside the MapLibre map, sharing its WebGL context and depth buffer.
// A model is { id, site: { lat, lon, bearingX, bearingZ }, reach, states, parts(state), build(THREE, state) }:
// +X points to bearingX, +Z to bearingZ (90 degrees further round), +Y is up, in metres. parts() lists convex
// blocks { ring: [[x, z], ...], h, base = 0 } that stand in for the model in clicks and shadow sums.
// A model of several buildings also names the building of each block in `of`, lists the mapped buildings it stands in for
// in `replaces`, and has describe(state, part, side, y) for the card. `centre` moves the area with fine shadows.
import * as THREE from '../lib/three.js';
import { buildBlocks } from './kit.js';

const rad = Math.PI / 180, MIN_ZOOM = 14;
const mercatorX = lng => (lng + 180) / 360, mercatorY = lat => (1 - Math.log(Math.tan(Math.PI / 4 + lat * rad / 2)) / Math.PI) / 2;

let shared = null; // one renderer for all the models on a map
function rendererFor(map, gl) {
  if (shared?.gl === gl) return shared.renderer;
  const r = new THREE.WebGLRenderer({ canvas: map.getCanvas(), context: gl, antialias: true });
  r.autoClear = false; r.toneMapping = THREE.NoToneMapping; r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap; r.shadowMap.autoUpdate = false;
  shared = { gl, renderer: r }; return r;
}

export class ModelLayer {
  constructor(id, model, { shadowSize = 4096, lite = false } = {}) {
    Object.assign(this, { id, model, shadowSize, lite, first: false, detail: !lite, stale: false,
      type: 'custom', renderingMode: '3d', matrix: null, groups: {}, state: model.states[0] });
    const { lat, lon, bearingX: a, bearingZ: b } = model.site;
    this.axes = { ex: Math.sin(a * rad), nx: Math.cos(a * rad), ez: Math.sin(b * rad), nz: Math.cos(b * rad) };
    this.origin = [mercatorX(lon), mercatorY(lat)];
    this.perMetre = 1 / (40075016.686 * Math.cos(lat * rad)); // Mercator units per metre here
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
      this.scene.add(this.groups[state] = group);
    }
    this.refreshShadows();
  }

  // How many triangles the version on screen has.
  get size() { let n = 0; this.groups[this.state]?.traverse(o => { if (o.isMesh) n += o.geometry.index.count / 3; }); return n; }

  discardAll(except) { for (const k in this.groups) if (k !== except) { this.discard(this.groups[k]); delete this.groups[k]; } }
  discard(group) {
    this.scene.remove(group);
    group.traverse(o => {
      if (!o.isMesh) return;
      if (!o.material.map?.userData.shared) o.material.map?.dispose();
      o.geometry.dispose(); o.material.dispose();
    });
  }

  // On a phone only the selected model casts shadows: a shadow map takes 8 MB or more, and every model would have one.
  select(on) {
    if (on === this.first) return;
    this.first = on; if (!this.lite) return;
    this.sun.castShadow = on; if (!on) { this.sun.shadow.map?.dispose(); this.sun.shadow.map = null; }
    this.setDetail(on || this.detail); this.refreshShadows();
  }

  // On a phone models start as plain blocks, and index.html asks for the detail of the ones nearest to the camera.
  setDetail(on) { if (on !== this.detail) { this.detail = on; this.discardAll(); this.setState(this.state); } }

  refreshShadows() { this.stale = this.sun?.castShadow ?? false; this.map.triggerRepaint(); }

  onAdd(map, gl) {
    this.map = map; this.renderer = rendererFor(map, gl);
    this.scene = new THREE.Scene(); this.camera = new THREE.Camera(); this.camera.matrixAutoUpdate = false;
    this.setState(this.state);
    const { reach, centre = [0, 0] } = this.model;
    this.sun = new THREE.DirectionalLight('#fff4e2', 2.8); this.scene.add(this.sun, this.sun.target, new THREE.HemisphereLight('#eef4fa', '#b8ae9c', 2));
    this.sun.target.position.set(centre[0], 0, centre[1]);
    this.sun.castShadow = !this.lite; this.sun.shadow.mapSize.set(this.shadowSize, this.shadowSize); this.sun.shadow.normalBias = 0.12; this.sun.shadow.bias = -0.0004;
    Object.assign(this.sun.shadow.camera, { left: -reach, right: reach, top: reach, bottom: -reach, near: 10, far: 1100 });
    // Neighbours are drawn by the map; here they only cast shadows on the model.
    this.casters = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false, side: THREE.DoubleSide }));
    this.casters.castShadow = true; this.casters.frustumCulled = false; this.scene.add(this.casters);
    this.mark = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial({ color: '#ff7a1a', transparent: true, opacity: 0.5, depthWrite: false }));
    this.mark.visible = false; this.scene.add(this.mark);
    this.target = new THREE.WebGLRenderTarget(1, 1);
    this.setSun(null);
  }

  // Sun as given by sun.js, or null for a fixed afternoon light.
  setSun(sun) {
    const { site } = this.model, { az, alt } = sun ?? { az: 255 * rad, alt: 42 * rad }, flat = Math.cos(alt);
    this.sun.position.set(flat * Math.cos(az - site.bearingX * rad), Math.sin(alt), flat * Math.cos(az - site.bearingZ * rad)).multiplyScalar(600).add(this.sun.target.position);
    this.sun.color.set('#ff9a55').lerp(new THREE.Color('#fff4e2'), Math.min(1, alt / rad / 25));
    this.refreshShadows();
  }

  // Neighbours as listed by sun.js, or null for none.
  setNeighbours(frame, buildings) {
    if (!this.sun.castShadow) buildings = null;
    const p = [];
    for (const b of buildings ?? []) for (let i = 0; i < b.edges.length; i += 4) {
      const [ax, az] = this.fromMercator(frame.mx + b.edges[i] * frame.perMetre, frame.my - b.edges[i + 1] * frame.perMetre);
      const [bx, bz] = this.fromMercator(frame.mx + b.edges[i + 2] * frame.perMetre, frame.my - b.edges[i + 3] * frame.perMetre);
      p.push(ax, b.base, az, bx, b.base, bz, bx, b.h, bz, ax, b.base, az, bx, b.h, bz, ax, b.h, az);
    }
    this.casters.geometry.dispose(); this.casters.geometry = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
    this.casters.visible = p.length > 0; this.refreshShadows();
  }

  // The first block under a screen point: { distance, part, y, side }, or null. side is false on a roof.
  pick(point) {
    if (!this.matrix || this.map.getZoom() < MIN_ZOOM) return null;
    const el = this.map.getCanvas(), nx = point.x / el.clientWidth * 2 - 1, ny = 1 - point.y / el.clientHeight * 2, inv = this.matrix.clone().invert();
    const a = new THREE.Vector3(nx, ny, -1).applyMatrix4(inv), d = new THREE.Vector3(nx, ny, 1).applyMatrix4(inv).sub(a).normalize();
    this.eye = a; let best = null;
    for (const part of this.model.parts(this.state)) {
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
    this.map.triggerRepaint();
  }

  // Shadows go in their own pass, because the map narrows the depth range while it draws 3D layers.
  prerender(gl) {
    if (!this.stale || this.map.getZoom() < MIN_ZOOM) return;
    this.stale = false;
    const r = this.renderer; r.resetState(); gl.depthRange(0, 1);
    r.shadowMap.needsUpdate = true; r.setRenderTarget(this.target); r.render(this.scene, this.camera); r.setRenderTarget(null); r.resetState();
  }

  render(gl, args) {
    // The map grows its buildings from flat between zoom 14 and 14.6; follow it.
    const grow = Math.min(1, (this.map.getZoom() - MIN_ZOOM) / 0.6); if (grow <= 0) return;
    const s = this.perMetre, [originX, originY] = this.origin, { ex, nx, ez, nz } = this.axes, el = this.map.getCanvas();
    this.matrix = new THREE.Matrix4().fromArray(args.defaultProjectionData.mainMatrix).multiply(new THREE.Matrix4().set(
      ex * s, 0, ez * s, originX, -nx * s, 0, -nz * s, originY, 0, s * grow, 0, 0, 0, 0, 0, 1));
    this.camera.projectionMatrix.copy(this.matrix); this.camera.projectionMatrixInverse.copy(this.matrix).invert();
    const r = this.renderer; r.resetState(); r.setViewport(0, 0, el.width, el.height); r.render(this.scene, this.camera); r.resetState();
  }
}
