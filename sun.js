// Sunlight and shadows for one building, worked out in the browser.
// Every building is treated as a footprint pulled up to its height, the same shape the map draws.
// Coordinates are metres east (x), north (y) and up (z) from an origin near the building.
import { VectorTile, PbfReader, earcut } from './lib/tile-tools.js';

const rad = Math.PI / 180;
const TILE_ZOOM = 14; // the most detailed zoom in buildings.pmtiles
const EARTH = 40075016.686;

const mercX = lng => (lng + 180) / 360;
const mercY = lat => (1 - Math.log(Math.tan(Math.PI / 4 + lat * rad / 2)) / Math.PI) / 2;
export const lngLatOf = (mx, my) => [mx * 360 - 180, Math.atan(Math.sinh(Math.PI * (1 - 2 * my))) / rad];

export function makeFrame([lng, lat]) {
  const perMetre = 1 / (EARTH * Math.cos(lat * rad)); // Mercator units per metre here
  return { lng, lat, mx: mercX(lng), my: mercY(lat), perMetre };
}

// Sun azimuth (clockwise from north) and altitude in radians. Good to well under a degree.
export function sunAt(ms, lat, lng) {
  const d = ms / 86400000 - 10957.5; // days since noon UTC on 1 Jan 2000
  const g = (357.529 + 0.98560028 * d) * rad;
  const lon = (280.459 + 0.98564736 * d + 1.915 * Math.sin(g) + 0.02 * Math.sin(2 * g)) * rad;
  const tilt = (23.439 - 0.00000036 * d) * rad;
  const ra = Math.atan2(Math.cos(tilt) * Math.sin(lon), Math.cos(lon));
  const dec = Math.asin(Math.sin(tilt) * Math.sin(lon));
  const hour = (280.46061837 + 360.98564736629 * d + lng) * rad - ra;
  const p = lat * rad;
  const alt = Math.asin(Math.sin(p) * Math.sin(dec) + Math.cos(p) * Math.cos(dec) * Math.cos(hour));
  const az = Math.atan2(-Math.sin(hour), Math.tan(dec) * Math.cos(p) - Math.sin(p) * Math.cos(hour));
  return { az: (az + 2 * Math.PI) % (2 * Math.PI), alt };
}

