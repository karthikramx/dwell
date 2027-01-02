// Two ways to look around from inside the city, for computers only: a helicopter that flies between the towers, and the view from a balcony.
// Both move the eye itself, while the map normally turns round a point on the ground. Positions are in the frame of City in models/layer.js:
// x metres east, y up, z south. A pitch of 0 looks straight down, 90 at the horizon and more than that at the sky, as on the map.
import * as Sun from './sun.js';

const rad = Math.PI / 180, EARTH = 40075016.686;
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v)), mix = (a, b, t) => a + (b - a) * t;
const around = d => ((d + 180) % 360 + 360) % 360 - 180; // an angle as -180 to 180
const COMPASS = ['north', 'north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west'];
const compass = bearing => COMPASS[Math.round(((bearing % 360) + 360) % 360 / 45) % 8];

const CELL = 4, COARSE = 3, LOW = 30, GAP = 8; // metres a cell, cells in a step of a route, height a route passes over, clearance in metres
const SPEED = 26, FAST = 60, FLOOR = 3.2, EYE = 1.6, OUT = 3.2; // metres a second, metres; OUT is from the wall to the eye
const HANDLERS = ['dragPan', 'dragRotate', 'scrollZoom', 'doubleClickZoom', 'keyboard', 'boxZoom', 'touchZoomRotate'];
const KEYS = { KeyW: 'ahead', ArrowUp: 'ahead', KeyS: 'back', ArrowDown: 'back', KeyA: 'left', KeyD: 'right', ArrowLeft: 'turnLeft', ArrowRight: 'turnRight', KeyE: 'up', KeyQ: 'down', ShiftLeft: 'fast', ShiftRight: 'fast' };

// ---- What stands where ----
const holds = (solid, x, n) => { // is a point inside a footprint? Holes count as outside
  let odd = false;
  for (const ring of solid.rings) for (let i = 0; i < ring.length; i++) {
    const a = ring[i], b = ring[(i + 1) % ring.length];
    if ((a[1] > n) !== (b[1] > n) && x < a[0] + (b[0] - a[0]) * (n - a[1]) / (b[1] - a[1])) odd = !odd;
  }
  return odd;
};

