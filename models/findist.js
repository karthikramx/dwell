// The Financial District: homes, offices, a hotel and Myscape Road, with Yoo Hyderabad on it, in six models so that shadows stay sharp.
// Footprints are measured on satellite images and mapped outlines, looks are by eye from photos and the builders' renders.
// Heights and floors marked GUESS are estimates. Metres from SITE: +X is east, +Z is south, +Y is up.
// "Now" is December 2026: change NOW as work goes on.
import { Placed, SIDES, corners, crane, flush, rng, shell, slabs, trees, turned } from './kit.js';

const SITE = { lat: 17.4140, lon: 78.3435, bearingX: 90, bearingZ: 180 };
const NOW = { cinq: 22, // GUESS: tower 2 had 9 floors in April 2026, at about two a month
  marina: { 'Tower 1': 0, 'Tower 2': 27, 'Tower 3': 44, 'Tower 4': 29 }, // from the builder's December 2026 photos, which number the floors
  sun: { A: 8, B: 0, C: 18, D: 20 }, // GUESS: Myscape's June 2026 video shows C and D at about 10 to 12 floors, A at the ground floor slab and B still a pit
  broadway: 4 }; // GUESS: the builder's October 2026 video shows about three floors above ground

// Every building is a list of blocks { of, at, turn, r: [x0, z0, x1, z1], h }, with r measured from `at` before turning.
export const mid = (w, d) => [-w / 2, -d / 2, w / 2, d / 2];
const LUMBINI = { at: [-110, 126], turn: 29.8, h: 52 }; // GUESS height: ground + 15 floors
const lumbini = [ // west bar, north and south arms, low club between them
  { at: [-124.1, 114.6], r: mid(17, 75) }, { at: [-83.6, 104], r: mid(37, 18.5) }, { at: [-114, 157.2], r: mid(38, 18.5) },
].map(b => ({ of: 'lumbini', turn: LUMBINI.turn, h: LUMBINI.h, ...b }));
const lumbiniClub = { of: 'lumbini', at: [-102, 128], turn: LUMBINI.turn, r: mid(24, 26), h: 8 };

const ETERNA_H = 48; // GUESS: stilt + 14 floors
const ETERNA = [ // five clusters of four wings, in the order they stand along the road
  [[22, -142], [42, -131], [32, -117], [14, -127]], [[-2.3, -113], [-11, -97], [16.6, -101], [9.7, -86]], [[-20.4, -74.6], [-30.7, -56.6], [5.4, -61.7], [-5.8, -42]],
  [[-47, -34], [-54.7, -20.5], [-27.2, -22.2], [-35, -9.3]], [[-61.6, 1.8], [-68.5, 16], [-42.7, 14.8], [-48.7, 29.4]]];
const eterna = ETERNA.flatMap((c, i) => [...c.map(at => ({ at, r: i === 2 ? mid(18, 15.5) : mid(16, 14) })), { at: [0, 1].map(k => c.reduce((s, p) => s + p[k], 0) / 4), r: mid(9, 17), core: true }])
  .map(b => ({ of: 'eterna', turn: 28.5, h: ETERNA_H + (b.core ? 3 : 0), ...b }));
const eternaClubs = [{ at: [-7, -6], r: mid(10, 19), h: 17 }, { at: [-14, 21], r: mid(14, 25), h: 12 }].map(b => ({ of: 'eterna', turn: 28.5, ...b }));

const NVIDIA = { of: 'nvidia', at: [-33, -228.5], turn: 28.7, r: mid(48, 45.6), h: 30 }; // GUESS height: 7 floors
const nvidiaMore = [{ r: [-28.5, -7, -24, 11], h: 24 }, { r: [24, -11, 28.5, 7], h: 24 }].map(b => ({ ...NVIDIA, ...b })); // curved bays, as boxes for clicks
const nvidiaLow = { of: 'nvidia', at: [10, -204], turn: 28.7, r: mid(16, 17), h: 9 };
const COURT = { of: 'nvidia', at: [57, -178], turn: 28.7 }; // round garden court on the second plot
const nvidiaCourt = [{ r: [17, -14, 27, 12], h: 9 }, { r: [-9, 19, 27, 29], h: 9 }].map(b => ({ ...COURT, ...b }));

const JOC_H = 45; // ground + 13 floors
const JOC = { // mapped outlines: wings round a core, as [west, north, east, south]
  north: [[-279, -909, -260, -890], [-272, -926, -232, -905], [-243, -911, -224, -892], [-260, -905, -243, -881]],
  middle: [[-322, -844, -294, -827], [-330, -827, -314, -812], [-302, -829, -286, -814], [-314, -827, -299, -800]],
  east: [[-263, -847, -234, -829], [-270, -829, -255, -815], [-237, -830, -224, -815], [-255, -829, -237, -805]],
  south: [[-348, -787, -307, -768], [-356, -768, -335, -749], [-319, -769, -300, -748], [-335, -768, -318, -740]],
};
const joc = Object.entries(JOC).flatMap(([name, wings]) => wings.map((r, i) => ({ of: `joc-${name}`, at: [0, 0], turn: 0, r, h: JOC_H - (i ? 3 : 0) })));
// The drive round the blocks, as mapped, with its corners rounded and kept clear of the walls: metres from SITE, clockwise on the map
export const JOC_DRIVE = [[-345, -793.5], [-315, -793.5], [-284, -793.5], [-255, -796.5], [-238, -797], [-224, -805], [-213, -818], [-210, -831], [-217, -848], [-223, -862], [-219, -876], [-215, -890], [-214, -906], [-217, -922], [-227, -931.5], [-242, -933], [-262, -933], [-277, -930], [-287, -920], [-298, -902], [-313, -878], [-329, -853], [-343, -829], [-354, -808], [-354, -797]];
const jocClub = { of: 'jocclub', at: [0, 0], turn: 0, r: [-303, -870, -273, -850], h: 9 };

const CINQ = { h: 202.75, floors: 61, towers: { 'south-west': [-189.4, -681, 8], south: [-136.7, -681, 8], 'south-east': [-78.3, -671, 8], 'north-west': [-187, -772, 27], 'north-east': [-134.4, -756, 27] } };
const CINQ_STEP = (CINQ.h - 10) / CINQ.floors, cinqHeight = s => s === 'done' ? CINQ.h : 6 + NOW.cinq * CINQ_STEP;
const cinqWings = [-1, 1].flatMap(i => [-1, 1].map(j => [i < 0 ? -20 : 2.5, j < 0 ? -19 : 3, i < 0 ? -2.5 : 20, j < 0 ? -3 : 19]));
const cinqCore = [-6, -13, 6, 13];
const DOME = [-158, -721]; // GUESS: the round clubhouse of the renders, between the two rows

const AMAZON = { turn: 32.2, h: 86, low: 24 };
const amazon = [{ at: [221.5, -692.5], r: mid(118, 50), h: AMAZON.h }, { at: [253, -612], r: mid(95, 48), h: AMAZON.h }, { at: [242.5, -657], r: mid(32, 34), h: AMAZON.h + 4 }, { at: [180, -672], r: mid(90, 32), h: AMAZON.low }].map(b => ({ of: 'amazon', turn: AMAZON.turn, ...b }));

const HITACHI = { of: 'hitachi', at: [-20.5, -628.5], turn: 24.6, h: 22 }; // GUESS height: 5 floors
const hitachi = [[-2, -45, 22.5, 45], [-22.5, -45, -19, 45], [-19, -45, -2, -23.5], [-19, -14.5, -2, 11], [-19, 20, -2, 45]].map(r => ({ ...HITACHI, r }));

const HYATT_H = 16; // GUESS: 4 floors
const hyattRooms = [[-247, -497, 23, 33, 10.5], [-214, -482, 24, 40, 13], [-164, -455, 31, 74, 13], [-244, -601, 32, 30, 16], [-222, -582, 32, 30, 17], [-195, -557, 32, 33, 17]].map(([x, z, turn, w, d]) => ({ at: [x, z], turn, r: mid(w, d), h: HYATT_H }));
const hyattMain = [{ at: [-128, -502], r: mid(70, 34), h: 10 }, { at: [-159, -515], r: mid(26, 40), h: 14 }, { at: [-99, -527], r: mid(28, 20), h: 9 }].map(b => ({ turn: 31, ...b }));
const hyatt = [...hyattRooms, ...hyattMain].map(b => ({ of: 'hyatt', ...b }));

const LOFT = { floors: 45, h: 150.35, towers: { A: [-212, 751, 22, 86], B: [-180, 859, 22, 88] } };
const loft = Object.entries(LOFT.towers).map(([name, [x, z, w, d]]) => ({ of: `loft-${name}`, at: [x, z], turn: -19, r: mid(w, d), h: LOFT.h }));
const SPECTRA = { floors: 39, h: 130, towers: { 'Tower D': [380.6, 740.5, 26, 101], north: [407.7, 690.7, 24, 50], south: [432.3, 751.8, 25.5, 53], east: [465.8, 718.8, 24, 99] } }; // GUESS height
const spectra = Object.entries(SPECTRA.towers).map(([name, [x, z, w, d]]) => ({ of: `spectra-${name}`, at: [x, z], turn: -20.5, r: mid(w, d), h: SPECTRA.h }));
const spectraClub = { of: 'spectra', at: [495, 621], turn: -35, r: mid(60, 32), h: 14 }; // GUESS height
// 201.1 m and 59 floors on Wikipedia, 200.2 m and 52 floors on The Skyscraper Center; the model draws 52 above a tall lobby
const YOO = { of: 'yoo', at: [-478, 137], turn: 11.5, r: mid(87, 21), h: 201.1, lobby: 10, floors: 52 };

const BROADWAY = { floors: 51, h: 181.93, lobby: 6, towers: { A: [-150, 715.5], B: [-129.6, 787], C: [-109, 854] } };
const BROADWAY_STEP = (BROADWAY.h - 5 - BROADWAY.lobby) / BROADWAY.floors, broadwayHeight = s => s === 'done' ? BROADWAY.h : BROADWAY.lobby + NOW.broadway * BROADWAY_STEP;
const broadwayBays = [[-13.5, -27, 13.5, -10.5], [-13.5, -8, 13.5, 8], [-13.5, 10.5, 13.5, 27]], broadwayCore = [-7, -24, 7, 24]; // three pairs of homes along a corridor
const broadwayClub = { of: 'broadway', at: [-164, 660], turn: -15, r: mid(30, 25), h: 22 }; // GUESS height
const broadway = s => [...Object.entries(BROADWAY.towers).flatMap(([name, at]) => broadwayBays.map(r => ({ of: `broadway-${name}`, at, turn: -15, r, h: broadwayHeight(s) }))), ...s === 'done' ? [broadwayClub] : []];

const AMARIS = { turn: 28.5, h: 195.6, floors: 51, lobby: 9, towers: { A: [229, -71, 48, 25], B: [332, -14, 46, 24] } };
const amarisClub = { of: 'amaris', at: [286, -39], turn: AMARIS.turn, r: mid(24, 24), h: 24 }; // GUESS height
const amaris = s => [...Object.entries(AMARIS.towers).map(([name, [x, z, w, d]]) => ({ of: `amaris-${name}`, at: [x, z], turn: AMARIS.turn, r: mid(w, d), h: s === 'done' ? AMARIS.h : 3 })), ...s === 'done' ? [amarisClub] : []];

const MARINA = { h: 173.6, floors: 46, lobby: 6 }, MARINA_STEP = (MARINA.h - 6 - MARINA.lobby) / MARINA.floors;
const marinaBig = [[-33, -28, -4.5, -5], [-4, -39, 25, -8], [-30, -3, -3, 19], [8, -5, 36, 19], [-6, -10, 10, 8]]; // four wings, and the core last
MARINA.towers = {
  'Tower 1': { at: [493, 471], wings: marinaBig }, 'Tower 2': { at: [490, 388], wings: marinaBig },
  'Tower 3': { at: [550.5, 346.5], wings: [[-19.5, -16.5, -2, 16.5], [2, -16.5, 19.5, 16.5], [-3, -11, 3, 11]] },
  'Tower 4': { at: [600.5, 363], wings: [[-16, -18, 16, -2], [-16, 2, 16, 18], [-10, -3, 10, 3]] },
};
const marinaHeight = (s, name) => s === 'done' ? MARINA.h : NOW.marina[name] ? MARINA.lobby + NOW.marina[name] * MARINA_STEP : 5;
const marinaClub = { of: 'marina', at: [581, 421], turn: 28, r: mid(20, 30), h: 11 }; // GUESS height
const marina = s => [...Object.entries(MARINA.towers).flatMap(([name, t]) => t.wings.map(r => ({ of: `marina-${name}`, at: t.at, turn: 0, r, h: marinaHeight(s, name) }))), ...s === 'done' ? [marinaClub] : []];

// Myscape Songs of the Sun: ground + 37 floors, standing 8 m above the gardens. GUESS height
const SUN = { h: 134, floors: 37, base: 8, towers: { A: [-68, 416, 25], B: [-89, 494, 0], C: [-135, 521, 0], D: [-135, 447.5, 0] } }, SUN_STEP = (SUN.h - 5 - SUN.base) / SUN.floors;
const sunWings = [-1, 1].flatMap(j => [-1, 1].map(i => [i < 0 ? -14.5 : 1.2, j < 0 ? -29 : 6, i < 0 ? -1.2 : 14.5, j < 0 ? -6 : 29])), sunCore = [-6, -27, 6, 27];
const sunHeight = (s, name) => s === 'done' ? SUN.h : NOW.sun[name] ? SUN.base + NOW.sun[name] * SUN_STEP : 3;
const sunClub = { of: 'sun', at: [-108, 380], turn: 50, r: mid(22, 46), h: 16 }; // GUESS height
const sun = s => [...Object.entries(SUN.towers).flatMap(([name, [x, z, turn]]) => sunWings.map(r => ({ of: `sun-Tower ${name}`, at: [x, z], turn, r, h: sunHeight(s, name) }))), ...s === 'done' ? [sunClub] : []];