const signedArea = r => r.reduce((s, p, i) => { const q = r[(i + 1) % r.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0) / 2;

// All buildings within `radius` metres, read straight from the tile archive so that
// buildings outside the current view still cast their shadows. `centre` is a frame round another place to search from; positions stay in `frame`.
export async function loadBuildings(archive, frame, radius, overrides, centre = frame) {
  const n = 2 ** TILE_ZOOM, r = radius * frame.perMetre;
  const jobs = [];
  for (let x = Math.floor((centre.mx - r) * n); x <= Math.floor((centre.mx + r) * n); x++)
    for (let y = Math.floor((centre.my - r) * n); y <= Math.floor((centre.my + r) * n); y++)
      jobs.push(archive.getZxy(TILE_ZOOM, x, y).then(t => t && readTile(t.data, x / n, y / n, 1 / n, frame, radius, overrides, centre)));
  const byId = new Map();
  for (const b of (await Promise.all(jobs)).flatMap(t => t || [])) {
    // A building on a tile edge is in both tiles. Keep one whole copy, or else all the pieces.
    const same = byId.get(b.id);
    if (!same || (same[0].cut && !b.cut)) byId.set(b.id, [b]);
    else if (same[0].cut) same.push(b);
  }
  return [...byId.values()].flat();
}

function readTile(data, tx, ty, size, frame, radius, overrides, centre) {
  const px = (centre.mx - frame.mx) / frame.perMetre, py = (frame.my - centre.my) / frame.perMetre;
  const tile = new VectorTile(new PbfReader(new Uint8Array(data)));
  const out = [];
  for (const name of ['building', 'building_part']) {
    const layer = tile.layers[name];
    for (let i = 0; layer && i < layer.length; i++) {
      const f = layer.feature(i), p = f.properties;
      if (f.type !== 3 || p.is_underground === true || (name === 'building' && p.has_parts === true)) continue;
      const max = layer.extent, k = size / layer.extent / frame.perMetre;
      const x0 = (tx - frame.mx) / frame.perMetre, y0 = (frame.my - ty) / frame.perMetre;
      let cut = false;
      const outside = v => v < 0 || v > max;
      const rings = f.loadGeometry().map(ring => {
        const pts = ring.filter((q, j) => { const o = ring[(j + 1) % ring.length]; return q.x !== o.x || q.y !== o.y; });
        const pos = pts.map((q, j) => {
          const o = pts[(j + 1) % pts.length];
          // An edge running along the outside of the tile is where the tile cut the building, not a wall.
          const seam = (q.x === o.x && outside(q.x)) || (q.y === o.y && outside(q.y));
          if (seam) cut = true;
          return [x0 + q.x * k, y0 - q.y * k, seam];
        });
        return pos;
      }).filter(ring => ring.length > 2);
      if (!rings.length) continue;
      const edges = [];
      let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
      for (const ring of rings) ring.forEach((a, j) => {
        const b = ring[(j + 1) % ring.length]; edges.push(a[0], a[1], b[0], b[1]);
        minX = Math.min(minX, a[0]); maxX = Math.max(maxX, a[0]); minY = Math.min(minY, a[1]); maxY = Math.max(maxY, a[1]);
      });
      const cx = (minX + maxX) / 2, cy = (minY + maxY) / 2;
      if (Math.hypot(cx - px, cy - py) > radius) continue;
      const o = overrides[p['@name'] || p.names_primary];
      const h = o ? o.floors * 3.2 : p.height != null ? +p.height : p.num_floors != null ? p.num_floors * 3.2 : 6;
      out.push({ id: p.id, group: p.building_id || p.id, rings, edges, cut, cx, cy, r: Math.hypot(maxX - minX, maxY - minY) / 2,
        h, base: +p.min_height || 0, known: !!o || p.height != null || p.num_floors != null });
    }
  }
  return out;
}

const COMPASS = ['North', 'North-east', 'East', 'South-east', 'South', 'South-west', 'West', 'North-west'];
// Names of the roof and four sides. `axis` is the bearing in degrees of the first side, for buildings at an angle to north.
export const sideNames = (axis = 0) => ['Roof', ...[0, 90, 180, 270].map(d => COMPASS[Math.round((((axis + d) % 360) + 360) % 360 / 45) % 8])];

const within = (ring, x, y) => ring.reduce((odd, a, i) => {
  const b = ring[(i + 1) % ring.length];
  return (a[1] > y) !== (b[1] > y) && x < a[0] + (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) ? !odd : odd;
}, false);

// Split the building's walls and roof into about `count` patches. Roof under a part that stands on it is left out.
export function makePatches(parts, count, axis = 0) {
  const ca = Math.cos(axis * rad), sa = Math.sin(axis * rad);
  const solids = parts.flatMap(b => {
    // Vector tiles list each outer ring followed by its holes, which wind the other way.
    const polys = []; let outer = 0;
    for (const ring of b.rings) {
      const s = Math.sign(signedArea(ring));
      if (!polys.length || s === outer) { polys.push([ring]); outer = s; } else polys[polys.length - 1].push(ring);
    }
    return polys.map(rings => ({ rings, outer, h: b.h, base: b.base }));
  });
  let area = 0;
  for (const s of solids) for (const ring of s.rings) {
    area += signedArea(ring) * s.outer;
    ring.forEach((a, j) => { const b = ring[(j + 1) % ring.length]; if (!a[2]) area += Math.hypot(b[0] - a[0], b[1] - a[1]) * (s.h - s.base); });
  }
  const step = Math.max(0.8, Math.sqrt(area / count));
  const patches = [];
  const OUT = 0.25; // draw just outside the building's own surface
  for (const { rings, outer, h, base } of solids) {
    for (const ring of rings) ring.forEach((a, j) => {
      const b = ring[(j + 1) % ring.length], dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy);
      if (a[2] || len < 0.05 || h <= base) return;
      const nx = dy / len * outer, ny = -dx / len * outer;
      const along = nx * sa + ny * ca, across = nx * ca - ny * sa; // against the bearing of the first side
      const side = Math.abs(along) >= Math.abs(across) ? (along > 0 ? 1 : 3) : (across > 0 ? 2 : 4);
      const cols = Math.ceil(len / step), rows = Math.ceil((h - base) / step);
      for (let c = 0; c < cols; c++) for (let r = 0; r < rows; r++) {
        const u0 = c / cols, u1 = (c + 1) / cols, z0 = base + (h - base) * r / rows, z1 = base + (h - base) * (r + 1) / rows;
        const X = u => a[0] + dx * u + nx * OUT, Y = u => a[1] + dy * u + ny * OUT, m = (u0 + u1) / 2;
        // Leave out a wall that stands against another part of the same building.
        if (solids.length > 1 && solids.some(o => o.base <= (z0 + z1) / 2 && o.h > (z0 + z1) / 2 && within(o.rings[0], X(m), Y(m)))) continue;
        patches.push({ x: X(m), y: Y(m), z: (z0 + z1) / 2, nx, ny, nz: 0, side, area: len / cols * (z1 - z0),
          tri: [X(u0), Y(u0), z0, X(u1), Y(u1), z0, X(u1), Y(u1), z1, X(u0), Y(u0), z0, X(u1), Y(u1), z1, X(u0), Y(u0), z1] });
      }
    });
    const flat = [], holes = [];
    rings.forEach((ring, i) => { if (i) holes.push(flat.length / 2); for (const p of ring) flat.push(p[0], p[1]); });
    const ids = earcut(flat, holes), z = h + OUT;
    const split = (a, b, c) => {
      const len = [[a, b, c], [b, c, a], [c, a, b]].map(t => [Math.hypot(t[0][0] - t[1][0], t[0][1] - t[1][1]), t]).sort((p, q) => q[0] - p[0])[0];
      if (len[0] > step * 1.5) {
        const [p, q, o] = len[1], m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
        split(p, m, o); split(m, q, o); return;
      }
      const size = Math.abs((b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1])) / 2;
      const x = (a[0] + b[0] + c[0]) / 3, y = (a[1] + b[1] + c[1]) / 3;
      if (size > 1e-4 && !solids.some(o => o.base <= z && o.h > z && within(o.rings[0], x, y))) patches.push({ x, y, z, nx: 0, ny: 0, nz: 1, side: 0, area: size,
        tri: [a[0], a[1], z, b[0], b[1], z, c[0], c[1], z] });
    };
    for (let i = 0; i < ids.length; i += 3) split(...[0, 1, 2].map(k => [flat[ids[i + k] * 2], flat[ids[i + k] * 2 + 1]]));
  }
  return patches;
}