// Heights of the city on a grid, and routes between the tall buildings.
class Heights {
  constructor(solids, [x0, n0, x1, n1]) {
    this.x0 = x0; this.n0 = n0; this.w = Math.ceil((x1 - x0) / CELL); this.d = Math.ceil((n1 - n0) / CELL); this.top = new Uint8Array(this.w * this.d);
    for (const s of solids) {
      const h = Math.min(255, Math.ceil(s.h)), i0 = Math.max(0, this.col(s.cx - s.r) - 1), i1 = Math.min(this.w - 1, this.col(s.cx + s.r) + 1), j0 = Math.max(0, this.row(s.cy - s.r) - 1), j1 = Math.min(this.d - 1, this.row(s.cy + s.r) + 1);
      for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const k = j * this.w + i; if (this.top[k] < h && holds(s, x0 + (i + 0.5) * CELL, n0 + (j + 0.5) * CELL)) this.top[k] = h; }
      for (const ring of s.rings) for (const p of ring) { const i = this.col(p[0]), j = this.row(p[1]); if (i >= 0 && j >= 0 && i < this.w && j < this.d) this.top[j * this.w + i] = Math.max(this.top[j * this.w + i], h); } // thin buildings can miss every middle
    }
    // For routes: steps of 12 m that a tall building stands on or beside, and how many steps away the nearest one is.
    this.cw = Math.floor(this.w / COARSE); this.cd = Math.floor(this.d / COARSE); this.away = new Uint8Array(this.cw * this.cd).fill(255);
    const line = [];
    for (let j = 0; j < this.cd * COARSE; j++) for (let i = 0; i < this.cw * COARSE; i++) if (this.top[j * this.w + i] > LOW) { const k = Math.floor(j / COARSE) * this.cw + Math.floor(i / COARSE); if (this.away[k]) { this.away[k] = 0; line.push(k); } }
    for (let q = 0; q < line.length; q++) for (const k of this.beside(line[q])) if (this.away[k] === 255 && this.away[line[q]] < 20) { this.away[k] = this.away[line[q]] + 1; line.push(k); }
  }
  col(x) { return Math.floor((x - this.x0) / CELL); }
  row(n) { return Math.floor((n - this.n0) / CELL); }
  beside(k) { const i = k % this.cw, out = []; for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) { const c = i + di, o = k + dj * this.cw + di; if ((di || dj) && c >= 0 && c < this.cw && o >= 0 && o < this.away.length) out.push(o); } return out; }
  // The tallest thing within `gap` metres.
  above(x, n, gap) {
    let h = 0; const g = Math.ceil(gap / CELL), i = this.col(x), j = this.row(n);
    for (let dj = -g; dj <= g; dj++) for (let di = -g; di <= g; di++) if (di * di + dj * dj <= g * g && i + di >= 0 && i + di < this.w && j + dj >= 0 && j + dj < this.d) h = Math.max(h, this.top[(j + dj) * this.w + i + di]);
    return h;
  }
  step([x, n]) { const s = CELL * COARSE; return clamp(Math.floor((n - this.n0) / s), 0, this.cd - 1) * this.cw + clamp(Math.floor((x - this.x0) / s), 0, this.cw - 1); }
  middle(k) { const s = CELL * COARSE; return [this.x0 + (k % this.cw + 0.5) * s, this.n0 + (Math.floor(k / this.cw) + 0.5) * s]; }
  // The nearest step with room round it.
  open(at) {
    const seen = new Set([this.step(at)]), line = [...seen];
    for (let q = 0; q < line.length && q < 20000; q++) { if (this.away[line[q]] >= 3) return line[q]; for (const k of this.beside(line[q])) if (!seen.has(k)) { seen.add(k); line.push(k); } }
    return line[0];
  }
  // A* that keeps two steps clear of tall buildings but likes to pass near them. Returns points [x, n], or null.
  route(from, to) {
    const a = this.open(from), b = this.open(to), cost = new Map([[a, 0]]), back = new Map(), heap = [[0, a]], shut = new Set(), { cw } = this;
    const left = k => Math.hypot(k % cw - b % cw, Math.floor(k / cw) - Math.floor(b / cw));
    const push = e => { let i = heap.push(e) - 1; while (i) { const p = (i - 1) >> 1; if (heap[p][0] <= e[0]) break; heap[i] = heap[p]; i = p; } heap[i] = e; };
    const pop = () => { const first = heap[0], e = heap.pop(); if (heap.length) { let i = 0; for (;;) { let c = 2 * i + 1; if (c >= heap.length) break; if (c + 1 < heap.length && heap[c + 1][0] < heap[c][0]) c++; if (heap[c][0] >= e[0]) break; heap[i] = heap[c]; i = c; } heap[i] = e; } return first; };
    while (heap.length && shut.size < 60000) {
      const [, k] = pop(); if (shut.has(k)) continue; shut.add(k);
      if (k === b) { const path = [b]; while (back.has(path[0])) path.unshift(back.get(path[0])); return path.map(p => this.middle(p)); }
      for (const o of this.beside(k)) {
        const d = this.away[o]; if (d < 2 || shut.has(o)) continue;
        const c = cost.get(k) + (o % cw !== k % cw && Math.abs(o - k) > 1 ? 1.414 : 1) * (d === 2 ? 1.8 : d > 5 ? 2.2 : 1);
        if (c < (cost.get(o) ?? Infinity)) { cost.set(o, c); back.set(o, k); push([c + left(o), o]); }
      }
    }
    return null;
  }
}