// My Home Vyoma: eleven towers of four homes a floor and one, Tower 12, with a single home on each
const VYOMA = { h: 184.55, floors: 51, lobby: 6 };
const pinwheel = [[-10, -26, 7, -9], [-26, -7, -9, 9], [9, -10, 26, 6], [-7, 9, 10, 26], [-9, -9, 9, 9]], aitch = [[-27, -19, -7, -3], [7, -19, 27, -3], [-27, 3, -7, 19], [7, 3, 27, 19], [-7, -12, 7, 12]]; // homes, and the core last
VYOMA.towers = { // [x, z, plan, foundations started], named by where they stand
  north: [931, -85, pinwheel], 'north-east': [1008, -52, pinwheel], east: [1032, 12, pinwheel], 'upper middle': [902, -14, pinwheel], 'far west': [775, 29, aitch], west: [780, 91, pinwheel, 1],
  'lower west': [783, 154, aitch, 1], 'south-west': [798, 215, pinwheel, 1], central: [905, 85, pinwheel, 1], 'lower middle': [904, 149, pinwheel, 1], south: [903, 215, pinwheel, 1] };
const VYOMA12 = { of: 'vyoma-Tower 12', at: [970, 38], turn: -14, r: mid(38, 24), h: 194.6 }, vyomaClub = { of: 'vyoma', at: [850, 34], turn: 0, r: mid(38, 34), h: 20 }; // GUESS clubhouse height, ground + 4 floors
const vyoma = s => [...Object.entries(VYOMA.towers).filter(([, t]) => s === 'done' || t[3]).flatMap(([name, [x, z, plan]]) => plan.map(r => ({ of: `vyoma-${name}`, at: [x, z], turn: 0, r, h: s === 'done' ? VYOMA.h : 3 }))), ...s === 'done' ? [VYOMA12, vyomaClub] : []];

const KEYSTONE_H = 16; // GUESS: 4 floors
const KEYSTONE = { of: 'keystone', turn: -19.5, h: KEYSTONE_H };
const keystoneWest = [[429, 290], [446, 300], [462, 315], [470, 334], [427, 349], [416, 318]], keystoneHall = [[541, 246], [560, 240.5], [592, 274], [558, 289]];
const keystone = [{ at: [443, 319], r: mid(40, 44) }, { at: [487, 314.5], r: mid(44, 19) }, { at: [530, 301.5], r: mid(46, 9), h: 12 }, { at: [563, 265], turn: 68, r: mid(43, 28), h: 19 }].map(b => ({ ...KEYSTONE, ...b }));
const TRACK = { at: [514, 253], turn: -18.6 };

const LAND = { // plots
  broadway: [[-199, 666], [-150, 636], [-128, 640], [-66, 880], [-78, 905], [-146, 900], [-162, 789]],
  sun: [[-33, 383], [-92, 346], [-112, 352], [-168, 420], [-168, 556], [-126, 571], [-8, 515], [-11, 503], [-57, 468], [-20, 392]],
  vyoma: [[895, -138], [1084, -90], [1084, 33], [954, 81], [947, 100], [947, 245], [781, 249], [744, 215], [730, 40], [729, -21], [848, -4], [868, -49]],
  amaris: [[206, -115], [383, -20], [355, 34], [174, -70]],
  marina: [[422, 362], [592, 308], [650, 357], [552, 532], [478, 500]],
  keystone: [[405, 318], [428, 285], [440, 245], [446, 205], [456, 190], [520, 196], [598, 262], [594, 280], [555, 301], [425, 354]],
  yoo: [[-534, 111], [-385, 127], [-395, 180], [-538, 152]],
  lumbini: [[-112, 70], [-53, 104], [-66, 140], [-90, 180], [-158, 148]],
  eterna: [[10, -158], [56, -138], [46, -95], [26, -45], [8, 25], [-28, 52], [-84, 27], [-70, -22], [-44, -60], [-20, -112]],
  cinq: [[-248, -716], [-262, -682], [-190, -645], [-55, -638], [-37, -690], [-92, -742], [-108, -790], [-150, -806], [-224, -800]],
  loft: [[-250, 728], [-226, 672], [-200, 668], [-164, 789], [-150, 900], [-177, 940]],
  spectra: [[317, 705], [381, 814], [552, 768], [480, 662], [545, 616], [520, 584], [455, 622], [400, 655]],
};

// ---- drawing ----
const SIGNS = { HITACHI: '#c8102e', NVIDIA: '#76b900', amazon: '#ffffff', HYATT: '#1c2b4a', 'LUMBINI ELYSEE': '#6d5a35', 'RAJAPUSHPA ETERNA': '#5b3a27', ASBL: '#20242a', CINQ: '#8a6a24', YOO: '#d7332b', AMARIS: '#f3e6cf', 'WESTERN MARINA': '#1f5c56', KEYSTONE: '#b5432f', BROADWAY: '#8a6a24', 'SONGS OF THE SUN': '#f6e3c8', 'MY HOME VYOMA': '#1d3f74' }; // lettering and its colour
const boards = new Map(); // sign texts -> their texture, shared by all the models that use them
function board(THREE, signs) {
  if (boards.has(signs)) return boards.get(signs);
  const c = Object.assign(document.createElement('canvas'), { width: 1024, height: 128 * Object.keys(signs).length }), g = c.getContext('2d');
  g.textAlign = 'center'; g.textBaseline = 'middle';
  Object.entries(signs).forEach(([text, colour], i) => { g.font = `700 ${text.length > 10 ? 84 : 112}px Inter, Arial, sans-serif`; g.fillStyle = colour; g.fillText(text, 512, i * 128 + 66); });
  const lettering = new THREE.CanvasTexture(c); lettering.colorSpace = THREE.SRGBColorSpace;
  lettering.userData.shared = true; boards.set(signs, lettering); return lettering;
}
function materials(THREE, signs) {
  const M = (color, o = {}) => new THREE.MeshStandardMaterial({ color, ...o });
  const lettering = board(THREE, signs);
  const m = {
    white: M('#f5f3ee'), cream: M('#ece4d3'), pearl: M('#dcdfe0'), grey: M('#a9adb0'), slate: M('#5a6067'), dark: M('#2f3237'), roof: M('#cdc6b9'), glass: M('#567180'), blue: M('#3f7196'), window: M('#5c7280'),
    brown: M('#6a4a38'), granite: M('#8c7a6b'), graniteDark: M('#6b5c50'), gold: M('#c39a4a'), timber: M('#a8773f'), eave: M('#b9d3a6'), green: M('#5f8a3e'), leaf: M('#76b900'), rail: M('#b4c5c9'),
    raw: M('#b9b5ac'), rawDark: M('#6b6967'), net: M('#2f8f6c'), crane: M('#e8b01f'), pad: M('#4a9a94'), pool: M('#58b4cf'), clay: M('#b0543f'), marble: M('#33463d'), lamp: M('#7d8288'), kerbDark: M('#26282b'), screen: M('#d9b23a'), bus: M('#f0b81c'), sand: M('#cdb191'), terracotta: M('#a9583c'), azure: M('#33588f'), bronze: M('#8a6748'), tan: M('#d3bd98'), teal: M('#2f6472'),
    soil: M('#b79f7d'), lawn: M('#86a85c'), paver: M('#cbbfae'), drive: M('#5d6166'), mark: M('#f4f2ec'), leafA: M('#4f7f35', { flatShading: true }), leafB: M('#6b9440', { flatShading: true }), trunk: M('#6d5644'),
    sign: M('#ffffff', { map: lettering, transparent: true, alphaTest: 0.4 }),
  };
  for (const k in m) m[k].name = k;
  return m;
}
const alongOf = ([x0, z0, x1, z1], side) => side[0] === 'x' ? z1 - z0 : x1 - x0;

// A block with a glazed core, wall-coloured floors and piers. `piers` is their spacing; `out` how far floors stick out.
export function facade(b, r, h, floors, { y0 = 0, wall = 'white', glass = 'window', sill = 0.35, piers = 5, pier = 1.5, out = 0.15, roof = 'roof', sides = SIDES } = {}) {
  const step = (h - y0) / floors;
  b.box(glass, r[0] + 0.3, r[2] - 0.3, y0, h - 0.2, r[1] + 0.3, r[3] - 0.3);
  slabs(b, wall, r, 1, floors, y0, step, step * sill, flush(out));
  for (const s of sides) { const l = alongOf(r, s), n = Math.max(1, Math.round(l / piers)); for (let k = 0; k <= n; k++) { const w = Math.min(0.4, pier / l), t = k / n * (1 - w); b.against(wall, r, s, t, t + w, -0.35, out - 0.05, y0, h); } }
  b.box(wall, r[0] - out, r[2] + out, h, h + 1, r[1] - out, r[3] + out); b.box(roof, r[0] + 0.5, r[2] - 0.5, h + 1, h + 1.05, r[1] + 0.5, r[3] - 0.5, false);
}
// Balconies on one side, from `a` to `b2` along it (0 to 1)
export function balconies(b, r, side, a, b2, h, floors, { y0 = 0, out = 1.6, slab = 'white', rail = 'rail', skip } = {}) {
  const step = (h - y0) / floors;
  for (let i = 1; i < floors; i++) { if (skip?.(i)) continue; const y = y0 + i * step; b.against(slab, r, side, a, b2, 0, out, y - 0.3, y); b.against(rail, r, side, a, b2, out - 0.1, out, y, y + 1.05); }
}
// Lettering on a side: `y` is its middle, `size` the height of the strip of the texture it uses
export function sign(b, text, [x0, z0, x1, z1], [axis, s], y, size, along = 0.5, d = 0.6) {
  const k = b.signs.indexOf(text), count = b.signs.length, n = axis === 'x' ? [s, 0] : [0, s], right = [n[1], -n[0]], w = size * 4;
  const c = axis === 'x' ? [(s > 0 ? x1 : x0) + s * d, z0 + (z1 - z0) * along] : [x0 + (x1 - x0) * along, (s > 0 ? z1 : z0) + s * d], P = (u, v) => [c[0] + right[0] * u * w, y + v * size / 2, c[1] + right[1] * u * w];
  b.quad('sign', P(-1, -1), P(1, -1), P(1, 1), P(-1, 1), [n[0], 0, n[1]], [0, 1 - (k + 1) / count, 1, 1 - k / count]);
}
// An upright slab across z0 to z1 whose top slopes from ya at x0 to yb at x1
function wedge(b, mat, x0, x1, z0, z1, ya, yb) {
  b.quad(mat, [x0, 0, z1], [x1, 0, z1], [x1, yb, z1], [x0, ya, z1], [0, 0, 1]); b.quad(mat, [x1, 0, z0], [x0, 0, z0], [x0, ya, z0], [x1, yb, z0], [0, 0, -1]);
  b.quad(mat, [x1, 0, z1], [x1, 0, z0], [x1, yb, z0], [x1, yb, z1], [1, 0, 0]); b.quad(mat, [x0, 0, z0], [x0, 0, z1], [x0, ya, z1], [x0, ya, z0], [-1, 0, 0]);
  const l = Math.hypot(x1 - x0, yb - ya); b.quad(mat, [x0, ya, z1], [x1, yb, z1], [x1, yb, z0], [x0, ya, z0], [(ya - yb) / l, (x1 - x0) / l, 0]);
}
export const circle = ([x, z], rx, n = 28, rz = rx, turn = 0) => Array.from({ length: n }, (_, i) => turned({ at: [x, z], turn })(rx * Math.cos(i / n * 2 * Math.PI), rz * Math.sin(i / n * 2 * Math.PI)));
export const pool = (b, place, w, d) => { b.at(place); b.box('paver', -w / 2 - 2, w / 2 + 2, 0, 0.35, -d / 2 - 2, d / 2 + 2); b.box('pool', -w / 2, w / 2, 0.3, 0.42, -d / 2, d / 2); };
export function edgeTrees(ring, gap, h, r, skip = () => false) {
  const cx = ring.reduce((s, p) => s + p[0], 0) / ring.length, cz = ring.reduce((s, p) => s + p[1], 0) / ring.length;
  return ring.flatMap((p, i) => { const q = ring[(i + 1) % ring.length], n = Math.round(Math.hypot(q[0] - p[0], q[1] - p[1]) / gap);
    return Array.from({ length: n }, (_, k) => { const t = (k + 0.5) / n, x = p[0] + (q[0] - p[0]) * t, z = p[1] + (q[1] - p[1]) * t, d = Math.hypot(cx - x, cz - z); return [x + (cx - x) / d * 2.5, z + (cz - z) / d * 2.5, h * (0.8 + r() * 0.4)]; }); }).filter(p => !skip(p));
}
const plot = (b, name, mat) => b.at().flat(mat, LAND[name], 0.05);