// Does the ray from (x, y, z) towards the sun pass through this building?
const hits = [];
function blocks(b, x, y, z, dx, dy, rise) {
  hits.length = 0;
  const e = b.edges;
  for (let i = 0; i < e.length; i += 4) {
    const ax = e[i] - x, ay = e[i + 1] - y, bx = e[i + 2] - x, by = e[i + 3] - y;
    const sa = dx * ay - dy * ax, sb = dx * by - dy * bx;
    if ((sa > 0) === (sb > 0)) continue;
    const u = sa / (sa - sb), t = (ax + (bx - ax) * u) * dx + (ay + (by - ay) * u) * dy;
    if (t > 0) hits.push(t);
  }
  if (!hits.length) return false;
  hits.sort((p, q) => p - q);
  if (hits.length % 2) hits.unshift(0); // started inside the footprint
  for (let i = 0; i < hits.length; i += 2)
    if (z + hits[i] * rise < b.h && z + hits[i + 1] * rise > b.base) return true;
  return false;
}

export const LIT = 0, SHADED = 1, AWAY = 2;

// For each patch: in the sun, shaded by another building, or turned away from the sun
// (which includes patches the building shades itself).
export function shade(patches, own, others, sun) {
  const dx = Math.sin(sun.az), dy = Math.cos(sun.az), rise = Math.tan(sun.alt);
  const cx = own.reduce((s, b) => s + b.cx, 0) / own.length, cy = own.reduce((s, b) => s + b.cy, 0) / own.length;
  const size = Math.max(...own.map(b => Math.hypot(b.cx - cx, b.cy - cy) + b.r)), low = Math.min(...own.map(b => b.base));
  const near = others.filter(b => {
    const x = b.cx - cx, y = b.cy - cy, along = x * dx + y * dy, gap = b.r + size;
    return Math.abs(x * dy - y * dx) < gap && along > -gap && along < (b.h - low) / rise + gap;
  });
  const flat = Math.cos(sun.alt), up = Math.sin(sun.alt);
  return Uint8Array.from(patches, p => {
    if (sun.alt <= 0 || (p.nx * dx + p.ny * dy) * flat + p.nz * up <= 0.01) return AWAY;
    if (own.some(b => blocks(b, p.x, p.y, p.z, dx, dy, rise))) return AWAY;
    return near.some(b => blocks(b, p.x, p.y, p.z, dx, dy, rise)) ? SHADED : LIT;
  });
}