// ---- Balconies ----
// The walls of some buildings: { a, b, len, nx, nn (pointing out), solid }.
function wallsOf(solids) {
  const out = [];
  for (const solid of solids) for (const ring of solid.rings) ring.forEach((a, i) => {
    const b = ring[(i + 1) % ring.length], len = Math.hypot(b[0] - a[0], b[1] - a[1]); if (a[2] || len < 2.5) return;
    let nx = (b[1] - a[1]) / len, nn = (a[0] - b[0]) / len; const mx = (a[0] + b[0]) / 2, mn = (a[1] + b[1]) / 2;
    if (holds(solid, mx + nx * 0.2, mn + nn * 0.2)) { nx = -nx; nn = -nn; }
    out.push({ a, b, len, nx, nn, solid });
  });
  return out;
}
// How far one can see out of a wall, up to `far` metres. `turn` is in degrees from straight ahead, which also needs room to both sides of the balcony.
function clearance(wall, x, n, y, solids, turn = 0, far = 26) {
  const near = solids.filter(s => s.h > y && s.base < y + 1 && Math.hypot(s.cx - x, s.cy - n) < s.r + far + 4), c = Math.cos(turn * rad), q = Math.sin(turn * rad);
  const blocked = (d, s) => { const o = turn ? OUT + d * c : d, w = turn ? d * q : s, px = x + wall.nx * o - wall.nn * w, pn = n + wall.nn * o + wall.nx * w; return near.some(b => holds(b, px, pn)); };
  for (let d = 0.6; d < far; d += 1.2) if (blocked(d, 0) || (!turn && d < 5 && (blocked(d, 2.4) || blocked(d, -2.4)))) return d;
  return far;
}
// The first wall under a ray { x, n, y, dx, dn, dy }, with the place it was hit. For a roof, the edge of it nearest to the viewer.
function hitWall(walls, solids, ray) {
  let best = null;
  for (const w of walls) {
    const ex = w.b[0] - w.a[0], en = w.b[1] - w.a[1], det = ray.dx * en - ray.dn * ex; if (Math.abs(det) < 1e-9) continue;
    const t = ((w.a[0] - ray.x) * en - (w.a[1] - ray.n) * ex) / det, u = ((w.a[0] - ray.x) * ray.dn - (w.a[1] - ray.n) * ray.dx) / det, y = ray.y + ray.dy * t;
    if (t > 0 && u >= 0 && u <= 1 && y >= w.solid.base && y <= w.solid.h && (!best || t < best.t)) best = { t, wall: w, u, y };
  }
  for (const s of solids) {
    const t = (s.h - ray.y) / ray.dy, x = ray.x + ray.dx * t, n = ray.n + ray.dn * t; if (!(t > 0) || (best && t >= best.t) || !holds(s, x, n)) continue;
    const own = walls.filter(w => w.solid === s && w.nx * ray.dx + w.nn * ray.dn < 0).map(wall => { const u = clamp(((x - wall.a[0]) * (wall.b[0] - wall.a[0]) + (n - wall.a[1]) * (wall.b[1] - wall.a[1])) / wall.len ** 2, 0, 1); return { t, wall, u, y: s.h, d: Math.hypot(mix(wall.a[0], wall.b[0], u) - x, mix(wall.a[1], wall.b[1], u) - n) }; }).sort((p, q) => p.d - q.d)[0];
    if (own) best = own;
  }
  return best;
}
// The two parts of the city that have buildings: [west, south, east, north], and for the Old City low landmarks for the tour to visit, as it has few tall towers.
const AREAS = [{ box: [78.325, 17.395, 78.412, 17.472], radius: 9000, stops: [] },
  { box: [78.461, 17.349, 78.489, 17.375], radius: 2100, stops: [['Mecca Masjid', 78.4733, 17.3603], ['Char Kaman', 78.4749, 17.3625], ['Machli Kaman', 78.4753, 17.3643], ['Chowmahalla Palace', 78.4719, 17.3580], ['Mir Alam Mandi', 78.4785, 17.3652], ['Salar Jung Museum', 78.4803, 17.3713]] }];
const areaAt = ({ lng, lat }) => { const off = ({ box: [w, s, e, n] }) => Math.hypot(Math.max(w - lng, 0, lng - e), Math.max(s - lat, 0, lat - n)); return AREAS.reduce((a, b) => off(b) < off(a) ? b : a); };
const floorsOf = s => [Math.max(1, Math.ceil(s.base / FLOOR)), Math.max(1, Math.floor(s.h / FLOOR) - 1)];