function buildLumbini(b, r) {
  plot(b, 'lumbini', 'paver');
  const h = LUMBINI.h, floors = 16;
  lumbini.forEach((k, i) => {
    b.at(k); facade(b, k.r, h, floors, { piers: 7, pier: 2.4 });
    const ends = i === 0 ? [SIDES[2], SIDES[3]] : [SIDES[0], i === 1 ? SIDES[3] : SIDES[1]];
    for (const s of ends) balconies(b, k.r, s, 0.06, 0.94, h, floors, { out: 1.9, rail: 'white' });
    const [x0, z0, x1, z1] = k.r;
    b.box('eave', x0 - 2.3, x1 + 2.3, h + 1, h + 1.35, z0 - 2.3, z1 + 2.3); b.box('white', x0 - 2.1, x1 + 2.1, h + 1.35, h + 1.7, z0 - 2.1, z1 + 2.1);
    for (const t of i ? [0] : [-22, 0, 22]) b.box('white', t && i === 0 ? -5 : -4, 4, h, h + 6, t - 3.5, t + 3.5); // lift cores
  });
  b.at(lumbiniClub); facade(b, lumbiniClub.r, lumbiniClub.h, 2, { glass: 'glass', piers: 6, pier: 0.8 }); b.box('lawn', -9, 9, 9.1, 9.3, -10, 10);
  b.at({ at: [-76, 131], turn: LUMBINI.turn }); b.box('glass', -6, 6, 0, 5, -7, 7); b.box('white', -8, 8, 5, 5.7, -9, 9); sign(b, 'LUMBINI ELYSEE', [-8, -9, 8, 9], SIDES[0], 7, 3); // entrance pavilion
  return edgeTrees(LAND.lumbini, 9, 5, r);
}
function buildEterna(b, r) {
  plot(b, 'eterna', 'paver');
  const h = ETERNA_H, floors = 15;
  for (const k of eterna) {
    b.at(k); if (k.core) { b.box('pearl', k.r[0], k.r[2], 0, k.h, k.r[1], k.r[3]); continue; }
    facade(b, k.r, h, floors, { wall: 'white', piers: 4.6, pier: 1.7 });
    const c = eterna.find(q => q.core && Math.hypot(q.at[0] - k.at[0], q.at[1] - k.at[1]) < 27).at, away = [k.at[0] - c[0], k.at[1] - c[1]], back = turned({ at: [0, 0], turn: -k.turn })(...away); // this wing's outer corner
    const sx = SIDES.find(s => s[0] === 'x' && s[1] === (Math.sign(back[0]) || 1)), sz = SIDES.find(s => s[0] === 'z' && s[1] === (Math.sign(back[1]) || 1));
    balconies(b, k.r, sx, 0.3, 0.72, h, floors); balconies(b, k.r, sz, 0.3, 0.72, h, floors);
    for (const s of [sx, sz]) for (const t of [0.22, 0.76]) b.against('brown', k.r, s, t, t + 0.05, 0, 1.9, 4, h + 3.4); // fins above the roof
    b.box('pearl', k.r[0] + 3.5, k.r[2] - 3.5, h + 1, h + 3.2, k.r[1] + 3.5, k.r[3] - 3.5);
  }
  for (const k of eternaClubs) { b.at(k); facade(b, k.r, k.h, Math.round(k.h / 4), { wall: 'white', glass: 'glass', piers: 5, pier: 0.7 }); }
  b.at(eternaClubs[0]); { const [x0, z0, x1, z1] = eternaClubs[0].r; b.box('brown', x1, x1 + 2, 0, 18.5, z0, z0 + 1.2); b.box('brown', x1, x1 + 2, 0, 18.5, z1 - 1.2, z1); b.box('brown', x0, x1 + 2, 18, 19.2, z0, z1); sign(b, 'RAJAPUSHPA ETERNA', [x0, z0, x1 + 2, z1], SIDES[0], 16.4, 2.2); }
  pool(b, { at: [6, -2], turn: 28.5 }, 7, 18);
  b.at().flat('lawn', [[24, -85], [36, -92], [42, -76], [30, -52], [20, -60]], 0.08); b.flat('clay', circle([36, -72], 7), 0.1);
  return [...edgeTrees(LAND.eterna, 9, 6, r), [28, -78, 6], [24, -66, 7], [42, -60, 6]];
}
function buildNvidia(b, r) {
  const { h } = NVIDIA, f = NVIDIA.r; b.at(NVIDIA);
  facade(b, f, h, 7, { wall: 'slate', glass: 'blue', piers: 6, pier: 1.1, sill: 0.3 });
  for (let i = 1; i < 7; i += 2) for (const s of SIDES) b.against('white', f, s, 0.14, 0.86, 0, 1.3, i * h / 7 - 0.25, i * h / 7 + 0.7); // white balcony bands
  for (const x of [f[0], f[2] - 5]) for (const z of [f[1], f[3] - 5]) b.box('dark', x - 0.4, x + 5.4, 0, h + 2.6, z - 0.4, z + 5.4); // corner towers
  for (const z of [-13, 0, 13]) b.box('dark', f[0] + 5, f[2] - 5, h + 1, h + 1.9, z - 4, z + 4); // solar panels between white beams
  for (const z of [-6.5, 6.5]) b.box('white', f[0] + 2, f[2] - 2, h + 1, h + 2.6, z - 0.8, z + 0.8);
  const put = turned(NVIDIA);
  for (const [x, z] of [[-24, 2], [24, -2]]) { const ring = circle(put(x, z), 5.5, 20, 9, NVIDIA.turn); b.at().prism('blue', 'white', ring, 0, 24); for (let y = 4; y <= 24; y += 4) b.prism('white', 'white', circle(put(x, z), 6, 20, 9.5, NVIDIA.turn), y - 0.6, y); }
  b.at(NVIDIA); sign(b, 'NVIDIA', f, SIDES[3], h - 2.6, 5, 0.3, 1.5); sign(b, 'NVIDIA', f, SIDES[0], h - 2.6, 5, 0.75, 1.5); b.against('leaf', f, SIDES[3], 0.02, 0.09, 0.4, 0.9, h - 5, h - 1);
  for (const k of [nvidiaLow, ...nvidiaCourt]) { b.at(k); facade(b, k.r, k.h, 2, { wall: 'pearl', glass: 'blue', piers: 5, pier: 0.7 }); }
  b.at().flat('paver', [[40, -204], [70, -207], [100, -186], [72, -140], [28, -160]], 0.05);
  for (const [k, m] of [[17, 'lawn'], [12, 'paver'], [8, 'lawn'], [4, 'paver']]) b.prism(m, m, circle(COURT.at, k), 0, 0.2 + (17 - k) * 0.03);
  const ring = circle([-28, -227], 48, 24); return [...edgeTrees(ring, 10, 7, r, ([x, z]) => z > -205 && x < 0), ...circle(COURT.at, 19, 14).map(p => [...p, 5])].filter(([x, z]) => Math.hypot(x - 10, z + 204) > 14);
}
function buildJayabheri(b, r) {
  const floors = 14;
  for (const k of joc) {
    b.at(k); facade(b, k.r, k.h, floors, { wall: 'white', piers: 5.5, pier: 2.4, sill: 0.4 });
    for (const s of SIDES) { const l = alongOf(k.r, s); for (const t of l > 24 ? [0.12, 0.66] : [0.36]) balconies(b, k.r, s, t, t + 4.4 / l, k.h, floors, { out: 1.3, rail: 'white' }); }
    const [x0, z0, x1, z1] = k.r, m = 4; b.box('white', x0 + m, x1 - m, k.h + 1, k.h + 3.6, z0 + m, z1 - m); // stepped tops
  }
  for (const wings of Object.values(JOC)) { const [x0, z0, x1] = wings[0], x = (x0 + x1) / 2; b.at().box('white', x - 5, x + 5, JOC_H, JOC_H + 6, z0 + 12, z0 + 22); b.box('cream', x - 5.6, x + 5.6, JOC_H + 6, JOC_H + 6.6, z0 + 11.4, z0 + 22.6); }
  b.at(jocClub); facade(b, jocClub.r, jocClub.h, 2, { wall: 'cream', piers: 6, pier: 0.8 }); pool(b, { at: [-252, -860], turn: 0 }, 26, 14);
  b.at(); for (const k of [-1, 1]) for (let i = 0; i < 7; i++) { const a = (i / 6 - 0.5) * 1.1, x = -298 + k * (13 + 8 * Math.cos(a)), z = -724 + 12 * Math.sin(a) + k * 5; b.box('white', x - 1.2, x + 1.2, 0, 5, z - 1.2, z + 1.2); } // curved gate walls
  const line = new b.T.CatmullRomCurve3(JOC_DRIVE.map(([x, z]) => new b.T.Vector3(x, 0, z)), true, 'centripetal').getSpacedPoints(160), side = (i, d) => { const p = line[i % 160], q = line[(i + 1) % 160], o = line[(i + 159) % 160], l = Math.hypot(q.x - o.x, q.z - o.z); return [p.x - (q.z - o.z) / l * d, p.z + (q.x - o.x) / l * d]; };
  const strip = (mat, d0, d1, y) => { for (let i = 0; i < 160; i++) { const [a, c, d, e] = [side(i, d0), side(i, d1), side(i + 1, d1), side(i + 1, d0)].map(([x, z]) => [x, y, z]); b.quad(mat, a, c, d, e, [0, 1, 0]); } };
  strip('drive', -2.9, 2.9, 0.04); strip('mark', -3.15, -2.9, 0.05); strip('mark', 2.9, 3.15, 0.05);
  // Trees along the edge step back from the drive
  return edgeTrees([[-362, -775], [-330, -855], [-285, -935], [-215, -932], [-212, -812], [-270, -790], [-292, -734], [-345, -735]], 8, 8, r).map(([x, z, h]) => {
    const near = line.reduce((m, p) => Math.hypot(p.x - x, p.z - z) < Math.hypot(m.x - x, m.z - z) ? p : m), d = Math.hypot(near.x - x, near.z - z);
    if (d >= 6.5) return [x, z, h];
    const i = line.indexOf(near), [u, v] = side(i, 7), [p, q] = side(i, -7); return Math.hypot(u + 285, v + 850) > Math.hypot(p + 285, q + 850) ? [u, v, h] : [p, q, h]; // on the outer side
  }).filter(([x, z]) => !joc.some(({ r: [x0, z0, x1, z1] }) => x > x0 - 3 && x < x1 + 3 && z > z0 - 3 && z < z1 + 3));
}
function buildCinq(b, done, r) {
  plot(b, 'cinq', done ? 'lawn' : 'soil');
  Object.values(CINQ.towers).forEach(([x, z, turn], i) => {
    const place = { at: [x, z], turn }, H = CINQ.h, top = H - 8, floors = CINQ.floors, band = [34, 36];
    b.at(place);
    if (!done) {
      const y = cinqHeight('now'); b.box('raw', cinqCore[0], cinqCore[2], 0, y + 4, cinqCore[1], cinqCore[3]);
      for (const w of cinqWings) { shell(b, w, 0, NOW.cinq, CINQ_STEP, 6); for (const s of SIDES) b.against('net', w, s, 0, 1, 0.3, 0.6, y - 9, y + 2); }
      crane(b, i % 2 ? 22.5 : -22.5, 0, y + 24, 30); return;
    }
    b.box('pearl', cinqCore[0], cinqCore[2], 0, H, cinqCore[1], cinqCore[3]);
    for (const w of cinqWings) {
      facade(b, w, top, floors, { wall: 'white', glass: 'window', sill: 0.42, piers: 8.5, pier: 1.6, out: 0.3 });
      const sx = SIDES[w[0] < 0 ? 2 : 0], sz = SIDES[w[1] < 0 ? 3 : 1]; balconies(b, w, sx, 0.2, 0.8, top, floors, { out: 1.8 }); balconies(b, w, sz, 0.12, 0.6, top, floors, { out: 1.8 });
      const g = [w[0] - 0.7, w[1] - 0.7, w[2] + 0.7, w[3] + 0.7], y = top / floors;
      b.box('gold', g[0] - 1.6, g[2] + 1.6, band[0] * y, band[0] * y + 1.2, g[1] - 1.6, g[3] + 1.6); b.box('gold', g[0] - 1.6, g[2] + 1.6, band[1] * y + 1, band[1] * y + 2.2, g[1] - 1.6, g[3] + 1.6); b.box('glass', g[0], g[2], band[0] * y, band[1] * y + 2, g[1], g[3]);
      b.box('gold', g[0], g[2], top - 4, top + 5, g[1], g[3]); b.box('white', g[0] + 0.5, g[2] - 0.5, top + 5, top + 5.4, g[1] + 0.5, g[3] - 0.5);
    }
    b.at().prism('gold', 'pad', circle([x, z], 12), H - 1.4, H); b.at(place); b.box('mark', -4, -2.6, H + 0.04, H + 0.1, -5, 5); b.box('mark', 2.6, 4, H + 0.04, H + 0.1, -5, 5); b.box('mark', -2.6, 2.6, H + 0.04, H + 0.1, -0.7, 0.7);
  });
  if (!done) { b.at().box('white', -248, -238, 0, 3, -712, -690); return edgeTrees(LAND.cinq, 14, 5, r, ([, z]) => z < -740); }
  for (let i = 0; i < 6; i++) { const w = 13 - Math.abs(i - 2) * 1.3; b.at().prism('glass', 'white', circle(DOME, w - 1), i * 4, i * 4 + 4); b.prism('white', 'white', circle(DOME, w), i * 4 + 3, i * 4 + 4); }
  b.prism('gold', 'gold', circle(DOME, 8), 24, 24.6); pool(b, { at: [-203, -724], turn: 8 }, 26, 9); sign(b.at({ at: [-228, -665], turn: 30 }), 'CINQ', [-6, -1, 6, 1], SIDES[1], 3, 4);
  b.at({ at: [-75, -712], turn: 20 }).box('clay', -8, 8, 0, 0.12, -14, 14);
  return edgeTrees(LAND.cinq, 7, 8, r);
}
function buildAmazon(b, r) {
  const { h } = AMAZON;
  amazon.forEach((k, i) => {
    b.at(k); const [x0, z0, x1, z1] = k.r;
    if (i === 3) { facade(b, k.r, k.h, 5, { wall: 'granite', glass: 'dark', piers: 9, pier: 1, sill: 0.45 }); for (const x of [-30, -8, 14]) b.box('pearl', x, x + 12, k.h, k.h + 3, -9, 5); return; }
    if (i === 2) { b.box('blue', x0, x1, 0, h, z0, z1); slabs(b, 'grey', k.r, 1, 15, 0, h / 15, 0.6, flush(0.2)); b.box('white', x0 - 1.5, x1 + 1.5, h, k.h - 0.4, z0 + 1, z1 - 1); b.box('pad', x0 - 0.8, x1 + 0.8, k.h - 0.4, k.h, z0 + 1.5, z1 - 1.5);
      b.box('mark', -4, -2.8, k.h + 0.04, k.h + 0.1, -5, 5); b.box('mark', 2.8, 4, k.h + 0.04, k.h + 0.1, -5, 5); b.box('mark', -2.8, 2.8, k.h + 0.04, k.h + 0.1, -0.7, 0.7); return; }
    facade(b, k.r, h - 4, 15, { wall: 'grey', glass: 'blue', piers: 3, pier: 0.35, sill: 0.22, out: 0.35 });
    const w = x1 - x0, cut = [x0 + w * 0.46, x0 + w * 0.56]; // granite slabs with sloping tops either side of a glass recess
    for (const [s, zA, zB] of [[-1, z0 - 1.4, z0 - 0.2], [1, z1 + 0.2, z1 + 1.4]]) {
      wedge(b, 'granite', x0 - 1, x0 + w * 0.2, zA, zB, h, h - 7); wedge(b, 'granite', cut[1], cut[1] + w * 0.17, zA, zB, h - 8, h); wedge(b, 'granite', x1 - w * 0.13, x1 + 1, zA, zB, h - 6, h);
      for (let x = x0 + 1; x < x1; x += 2.4) if ((x < x0 + w * 0.2 - 1) || (x > cut[1] && x < cut[1] + w * 0.16) || x > x1 - w * 0.13) b.box('graniteDark', x, x + 0.5, 3, h - 9, s < 0 ? zA - 0.5 : zB, s < 0 ? zA : zB + 0.5);
    }
    for (const [xA, xB] of [[x0 - 1.4, x0 - 0.2], [x1 + 0.2, x1 + 1.4]]) { b.box('granite', xA, xB, 0, h - 1, z0 - 1, z0 + 13); b.box('granite', xA, xB, 0, h - 6, z1 - 13, z1 + 1); }
    b.box('pearl', x0 + 12, x1 - 14, h - 3, h + 1, -14, 12); b.box('dark', x0 + 14, x1 - 30, h + 1, h + 2.4, -9, 7);
    sign(b, 'amazon', k.r, i ? SIDES[1] : SIDES[3], h - 9, 7, 0.33, 0.8);
  });
  return edgeTrees([[128, -686], [184, -754], [294, -686], [264, -640], [316, -608], [284, -556], [195, -612]], 8, 7, r, ([x, z]) => x > 235 && x < 285 && z > -665 && z < -630);
}
function buildHitachi(b, r) {
  const h = HITACHI.h;
  hitachi.forEach((k, i) => { b.at(k); facade(b, k.r, h, 5, { wall: 'cream', glass: 'glass', sill: 0.5, piers: i === 1 ? 30 : 24, pier: 1.2, out: 0.25 }); }); // long ribbon windows
  b.at(HITACHI); b.box('cream', 21, 25.5, 0, h + 6, 4, 18); b.box('white', 21, 25.9, h + 6, h + 6.8, 3.6, 18.4); sign(b, 'HITACHI', [21, 4, 25.5, 18], SIDES[0], h + 2, 3.4, 0.5, 0.1); sign(b, 'HITACHI', HITACHI_FRONT, SIDES[1], h - 1, 3.6, 0.5, 0.5);
  b.box('white', 22.5, 35, 5, 6, -17, 1); for (const x of [26, 34]) for (const z of [-15.5, -0.5]) b.box('cream', x - 0.4, x + 0.4, 0, 5, z - 0.4, z + 0.4); // entrance canopy
  b.box('lawn', -19, -2, 0, 0.3, -23.5, -14.5); b.box('lawn', -19, -2, 0, 0.3, 11, 20);
  b.at().flat('lawn', [[30, -652], [40, -648], [8, -580], [-14, -570], [4, -606], [18, -612]], 0.06);
  return edgeTrees([[-30, -690], [34, -664], [48, -640], [10, -570], [-24, -564], [-72, -592]], 9, 7, r);
}
const HITACHI_FRONT = [-22.5, -45, 22.5, 45];
function buildHyatt(b, r) {
  hyatt.forEach((k, i) => {
    b.at(k); const [x0, z0, x1, z1] = k.r, floors = Math.max(2, Math.round(k.h / 4));
    if (i < 6) {
      facade(b, k.r, k.h, floors, { wall: 'white', glass: 'glass', piers: 4.6, pier: 0.7, sill: 0.25 });
      for (const s of [SIDES[1], SIDES[3]]) { balconies(b, k.r, s, 0.03, 0.97, k.h, floors, { out: 1.5 }); const l = x1 - x0, n = Math.round(l / 4.6); for (let j = 0; j < n; j++) for (let y = 0; y < floors; y++) if ((j + y) % 2) b.against('timber', k.r, s, j / n + 0.02, (j + 0.5) / n, 1.2, 1.45, y * k.h / floors + 0.1, (y + 1) * k.h / floors - 0.4); } // timber screens
      for (const s of [SIDES[0], SIDES[2]]) for (let t = 0; t < 1; t += 0.09) b.against('white', k.r, s, t, t + 0.025, 0, 0.9, 0, k.h);
      b.box('white', x0 - 2.4, x1 + 2.4, k.h + 1, k.h + 1.5, z0 - 2.4, z1 + 2.4);
    } else { facade(b, k.r, k.h, floors, { wall: 'white', glass: 'glass', piers: 7, pier: 0.6, sill: 0.3 }); b.box('pearl', x0 + 6, x1 - 8, k.h + 1, k.h + 2.8, z0 + 6, z1 - 9); }
  });
  b.at({ at: [-105, -470], turn: 31 }); b.box('white', -14, 14, 6, 7.2, -9, 9); for (const x of [-11, 11]) for (const z of [-6.5, 6.5]) b.box('white', x - 0.7, x + 0.7, 0, 6, z - 0.7, z + 0.7); sign(b, 'HYATT', [-14, -9, 14, 9], SIDES[1], 9, 4, 0.5, 0); // entrance canopy
  pool(b, { at: [-205, -512], turn: 28 }, 24, 9);
  const spots = []; while (spots.length < 110) { const x = -285 + r() * 215, z = -625 + r() * 205, off = hyatt.every(k => { const [u, v] = turned({ at: [0, 0], turn: -k.turn })(x - k.at[0], z - k.at[1]); return u < k.r[0] - 5 || u > k.r[2] + 5 || v < k.r[1] - 5 || v > k.r[3] + 5; });
    if (off && z < -408 + (x + 70) * -0.05 && z < -455 - (-150 - x) * 0.35 + 45 && z > -640 - (x + 285) * -0.36 && Math.hypot(x + 105, z + 470) > 18 && Math.hypot(x + 205, z + 512) > 19) spots.push([x, z, 6 + r() * 5]); }
  return spots;
}
function buildLoft(b, done, r) {
  plot(b, 'loft', done ? 'lawn' : 'soil');
  for (const k of loft) {
    b.at(k); const f = k.r, { floors, h } = LOFT, [x0, z0, x1, z1] = f;
    if (done) facade(b, f, h, floors, { wall: 'pearl', glass: 'window', piers: 3.6, pier: 0.6, sill: 0.3, out: 0.2 });
    else { shell(b, f, 0, floors, (h - 5) / floors, 5); const y = 24 * (h - 5) / floors + 5; facade(b, [x0 - 0.3, z0 - 0.3, x1 + 0.3, z1 + 0.3], y, 24, { wall: 'pearl', glass: 'window', piers: 3.6, pier: 0.6, sill: 0.3, out: 0.2 }); } // GUESS: how far up the facade is
    for (const s of [SIDES[0], SIDES[2]]) [0.04, 0.29, 0.54, 0.79].forEach((t, j) => balconies(b, f, s, t, t + 0.15, h, floors, { out: 1.9, slab: done ? 'white' : 'raw', rail: done ? 'rail' : 'raw', skip: i => (i + j) % 3 === 0 }));
    if (done) for (const s of [SIDES[0], SIDES[2]]) { // dark recesses and white fins split the long sides into homes
      for (const t of [0.235, 0.485, 0.735]) b.against('slate', f, s, t, t + 0.03, 0, 0.5, 0, h + 1.5);
      for (const t of [0, 0.2, 0.27, 0.45, 0.52, 0.7, 0.77, 0.985]) b.against('white', f, s, t, t + 0.012, 0, 2.1, 0, h + 3);
    }
    for (const z of [-27, 0, 27]) b.box(done ? 'grey' : 'raw', -4, 4, h, h + 5, z - 5, z + 5);
    if (done) { for (const s of [SIDES[1], SIDES[3]]) for (let t = 0; t < 1; t += 0.1) b.against('white', f, s, t, t + 0.03, 0, 1, 0, h + 2); sign(b, 'ASBL', f, SIDES[1], h - 6, 7, 0.5, 1.4); }
  }
  if (!done) { b.at(loft[0]); crane(b, 16, -20, LOFT.h + 18, 28); return []; }
  pool(b, { at: [-191, 803], turn: -19 }, 10, 5); return edgeTrees(LAND.loft, 8, 6, r);
}
function buildSpectra(b, r) {
  plot(b, 'spectra', 'paver');
  const { floors, h } = SPECTRA;
  for (const k of spectra) {
    b.at(k); const f = k.r, [x0, z0, x1, z1] = f, n = Math.round((z1 - z0) / 25);
    facade(b, f, h, floors, { wall: 'white', piers: 5, pier: 1.8, sill: 0.36 });
    for (let j = 0; j < n; j++) for (const s of [SIDES[0], SIDES[2]]) { balconies(b, f, s, (j + 0.12) / n, (j + 0.44) / n, h, floors, { out: 1.7 }); b.against('brown', f, s, (j + 0.52) / n, (j + 0.6) / n, 0, 0.7, 0, h + 3); b.against('brown', f, s, (j + 0.84) / n, (j + 0.9) / n, 0, 0.7, 0, h + 3); }
    for (const s of [SIDES[1], SIDES[3]]) { b.against('brown', f, s, 0.44, 0.56, 0, 0.7, 0, h + 3); for (const t of [0.08, 0.66]) balconies(b, f, s, t, t + 0.26, h, floors, { out: 1.4 }); }
    for (let j = 0; j < n; j++) { const z = z0 + (j + 0.5) * (z1 - z0) / n; b.box('white', -5, 5, h, h + 5.5, z - 4, z + 4); b.box('brown', -5.5, 5.5, h + 5.5, h + 6, z - 4.5, z + 4.5); }
    if (k.of === 'spectra-Tower D' || k.of === 'spectra-east') sign(b, 'ASBL', f, SIDES[1], h - 5, 6, 0.5, 1.8);
  }
  b.at(spectraClub); facade(b, spectraClub.r, spectraClub.h, 3, { wall: 'white', glass: 'glass', piers: 8, pier: 0.8 }); b.box('lawn', 2, 27, 15.1, 15.4, -12, 12); b.box('pool', -24, -4, 15.1, 15.4, -7, 3);
  return edgeTrees(LAND.spectra, 8, 6, r);
}