// Share of the sun-facing surface that is lit, and lit area per side.
export function summarise(patches, state) {
  let lit = 0, shaded = 0; const sides = [0, 0, 0, 0, 0];
  patches.forEach((p, i) => {
    if (state[i] === LIT) { lit += p.area; sides[p.side] += p.area; } else if (state[i] === SHADED) shaded += p.area;
  });
  return { facing: lit + shaded, shadedShare: lit + shaded ? shaded / (lit + shaded) : 0, sides };
}

// Paint the ground shadows of all buildings on a square canvas, `half` metres each way from the origin.
export function paintGround(canvas, buildings, sun, half) {
  const c = canvas.getContext('2d'), k = canvas.width / 2 / half;
  c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, canvas.width, canvas.height);
  if (sun.alt <= 0) return;
  c.setTransform(k, 0, 0, -k, canvas.width / 2, canvas.height / 2);
  c.fillStyle = '#16243c'; c.beginPath();
  for (const b of buildings) {
    const len = b.h / Math.tan(sun.alt), sx = -Math.sin(sun.az) * len, sy = -Math.cos(sun.az) * len;
    if (Math.abs(b.cx) > half + b.r + len || Math.abs(b.cy) > half + b.r + len) continue;
    // Each wall sweeps out a four-sided shadow. All are wound the same way so overlaps stay filled.
    for (let i = 0; i < b.edges.length; i += 4) {
      const [x1, y1, x2, y2] = b.edges.slice(i, i + 4);
      const flip = (x2 - x1) * sy - (y2 - y1) * sx < 0;
      const [ax, ay, bx, by] = flip ? [x2, y2, x1, y1] : [x1, y1, x2, y2];
      c.moveTo(ax, ay); c.lineTo(bx, by); c.lineTo(bx + sx, by + sy); c.lineTo(ax + sx, ay + sy); c.closePath();
    }
  }
  c.fill();
  // Buildings are drawn slightly see-through, so keep shadows out from under them.
  c.globalCompositeOperation = 'destination-out'; c.fillStyle = '#000'; c.beginPath();
  for (const b of buildings) {
    if (Math.abs(b.cx) > half + b.r || Math.abs(b.cy) > half + b.r) continue;
    for (const ring of b.rings) { ring.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.closePath(); }
  }
  c.fill('evenodd');
  // Fade out towards the edge of the area that was worked out.
  const g = c.createRadialGradient(0, 0, half * 0.75, 0, 0, half);
  g.addColorStop(0, '#000'); g.addColorStop(1, 'transparent');
  c.globalCompositeOperation = 'destination-in'; c.fillStyle = g; c.fillRect(-half, -half, 2 * half, 2 * half);
  c.globalCompositeOperation = 'source-over';
}

