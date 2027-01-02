// Turns the many meshes of a model, one for each material, into one or two with the colours in the corners, so that the graphics card gets
// far fewer orders. Their triangles are sorted from wide to thin, so that from afar the thin ones can be left out by drawing only the first part.
import * as THREE from '../lib/three.js';
import { attribute, freeAfterUpload } from './kit.js';

const STEPS = [0.08, 0.11, 0.15, 0.2, 0.27, 0.36, 0.48, 0.65, 0.87, 1.15, 1.5, 2]; // metres
const Attribute = attribute(THREE);

// Colours come as sRGB bytes, which keep dark shades apart; the shader needs linear ones.
const material = new THREE.MeshLambertMaterial({ name: 'fused', vertexColors: true }); material.userData.shared = true;
material.onBeforeCompile = s => {
  s.vertexShader = s.vertexShader.replace('#include <color_vertex>', `#include <color_vertex>
    vColor.rgb = mix(pow((vColor.rgb + 0.055) / 1.055, vec3(2.4)), vColor.rgb / 12.92, vec3(lessThan(vColor.rgb, vec3(0.04045))));`);
};

const plain = m => !m.map && !m.transparent && !m.alphaTest && !m.side && !m.polygonOffset;

// How many corners to draw when everything thinner than `width` metres can go. On its own, as a function made inside fuse() would keep all the numbers there in memory.
const keeper = ends => width => { let k = STEPS.length; while (k > 0 && STEPS[STEPS.length - k] <= width) k--; return ends[k]; };

// Replaces what can be fused in `group`, and returns the new meshes.
export function fuse(group) {
  const sets = new Map(), old = []; group.updateMatrixWorld(true);
  group.traverse(o => {
    if (!o.isMesh || !plain(o.material) || !o.geometry.userData.thin || o.matrixWorld.elements.some((v, i) => v !== (i % 5 ? 0 : 1))) return;
    sets.has(o.castShadow) ? sets.get(o.castShadow).push(o) : sets.set(o.castShadow, [o]); old.push(o);
  });
  const made = [...sets].map(([castShadow, meshes]) => {
    let corners = 0, count = 0;
    // Flat shaded meshes get corners of their own for every triangle, as each triangle has its own direction.
    for (const { geometry: g, material: m } of meshes) { corners += m.flatShading ? g.index.count : g.attributes.position.count; count += g.index.count; }
    const P = new Float32Array(corners * 3), N = new Int8Array(corners * 4), C = new Uint8Array(corners * 4).fill(255), index = new Uint32Array(count), tally = new Uint32Array(STEPS.length + 1);
    const step = w => { let k = 0; while (k < STEPS.length && w >= STEPS[k]) k++; return STEPS.length - k; }; // 0 is the widest
    const steps = meshes.map(({ geometry: { userData: { thin } } }) => { const s = new Uint8Array(thin.length); for (let i = 0; i < s.length; i++) tally[s[i] = step(thin.a[i])] += 3; return s; });
    const at = new Uint32Array(tally.length); for (let i = 1; i < at.length; i++) at[i] = at[i - 1] + tally[i - 1];
    const ends = at.map((v, i) => v + tally[i]); let base = 0;
    meshes.forEach(({ geometry: g, material: m }, k) => {
      const p = g.attributes.position.array, I = g.index.array, hex = m.color.getHex(), flat = m.flatShading, n = flat ? I.length : p.length / 3;
      if (flat) for (let i = 0; i < n; i += 3) {
        const o = (base + i) * 3; for (let j = 0; j < 3; j++) for (let c = 0; c < 3; c++) P[o + j * 3 + c] = p[I[i + j] * 3 + c];
        const ux = P[o + 3] - P[o], uy = P[o + 4] - P[o + 1], uz = P[o + 5] - P[o + 2], vx = P[o + 6] - P[o], vy = P[o + 7] - P[o + 1], vz = P[o + 8] - P[o + 2];
        const x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx, l = 127 / (Math.hypot(x, y, z) || 1);
        for (let j = 0; j < 3; j++) { const q = (base + i + j) * 4; N[q] = Math.round(x * l); N[q + 1] = Math.round(y * l); N[q + 2] = Math.round(z * l); }
      } else { P.set(p, base * 3); N.set(g.attributes.normal.array, base * 4); }
      for (let i = base * 4, end = (base + n) * 4; i < end; i += 4) { C[i] = hex >> 16; C[i + 1] = hex >> 8 & 255; C[i + 2] = hex & 255; }
      for (let i = 0; i < I.length; i += 3) { const s = steps[k][i / 3], o = at[s]; at[s] += 3; for (let j = 0; j < 3; j++) index[o + j] = base + (flat ? i + j : I[i + j]); }
      base += n;
    });
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new Attribute(P, 3)); g.setAttribute('normal', new Attribute(N, 4, true)); g.setAttribute('color', new Attribute(C, 4, true)); g.setIndex(new Attribute(index, 1));
    g.computeBoundingSphere(); freeAfterUpload(g);
    const mesh = new THREE.Mesh(g, material); mesh.name = 'fused'; mesh.castShadow = castShadow; mesh.receiveShadow = true;
    mesh.keep = keeper(ends);
    return mesh;
  });
  for (const o of old) { o.parent.remove(o); o.geometry.dispose(); o.material.dispose(); }
  if (made.length) group.add(...made);
  return made;
}