// ASBL Broadway: three slim cream towers beside ASBL Loft, with fins and warm strips of light up the walls
function buildBroadway(b, done, r) {
  plot(b, 'broadway', done ? 'lawn' : 'soil');
  const { h, floors, lobby } = BROADWAY, top = h - 5;
  Object.values(BROADWAY.towers).forEach((at, i) => {
    b.at({ at, turn: -15 });
    if (!done) { b.box('raw', -4, 4, 0, broadwayHeight('now') + 3, -20, 20); for (const w of broadwayBays) { shell(b, w, 0, NOW.broadway, BROADWAY_STEP, lobby); const y = broadwayHeight('now'); for (const s of SIDES) { b.against('clay', w, s, 0, 1, 0.1, 0.4, y - 0.4, y + 1.6); b.against('net', w, s, 0, 1, 0.2, 0.4, lobby, lobby + 1.4); } } crane(b, 17, i * 4 - 4, 46 + i * 6, 26); return; }
    const [cx0, cz0, cx1, cz1] = broadwayCore; b.box('slate', cx0, cx1, 0, h - 1, cz0, cz1);
    for (const w of broadwayBays) {
      facade(b, w, top, floors, { wall: 'cream', glass: 'window', piers: 5.4, pier: 1.3, sill: 0.3 });
      for (const s of [SIDES[0], SIDES[2]]) {
        balconies(b, w, s, 0.1, 0.42, top, floors, { out: 1.7, slab: 'cream' }); balconies(b, w, s, 0.58, 0.9, top, floors, { out: 1.7, slab: 'cream' });
        for (const t of [0, 0.45, 0.94]) b.against('white', w, s, t, t + 0.06, 0, 2.2, 0, h + (t === 0.45 ? 3 : 1)); b.against('gold', w, s, 0.515, 0.545, 0, 1.9, 0, h);
      }
    }
    for (const w of [broadwayBays[0], broadwayBays[2]]) { const s = SIDES[w[1] < 0 ? 3 : 1]; for (const t of [0.02, 0.3, 0.64, 0.92]) b.against('white', w, s, t, t + 0.06, 0, 1.4, 0, h + 1); b.against('dark', w, s, 0.44, 0.56, 0, 0.4, 0, top); b.against('gold', w, s, 0.49, 0.51, 0.4, 0.7, 0, top); }
    for (const z of [-18, 0, 18]) { b.box('cream', -5, 5, top, h, z - 5, z + 5); b.box('gold', -5.6, 5.6, h - 0.5, h, z - 5.6, z + 5.6); }
    sign(b, 'BROADWAY', broadwayBays[0], SIDES[3], top - 7, 4.5, 0.5, 1.6);
  });
  if (!done) return edgeTrees(LAND.broadway, 16, 5, r, ([, z]) => z < 860);
  b.at(broadwayClub); const c = broadwayClub.r; // clubhouse: glass below, timber above, a planted roof
  facade(b, c, 9, 2, { wall: 'white', glass: 'glass', piers: 7, pier: 0.6, sill: 0.2 }); b.box('slate', c[0] - 3, c[2] + 3, 9.5, 10.2, c[1] - 3, c[3] + 3); b.box('dark', c[0] + 1, c[2] - 1, 10.2, 17, c[1] + 1, c[3] - 1);
  for (const s of SIDES) for (let t = 0.05; t < 0.95; t += 0.15) b.against('timber', c, s, t, t + 0.12, -1, -0.5, 10.4, 16.6); b.box('slate', c[0] - 2, c[2] + 2, 17, 17.6, c[1] - 2, c[3] + 2); b.box('green', c[0], c[2], 17.6, 19, c[1], c[3]); b.box('slate', c[0] + 3, c[2] - 3, 21.4, 22, c[1] + 3, c[3] - 3); for (const x of [-9, 9]) for (const z of [-7, 7]) b.box('dark', x - 0.4, x + 0.4, 19, 21.4, z - 0.4, z + 0.4);
  b.at({ at: [-92, 892], turn: -15 }).box('clay', -8, 8, 0, 0.14, -7, 7); return edgeTrees(LAND.broadway, 8, 7, r);
}
// Amaris: two towers of stacked white and grey boxes, split by a dark recess with a fin up the middle
function buildAmaris(b, done, r) {
  plot(b, 'amaris', done ? 'lawn' : 'soil');
  const { h, floors, lobby } = AMARIS, top = h - 7, step = (top - lobby) / floors;
  Object.values(AMARIS.towers).forEach(([x, z, w, d], i) => {
    b.at({ at: [x, z], turn: AMARIS.turn }); const f = mid(w, d), [x0, z0, x1, z1] = f;
    if (!done) { // filings from May 2026 put it at basement level
      b.box('rawDark', x0 - 3, x1 + 3, 0, 0.35, z0 - 3, z1 + 3); b.box(i ? 'raw' : 'clay', x0, x1, 0.35, 0.9, z0, z1); b.box('raw', -5, 5, 0.9, 3, -5, 5);
      for (let u = x0 + 2; u <= x1 - 1; u += 5.5) for (let v = z0 + 1.5; v <= z1 - 1; v += 5.5) b.box('raw', u - 0.5, u + 0.5, 0.9, 2.6, v - 0.5, v + 0.5);
      crane(b, i ? x1 + 7 : 8, z0 - 7, 48 - i * 6, 30); return;
    }
    const halves = [[x0, z0, -4, z1], [4, z0, x1, z1]];
    b.box('dark', -4, 4, 0, top + 3, z0 + 3, z1 - 3); b.box('glass', x0 + 2, x1 - 2, 0, lobby, z0 + 2, z1 - 2); for (let u = x0 + 1; u <= x1 - 1; u += (w - 2) / 6) for (const v of [z0 + 1, z1 - 1]) b.box('pearl', u - 0.8, u + 0.8, 0, lobby, v - 0.8, v + 0.8);
    for (const v of [z0 + 1.4, z1 - 1.4]) b.box('white', -0.7, 0.7, 0, h, v - 2.6, v + 2.6); // the fin
    halves.forEach((k, j) => {
      facade(b, k, top, floors, { y0: lobby, wall: 'pearl', glass: 'window', piers: 5.5, pier: 1.8, sill: 0.36 }); b.box('white', k[0], k[2], lobby - 0.8, lobby, k[1], k[3]);
      const outer = SIDES[j ? 0 : 2];
      for (let n = 0, y = 0; y < floors; n++) { // boxes of three to six floors, pushed out by turns
        const tall = Math.min(floors - y, 3 + (n * 7 + j * 2 + i) % 4), a = lobby + y * step, c = a + tall * step, left = (n + j) % 2, mat = (n + i + j) % 3 ? 'white' : 'slate';
        for (const s of [SIDES[1], SIDES[3]]) { const t = left ? 0.02 : 0.5; b.against(mat, k, s, t, t + 0.04, 0, 2.2, a, c); b.against(mat, k, s, t + 0.42, t + 0.46, 0, 2.2, a, c); for (let q = 0; q <= tall; q++) b.against(mat, k, s, t, t + 0.46, 0, 2.2, a + q * step - 0.3, a + q * step + (q < tall && q % 2 ? 1 : 0)); b.against('slate', k, s, left ? 0.56 : 0.06, left ? 0.94 : 0.44, 0, 0.35, a + step * 0.2, c - step * 0.4); }
        const t = left ? 0.05 : 0.45; for (let q = 0; q <= tall; q++) b.against(mat, k, outer, t, t + 0.5, 0, 2, a + q * step - 0.3, a + q * step + (q < tall ? 0.9 : 0)); y += tall;
      }
      b.box(j ? 'slate' : 'white', k[0] + 1, k[2] - 1, top + 1, h - (j ? 0 : 3), k[1] + 2, k[3] - 2);
    });
    sign(b, 'AMARIS', [x0, z0, x1, z1], SIDES[1], lobby - 2.6, 3.4, 0.5, 2.6);
  });
  if (!done) return [];
  for (let i = 0; i < 5; i++) { const c = turned(amarisClub)(Math.sin(i * 1.9) * 1.6, Math.cos(i * 1.4) * 1.4), y = 5 + i * 4; b.at().prism('glass', 'paver', circle(amarisClub.at, 10, 28, 9.5, AMARIS.turn), i * 4 + (i ? 1 : 0), y); b.prism('brown', 'lawn', circle(c, 13 - i * 0.6, 32, 11.6 - i * 0.4, AMARIS.turn + i * 14), y - 0.4, y + 2.4); } // brick clubhouse in shifting layers
  b.at(amarisClub).box('pool', -6, 3, 23.4, 23.8, -3.5, 3.5); pool(b, { at: [359, 1], turn: AMARIS.turn }, 8, 22);
  return edgeTrees(LAND.amaris, 7, 8, r);
}
// Western Marina: four towers with white fins, stepped tops and planted lower floors
function buildMarina(b, done, r) {
  plot(b, 'marina', done ? 'lawn' : 'soil');
  const { h, floors, lobby } = MARINA, top = h - 6;
  for (const [name, { at, wings }] of Object.entries(MARINA.towers)) {
    b.at({ at, turn: 0 }); const core = wings.at(-1), homes = wings.slice(0, -1), y = marinaHeight('now', name), up = NOW.marina[name];
    if (!done) {
      if (!up) { for (const w of homes) { b.box('raw', w[0], w[2], 0, 1, w[1], w[3]); for (let u = w[0] + 1; u < w[2]; u += 5) for (let v = w[1] + 1; v < w[3]; v += 5) b.box('raw', u - 0.5, u + 0.5, 1, 4, v - 0.5, v + 0.5); } b.box('clay', homes[1][0], homes[1][2], 4, 4.5, homes[1][1], homes[1][3]); crane(b, 2, 4, 34, 32); continue; }
      b.box('raw', core[0], core[2], 0, y + 3, core[1], core[3]);
      for (const w of homes) { shell(b, w, 0, up, MARINA_STEP, lobby); for (const s of SIDES) { b.against('raw', w, s, 0.36, 0.64, -0.3, 0.3, 0, y - 6); b.against('screen', w, s, 0, 1, 0.3, 0.6, y - 8, y + 2.5); } }
      crane(b, core[2] + 1.5, core[1] - 1, y + 22, 26); continue;
    }
    b.box('dark', core[0], core[2], 0, h, core[1], core[3]);
    homes.forEach((w, i) => {
      facade(b, w, top, floors, { wall: 'pearl', glass: 'dark', piers: 7, pier: 0.7, sill: 0.26 }); const inner = p => p[0] === 'x' ? (p[1] > 0) === ((w[0] + w[2]) / 2 < (core[0] + core[2]) / 2) : (p[1] > 0) === ((w[1] + w[3]) / 2 < (core[1] + core[3]) / 2);
      for (const s of SIDES) {
        for (const t of [0, 0.95]) b.against('white', w, s, t, t + 0.05, 0, 1.9, 0, h + 3 - (i % 2) * 3); // fins, spiked above the roof
        if (inner(s)) continue;
        balconies(b, w, s, 0.06, 0.36, top, floors, { y0: 0, out: 1.6 }); balconies(b, w, s, 0.64, 0.94, top, floors, { out: 1.6 });
        b.against('white', w, s, 0.4, 0.6, 0, 1.1, 0, top + 2); for (let q = 11; q < floors; q += 4) { const v = q * top / floors; b.against('dark', w, s, 0.42, 0.58, 1.1, 1.2, v, v + 0.9); b.against('white', w, s, 0.38, 0.62, 1.1, 2.4, v - 0.7, v); }
        for (let q = 1; q < 9; q++) { const v = q * top / floors, d = q % 3 * 0.5; b.against('timber', w, s, 0.02, 0.98, 0, 2.2 + d, v - 0.4, v); if (q % 2) b.against('green', w, s, 0.05, 0.95, 1.5 + d, 2.2 + d, v, v + 1); }
      }
      b.box('green', w[0] + 1, w[2] - 1, top + 1, top + 2, w[1] + 1, w[3] - 1); b.box('white', w[0] + 4, w[2] - 4, top + 1, h - (i % 2) * 2, w[1] + 5, w[3] - 5);
    });
    sign(b, 'WESTERN MARINA', homes[0], SIDES[1], top - 4, 3.5, 0.5, 2.6);
  }
  if (!done) return edgeTrees(LAND.marina, 18, 5, r, ([x]) => x < 600);
  for (const [c, rx, rz] of [[[577, 414], 13, 10], [[585, 430], 11, 9]]) { b.at().prism('blue', 'white', circle(c, rx, 28, rz, 28), 0, 10); for (const y of [5, 11]) b.prism('white', y > 5 ? 'lawn' : 'white', circle(c, rx + 1.4, 28, rz + 1.4, 28), y - 1.2, y); } // curved glass clubhouse
  b.at().flat('paver', circle([505, 426], 17, 28, 11), 0.08); b.prism('white', 'pool', circle([505, 426], 6, 20, 4), 0, 0.7); pool(b, { at: [545, 432], turn: 25 }, 11, 26);
  b.at({ at: [557, 388], turn: 0 }).box('blue', -7, 7, 0, 0.14, -13, 13); b.box('mark', -7, 7, 0.14, 0.18, -0.1, 0.1);
  return edgeTrees(LAND.marina, 7, 8, r);
}
// Keystone International School: a curved west block, a long block and a covered bridge round a running track, and a hall with a barrel roof
function buildKeystone(b, r) {
  plot(b, 'keystone', 'paver');
  const sized = (ring, k) => { const c = [0, 1].map(i => ring.reduce((s, p) => s + p[i], 0) / ring.length); return ring.map(p => p.map((v, i) => c[i] + (v - c[i]) * k)); };
  const ringed = (ring, h, floors) => { b.at().prism('glass', 'roof', sized(ring, 0.96), 0, h); for (let i = 0; i <= floors; i++) { const y = i * h / floors; b.prism('cream', i === floors ? 'roof' : 'cream', ring, i === 0 ? 0 : y - 1.1, y + (i === floors ? 1 : 0.8)); } };
  ringed(keystoneWest, KEYSTONE_H, 4); ringed(keystoneHall, 9, 2);
  b.at(keystone[1]); facade(b, keystone[1].r, KEYSTONE_H, 4, { wall: 'cream', glass: 'glass', piers: 6.5, pier: 1.2, sill: 0.45 }); balconies(b, keystone[1].r, SIDES[3], 0.05, 0.95, KEYSTONE_H, 4, { out: 2.4, slab: 'white' });
  b.at(keystone[2]); { const [x0, z0, x1, z1] = keystone[2].r; for (const y of [5, 11]) b.box('white', x0, x1, y - 0.6, y, z0, z1); b.box('glass', x0, x1, 5, 10.4, z0 + 3, z1 - 0.5); b.box('cream', x0, x1, 5, 6, z0, z0 + 0.3); for (let x = x0 + 2; x < x1; x += 8) for (const z of [z0 + 0.6, z1 - 0.6]) b.box('white', x - 0.4, x + 0.4, 0, 10.4, z - 0.4, z + 0.4); b.box('white', -7, 1, 0, 14, z0 - 1, z1 + 1); }
  b.at(keystone[3]); { const f = keystone[3].r, [x0, z0, x1, z1] = f, n = 10, arc = i => [z0 - 1 + (z1 - z0 + 2) * i / n, 15 + 4 * Math.sin(Math.PI * i / n)]; facade(b, f, 14, 3, { wall: 'white', glass: 'blue', piers: 6, pier: 2, sill: 0.4 });
    for (let i = 0; i < n; i++) { const [za, ya] = arc(i), [zb, yb] = arc(i + 1), l = Math.hypot(zb - za, yb - ya); b.quad('clay', [x0 - 1, ya, za], [x0 - 1, yb, zb], [x1 + 1, yb, zb], [x1 + 1, ya, za], [0, (zb - za) / l, (ya - yb) / l]); for (const [x, s] of [[x0, -1], [x1, 1]]) { const q = [[x, 14, za], [x, 14, zb], [x, yb, zb], [x, ya, za]]; b.quad('white', ...(s < 0 ? q : q.reverse()), [s, 0, 0]); } } } // barrel roof
  const oval = (w, l) => { const put = turned(TRACK), k = w / 2, m = l / 2 - k; return Array.from({ length: 40 }, (_, i) => { const a = i / 39.99 * 2 * Math.PI; return put(k * Math.cos(a), k * Math.sin(a) + (Math.sin(a) >= 0 ? m : -m)); }); };
  b.at().prism('clay', 'clay', oval(46, 84), 0, 0.12); b.prism('green', 'green', oval(32, 70), 0, 0.2); b.at(TRACK);
  for (const z of [-28, 0, 28]) b.box('mark', -13, 13, 0.2, 0.24, z - 0.12, z + 0.12, false); for (const x of [-13, 13]) b.box('mark', x - 0.12, x + 0.12, 0.2, 0.24, -28, 28, false); for (const x of [17.5, 19, 20.5]) for (const s of [-1, 1]) b.box('mark', s * x - 0.06, s * x + 0.06, 0.12, 0.16, -19, 19, false);
  for (const z of [-28, 28]) { b.box('white', -3.6, 3.6, 2.3, 2.45, z - 0.07, z + 0.07); for (const x of [-3.6, 3.6]) b.box('white', x - 0.07, x + 0.07, 0, 2.4, z - 0.07, z + 0.07); }
  for (let i = 0; i < 4; i++) b.box('pearl', -26 - i, -25 - i, 0, 0.6 + i * 0.6, -18, 18); // seats beside the track
  b.at({ at: [463, 222], turn: 20 }); b.box('clay', -11, 11, 0, 0.14, -15, 15); b.box('mark', -9, 9, 0.14, 0.18, -0.1, 0.1); b.box('mark', -0.1, 0.1, 0.14, 0.18, -13, 13);
  for (let i = 0; i < 6; i++) { b.at({ at: [436 + i * 4.2, 264 + i * 0.8], turn: 12 }); b.box('bus', -1.2, 1.2, 0.5, 2.9, -4.5, 4.5); b.box('window', -1.25, 1.25, 1.6, 2.3, -4, 4.55); } // school buses
  sign(b.at(keystone[1]), 'KEYSTONE', keystone[1].r, SIDES[3], KEYSTONE_H - 1.2, 3, 0.5, 2.5);
  return edgeTrees(LAND.keystone, 8, 6, r, ([x, z]) => x > 555 || (z > 296 && x > 480) || (z > 280 && x < 440));
}