// Map layer that draws the patches over the building, coloured by their state.
export class SunLayer {
  constructor(id, colours) {
    this.id = id; this.type = 'custom'; this.renderingMode = '3d'; this.count = 0;
    this.colours = colours.map(h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)));
  }
  onAdd(map, gl) {
    this.map = map; this.gl = gl;
    const make = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
    const p = this.program = gl.createProgram();
    gl.attachShader(p, make(gl.VERTEX_SHADER, 'uniform mat4 m;attribute vec3 pos;attribute vec3 col;varying vec3 c;void main(){c=col;gl_Position=m*vec4(pos,1.);}'));
    gl.attachShader(p, make(gl.FRAGMENT_SHADER, 'precision mediump float;varying vec3 c;void main(){gl_FragColor=vec4(c,1.);}'));
    gl.bindAttribLocation(p, 0, 'pos'); gl.bindAttribLocation(p, 1, 'col'); gl.linkProgram(p);
    this.uniform = gl.getUniformLocation(p, 'm');
    this.vao = gl.createVertexArray(); this.pos = gl.createBuffer(); this.col = gl.createBuffer();
    gl.bindVertexArray(this.vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.pos); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.col); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 3, gl.UNSIGNED_BYTE, true, 0, 0);
    gl.bindVertexArray(null);
  }
  setPatches(frame, patches) {
    this.frame = frame; this.patches = patches; this.count = patches.reduce((s, p) => s + p.tri.length / 3, 0);
    const gl = this.gl; gl.bindVertexArray(null); gl.bindBuffer(gl.ARRAY_BUFFER, this.pos);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(patches.flatMap(p => p.tri)), gl.STATIC_DRAW);
  }
  setState(state) {
    const out = new Uint8Array(this.count * 3); let o = 0;
    this.patches.forEach((p, i) => {
      const c = this.colours[state[i]], tone = p.nz ? 1 : 0.88 + 0.08 * p.nx; // keeps corners readable
      for (let v = 0; v < p.tri.length / 3; v++) for (const x of c) out[o++] = x * tone;
    });
    const gl = this.gl; gl.bindVertexArray(null); gl.bindBuffer(gl.ARRAY_BUFFER, this.col);
    gl.bufferData(gl.ARRAY_BUFFER, out, gl.DYNAMIC_DRAW); this.map.triggerRepaint();
  }
  clear() { this.count = 0; this.map.triggerRepaint(); }
  render(gl, args) {
    if (!this.count) return;
    // The map grows its buildings from flat between zoom 14 and 14.6; follow it.
    const grow = Math.min(1, Math.max(0, (this.map.getZoom() - 14) / 0.6));
    if (!grow) return;
    const a = args.defaultProjectionData.mainMatrix, { mx, my, perMetre: s } = this.frame, m = new Float32Array(16);
    for (let i = 0; i < 4; i++) {
      m[i] = a[i] * s; m[4 + i] = -a[4 + i] * s; m[8 + i] = a[8 + i] * s * grow;
      m[12 + i] = a[i] * mx + a[4 + i] * my + a[12 + i];
    }
    gl.useProgram(this.program); gl.uniformMatrix4fv(this.uniform, false, m);
    gl.enable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE); gl.disable(gl.BLEND);
    gl.bindVertexArray(this.vao); gl.drawArrays(gl.TRIANGLES, 0, this.count); gl.bindVertexArray(null);
  }
}
