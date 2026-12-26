// Draws the detailed Vajra's Jasmine County model inside the MapLibre map, sharing its WebGL context and depth buffer.
import * as THREE from '../lib/three.js';
import { buildJasmineCounty, BOXES, SITE } from './model.js';

const rad = Math.PI / 180, MIN_ZOOM = 14;
const ex = Math.sin(SITE.bearingX * rad), nx = Math.cos(SITE.bearingX * rad), ez = Math.sin(SITE.bearingZ * rad), nz = Math.cos(SITE.bearingZ * rad);
const originX = (SITE.lon + 180) / 360, originY = (1 - Math.log(Math.tan(Math.PI / 4 + SITE.lat * rad / 2)) / Math.PI) / 2;
const perMetre = 1 / (40075016.686 * Math.cos(SITE.lat * rad)); // Mercator units per metre here
// Model metres to metres east and north of the model's origin, and Mercator back to model metres
const east = (x, z) => x * ex + z * ez, north = (x, z) => x * nx + z * nz;
const fromMercator = (mx, my) => { const e = (mx - originX) / perMetre, n = (originY - my) / perMetre; return [e * ex + n * nx, e * ez + n * nz]; };
const fromLngLat = (lng, lat) => fromMercator((lng + 180) / 360, (1 - Math.log(Math.tan(Math.PI / 4 + lat * rad / 2)) / Math.PI) / 2);

// The buildings in the form sun.js uses, so shadow sums follow the real blocks and not the rough mapped outline.
export function solids(frame, id) {
  const ox = (originX - frame.mx) / frame.perMetre, oy = (frame.my - originY) / frame.perMetre;
  return BOXES.map(b => {
    const ring = [[b.x0, b.z0], [b.x1, b.z0], [b.x1, b.z1], [b.x0, b.z1]].map(([x, z]) => [ox + east(x, z), oy + north(x, z), false]);
    const mid = i => (ring[0][i] + ring[2][i]) / 2;
    return { id, group: id, rings: [ring], edges: ring.flatMap((p, i) => { const q = ring[(i + 1) % 4]; return [p[0], p[1], q[0], q[1]]; }),
      cut: false, cx: mid(0), cy: mid(1), r: Math.hypot(b.x1 - b.x0, b.z1 - b.z0) / 2, h: b.h, base: 0, known: true };
  });
}

export class JasmineLayer {
  constructor(id, { shadowSize = 4096 } = {}) { this.id = id; this.type = 'custom'; this.renderingMode = '3d'; this.shadowSize = shadowSize; this.matrix = null; }

  onAdd(map, gl) {
    this.map = map;
    const r = this.renderer = new THREE.WebGLRenderer({ canvas: map.getCanvas(), context: gl, antialias: true });
    r.autoClear = false; r.toneMapping = THREE.NoToneMapping; r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap; r.shadowMap.autoUpdate = false;
    this.scene = new THREE.Scene(); this.camera = new THREE.Camera(); this.camera.matrixAutoUpdate = false;
    const { group, materials } = buildJasmineCounty(THREE, { roads: false });
    // The map supplies one combined matrix and no eye position, so use materials without highlights.
    const plain = {}, lift = { soil: 4, lawn: 3, drive: 2, paver: 1 };
    for (const [k, m] of Object.entries(materials)) {
      plain[k] = new THREE.MeshLambertMaterial({ name: k, color: m.color, map: m.map, transparent: m.transparent, opacity: m.opacity, alphaTest: m.alphaTest, side: m.side, depthWrite: m.depthWrite, flatShading: m.flatShading });
      if (lift[k]) Object.assign(plain[k], { polygonOffset: true, polygonOffsetFactor: lift[k], polygonOffsetUnits: lift[k] });
      m.dispose();
    }
    group.traverse(o => { if (o.isMesh) o.material = plain[o.material.name]; });
    this.scene.add(group);
    this.sun = new THREE.DirectionalLight('#fff4e2', 2.8); this.scene.add(this.sun, this.sun.target, new THREE.HemisphereLight('#eef4fa', '#b8ae9c', 2));
    this.sun.castShadow = true; this.sun.shadow.mapSize.set(this.shadowSize, this.shadowSize); this.sun.shadow.normalBias = 0.12; this.sun.shadow.bias = -0.0004;
    Object.assign(this.sun.shadow.camera, { left: -115, right: 115, top: 100, bottom: -100, near: 10, far: 1100 });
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
    const { az, alt } = sun ?? { az: 255 * rad, alt: 42 * rad }, flat = Math.cos(alt);
    this.sun.position.set(flat * Math.cos(az - SITE.bearingX * rad), Math.sin(alt), flat * Math.cos(az - SITE.bearingZ * rad)).multiplyScalar(600);
    this.sun.color.set('#ff9a55').lerp(new THREE.Color('#fff4e2'), Math.min(1, alt / rad / 25));
    this.stale = true; this.map.triggerRepaint();
  }