// Songs of the Sun: terracotta towers in two halves joined by a core, with big louvred screens set at random up the walls
function buildSun(b, done, r) {
  plot(b, 'sun', done ? 'lawn' : 'soil');
  const { h, floors, base } = SUN, top = h - 5;
  Object.entries(SUN.towers).forEach(([name, [x, z, turn]], i) => {
    b.at({ at: [x, z], turn }); const up = NOW.sun[name], y = sunHeight('now', name), [cx0, cz0, cx1, cz1] = sunCore;
    if (!done) {
      if (!up) { b.box('raw', -17, 17, 0, 0.8, -30, 30); b.box('clay', -15, 15, 0.8, 1.2, -29, 0); for (let u = -13; u <= 13; u += 5.2) for (let v = -27; v <= 27; v += 5.4) b.box('raw', u - 0.5, u + 0.5, 0.8, 3, v - 0.5, v + 0.5); return; }
      b.box('raw', -4, 4, 0, y + 3, cz0, cz1);
      for (const w of sunWings) { shell(b, w, 0, up, SUN_STEP, base); for (const s of SIDES) b.against('net', w, s, 0, 1, 0.3, 0.6, y - 7, y + 2); }
      crane(b, i % 2 ? 17 : -17.5, 0, y + 24, 28); return;
    }
    b.box('brown', cx0, cx1, 0, h, cz0, cz1);
    for (const w of sunWings) {
      const sx = SIDES[w[0] < 0 ? 2 : 0], sz = SIDES[w[1] < 0 ? 3 : 1], odd = (w[0] < 0 ? 1 : 0) + (w[1] < 0 ? 2 : 0) + i;
      for (const u of [w[0] + 1.5, w[2] - 1.5]) for (const v of [w[1] + 1.5, (w[1] + w[3]) / 2, w[3] - 1.5]) b.box('sand', u - 0.8, u + 0.8, 0, base, v - 0.8, v + 0.8); // open ground level
      b.box('brown', w[0] + 3, w[2] - 3, 0, base, w[1] + 3, w[3] - 3); facade(b, w, top, floors, { y0: base, wall: 'terracotta', glass: 'window', piers: 5.8, pier: 1.9, sill: 0.4 });
      for (const [s, t0, wide] of [[sx, 0.03, 0.44], [sx, 0.53, 0.44], [sz, 0.05, 0.9]]) for (let q = 0, n = 0; q < floors; n++) { // screens of three to six floors, with open balconies between them
        const tall = Math.min(floors - q, 3 + (n * 5 + odd * 3 + (t0 > 0.5 ? 2 : 0)) % 4), a = base + q * SUN_STEP, c = a + tall * SUN_STEP;
        if ((n + odd + (t0 > 0.5 ? 1 : 0)) % 2) {
          b.against('timber', w, s, t0, t0 + wide, 0.2, 1.4, a + 0.3, c - 0.3); for (const e of [t0, t0 + wide - 0.02]) b.against('cream', w, s, e, e + 0.02, 0, 1.7, a, c); for (const e of [a, c - 0.3]) b.against('cream', w, s, t0, t0 + wide, 0, 1.7, e, e + 0.3);
          for (let e = a + 1.1; e < c - 0.6; e += 1.6) b.against('sand', w, s, t0 + 0.02, t0 + wide - 0.02, 1.4, 1.55, e, e + 0.7);
        } else for (let k = 0; k < tall; k++) b.against('sand', w, s, t0, t0 + wide, 0, 1.5, a + k * SUN_STEP - 0.3, a + k * SUN_STEP + 0.8);
        q += tall;
      }
    }
    for (let q = 6; q < floors; q += 8) { const v = base + q * SUN_STEP; for (const u of [-13, 10]) b.box('sand', u, u + 3, v, v + SUN_STEP, -6, 6); } // bridges between the halves
    for (const v of [-18, 18]) b.box('terracotta', -9, 9, top, h + 1.5, v - 6, v + 6);
  });
  if (!done) return edgeTrees(LAND.sun, 15, 5, r, ([x]) => x < -60);
  b.at(sunClub); const [x0, z0, x1, z1] = sunClub.r; b.box('glass', x0 + 1, x1 - 1, 0, 10, z0 + 1, z1 - 1); for (let v = z0 + 1; v < z1; v += 3) for (const u of [x0, x1 - 0.5]) b.box('timber', u, u + 0.5, 0, 10, v, v + 0.4); // clubhouse with a roof pool and leaning walls
  b.box('sand', x0 - 1.5, x1 + 1.5, 10, 12, z0 - 1.5, z1 + 1.5); b.box('pool', 0, x1 - 1, 12, 12.3, z0 + 2, z0 + 24); b.box('terracotta', x0, -2, 12, 16, z0 + 4, z1 - 2); b.box('terracotta', x0 - 1.5, x1 + 1.5, 12, 14, z1 + 0.7, z1 + 1.5);
  b.at({ at: [-60, 520], turn: -25 }).box('blue', -8, 8, 0, 0.14, -15, 15); b.at(SUN_GATE).box('terracotta', -8, 8, 5, 6.4, -1, 1); for (const u of [-9, 8]) b.box('terracotta', u, u + 1.6, 0, 7, -3, 3); sign(b, 'SONGS OF THE SUN', [-8, -1, 8, 1], SIDES[1], 5.7, 2.2);
  return edgeTrees(LAND.sun, 7, 8, r, ([x, z]) => Math.hypot(x - SUN_GATE.at[0], z - SUN_GATE.at[1]) < 12);
}
const SUN_GATE = { at: [-62, 541], turn: -25 };
// My Home Vyoma: pale towers of four wings, with blue glass near the top and a light frame floating over each roof
function buildVyoma(b, done, r) {
  plot(b, 'vyoma', done ? 'lawn' : 'soil');
  const { floors, lobby } = VYOMA;
  const home = (w, h, inner) => {
    const top = h - 8, step = (top - lobby) / floors; facade(b, w, top, floors, { y0: lobby, wall: 'pearl', glass: 'window', piers: 5.6, pier: 1.7, sill: 0.36 }); b.box('cream', w[0], w[2], 0, lobby, w[1], w[3]);
    for (const s of SIDES) {
      if (inner(s)) continue;
      for (let q = 1; q < floors; q++) b.against(q < 9 ? 'cream' : 'white', w, s, 0.08, 0.46, 0, 1.7, lobby + q * step - 0.3, lobby + q * step + 0.75);
      b.against('cream', w, s, 0.6, 0.94, 0, 0.35, 0, h * 0.2); b.against('azure', w, s, 0.6, 0.94, 0, 0.5, h * 0.7, top + 1);
      b.against('white', w, s, 0.52, 0.57, 0, 1.5, 0, top + 2);
    }
    for (const t of [0.24, 0.47, 0.7]) b.box('white', w[0] - 1.9, w[2] + 1.9, h * t, h * t + 0.8, w[1] - 1.9, w[3] + 1.9); // belts
    for (const u of [w[0] + 0.6, w[2] - 0.6]) for (const v of [w[1] + 0.6, w[3] - 0.6]) b.box('white', u - 0.4, u + 0.4, top, h - 0.8, v - 0.4, v + 0.4);
    for (const u of [w[0] - 2, w[2] + 0.8]) b.box('white', u, u + 1.2, h - 0.8, h, w[1] - 2, w[3] + 2); for (const v of [w[1] - 2, w[3] + 0.8]) b.box('white', w[0] - 2, w[2] + 2, h - 0.8, h, v, v + 1.2); // roof frame
  };
  for (const [name, [x, z, plan, begun]] of Object.entries(VYOMA.towers)) {
    b.at({ at: [x, z], turn: 0 }); const core = plan.at(-1);
    if (!done) {
      if (!begun) continue; // satellite images show foundations for the southern towers only
      b.box('rawDark', -29, 29, 0, 0.3, -28, 28);
      for (const w of plan) { b.box('raw', w[0], w[2], 0.3, 0.8, w[1], w[3]); for (let u = w[0] + 1; u < w[2]; u += 5) for (let v = w[1] + 1; v < w[3]; v += 5) b.box('raw', u - 0.5, u + 0.5, 0.8, 3, v - 0.5, v + 0.5); }
      if (['west', 'south-west', 'lower middle'].includes(name)) crane(b, 30, 0, 44, 30); continue;
    }
    b.box('slate', core[0], core[2], 0, VYOMA.h - 4, core[1], core[3]);
    plan.slice(0, -1).forEach(w => { const c = [(w[0] + w[2]) / 2, (w[1] + w[3]) / 2]; home(w, VYOMA.h, ([axis, sign]) => plan === aitch ? axis === 'x' && sign * c[0] < 0 : Math.abs(c[0]) > Math.abs(c[1]) ? axis === 'x' && sign * c[0] < 0 : axis === 'z' && sign * c[1] < 0); });
  }
  if (!done) return edgeTrees(LAND.vyoma, 22, 5, r, ([x, z]) => z < 60 && x < 1070);
  b.at(VYOMA12); home(VYOMA12.r, VYOMA12.h, () => false); sign(b, 'MY HOME VYOMA', VYOMA12.r, SIDES[1], VYOMA12.h - 12, 5, 0.5, 2.4);
  for (let i = 0; i < 5; i++) { b.at().prism('glass', 'white', circle(vyomaClub.at, 17 - i, 32, 15 - i), i * 4, i * 4 + 3); b.prism('white', i === 4 ? 'lawn' : 'white', circle(vyomaClub.at, 19 - i, 32, 17 - i), i * 4 + 3, i * 4 + 4); } // round clubhouse
  b.at().flat('green', circle([847, 105], 22, 28, 30), 0.1); b.flat('pool', circle([845, 158], 11, 24, 17), 0.14); pool(b, { at: [962, -14], turn: 35 }, 14, 34); b.at({ at: [955, -52], turn: 0 }).box('blue', -8, 8, 0, 0.14, -14, 14);
  const lane = []; while (lane.length < 70) { const x = 735 + r() * 340, z = -120 + r() * 360; if (vyoma('done').every(k => Math.hypot(x - k.at[0], z - k.at[1]) > 36) && within(LAND.vyoma, x, z) && Math.hypot(x - 962, z + 14) > 22) lane.push([x, z, 6 + r() * 3]); }
  return [...edgeTrees(LAND.vyoma, 7, 8, r), ...lane];
}
const within = (ring, x, z) => ring.reduce((o, a, i) => { const c = ring[(i + 1) % ring.length]; return (a[1] > z) !== (c[1] > z) && x < a[0] + (c[0] - a[0]) * (z - a[1]) / (c[1] - a[1]) ? !o : o; }, false);

