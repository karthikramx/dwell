// The trees of data/trees.bin (written by tools/build-trees.mjs), drawn as copies of one small shape so that thousands cost little memory.
import * as THREE from '../lib/three.js';
import { rng } from './kit.js';

export const MID = { lon: 78.3435, lat: 17.4155 }; // the file counts metres from here
const CELL = 300, GREENS = ['#5b8a3c', '#6b9440', '#4f7f35', '#7a9c4a', '#5f8f52']; // square cells of this many metres are drawn only when in view

// One tree a metre tall, colours included: a trunk and two rounded tops, or a single top on phones.
function shape(lite) {
  const p = [], n = [], c = [], add = (geo, matrix, shade) => {
    const g = (geo.index ? geo.toNonIndexed() : geo).applyMatrix4(matrix); g.computeVertexNormals();
    const P = g.attributes.position, N = g.attributes.normal; for (let i = 0; i < P.count; i++) { p.push(P.getX(i), P.getY(i), P.getZ(i)); n.push(N.getX(i), N.getY(i), N.getZ(i)); c.push(...shade); }
    geo.dispose(); g.dispose();
  }, at = (x, y, z) => new THREE.Matrix4().makeTranslation(x, y, z);
  if (!lite) add(new THREE.CylinderGeometry(0.022, 0.035, 0.45, 4, 1, true), at(0, 0.22, 0), [0.9, 0.55, 0.75]);
  add(new THREE.IcosahedronGeometry(lite ? 0.36 : 0.32, 0), at(0, lite ? 0.55 : 0.56, 0), [1, 1, 1]);
  if (!lite) add(new THREE.IcosahedronGeometry(0.24, 0), at(0.1, 0.76, 0.06), [1.15, 1.15, 1.1]);
  const g = new THREE.BufferGeometry(); for (const [k, v] of [['position', p], ['normal', n], ['color', c]]) g.setAttribute(k, new THREE.Float32BufferAttribute(v, 3)); return g;
}

// `place` turns metres from MID into the scene's metres. `most` limits how many trees are drawn.
export function buildTrees(data, place, { lite = false, most = Infinity } = {}) {
  const group = new THREE.Group(), cells = new Map(), geometry = shape(lite), far = lite ? geometry : shape(true), material = new THREE.MeshLambertMaterial({ vertexColors: true }), r = rng(23), colour = new THREE.Color();
  for (let i = 0; i < Math.min(data.length / 3, most); i++) {
    const [x, z] = place(data[i * 3] / 10, data[i * 3 + 1] / 10), key = `${Math.floor(x / CELL)},${Math.floor(z / CELL)}`; let cell = cells.get(key);
    if (!cell) cells.set(key, cell = []); cell.push([x, z, data[i * 3 + 2] / 10]);
  }
  for (const cell of cells.values()) {
    const mesh = new THREE.InstancedMesh(geometry, material, cell.length);
    cell.forEach(([x, z, h], i) => {
      const a = r() * 6.28, w = h * (0.9 + r() * 0.35), c = Math.cos(a) * w, s = Math.sin(a) * w;
      mesh.setMatrixAt(i, new THREE.Matrix4().set(c, 0, s, x, 0, h, 0, 0, -s, 0, c, z, 0, 0, 0, 1)); mesh.setColorAt(i, colour.set(GREENS[Math.floor(r() * GREENS.length)]));
    });
    mesh.computeBoundingSphere(); mesh.castShadow = false; mesh.receiveShadow = !lite; group.add(mesh);
  }
  // Cells where a tree is only a few pixels high get the simpler shape.
  group.userData.look = (eye, pixel) => { for (const m of group.children) m.geometry = m.boundingSphere.center.distanceTo(eye) * pixel > 2 ? far : geometry; };
  return group;
}