// `places` are the buildings with a name: { name, of, model }. `leave(mode)` puts the page back; `say` shows a short message.
export function createAir({ map, city, detailed, archive, overrides, places, leave, say }) {
  const MAP_FOV = map.getVerticalFieldOfView(), $ = id => document.getElementById(id), canvas = map.getCanvas(), still = matchMedia('(prefers-reduced-motion:reduce)');
  let mode = null, eye = null, frame = null, solids = [], heights = null, targets = [], limits = null;
  let loop = 0, last = 0, told = 0, glide = null, look = null, back = null, spot = null, walls = [], name = '', drawn = '', visit = 0;
  const keys = new Set(), heli = { v: [0, 0, 0], auto: true, path: [], seen: [], sway: 0, rest: 0, off: [0, 0] };

  // ---- The camera ----
  const height = () => map.getContainer().clientHeight, lens = fov => height() / 2 / Math.tan(fov * rad / 2); // from the eye to the screen, in pixels
  const perPixel = (lat, zoom) => EARTH * Math.cos(lat * rad) / (512 * 2 ** zoom);
  const forward = ({ bearing, pitch }) => { const s = Math.sin(pitch * rad); return [s * Math.sin(bearing * rad), -Math.cos(pitch * rad), -s * Math.cos(bearing * rad)]; };
  // The map wants a point ahead of the eye. `reach` is how far ahead: it also sets how near things may come before they are cut off (about 1/50 of it).
  function show(e) {
    const key = [e.x, e.y, e.z, e.bearing, e.pitch, e.roll, e.fov, height()].map(v => v.toFixed(3)).join(); if (key === drawn) return; drawn = key;
    const [dx, dy, dz] = forward(e), c = city(), x = e.x + dx * e.reach, z = e.z + dz * e.reach;
    const [lng, lat] = Sun.lngLatOf(c.origin[0] + x * c.perMetre, c.origin[1] + z * c.perMetre), at = 500 * e.near;
    c.follow = { at: [e.x + Math.sin(e.bearing * rad) * at, e.z - Math.cos(e.bearing * rad) * at], half: 900 };
    if (Math.abs(map.getVerticalFieldOfView() - e.fov) > 0.01) map.setVerticalFieldOfView(e.fov);
    map.jumpTo({ center: [lng, lat], elevation: e.y + dy * e.reach, zoom: Math.log2(EARTH * Math.cos(lat * rad) * lens(e.fov) / (512 * e.reach)), bearing: e.bearing, pitch: e.pitch, roll: e.roll, padding: { top: 0, bottom: 0, left: 0, right: e.pad } });
  }
  // Where the eye is for an ordinary camera of the map.
  function eyeOf({ center, zoom, bearing, pitch, pad = 0 }) {
    const c = city(), [x, z] = c.local([(center.lng + 180) / 360, Sun.makeFrame([center.lng, center.lat]).my]), reach = perPixel(center.lat, zoom) * lens(MAP_FOV), [dx, dy, dz] = forward({ bearing, pitch });
    return { x: x - dx * reach, y: -dy * reach, z: z - dz * reach, bearing, pitch, roll: 0, fov: MAP_FOV, reach, pad, near: 0 };
  }
  const camera = () => ({ center: map.getCenter(), zoom: map.getZoom(), bearing: map.getBearing(), pitch: map.getPitch(), pad: map.getPadding().right });
  function glideTo(to, ms, done) { glide = { from: { ...eye }, to, ms: still.matches ? 1 : ms, t: 0, done }; }
  function stepGlide(dt) {
    const g = glide; g.t = Math.min(1, g.t + dt * 1000 / g.ms); const t = g.t * g.t * (3 - 2 * g.t), { from: a, to: b } = g;
    eye = { ...b, reach: Math.exp(mix(Math.log(a.reach), Math.log(b.reach), t)), bearing: a.bearing + around(b.bearing - a.bearing) * t };
    for (const k of ['x', 'y', 'z', 'pitch', 'roll', 'fov', 'pad', 'near']) eye[k] = mix(a[k], b[k], t);
    if (g.t === 1) { glide = null; g.done?.(); }
  }

  // ---- Coming and going ----
  async function survey(area) { // every building of one area, as sun.js sees it
    const c = city(); frame = { mx: c.origin[0], my: c.origin[1], perMetre: c.perMetre };
    const [w, s, e, n] = area.box, centre = area === AREAS[0] ? undefined : Sun.makeFrame([(w + e) / 2, (s + n) / 2]);
    area.mapped ??= Sun.loadBuildings(archive, frame, area.radius, overrides(), centre).catch(err => { area.mapped = null; throw err; });
    const all = await area.mapped, gone = new Set([...detailed.values()].flatMap(l => [l.model.id, ...l.model.replaces ?? []]));
    return [...all.filter(b => !gone.has(b.id)), ...[...detailed.values()].flatMap(l => l.solids(frame))];
  }
  const solid = v => { for (const l of ['3d-building', '3d-building_part']) map.setPaintProperty(l, 'fill-extrusion-opacity', v); }; // up close one should not see through them
  function take(next) {
    mode = next; map.stop(); back = camera(); eye = eyeOf(back); drawn = '';
    for (const h of HANDLERS) map[h].disable();
    map.setCenterClampedToGround(false); map.setMaxPitch(180); map.setMaxZoom(24);
    // One size of tile for the whole city, or they would be cut again at every step of the way.
    for (const s of ['b', 'base', 'tr']) map.getSource(s).calculateTileZoom = () => 14;
    for (const l of ['road-label', 'sun-surface']) if (map.getLayer(l)) map.setLayoutProperty(l, 'visibility', 'none');
    solid(1); document.body.classList.add('air'); $('air').hidden = false; $('air').dataset.mode = mode; canvas.style.cursor = 'grab';
    look = null; keys.clear(); last = performance.now(); loop = requestAnimationFrame(tick);
  }
  function release(to) {
    cancelAnimationFrame(loop); const was = mode; mode = null; glide = null; city().follow = null; city().setBalcony(null);
    map.setVerticalFieldOfView(MAP_FOV); map.setCenterClampedToGround(true);
    map.jumpTo({ center: to.center, zoom: to.zoom, bearing: to.bearing, pitch: to.pitch, roll: 0, elevation: 0, padding: { top: 0, bottom: 0, left: 0, right: to.pad ?? 0 } });
    map.setMaxPitch(85); map.setMaxZoom(22);
    for (const s of ['b', 'base', 'tr']) delete map.getSource(s).calculateTileZoom;
    for (const l of ['road-label', 'sun-surface']) if (map.getLayer(l)) map.setLayoutProperty(l, 'visibility', 'visible');
    solid(0.88); for (const h of HANDLERS) map[h].enable();
    document.body.classList.remove('air'); $('air').hidden = true; canvas.style.cursor = ''; leave(was);
  }
  function stop() {
    if (!mode || glide?.leaving) return;
    let to = back; keys.clear();
    if (mode === 'fly') { // come down to the map where the helicopter is
      const c = city(), at = 260, s = eye.bearing * rad, [lng, lat] = Sun.lngLatOf(c.origin[0] + (eye.x + Math.sin(s) * at) * c.perMetre, c.origin[1] + (eye.z - Math.cos(s) * at) * c.perMetre);
      to = { center: { lng, lat }, zoom: 16.2, bearing: eye.bearing, pitch: 60, pad: 0 };
    } else city().setBalcony(null);
    glideTo(eyeOf(to), 1500, () => release(to)); glide.leaving = true;
  }

  // ---- Helicopter ----
  async function fly() {
    if (mode) return; const mine = ++visit;
    say('Starting the engine', 8000); const area = areaAt(map.getCenter());
    try { solids = await survey(area); } catch (err) { console.error(err); return say('The helicopter could not start. Check your connection and try again.', 5000); }
    if (mine !== visit || mode) return;
    const c = city(), [w, s, e, n] = area.box, [x0, z0] = c.local([(w + 180) / 360, Sun.makeFrame([w, n]).my]), [x1, z1] = c.local([(e + 180) / 360, Sun.makeFrame([e, s]).my]);
    limits = [x0, -z1, x1, -z0]; heights = new Heights(solids, limits);
    targets = places.flatMap(({ name, of, model }) => {
      const layer = detailed.get(model.id); if (!layer) return [];
      const own = layer.solids(frame).filter(b => b.id === `${model.id}/${of}` || b.id.startsWith(`${model.id}/${of}-`)); if (!own.length) return [];
      const tall = own.reduce((a, b) => b.h > a.h ? b : a), mid = k => own.reduce((s, b) => s + b[k], 0) / own.length;
      return [{ name, x: mid('cx'), n: mid('cy'), tall: tall.h, own }];
    }).filter(t => t.x > x0 && t.x < x1 && t.n > limits[1] && t.n < limits[3]);
    for (const [name, lng, lat] of area.stops) { const [x, z] = c.local([(lng + 180) / 360, Sun.makeFrame([lng, lat]).my]); targets.push({ name, x, n: -z, tall: 50, own: [{ cx: x, cy: -z, r: 20 }] }); }
    say(''); take('fly');
    const [px, pz] = c.local([(back.center.lng + 180) / 360, Sun.makeFrame([back.center.lng, back.center.lat]).my]), [sx, sn] = heights.middle(heights.open([clamp(px, x0 + 60, x1 - 60), clamp(-pz, limits[1] + 60, limits[3] - 60)]));
    Object.assign(heli, { v: [0, 0, 0], auto: true, path: [[sx, sn]], seen: [], sway: 0, rest: 0, off: [0, 0] });
    showAuto(); plan([sx, sn], back.bearing);
    const ahead = heli.path[Math.min(8, heli.path.length - 1)], bearing = heli.path.length > 1 ? Math.atan2(ahead[0] - sx, ahead[1] - sn) / rad : back.bearing;
    heli.bearing = bearing; heli.pitch = 82; heli.roll = 0;
    glideTo({ x: sx, y: Math.max(64, heights.above(sx, sn, GAP) + GAP), z: -sn, bearing, pitch: 82, roll: 0, fov: 52, reach: 90, pad: 0, near: 1 }, 3200);
  }
  // Add the way to another tall building to the route: not too far, more or less ahead, and not one just seen.
  function plan(from, bearing) {
    const score = t => { const d = Math.hypot(t.x - from[0], t.n - from[1]); return Math.abs(d - 450) / 450 + Math.abs(around(Math.atan2(t.x - from[0], t.n - from[1]) / rad - bearing)) / 90; };
    const next = targets.filter(t => t.tall > 45 && !heli.seen.includes(t) && Math.hypot(t.x - from[0], t.n - from[1]) > 160).sort((a, b) => score(a) - score(b));
    for (const t of next.slice(0, 5)) {
      heli.seen.push(t); if (heli.seen.length > targets.length / 2) heli.seen.shift();
      const way = heights.route(from, [t.x, t.n]); if (way?.length > 3) { heli.path.push(...way.slice(1)); return; }
    }
  }
  function autopilot(dt) {
    const p = heli.path, here = [eye.x, -eye.z], far = q => Math.hypot(q[0] - here[0], q[1] - here[1]);
    let near = 0; for (let i = 1; i < Math.min(p.length, 14); i++) if (far(p[i]) < far(p[near])) near = i; // the nearest point of the next stretch
    p.splice(0, near);
    if (p.length < 26) { const a = p.at(-1), b = p.at(-6) ?? here; plan(a, Math.atan2(a[0] - b[0], a[1] - b[1]) / rad); }
    const goal = p[Math.min(3, p.length - 1)], away = Math.atan2(goal[0] - here[0], goal[1] - here[1]) / rad, speed = p.length < 3 ? 0 : SPEED * (0.4 + 0.6 * Math.max(0, Math.cos(around(away - heli.bearing) * rad)));
    heli.sway += dt; const want = 60 + 16 * Math.sin(heli.sway / 11);
    const ahead = p[Math.min(6, p.length - 1)], turn = around(Math.atan2(ahead[0] - here[0], ahead[1] - here[1]) / rad - heli.bearing);
    return { want: [Math.sin(away * rad) * speed, clamp((want - eye.y) * 0.5, -6, 6), Math.cos(away * rad) * speed], turn: p.length < 3 ? 0 : clamp(turn * 1.1, -38, 38), agility: 1.6 };
  }
  function pilot() {
    const has = k => keys.has(k) ? 1 : 0, s = heli.bearing * rad, speed = has('fast') ? FAST : SPEED, on = has('ahead') - has('back'), side = has('right') - has('left'), l = Math.max(1, Math.hypot(on, side));
    return { want: [(Math.sin(s) * on + Math.cos(s) * side) * speed / l, (has('up') - has('down')) * speed * 0.6, (Math.cos(s) * on - Math.sin(s) * side) * speed / l], turn: (has('turnRight') - has('turnLeft')) * 60, agility: 2.2, side };
  }
  function stepFly(dt) {
    const { want, turn, agility, side = 0 } = heli.auto ? autopilot(dt) : pilot(), k = 1 - Math.exp(-agility * dt), v = heli.v;
    for (let i = 0; i < 3; i++) v[i] += (want[i] - v[i]) * k;
    heli.spin = mix(heli.spin ?? 0, turn, 1 - Math.exp(-3 * dt)); heli.bearing += heli.spin * dt;
    // Keep clear of buildings: slide along them, and in the tour climb over what is in the way.
    const free = (x, n, y) => heights.above(x, n, GAP) + (y > 10 ? 4 : 0) < y || heights.above(x, n, GAP) <= heights.above(eye.x, -eye.z, GAP);
    let x = eye.x + v[0] * dt, n = -eye.z + v[2] * dt, y = eye.y + v[1] * dt;
    if (!free(x, n, eye.y)) { if (free(x, -eye.z, eye.y)) { n = -eye.z; v[2] = 0; } else if (free(eye.x, n, eye.y)) { x = eye.x; v[0] = 0; } else { x = eye.x; n = -eye.z; v[0] = v[2] = 0; } if (heli.auto) y += 14 * dt; }
    x = clamp(x, limits[0] + 40, limits[2] - 40); n = clamp(n, limits[1] + 40, limits[3] - 40);
    y = clamp(y, Math.max(8, Math.min(eye.y + 20 * dt, heights.above(x, n, GAP) + 4)), 500);
    if (y !== eye.y + v[1] * dt) v[1] = 0;
    // The person can look round during the tour; it faces ahead again a moment after they let go.
    if (heli.auto && !look && (heli.rest -= dt) < 0) { const f = Math.exp(-1.5 * dt); heli.off[0] *= f; heli.off[1] *= f; }
    const speed = Math.hypot(v[0], v[2]); heli.roll = mix(heli.roll, still.matches ? 0 : clamp(heli.spin * speed / SPEED * 0.22 + side * 4, -9, 9), 1 - Math.exp(-2.5 * dt));
    eye = { ...eye, x, y, z: -n, bearing: heli.bearing + heli.off[0], pitch: clamp(heli.pitch + heli.off[1] - (still.matches ? 0 : speed / SPEED * 2), 5, 150), roll: heli.roll };
  }
  function setAuto(on) {
    if (heli.auto === on) return; heli.auto = on;
    if (on) { heli.path = [[eye.x, -eye.z]]; heli.rest = 0; heli.pitch = 82; heli.off = [around(eye.bearing - heli.bearing), eye.pitch - 82]; plan(heli.path[0], heli.bearing); }
    else { heli.bearing += heli.off[0]; heli.pitch += heli.off[1]; heli.off = [0, 0]; } // keep looking the same way
    showAuto();
  }
  const showAuto = () => { $('airAuto').setAttribute('aria-pressed', heli.auto); };

  // ---- Balcony ----
  // `ray` is the click in the frame of City: { x, y, z, dx, dy, dz }, or null. `id` is the building, as in the groups of sun.js.
  async function stand({ id, title, ray }) {
    if (mode) return; const mine = ++visit; let all;
    try { all = await survey(areaAt(map.getCenter())); } catch (err) { console.error(err); return say('Could not load the buildings round this one. Check your connection and try again.', 5000); }
    if (mine !== visit || mode) return;
    const own = all.filter(b => b.group === id || b.group.startsWith(id + '-')).filter(b => b.h > FLOOR + 0.5); solids = all; walls = wallsOf(own); name = title;
    const hit = ray && hitWall(walls, own, { x: ray.x, n: -ray.z, y: ray.y, dx: ray.dx, dn: -ray.dz, dy: ray.dy }), tall = own.reduce((a, b) => b.h > (a?.h ?? 0) ? b : a, null);
    let to = null;
    if (hit) to = settle(hit.wall, hit.u, Math.floor(hit.y / FLOOR));
    if (!to && tall) { for (const turn of [180, 90, 270, 0]) { const s = (map.getBearing() + turn) * rad; if ((to = best(Math.sin(s), Math.cos(s), hit ? hit.y : tall.h * 0.7, tall.cx, tall.cy))) break; } } // towards the viewer if possible
    if (!to) return say(own.length ? 'No wall of this building has an open view' : 'Nothing tall enough to stand on here yet. If it is still being built, switch it to its finished stage first.', 4000);
    take('balcony'); step(to, 2600);
  }
  // A place on a wall, moved along it if something is in the way there. Null when nowhere on it has a view. `wide` asks for a view to the left and right too, `room` for metres ahead.
  function settle(wall, u, floor, wide = false, room = 12) {
    const [lo, hi] = floorsOf(wall.solid), f = clamp(floor, lo, hi), y = f * FLOOR, edge = Math.min(0.5, 3 / wall.len), tries = [u, 0.5, 0.25, 0.75].map(v => clamp(v, edge, 1 - edge));
    for (const v of tries) { const x = mix(wall.a[0], wall.b[0], v), n = mix(wall.a[1], wall.b[1], v); if ((wide ? [0, -40, 40] : [0]).every(a => clearance(wall, x, n, y + EYE, solids, a) > room)) return { wall, u: v, floor: f, x, n }; }
    return null;
  }
  // The wall nearest to a place that faces a direction and has a view.
  function best(nx, nn, y, x, n) {
    const list = walls.filter(w => w.nx * nx + w.nn * nn > 0.7).map(w => ({ w, d: Math.hypot((w.a[0] + w.b[0]) / 2 - x, (w.a[1] + w.b[1]) / 2 - n) - Math.min(20, w.len) - (w.solid.h >= y ? 40 : 0) })).sort((a, b) => a.d - b.d);
    for (const [wide, room] of [[true, 12], [false, 12], [false, 4]]) for (const { w } of list.slice(0, 40)) { const s = settle(w, 0.5, Math.floor(y / FLOOR), wide, room); if (s) return s; }
    return null;
  }
  function step(to, ms) {
    const turned = spot && mode === 'balcony' && spot.wall === to.wall ? [...spot.aim] : [0, 80]; spot = to;
    const { wall: w } = to, y = to.floor * FLOOR, facing = Math.atan2(w.nx, w.nn) / rad; spot.facing = facing; spot.aim = turned;
    city().setBalcony({ x: to.x, y, z: -to.n, facing });
    glideTo({ x: to.x + w.nx * OUT, y: y + EYE, z: -(to.n + w.nn * OUT), bearing: facing + turned[0], pitch: turned[1], roll: 0, fov: spot.fov ?? 55, reach: 30, pad: 0, near: 1 }, ms);
    $('airUp').disabled = to.floor >= floorsOf(w.solid)[1]; $('airDown').disabled = to.floor <= floorsOf(w.solid)[0];
  }
  function changeFloor(by) { if (glide) return; const { wall, u, floor } = spot, to = settle(wall, u, floor + by); if (to && to.floor !== floor) step(to, 500); else if (!to) say('Something blocks the view from there', 2500); }
  function changeSide() {
    if (glide) return; const { wall: w, floor, x, n } = spot; let [nx, nn] = [w.nx, w.nn];
    for (let i = 0; i < 3; i++) { [nx, nn] = [nn, -nx]; const to = best(nx, nn, floor * FLOOR, x, n); if (to) return step(to, 1500); }
    say('The other sides have no open view', 2500);
  }
  function stepBalcony(dt) {
    const has = k => keys.has(k) ? 1 : 0, a = spot.aim, k = 1 - Math.exp(-14 * dt), f = eye.fov / 55;
    a[0] = clamp(a[0] + (has('turnRight') + has('right') - has('turnLeft') - has('left')) * 60 * dt * f, -115, 115); a[1] = clamp(a[1] + (has('ahead') - has('back')) * 45 * dt * f, 15, 150);
    const near = (from, to, e) => Math.abs(to - from) < e ? to : mix(from, to, k); // settles, so that nothing is drawn while nobody moves
    eye = { ...eye, bearing: near(eye.bearing, eye.bearing + around(spot.facing + a[0] - eye.bearing), 0.01), pitch: near(eye.pitch, a[1], 0.01), fov: near(eye.fov, spot.fov ?? 55, 0.02) };
  }

  // ---- Every frame ----
  function tick(now) {
    if (!mode) return; loop = requestAnimationFrame(tick);
    const dt = clamp((now - last) / 1000, 0, 0.1); last = now; advance(dt);
    if (now - told > 200) { told = now; tell(); }
  }
  function advance(dt) { if (!mode) return; if (glide) stepGlide(dt); else if (mode === 'fly') stepFly(dt); else stepBalcony(dt); if (mode) show(eye); }
  function write(id, text) { if ($(id).textContent !== text) $(id).textContent = text; }
  function tell() {
    if (!mode) return;
    if (mode === 'balcony') { write('airName', name); write('airSay', `About floor ${spot.floor}, ${Math.round(spot.floor * FLOOR)} m up. Looking ${compass(eye.bearing)}.`); return; }
    const near = targets.map(t => ({ t, d: Math.min(...t.own.map(b => Math.hypot(b.cx - eye.x, b.cy + eye.z) - b.r)) })).sort((a, b) => a.d - b.d)[0];
    write('airName', near && near.d < 160 ? `Passing ${near.t.name}` : 'Over western Hyderabad');
    write('airSay', `${Math.round(eye.y)} m up, ${Math.round(Math.hypot(heli.v[0], heli.v[2]) * 3.6)} km/h, looking ${compass(eye.bearing)}`);
  }

  // ---- Mouse, keys and buttons ----
  canvas.addEventListener('pointerdown', e => { if (!mode || glide || e.button > 2) return; look = [e.clientX, e.clientY]; canvas.setPointerCapture(e.pointerId); canvas.style.cursor = 'grabbing'; });
  canvas.addEventListener('pointermove', e => {
    if (!mode || !look || glide) return; const k = eye.fov / height(), dx = (look[0] - e.clientX) * k, dy = (e.clientY - look[1]) * k; look = [e.clientX, e.clientY];
    if (mode === 'balcony') { spot.aim[0] = clamp(spot.aim[0] + dx, -115, 115); spot.aim[1] = clamp(spot.aim[1] + dy, 15, 150); }
    else if (heli.auto) { heli.off[0] = clamp(heli.off[0] + dx, -180, 180); heli.off[1] = clamp(heli.off[1] + dy, -70, 60); heli.rest = 1.5; } else { heli.bearing += dx; heli.pitch = clamp(heli.pitch + dy, 5, 150); }
  });
  const drop = () => { look = null; if (mode) canvas.style.cursor = 'grab'; };
  canvas.addEventListener('pointerup', drop); canvas.addEventListener('pointercancel', drop);
  canvas.addEventListener('wheel', e => {
    if (!mode) return; e.preventDefault(); if (glide) return;
    if (mode === 'balcony') spot.fov = clamp((spot.fov ?? 55) * Math.exp(e.deltaY * 0.0012), 12, 70);
  }, { passive: false });
  addEventListener('keydown', e => {
    if (!mode || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); return stop(); }
    const k = KEYS[e.code]; if (!k) { if (e.key === '/') e.stopImmediatePropagation(); return; }
    e.preventDefault(); e.stopImmediatePropagation(); if (glide) return;
    if (mode === 'balcony' && (k === 'up' || k === 'down')) { if (!e.repeat) changeFloor(k === 'up' ? 1 : -1); return; }
    keys.add(k); if (mode === 'fly' && k !== 'fast') setAuto(false);
  }, true);
  addEventListener('keyup', e => { if (KEYS[e.code]) keys.delete(KEYS[e.code]); });
  addEventListener('blur', () => keys.clear());
  $('airLeave').addEventListener('click', stop); $('airAuto').addEventListener('click', () => { if (!glide) setAuto(!heli.auto); });
  $('airUp').addEventListener('click', () => changeFloor(1)); $('airDown').addEventListener('click', () => changeFloor(-1)); $('airSide').addEventListener('click', changeSide);

  return { fly, stand, stop, advance, get mode() { return mode; }, get eye() { return eye; }, get spot() { return spot; }, get heli() { return heli; }, get heights() { return heights; }, halt() { cancelAnimationFrame(loop); } };
}