// Yoo Hyderabad: one slab of a tower with white balcony bands, broken by recesses that step from floor to floor
function buildYoo(b, done, r) {
  plot(b, 'yoo', done ? 'lawn' : 'soil');
  const { r: [x0, z0, x1, z1], h, lobby, floors } = YOO, step = (h - 6 - lobby) / floors, put = turned(YOO), out = 2, body = lobby + floors * step, band = done ? 'white' : 'raw';
  // One rounded end of a balcony band, from the end wall in to x
  const cap = (sign, x, y0, y1) => {
    const end = sign < 0 ? x0 - out : x1 + out, bend = 5, zs = z1 + out, arc = [];
    for (let k = 0; k <= 4; k++) { const a = k / 4 * Math.PI / 2; arc.push([end - sign * bend * (1 - Math.cos(a)), zs - bend * (1 - Math.sin(a))]); }
    const ring = [...arc, [x, zs], [x, -zs], ...arc.map(([u, v]) => [u, -v]).reverse()]; b.prism(band, band, (sign < 0 ? ring.reverse() : ring).map(q => put(...q)), y0, y1);
  };
  b.at(YOO); b.box(done ? 'glass' : 'rawDark', x0 + 1, x1 - 1, lobby, body - 0.2, z0 + 1, z1 - 1);
  b.box(done ? 'dark' : 'raw', x0 - 0.6, x0 + 1, 0, body, -4, 4); b.box(done ? 'dark' : 'raw', x1 - 1, x1 + 0.6, 0, body, -4, 4); // dark strips up the ends
  for (let i = 0; i <= floors; i++) {
    const y = lobby + i * step, shift = (i % 2) * 5 + Math.sin(i * 0.35) * 3, a = -15 + shift, c = 15 - shift, tall = i === 34 ? 3.2 : 1.35; // a deeper band where the sky lounge is
    b.box(done ? 'pearl' : 'raw', x0, x1, y - 0.3, y, z0, z1);
    cap(-1, a - 4, y - 0.35, y - 0.35 + tall); cap(1, c + 4, y - 0.35, y - 0.35 + tall);
    for (const s of [-1, 1]) { const zz = s > 0 ? [z1, z1 + out] : [z0 - out, z0]; b.box(band, a, c, y - 0.35, y + 1, ...zz); if (done && i % 3 === 1) b.box('green', a - 3.4, a - 0.6, y, y + 1.1, s > 0 ? z1 - 0.5 : z0 - 0.4, s > 0 ? z1 + 0.4 : z0 + 0.5); }
  }
  for (let x = x0 + 4; x < x1; x += 11.2) for (const z of [z0 + 1.6, 0, z1 - 1.6]) b.box(done ? 'marble' : 'raw', x - 1.3, x + 1.3, 0, lobby, z - 1.3, z + 1.3); // marble lobby piers
  b.box(done ? 'glass' : 'rawDark', x0 + 8, x1 - 8, 0, lobby - 0.5, -6, 6);
  b.box(done ? 'pearl' : 'raw', -11, 11, body, h - 1, -6, 6); // lift overrun
  if (!done) { // GUESS: photos from 2026 show bare concrete, with screens and cranes at the top
    for (const s of SIDES) b.against('net', [x0 - out, z0 - out, x1 + out, z1 + out], s, 0, 1, 0.1, 0.4, body - 9, body + 2);
    crane(b, x0 - 4.5, -6, h + 16, 24); crane(b, 22, 0, h + 12, 26); return [];
  }
  for (const [xa, xb, top] of [[x0 - 1.5, 2, h - 2.6], [2, x1 + 1.5, h]]) { b.box('glass', xa + 1.5, xb - 1, body, top - 0.8, z0 + 1, z1 - 1); b.box('white', xa, xb, top - 0.8, top, z0 - 1.5, z1 + 1.5); b.box('gold', xa, xb, top - 1.2, top - 0.8, z0 - 1.2, z1 + 1.2); } // stepped roof line
  sign(b, 'YOO', [x0 - 0.6, z0, x1 + 0.6, z1], SIDES[0], h - 12, 8, 0.5, 2.3); sign(b, 'YOO', [x0 - 0.6, z0, x1 + 0.6, z1], SIDES[2], h - 12, 8, 0.5, 2.3);
  b.at({ at: [-455, 170], turn: 11.5 }); b.box('slate', -11, 11, 5, 5.8, -4, 4); for (const x of [-9, 9]) b.box('slate', x - 1.5, x + 1.5, 0, 5, -2, 2); // gate
  pool(b, { at: [-410, 145], turn: 11.5 }, 9, 22);
  return edgeTrees(LAND.yoo, 8, 6, r, ([x, z]) => Math.hypot(x + 455, z - 170) < 14);
}