  // Neighbours as listed by sun.js, or null for none.
  setNeighbours(frame, buildings) {
    const p = [];
    for (const b of buildings ?? []) for (let i = 0; i < b.edges.length; i += 4) {
      const [ax, az] = fromMercator(frame.mx + b.edges[i] * frame.perMetre, frame.my - b.edges[i + 1] * frame.perMetre);
      const [bx, bz] = fromMercator(frame.mx + b.edges[i + 2] * frame.perMetre, frame.my - b.edges[i + 3] * frame.perMetre);
      p.push(ax, b.base, az, bx, b.base, bz, bx, b.h, bz, ax, b.base, az, bx, b.h, bz, ax, b.h, az);
    }
    this.casters.geometry.dispose(); this.casters.geometry = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
    this.casters.visible = p.length > 0; this.stale = true; this.map.triggerRepaint();
  }

  // The first box under a screen point: { distance, box, floor }, or null. floor is null on a roof or away from the flats.
  pick(point) {
    if (!this.matrix || this.map.getZoom() < MIN_ZOOM) return null;
    const el = this.map.getCanvas(), nx = point.x / el.clientWidth * 2 - 1, ny = 1 - point.y / el.clientHeight * 2, inv = this.matrix.clone().invert();
    const a = new THREE.Vector3(nx, ny, -1).applyMatrix4(inv), d = new THREE.Vector3(nx, ny, 1).applyMatrix4(inv).sub(a).normalize();
    this.eye = a; let best = null;
    for (const box of BOXES) {
      const lo = [box.x0, 0, box.z0], hi = [box.x1, box.h, box.z1]; let t0 = 0, t1 = Infinity, axis = -1;
      ['x', 'y', 'z'].forEach((k, i) => {
        const p = (lo[i] - a[k]) / d[k], q = (hi[i] - a[k]) / d[k], near = Math.min(p, q);
        if (near > t0) { t0 = near; axis = i; } t1 = Math.min(t1, Math.max(p, q));
      });
      if (t0 < t1 && (!best || t0 < best.distance)) best = { distance: t0, box, floor: box.block && axis !== 1 ? Math.min(SITE.levels - 1, Math.max(0, Math.floor((a.y + d.y * t0) / SITE.floorHeight))) : null };
    }
    return best;
  }

  // Distance from the eye used by the last pick() to the nearest corner of a map feature.
  distanceTo(geometry) {
    let best = Infinity;
    for (const poly of geometry.type === 'Polygon' ? [geometry.coordinates] : geometry.coordinates) for (const c of poly[0]) {
      const [x, z] = fromLngLat(c[0], c[1]); best = Math.min(best, Math.hypot(x - this.eye.x, this.eye.y, z - this.eye.z));
    }
    return best;
  }

  highlight(hit) {
    const on = this.mark.visible = !!hit && hit.floor != null;
    if (on) {
      const b = hit.box, f = SITE.floorHeight;
      this.mark.position.set((b.x0 + b.x1) / 2, (hit.floor + 0.5) * f, (b.z0 + b.z1) / 2); this.mark.scale.set(b.x1 - b.x0 + 1.2, f, b.z1 - b.z0 + 1.2);
    }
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
    const s = perMetre, el = this.map.getCanvas();
    this.matrix = new THREE.Matrix4().fromArray(args.defaultProjectionData.mainMatrix).multiply(new THREE.Matrix4().set(
      ex * s, 0, ez * s, originX, -nx * s, 0, -nz * s, originY, 0, s * grow, 0, 0, 0, 0, 0, 1));
    this.camera.projectionMatrix.copy(this.matrix); this.camera.projectionMatrixInverse.copy(this.matrix).invert();
    const r = this.renderer; r.resetState(); r.setViewport(0, 0, el.width, el.height); r.render(this.scene, this.camera); r.resetState();
  }
}