// Myscape Road: two carriageways with a painted kerb, from the west end by ISB Road to the PNP Towers Road junction.
// The map data names it "MySpace Road". Width is measured on satellite images.
const ROAD = [[-1086, 17], [-1010, 53], [-938, 86], [-897, 99], [-751, 128], [-613, 157], [-450, 186], [-280, 219], [-122, 251]], HALF = 9;
const roadBits = ROAD.slice(1).map((q, i) => { const p = ROAD[i], l = Math.hypot(q[0] - p[0], q[1] - p[1]); return { of: 'myscape', at: [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], turn: Math.atan2(q[1] - p[1], q[0] - p[0]) * 180 / Math.PI, r: mid(l, HALF * 2), h: 0.3, l }; });
// The line `off` metres to the right of the road, joined up at the bends
const beside = off => ROAD.map((p, i) => { const a = ROAD[Math.max(0, i - 1)], c = ROAD[Math.min(ROAD.length - 1, i + 1)], l = Math.hypot(c[0] - a[0], c[1] - a[1]); return [p[0] - (c[1] - a[1]) / l * off, p[1] + (c[0] - a[0]) / l * off]; });
function buildRoad(b, r) {
  const ribbon = (mat, a, c, y) => { const p = beside(a), q = beside(c); b.at(); for (let i = 1; i < p.length; i++) b.quad(mat, [p[i - 1][0], y, p[i - 1][1]], [q[i - 1][0], y, q[i - 1][1]], [q[i][0], y, q[i][1]], [p[i][0], y, p[i][1]], [0, 1, 0]); };
  for (const s of [-1, 1]) ribbon('paver', Math.min(s * HALF, s * (HALF + 2.6)), Math.max(s * HALF, s * (HALF + 2.6)), 0.12); ribbon('drive', -HALF, HALF, 0.12);
  for (const s of [-1, 1]) ribbon('mark', s * (HALF - 0.4) - 0.08, s * (HALF - 0.4) + 0.08, 0.16);
  const spots = []; let far = 0;
  for (const k of roadBits) {
    b.at(k); const x0 = -k.l / 2, put = turned(k);
    for (let x = 0; x < k.l; x += 2) b.box(Math.round((far + x) / 2) % 2 ? 'white' : 'kerbDark', x0 + x, Math.min(k.l / 2, x0 + x + 2), 0, 0.5, -0.8, 0.8, false);
    for (let x = 1; x < k.l - 3; x += 9) for (const s of [-1, 1]) b.box('mark', x0 + x, x0 + x + 3, 0.14, 0.17, s * 4.7 - 0.08, s * 4.7 + 0.08, false);
    for (let x = 14; x < k.l - 4; x += 32) { b.box('lamp', x0 + x - 0.12, x0 + x + 0.12, 0, 9.5, -0.12, 0.12); b.box('lamp', x0 + x - 0.1, x0 + x + 0.1, 9.4, 9.6, -2.8, 2.8); for (const s of [-1, 1]) b.box('white', x0 + x - 0.25, x0 + x + 0.25, 9.25, 9.4, s * 2.8 - 0.6, s * 2.8 + 0.6); }
    for (let x = 5; x < k.l; x += 11) for (const s of [-1, 1]) if (r() < 0.75) spots.push([...put(x0 + x + r() * 3, s * (HALF + 2)), 4 + r() * 2.5]);
    for (let x = 8; x < k.l - 6; x += 24 + r() * 26) { const s = r() < 0.5 ? -1 : 1, z = s * (r() < 0.5 ? 2.9 : 6.7), c = ['white', 'dark', 'grey', 'clay', 'blue'][Math.floor(r() * 5)]; b.box(c, x0 + x, x0 + x + 4.1, 0.4, 1, z - 0.85, z + 0.85); b.box('window', x0 + x + 0.8, x0 + x + 3.3, 1, 1.55, z - 0.75, z + 0.75); } // cars
    far += k.l;
  }
  const end = roadBits.at(-1); b.at(end); for (let z = -HALF + 1; z < HALF - 1; z += 1.2) if (Math.abs(z) > 1.3) b.box('mark', end.l / 2 - 7, end.l / 2 - 3.5, 0.15, 0.18, z, z + 0.6, false); // zebra crossing
  return spots;
}

// ---- cards ----
export const status = (s, text) => ['Status', s === 'now' ? text : 'As designed, when finished'];
const CARDS = {
  lumbini: { name: 'Lumbini Elysee', rows: () => [['Height', LUMBINI.h, 1], ['Floors', 'Ground + 15'], ['Status', 'Complete'], ['Type', 'apartments']] },
  eterna: { name: 'Rajapushpa Eterna', rows: () => [['Height', ETERNA_H, 1], ['Floors', 'Stilt + 14'], ['Blocks', 'Elan, Tiara and Panache'], ['Homes', '290'], ['Type', 'apartments']] },
  nvidia: { name: 'Nvidia Hyderabad', rows: () => [['Height', NVIDIA.h, 1], ['Floors', 'about 7'], ['Type', 'office']] },
  joc: { name: 'Jayabheri Orange County', rows: () => [['Height', JOC_H, 1], ['Floors', 'Ground + 13'], ['Blocks', '4'], ['Type', 'apartments']] },
  jocclub: { name: 'Jayabheri Orange County clubhouse', rows: () => [['Height', jocClub.h, 1], ['Type', 'clubhouse']] },
  cinq: { name: 'Raghava Cinq', rows: s => [status(s, 'Under construction'), s === 'now' ? ['Height so far', cinqHeight(s), 1] : ['Height', CINQ.h], ['Floors', s === 'now' ? `about ${NOW.cinq} of 61 up` : 'Ground + 61'], ['Towers', '5, with 4 flats a floor'], ['Ready', '2030 to 2031'], ['Type', 'apartments']] },
  amazon: { name: 'Amazon Hyderabad campus', rows: () => [['Height', AMAZON.h], ['Floors', '15'], ['Type', 'office']] },
  hitachi: { name: 'Hitachi Vantara', rows: () => [['Height', HITACHI.h, 1], ['Floors', '5'], ['Type', 'office']] },
  hyatt: { name: 'Hyatt Hyderabad Gachibowli', rows: () => [['Height', HYATT_H, 1], ['Floors', 'about 4'], ['Type', 'hotel']] },
  yoo: { name: 'Yoo Hyderabad by Myscape', rows: s => [status(s, 'Under construction, structure at or near full height'), ['Height', YOO.h], ['Floors', '52 to 59, sources differ'], ['Homes', '99'], ['Ready', '2027'], ['Type', 'apartments']] },
  loft: { name: 'ASBL Loft', rows: s => [status(s, 'Full height reached January 2026, facade under way'), ['Height', LOFT.h], ['Floors', 'Ground + 45'], ['Towers', '2'], ['Ready', '2029'], ['Type', 'apartments']] },
  spectra: { name: 'ASBL Spectra', rows: () => [['Height', SPECTRA.h, 1], ['Floors', 'Ground + 39'], ['Towers', '4'], ['Ready', '2026 to 2027'], ['Type', 'apartments']] },
  broadway: { name: 'ASBL Broadway', rows: s => [status(s, 'Under construction'), s === 'now' ? ['Height so far', broadwayHeight(s), 1] : ['Height', BROADWAY.h], ['Floors', s === 'now' ? `about ${NOW.broadway} of 51 up` : 'Ground + 50'], ['Towers', '3'], ['Ready', '2029 to 2030'], ['Type', 'apartments']] },
  amaris: { name: 'Amaris by Kurra Infra', rows: s => [status(s, 'Under construction, at basement level'), [s === 'now' ? 'Planned height' : 'Height', AMARIS.h], ['Floors', 'Ground + 50'], ['Towers', '2'], ['Homes', '194'], ['Ready', '2030'], ['Type', 'apartments']] },
  marina: { name: 'Western Marina', rows: (s, tower) => [status(s, 'Under construction'), s === 'now' && NOW.marina[tower] ? ['Height so far', marinaHeight(s, tower), 1] : [s === 'now' ? 'Planned height' : 'Height', MARINA.h],
    ['Floors', s === 'done' ? '46' : !tower ? '27, 44 and 29 of 46 up, Tower 1 at ground level' : NOW.marina[tower] ? `${NOW.marina[tower]} of 46 up` : '46 planned, now at ground level'], ['Towers', '4'], ['Homes', '450'], ['Ready', '2027'], ['Type', 'apartments']] },
  sun: { name: 'Myscape Songs of the Sun', rows: (s, tower) => { const up = NOW.sun[tower?.slice(-1)]; return [status(s, 'Under construction'), s === 'now' && up ? ['Height so far', sunHeight(s, tower.slice(-1)), 1] : [s === 'now' ? 'Planned height' : 'Height', SUN.h, 1],
    ['Floors', s === 'done' ? 'Ground + 37' : !tower ? 'Towers C and D lead, at about 18 to 20 of 37' : up ? `about ${up} of 37 up` : '37 planned, now at basement level'], ['Towers', '4, with 4 homes a floor'], ['Homes', '592'], ['Ready', '2028 to 2029'], ['Type', 'apartments']]; } },
  vyoma: { name: 'My Home Vyoma', rows: (s, tower) => [status(s, 'Construction just started, at foundation level'), [s === 'now' ? 'Planned height' : 'Height', tower === 'Tower 12' ? VYOMA12.h : VYOMA.h], ['Floors', 'Ground + 50'], ['Towers', '12'], ['Homes', 'about 2,360'], ['Ready', '2031'], ['Type', 'apartments']] },
  keystone: { name: 'Keystone International School', rows: () => [['Height', KEYSTONE_H, 1], ['Floors', 'about 4'], ['Grounds', 'running track, field and courts'], ['Type', 'school']] },
  myscape: { name: 'Myscape Road', rows: () => [['Length shown', `${(roadBits.reduce((s, k) => s + k.l, 0) / 1000).toFixed(1)} km`], ['Carriageways', '2, with a kerb between them'], ['Runs from', 'ISB Road side to PNP Towers Road'], ['Type', 'road']], sunless: true },
};
const spell = (key, part) => !part ? '' : /^[A-Z][^ ]*[a-z]/.test(part) ? `, ${part}` : ['loft', 'amaris', 'broadway'].includes(key) ? `, Tower ${part}` : `, ${part} ${key === 'joc' ? 'block' : 'tower'}`;

export function make(id, { centre, reach, states = ['now'], stateNames, replaces = '', blocks, draw, extra, cards = CARDS, signs = SIGNS, site = SITE }) {
  const made = {};
  const parts = state => made[state] ??= blocks(state).map(({ of, at, turn, r, h, ring, base = 0 }) => ({ of, ring: ring ?? corners(r).map(p => turned({ at, turn })(...p)), h, base, turn }));
  return {
    id, site, centre, reach, states, stateNames, parts, coarse: true, replaces: replaces.split(' ').filter(Boolean),
    build(THREE, state) {
      const mats = Object.assign(materials(THREE, signs), extra?.(THREE)), b = Object.assign(new Placed(THREE, mats, `${id}_${state}`).at(), { signs: Object.keys(signs) }), spots = draw(b, state === 'done', rng(11));
      trees(b.at(), spots); return { group: b.build(), materials: mats };
    },
    describe(state, part) { // `part` needs only `of`: a building, or one tower of it
      const of = part?.of ?? parts(state)[0].of, [key, tower] = of.split('-', 1).concat(of.includes('-') ? of.slice(of.indexOf('-') + 1) : []), card = cards[key];
      const own = parts(state).filter(p => p.of === of || p.of.startsWith(of + '-')), all = own.flatMap(p => p.ring), middle = k => (Math.min(...all.map(p => p[k])) + Math.max(...all.map(p => p[k]))) / 2;
      return { of, name: card.name + spell(key, tower), rows: card.rows(state, tower), at: [middle(0), middle(1)], bearing: own[0].turn, sunless: card.sunless };
    },
  };
}

export const NORTH = make('fd-north', {
  centre: [-20, -690], reach: 390, states: ['now', 'done'], stateNames: ['Now', 'Raghava Cinq finished'], replaces: '1eebf8cd-0fd1-4b9b-82d0-afd5310fa878 a6c3431f-e034-4833-93f8-72f255ab4bc8 5212a209-42b9-4b1d-ba63-4791d3544d01 0d8295ae-d2c3-48ed-a295-bc7ccedc79bf 93f3fc18-8226-4715-82e2-c05790ad8c43 1c135ef3-6e09-496d-9cd3-4344267adb0c 720722bb-b503-4c48-a771-6c9e44931a25 22180c65-9e9a-469e-8d1f-d85b587076ba 8ff53e1e-674b-4e7b-a7a7-2cf27132a41e 2c0c6a68-f244-43eb-9676-cf71c5989533 a1d37ce5-dc87-4445-89bf-fbacf38024c0 9368b204-8f5f-466d-8ebe-5cd7445e4ae6 b1a46cb6-a2df-4bfa-b853-375a6f825e7f 8ed93d02-07d3-4b9a-9260-a7704a8274b6 785766d7-5d7c-4658-8ba2-30a11a7e77ff 1e82adea-d3b0-467d-b788-95dd7be538e3 6c4f4137-7217-4609-beca-3f4c0488f772 bd6a2cb8-f43a-4986-b14b-29d6d1c0ce07 eec6bd27-d4f2-45d8-813f-36c35732c126 01e90ed5-79cc-4cae-972d-fb40571bd3bb 93c65111-8dca-49eb-b6ea-b23cc85ab39e 39eb9b1a-72fa-4772-aced-b366c1c96f6e 2f42fae2-6167-46ac-bf4c-94eeb589b122 ba58cc8e-f1ed-4eec-a93c-1bced0b59cf5 9855f4ce-e0df-4fbb-8e4c-6148896657b7 15502154-21e1-4b52-962f-286fb6e790e8 e47de679-f48e-4b06-9c74-c3fa49b78a81 884233ec-cb48-4a4a-b08b-64bd375cdc63 4255fbe1-e769-440a-a3f3-b1750b73a81b cb49b2c8-f568-42f5-ab2c-722e829eed68 d7c1078d-c6af-4cf7-aaa0-12470b2ea4de 36c4aa5b-aac5-486c-9444-03284dbef20b 4718adca-4f1b-43c6-9eb8-40c731dd7621 e71e9c07-872b-413e-ba3e-2870c0f3dae8 463f3796-239e-359e-92eb-f180e49f5906 a15d73ef-4f00-3335-9729-7b834f81c863',
  blocks: s => [...Object.entries(CINQ.towers).flatMap(([name, [x, z, turn]]) => [...cinqWings, cinqCore].map(r => ({ of: `cinq-${name}`, at: [x, z], turn, r, h: cinqHeight(s) }))),
    ...s === 'done' ? [{ of: 'cinq', at: DOME, turn: 0, r: mid(22, 22), h: 24 }] : [], ...joc, jocClub, ...amazon, ...hitachi, ...hyatt],
  draw: (b, done, r) => [...buildCinq(b, done, r), ...buildJayabheri(b, r), ...buildAmazon(b, r), ...buildHitachi(b, r), ...buildHyatt(b, r)],
});
export const MIDDLE = make('fd-middle', {
  centre: [-25, -45], reach: 270, replaces: 'b77cecfd-64a2-498e-8ef6-50dee802f5f2 f061795f-dcb8-4d52-abeb-6862251c6470 6ae19917-828e-4d2c-b1fd-db1a630a0a3b 013cb9e3-8d8c-46b9-a570-922e8b625356 9b8eaa9c-1eef-4bf4-9d8f-77b4e7f60e42 3aca57f2-bb5f-47bf-8702-60db3a146bb2 e391c3fc-c1c4-4da2-93d9-95b488db6e84 794fa746-d42a-4a45-8bfe-e582dc466676 0e84f3e2-a2d7-4c98-ad2b-2d7c3aba5d09 120d8efd-17fe-47df-b978-f93ba1cb220c f3d694bf-1248-444f-b7bc-fc8f6fb11c6a fb4ca559-d105-4340-8954-f69b9052c46b a8aab58c-ea71-4c8a-9246-5e8ddee9e259 a627da7e-c1bf-4d9c-931d-19e7d3cdc87e aaf46d01-a8eb-41a5-acb0-a4f9a0d12b26 510fd40d-0776-467c-ab8e-dff3b844f395 b7ddaa80-0d8e-4a7b-b53c-955efd7c58ae 7a2af7b9-478f-4fa8-b606-e47d3ee3dc8a 0dfa8f98-4c35-4276-93ff-9d10928b1466',
  blocks: () => [NVIDIA, ...nvidiaMore, nvidiaLow, ...nvidiaCourt, ...eterna, ...eternaClubs, ...lumbini, lumbiniClub],
  draw: (b, done, r) => [...buildNvidia(b, r), ...buildEterna(b, r), ...buildLumbini(b, r)],
});
export const SOUTH = make('fd-south', {
  centre: [140, 740], reach: 440, states: ['now', 'done'], stateNames: ['Now', 'All towers finished'], replaces: 'd89a5c67-89dd-4a18-ac99-ecab9278f929 7624b2e0-c7e2-47fc-9ae8-d76980760dd9 ebce3125-f1a4-4e7f-ba94-f365bb45b8bc c32c2621-f11b-4c90-95aa-c8764704e851 f9607b40-9069-49a4-98e1-5463aaf1a2f8 88a9dfcd-a8f1-42db-b6d1-6e0a545fdcc5 a803b618-eca3-4d22-be2d-9aec325e2729 c952070f-edf9-4eb8-b147-1f27422e2e8b 0b267f36-5ed6-4899-8623-a0b305b57938 96aa2532-571a-475c-965e-c7b019cdf688 23b8640e-cc36-4115-9077-daa72768e0dd 185048e4-b1d6-4541-9c6a-926b17d62b17 2aac19c9-7e5e-43d4-a2ad-9f19d3036b24 c5117065-3c57-461e-927a-bfb801ab5e35 d61bfd25-8f1c-4995-91be-f87b660e0988 1506b482-2025-4ee6-af8b-ceac8a2868c0 4fa7c584-98bb-490d-922b-550e06843f11 db325f95-de73-43df-91f2-2910bdb65b1a 6dd97c07-db71-4681-be5b-29081bf73efc ef8c2f33-7c3b-4745-a6ae-7cb42a659823 3f600b36-5e84-484f-879d-120df409d42e bacc4e1e-f14a-44e3-9b79-87788a8454e1 a1cc843e-d7f0-4c96-a493-3bef6e81271a fba649c0-bf62-464a-89f7-84a118e4a8d6 c9b4e105-3672-4c0d-a319-30112227161d 9f4245b9-fce7-417f-9a43-d6c1312b8035 07710dab-cabd-4f86-bdfb-4b44a58bfd7b 77878824-4053-4c6d-bf02-97246cbab50b 63e8734e-23bf-42cc-9546-9847b83ec953 4f3cc7a4-e49d-4e9b-80bc-2d18fbe13ea3 bc78e8d3-c4d2-47f9-baea-713979d08bd8 b1fdfa0e-0659-403a-9ff8-6a246ea16c33 276db083-90bd-4160-bb65-da904408579c 5e712dc1-e785-4bd7-90a2-e898548ede76 52cb80ac-d942-4251-998f-b34c732fe4b6 58dc2c49-b6a5-43c9-bc26-dcd95315798e 674ad885-aa23-4b15-964e-1895369cf4a5 2e07b115-134a-423a-a839-a3ff2a84bb7a 6591edbd-7e6c-4a6e-81aa-01ec9f52f3c9 41b7ee12-db86-4bc0-8772-0345d17357be 05adbe37-25f9-407b-adb1-33866a3c8bcd f4f3268c-4aa7-47cb-acd4-08cae918860a 1e9fb153-09f0-44f6-8418-4702b33d7f0e 88f0c98c-00a2-4c12-bb79-65e973dd015f 046b7098-9083-47b7-8107-266c7dd275fc bd6fe29b-1c63-4bb9-aa1f-6e1774a52cb4 5a1d86a7-5a63-49b5-a97f-3950daef4d05 df532086-a33d-40d5-abeb-bb2d4f087472 02c1e7ce-b65c-4605-8ec8-8920f7c51e93 dde1eada-30df-40bd-bff4-317204e011bb 7ea44652-33b9-4445-b4e0-3e6f447d70a0',
  blocks: s => [...loft, ...broadway(s), ...sun(s), ...spectra, spectraClub], draw: (b, done, r) => [...buildLoft(b, done, r), ...buildBroadway(b, done, r), ...buildSun(b, done, r), ...buildSpectra(b, r)],
});
export const EAST = make('fd-east', {
  centre: [412, 208], reach: 380, states: ['now', 'done'], stateNames: ['Now', 'Amaris and Marina finished'], replaces: '93cd71f6-956b-457c-85cd-f0bfff796a6a 34e64475-16ff-46f4-b064-dc3e3686ff23 56d1ea7a-066c-48f1-a6bf-73931c121af8 acfa67f6-3a36-4ad8-b8f2-664a1dbaeb19 91a84b73-88b6-4dd3-bfa0-c4737783b7ba d4968855-b695-4d3a-a36a-680136286146 73987b95-3fe9-4937-8c2e-59abceb145df 2ef267fc-d53c-440c-a3ef-173e8743ec10 147965d3-ac42-4c51-a341-623d033177b0 952fd40d-97de-452c-b906-5c57a3cdb77d d91ee6c6-7bca-4321-a3d4-602b28a91bb4 47b811c4-8792-4aaf-aa25-88c2a91da151 233d1953-7d2e-44f4-a925-72d2d5a30862 d595be30-dd5d-4667-9e49-739632ff0e09 03ca05cc-88d4-4dc0-9720-cbe6afda2a2f 9a91d1ee-58a3-4304-8dc3-f9db82d2a7c1 b072edab-1b3c-4877-82f6-d33a0c9ce9f7 64b56d28-8445-4ed4-abfe-9a0cf9d038a2 3ca97f6f-d02c-4aa0-a940-d5278e16de64 c25a8f85-e8c0-4151-9036-c7bf2d427501 3b4e9b26-aca5-41db-a35d-11df28f8f344 0e62e281-635b-42a4-a7c3-3f6106e2e5d2 795603a5-5f1e-4d8b-b534-f6c6b91febd3 32c0cfb0-8f32-4a1d-a4a7-c4a8cc58d02f d046c863-ad76-4620-9a15-d960dcc75288 9ff3bb88-6358-495d-a8ef-46357efd80b4 3a4a3cb1-3bb4-4cf4-b9d4-9ac5f332fb4b 54e54265-f3de-4cc8-b721-12a9c5be1f75 3cf5fc09-d4d1-4297-b26b-eafabe06cfe5 5928f3e9-a3fd-440d-9387-268d38e23e74 c8aa09d2-60f3-41b4-bdf0-616605af1143 55eb2a79-e140-4bbc-abbe-08d9e50b1d24',
  blocks: s => [...amaris(s), ...marina(s), ...keystone], draw: (b, done, r) => [...buildAmaris(b, done, r), ...buildMarina(b, done, r), ...buildKeystone(b, r)],
});
export const VYOMA_SITE = make('fd-vyoma', { centre: [908, 55], reach: 290, states: ['now', 'done'], stateNames: ['Now', 'When finished'], replaces: 'da23f897-882e-412c-9ecd-e781f762ab0e 4516b4f2-520b-4655-8686-3635f02f514c bfe40c9d-286d-4ffd-ad69-da5df48aa88d 446e506c-a37e-4d90-9a2d-85e7c6892791 443b7325-6fc2-49d5-955b-ab565a2e74e3 2b121471-0c90-461b-8986-b94fefdb6c9e 22987340-fbd7-4fa0-aeae-ff56d6efa2fb 37f376c1-f9f5-48b1-a011-3b6c78d256d0 1f9ac254-6e4a-4fea-a0f6-1908c08be073 2b332d5a-65e1-4aae-9c48-8bcee5da1cfc 8005ee63-7e7b-4733-bafa-2c6f23a2805f 67b3caac-4ea1-46cb-8300-bf7fecb30dfb ae7a64b5-c597-4054-a0c3-935ad7c50ff0 57fa01b0-c242-4fa4-b4d6-43aff953cb5d daa11e0b-a14e-46a0-9130-5594a4e68c22 3ee79419-0a18-48d4-b552-b95671332515 31572e55-8805-4bea-a311-11d4d46a1ae2 c42ae283-ca8b-4bbb-8f06-3b282b893b91 1b19f172-10f3-4316-b845-b14b63c393d4 1fa2c27b-62f1-4445-b1e0-a7d5dcf9c877 59f3e102-51d0-4c0f-b0bf-e75d0123f7a2 b440d64a-135e-48cf-a6d2-5695e037f8be dad772e6-55d1-4232-b99c-a92ab55e8f0a f488c1c6-b711-4911-a90c-c99cf9bd3143 0019de47-4231-42a2-b6a9-2f0170b1bcea bfe40c9d-286d-4ffd-ad69-da5df48aa88d 1fa2c27b-62f1-4445-b1e0-a7d5dcf9c877 b440d64a-135e-48cf-a6d2-5695e037f8be dad772e6-55d1-4232-b99c-a92ab55e8f0a',
  blocks: vyoma, draw: buildVyoma });
export const ROADS = make('fd-roads', { centre: [-600, 135], reach: 510, replaces: 'a4ac238c-05b4-494e-a2e1-0023bd0f2c2d 9bed8a33-d54b-4131-8b2e-736f3b08f50d 877568b8-58da-404f-914c-428082e8ef00 36d7028f-8a2f-4542-8b0e-af3c99aef126 9dbfad2e-1942-422f-aa65-6c55a4420096 076c4b7e-fb5c-422b-a2ac-36121cd5245b 7939717a-6087-4320-a9bd-130098689b52 b8d2f97b-01ef-409e-b02e-f8ed7c937df3 3288a3ed-2785-40fe-9118-cc95722034da 0813482b-4bfe-46d0-9771-ccdf4a0b82e5 297ec2a1-f27d-4ae3-a37f-142ed0310a29 cf209710-c72f-4b8e-9ef4-ae532c6144b6 8f7cf9ec-28b8-47e6-9f28-1f3158dc4892 adc0a167-a653-405c-b859-77996a3ae23b 94f66a56-9c83-4075-a7a5-ce10a4aa7f26 419e3a64-da96-431c-8a17-280fa6e18ddf 953e1691-dbe4-48fa-8879-014406aa6b74 94e7a517-122e-438b-976d-1c9e67f4445d 0dddfe12-89dc-4dad-b435-ddb2b709c2a5 8d9397a4-c53b-4941-82b5-0e712778d0ec',
  states: ['now', 'done'], stateNames: ['Now', 'Yoo Hyderabad finished'], blocks: () => [...roadBits, YOO], draw: (b, done, r) => [...buildRoad(b, r), ...buildYoo(b, done, r)] });
// For the menu: name, building, model, zoom and bearing
export const PLACES = [['Lumbini Elysee', 'lumbini', MIDDLE, 17.4, -40], ['Rajapushpa Eterna', 'eterna', MIDDLE, 17.1, -60], ['Nvidia', 'nvidia', MIDDLE, 17.4, 200], ['Hitachi Vantara', 'hitachi', NORTH, 17.5, -50], ['Hyatt', 'hyatt', NORTH, 17.1, 20],
  ['Jayabheri Orange County', 'joc', NORTH, 17, 30], ['Raghava Cinq', 'cinq', NORTH, 16.5, 20], ['Amazon', 'amazon', NORTH, 16.8, 160], ['ASBL Spectra', 'spectra', SOUTH, 16.7, 40], ['ASBL Loft', 'loft', SOUTH, 16.6, 60], ['ASBL Broadway', 'broadway', SOUTH, 16.6, -110], ['Amaris', 'amaris', EAST, 16.6, 20], ['Western Marina', 'marina', EAST, 16.6, -30], ['Keystone International School', 'keystone', EAST, 17.3, 190], ['Songs of the Sun', 'sun', SOUTH, 16.9, -120], ['My Home Vyoma', 'vyoma', VYOMA_SITE, 15.9, 20], ['Yoo Hyderabad', 'yoo', ROADS, 16.5, 20], ['Myscape Road', 'myscape', ROADS, 16.2, 100]];
