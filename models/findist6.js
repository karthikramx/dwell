// The second building list (December 2026): homes, offices, showrooms, schools, hospitals and campuses around Continental Hospital, ISB Road, Nanakramguda,
// Khajaguda, Gachibowli and the Kokapet edge. Outlines are in findist6-outlines.js, the machinery in towers.js. Colours and wall patterns are by eye.
// Heights marked with a trailing 1 in the cards are estimates from the number of floors. GUESS marks what no source gave: mostly floors so far on unfinished towers.
import { crane, turned } from './kit.js';
import { pool, status } from './findist.js';
import { OUTLINES as O, STANDS_FOR, VILLAS } from './findist6-outlines.js';
import { bandsOut, block, both, buildVillas, cardsFor, dome, edges, family, fins, frameOf, hull, letters, lid, middle, offset, plate, rectAt, round, soFar, tower, villasOf, wall } from './towers.js';

const middles = Object.fromEntries(Object.entries(O).map(([k, rings]) => [k, rings.map(frameOf)]));
const numbered = (word, n, from = 1) => Array.from({ length: n }, (_, i) => `${word} ${i + from}`), lettered = (word, text) => [...text].map(c => `${word} ${c}`);
const label = (key, text, way, y, size, d) => b => letters(b, middles[key][0], text, way, y, size, d);

// ---- The buildings: `of` part names, `h` heights, `style` for tower() or one for each part, `now` floors standing on unfinished parts, `draw` for anything more ----
const flat = (skin, more = {}) => ({ skin, rail: ['white', 16, 1.4], ...more }), desk = (skin, more = {}) => ({ skin, base: ['lobby', 5, 0], ...more });
const low = (skin, more = {}) => ({ skin, plant: false, ...more });
const B = {
  cyient: { names: numbered('Building', 5), h: [21, 21, 17, 17, 12], floors: [5, 5, 4, 4, 3], style: desk('whiteBands', { trim: ['white', 0.6, 0.6], top: 'pearl' }), draw: b => { label('cyient', 'CYIENT', [0, -1], 18, 5, 1.4)(b); const F = middles.cyient[1]; dome(b, 'glass', F.at, F.turn, 9, 9, 22, 5); } },
  capgemini: { names: ['SB 3', 'SB 2', 'SB 1', 'Creche', 'Main Block', 'Building 6', 'Building 7', 'Car park'], h: [26, 26, 26, 9, 18, 18, 9, 4.6], floors: [6, 6, 6, 2, 4, 4, 2, 1], style: [...Array(3).fill(desk('blueBands', { trim: ['white', 0.7, 0.7] })), low('creamGrid', { top: 'cream' }), desk('ivoryRibs', { top: 'cream' }), desk('ivoryRibs', { top: 'cream' }), low('creamGrid'), null],
    draw(b) { // the car park stands under rows of solar panels
      label('capgemini', 'CAPGEMINI', [0, 1], 23, 5, 1.4)(b); const ring = O.capgemini[7], F = middles.capgemini[7], [x0, z0, x1, z1] = F.r; lid(b, 'drive', ring, 0.05);
      const at = turned(F), within = ([x, z]) => { let c = false; ring.forEach(([a, e], i) => { const [s, t] = ring[(i + 1) % ring.length]; if ((e > z) !== (t > z) && x < (s - a) * (z - e) / (t - e) + a) c = !c; }); return c; };
      b.at(F); for (let z = z0 + 3; z < z1 - 3; z += 6.4) for (let x = x0 + 5; x < x1 - 5; x += 10) if (within(at(x, z))) { b.box('slate', x - 4.8, x + 4.8, 4.2, 4.5, z - 2.7, z + 2.7); b.box('blue', x - 4.6, x + 4.6, 4.5, 4.6, z - 2.5, z + 2.5, false); b.box('grey', x - 0.2, x + 0.2, 0, 4.2, z - 0.2, z + 0.2, false); }
    } },
  jairaj: { h: 42, floors: 10, style: desk('stoneGrid', { stripe: ['terracotta', 26, 3], trim: ['pearl', 0.5, 0.4, 2], top: 'pearl' }) },
  broadcom: { names: numbered('Building', 3), h: [22, 22, 18], floors: [5, 5, 4], style: desk('blueSlim', { trim: ['white', 0.7, 0.9], top: 'pearl' }), draw: label('broadcom', 'BROADCOM', [0, -1], 20, 5, 1.4) },
  polaris: { names: ['Main building', 'Annexe'], h: [25, 9], floors: [6, 2], style: [desk('greyBands', { stripe: ['white', 30, 4], trim: ['white', 0.5, 0.6], top: 'pearl' }), low('greyBands')], draw: label('polaris', 'VIRTUSA', [0, -1], 22, 5, 1.4) },
  franklin2: { names: numbered('Building', 3), h: [14, 10, 10], floors: [3, 2, 2], style: { skin: 'stoneRibs', base: ['stoneBase', 4, 0], top: 'sand', plant: false } },
  apsfc: { h: 25, floors: 6, style: desk('terraBands', { stripe: ['cream', 24, 4], top: 'cream' }) },
  zf: { h: 25, floors: 6, style: desk('blueGrid', { stripe: ['white', 22, 2], top: 'pearl' }), draw: label('zf', 'ZF', [1, 0], 22, 5, 1) },
  onyx: { h: 21, floors: 5, style: desk('darkGlass', { trim: ['white', 0.9, 0.8], base: ['showroom', 6, 0] }) },
  newoffice: { names: ['North tower', 'South tower'], h: 88, floors: 21, now: 14, style: desk('blueGlass', { trim: ['white', 1, 1, 3], base: ['lobby', 8, 0], top: 'pearl' }) },
  ppsmotors: { names: ['Kia service centre', 'Skoda service centre', ...numbered('Building', 5, 3)], h: [10, 10, 9, 8, 8, 8, 8], floors: 2, style: [low('showroom', { trim: ['dark', 1, 0.6], top: 'pearl' }), low('showroom', { trim: ['green', 1, 0.6], top: 'pearl' }), ...Array(5).fill(low('greyGrid', { top: 'grey' }))], draw: b => { letters(b, middles.ppsmotors[0], 'KIA', [0, -1], 8, 3, 1.2); letters(b, middles.ppsmotors[1], 'SKODA', [0, -1], 8, 3, 1.2); } },
  anvaya: { names: ['Main hall', 'Building 2', 'Building 3'], h: [14, 8, 8], floors: [2, 2, 2], style: low('creamGrid', { crown: ['gold', 2, 1], top: 'cream' }), draw: hallRoof('anvaya', 14.6, 'sand') },
  pradhan: { names: ['Main hall', 'Building 2', 'Building 3', 'Building 4'], h: [13, 8, 7, 7], floors: [2, 2, 2, 2], style: low('whiteGrid', { crown: ['bronze', 2, 1] }), draw: hallRoof('pradhan', 13.6, 'terracotta') },
  sv1: { names: [...lettered('Block', 'GKEFHCJLAIBD')], h: 14, floors: 4, style: low('sandGrid', { trim: ['sand', 0.6, 0.4], top: 'sand' }) },
  sv2: { names: ['Block K', 'Block E', 'Block F', 'Block B', 'Block I', 'Block A', 'Block J', 'Block H', 'Block C', 'Building 10', 'Block G', 'Block D'], h: 14, floors: 4, style: low('sandGrid', { trim: ['sand', 0.6, 0.4], top: 'sand' }) },
  sv3: { names: ['Block F', 'Block I', 'Block E', 'Block B', 'Block C', 'Block H', 'Block A', 'Block J', 'Block K', 'Building 10', 'Block G', 'Block D'], h: 14, floors: 4, style: low('sandGrid', { trim: ['terracotta', 0.6, 0.4], top: 'sand' }) },
  sv4: { names: lettered('Block', 'HCKJEAFIGBD'), h: 14, floors: 4, style: low('sandGrid', { trim: ['sand', 0.6, 0.4], top: 'sand' }) },
  rhapsody: { h: 17, floors: 5, style: flat('flatsPeach', { crown: ['sand', 2.4, 0.6] }) },
  krishe: { names: ['Tower 1', 'Tower 2', 'Tower 3', 'Tower 4'], h: 80, floors: 26, style: flat('stripeTan', { stripe: ['clay', 22, 1.8], base: ['stoneBase', 6, 0], crown: ['cream', 3, 0.5] }) },
  vihanga: { names: numbered('Block', 10), h: 43, floors: 14, style: flat('stripeOrange', { crown: ['cream', 2.6, 0.6] }), draw: b => pool(b, { at: [-1144, -1892], turn: 16 }, 10, 40) },

  vue: { names: [...numbered('Tower', 7), 'Clubhouse'], h: [112, 93, 93, 93, 75, 75, 56, 14], floors: [36, 30, 30, 30, 24, 24, 18, 3], now: [36, 30, 30, 30, 16, 14, 18, 3], // GUESS: which tower has which height, and floors so far on towers 5 and 6
    style: [...Array(7).fill(flat('stripeGrey', { rail: ['white', 19, 1.6], base: ['stoneBase', 7, 0], crown: ['white', 4, 0.5] })), low('showroom')] },
  cymbol: { h: 43, floors: 10, style: desk('tealGrid', { stripe: ['white', 30, 3], base: ['lobby', 6, 0] }) },
  gateway: { h: 42, floors: 10, now: 1, style: desk('tealGlass', { trim: ['white', 0.8, 1, 2], base: ['lobby', 6, 0], top: 'pearl' }) }, // GUESS: floors when finished
  liviano: { h: 47, floors: 15, style: flat('stripeBlue', { base: ['stoneBase', 5, 0], crown: ['white', 3, 0.5] }) },
  urbana: { h: 26, floors: 8, style: flat('stripeMaroon', { crown: ['cream', 2.4, 0.5] }) },
  saisig: { names: numbered('Block', 3), h: 32, floors: 10, style: flat('flatsPeach', { crown: ['cream', 2.4, 0.5] }) },
  alekhya: { names: numbered('Block', 4), h: [17, 17, 14, 11], floors: [5, 5, 4, 3], style: flat('stripeGreen', { rail: ['white', 13, 1.2] }) },
  sankara: { h: 22, floors: 5, style: desk('whiteBands', { stripe: ['screen', 26, 3], trim: ['white', 0.5, 0.5] }), draw: label('sankara', 'SANKARA', [0, 1], 19, 4, 1.2) },
  npci: { names: numbered('Building', 3), h: [25, 8, 8], floors: [6, 2, 2], style: [desk('darkGlass', { stripe: ['white', 18, 3], top: 'pearl' }), low('greyGrid'), low('greyGrid')] },

  greengrace: { names: lettered('Block', 'ABC'), h: 37, floors: 12, style: flat('stripeGreen', { base: ['stoneBase', 4, 0], crown: ['white', 2.4, 0.5] }) },
  oakridge: { names: ['Main school', 'Annexe'], h: [16, 8], floors: [4, 2], style: low('campusRed', { trim: ['cream', 0.8, 0.4], top: 'cream' }), draw: label('oakridge', 'OAKRIDGE', [0, 1], 14, 4, 1.2) },
  dps: { names: numbered('Building', 4), h: [16, 16, 12, 8], floors: [4, 4, 3, 2], style: low('campus', { trim: ['green', 0.8, 0.4], top: 'cream' }), draw: label('dps', 'DPS', [0, -1], 14, 4, 1.2) },
  lancotech: { names: ['Sutherland building', 'Annexe'], h: [30, 8], floors: [7, 2], style: [desk('blueRibs', { stripe: ['white', 24, 3], top: 'pearl' }), low('greyGrid')] },
  techridge: { h: 42, floors: 10, style: desk('greyBands', { stripe: ['terracotta', 34, 4], trim: ['white', 0.5, 0.5], base: ['lobby', 6, 0], top: 'pearl' }) },
  niharika: { names: ['Block A', 'Block B'], h: 32, floors: 10, style: flat('flatsRose', { base: ['stoneBase', 4, 0], crown: ['cream', 2.6, 0.6], top: 'cream' }) },
  westside: { h: 32, floors: 10, style: flat('stripeTan', { crown: ['cream', 2.4, 0.5] }) },
  carlton: { names: numbered('Block', 13), h: [...Array(11).fill(43), 9, 9], floors: [...Array(11).fill(14), 2, 2], style: [...Array(11).fill(flat('flatsCream', { rail: ['cream', 14, 1.3], stripe: ['tan', 24, 2], crown: ['cream', 2.4, 0.6], top: 'cream' })), low('creamGrid'), low('creamGrid')] },
  serene: { names: ['Daisy', 'Marigold', 'Primrose', 'Lavender', 'Lotus', 'Lilac', 'Clubhouse', 'Building 8'], h: [43, 43, 43, 43, 37, 40, 9, 37], floors: [14, 14, 14, 14, 12, 13, 2, 12], style: [...Array(6).fill(flat('stripeBlue', { rail: ['white', 17, 1.4], crown: ['slate', 2.6, 0.6] })), low('showroom', { crown: ['terracotta', 2, 0.8] }), flat('stripeBlue')] },
  manuu: { names: ['Gulzar Girls Hostel', 'Polytechnic', 'Building 3', 'School of Languages', 'Boys Hostel 2', 'School of Education', 'Building 7', 'Boys Hostel 4', 'Boys Hostel 3', 'Main building', 'Building 11', 'Building 12', 'Building 13', 'Building 14', 'Computer Science', 'Boys Hostel 5', 'Building 17', 'Building 18', 'Building 19', 'Boys Hostel 1', 'Building 21', 'Building 22', 'Building 23'],
    h: [15, 12, 12, 12, 14, 12, 12, 12, 12, 15, 12, 12, 12, 12, 12, 15, 12, 12, 12, 12, 9, 8, 8], floors: [5, 3, 3, 3, 4, 3, 3, 4, 4, 4, 3, 3, 3, 3, 4, 5, 3, 3, 3, 4, 2, 2, 2], style: Array.from({ length: 23 }, (_, i) => low(i % 3 ? 'campus' : 'campusRed', { trim: ['cream', 0.6, 0.4], top: 'cream' })) },
  esci: { names: numbered('Building', 15), h: [16, 13, 13, 13, 13, 10, 10, ...Array(8).fill(8)], floors: [4, 3, 3, 3, 3, 3, 3, ...Array(8).fill(2)], style: low('campus', { trim: ['terracotta', 0.6, 0.4], top: 'cream' }) },
  niab: { names: ['Main building', 'Building 2', 'Building 3', 'Vankina House'], h: [17, 13, 9, 8], floors: [4, 3, 2, 2], style: low('ivoryRibs', { trim: ['cream', 0.6, 0.4], top: 'cream' }) },
  police: { names: ['Main building', 'Building 2', 'Building 3'], h: [21, 13, 9], floors: [5, 3, 2], style: desk('campus', { base: ['stoneBase', 4, 0], stripe: ['azure', 28, 2.4], top: 'cream' }) },
  care: { h: 34, floors: 8, style: desk('tealGrid', { stripe: ['white', 20, 3], base: ['lobby', 6, 0] }), draw: label('care', 'CARE', [0, 1], 31, 4, 1.2) },

  gar: { names: ['Building 1', 'Tower Two', 'Tower One', 'Building 4', 'Building 5'], h: [54, 64, 64, 54, 46], floors: [13, 15, 15, 13, 11], style: [desk('greenGlass', { trim: ['white', 0.9, 0.9, 2], base: ['lobby', 8, 0] }), ...Array(4).fill(desk('blueBands', { stripe: ['white', 40, 5], trim: ['white', 0.6, 0.7], base: ['lobby', 7, 0] }))], draw: b => { const F = middles.gar[0], g = offset(O.gar[0], -14); lid(b, 'lawn', g, 55.4); b.at(F); } },
  westavenue: { names: ['North tower', 'South tower'], h: 121.15, floors: 29, style: desk('darkGlass', { fin: ['pearl', 9, 0.8], trim: ['pearl', 0.9, 0.7, 5], base: ['louvre', 14, 1], top: 'pearl' }) },
  provincia: { names: ['Block J', ...numbered('Tower', 10), 'Clubhouse', 'Building 13', 'Building 14'], h: [...Array(11).fill(119.95), 21.45, 10, 8], floors: [...Array(11).fill(40), 5, 2, 2], style: [...Array(11).fill({ skin: 'stripeBrown', rail: ['white', 24, 1.5], stripe: ['brown', 30, 1.8], base: ['stoneBase', 7, 0], crown: ['cream', 4, 0.6] }), low('showroom', { crown: ['white', 2, 1] }), low('whiteGrid'), low('whiteGrid')] },
  vicinia: { names: ['Tower 1', 'Tower 2', 'Clubhouse'], h: [41, 41, 9], floors: [13, 13, 2], style: [flat('stripeOrange', { crown: ['white', 2.6, 0.6] }), flat('stripeOrange', { crown: ['white', 2.6, 0.6] }), low('showroom')] },
  apas: { names: numbered('Tower', 6), h: 139, floors: 44, now: [22, 18, 20, 14, 24, 20], style: { skin: 'stripeTan', rail: ['white', 17, 1.6], stripe: ['bronze', 40, 2], base: ['stoneBase', 8, 0], crown: ['cream', 5, 0.6] } }, // GUESS: floors so far
  trilight: { names: numbered('Tower', 3), h: [200, 175.8, 175.8], floors: [57, 47, 50], style: { skin: 'flatsWhite', rail: ['white', 20, 1.8], stripe: ['bronze', 44, 2.4], base: ['stoneBase', 14, 0], crown: ['pearl', 7, 0.8], trim: ['pearl', 0.6, 0.7, 10] } },
  palazzo: { h: 204, floors: 55, now: 30, style: { skin: 'flatsCream', rail: ['cream', 22, 2], stripe: ['bronze', 26, 2.2], base: ['lobby', 14, 0], crown: ['cream', 8, 1], top: 'cream' } }, // GUESS: 5 floors stood in November 2024, about one a month since
  aria: { h: 72, floors: 17, now: 5, style: desk('blueGlass', { trim: ['pearl', 1, 0.9, 2], base: ['lobby', 9, 0], top: 'pearl' }) }, // GUESS: height, and floors so far from the 30.7% on the register
  pinnacle: { names: ['Tower A', 'Tower B'], h: 185, floors: 55, now: [16, 20], style: { skin: 'flatsGrey', rail: ['pearl', 20, 1.8], stripe: ['slate', 40, 2.4], base: ['stoneBase', 10, 0], crown: ['slate', 7, 0.8], top: 'pearl' } }, // GUESS: floors so far
  odyssey: { names: numbered('Tower', 3), h: 124.8, floors: 37, style: { skin: 'stripeBlue', rail: ['white', 19, 1.5], stripe: ['white', 40, 2], base: ['stoneBase', 7, 0], crown: ['white', 4, 0.5] } },
  astra: { names: numbered('Tower', 3), h: [46, 61, 61], floors: [15, 20, 20], style: flat('stripeGrey', { base: ['stoneBase', 5, 0], crown: ['slate', 3, 0.5] }) },
  westbrook: { names: numbered('Tower', 3), h: 108.1, floors: 36, style: { skin: 'stripeMaroon', rail: ['white', 20, 1.5], stripe: ['cream', 44, 2.2], base: ['stoneBase', 7, 0], crown: ['cream', 4, 0.6] } },
  earthwoods: { h: 31, floors: 10 },
  krinssclub: { h: 13, floors: 3 }, // GUESS: height
  twowest: { h: 123.73, floors: 29 },
  asembli: { h: 11, floors: 2 }, // GUESS: height and floors, from 40,000 sq ft on this outline
};
// A shallow curved roof along a wedding hall
function hallRoof(key, y, colour) {
  return b => { const F = middles[key][0], [x0, z0, x1, z1] = F.r, long = x1 - x0 > z1 - z0, W = (long ? z1 - z0 : x1 - x0) * 0.3, L = (long ? x1 - x0 : z1 - z0) * 0.36, n = 8, Y = i => y + 5 * Math.sin(i / n * Math.PI); b.at({ at: F.at, turn: F.turn + (long ? 90 : 0) });
    for (let i = 0; i < n; i++) { const u = -W + i / n * 2 * W, v = u + 2 * W / n, s = (Y(i + 1) - Y(i)) / (v - u), k = Math.hypot(1, s); b.quad(colour, [u, Y(i), L], [v, Y(i + 1), L], [v, Y(i + 1), -L], [u, Y(i), -L], [-s / k, 1 / k, 0]); for (const e of [1, -1]) { const q = [[u, y - 0.6, e * L], [v, y - 0.6, e * L], [v, Y(i + 1), e * L], [u, Y(i), e * L]]; b.quad('glass', ...(e > 0 ? q : q.reverse()), [0, 0, e]); } } };
}

// ---- Two West by Terminus: a glass tower with dark fins, cut by an open garden floor. Looks from the published render ----
// GUESS: which way the sign and the dark slots face, and the garden floor's place (20 levels below it, from the order of floors on the RERA register)
function buildTwoWest(b, done, r) {
  const [ring, plot] = O.twowest, { h, floors } = B.twowest, level = h / floors, deck = 20 * level, above = deck + level, back = q => [...q].reverse();
  lid(b, done ? 'paver' : 'soil', plot, 0.05);
  if (!done) { const rim = offset(ring, 9), pit = offset(ring, 8); wall(b, 'raw', rim, 0, 1.2); lid(b, 'raw', rim, 1.2); wall(b, 'raw', back(pit), 1.2, 1.25); lid(b, 'rawDark', pit, 1.25); return []; } // the dig: the ground of the map cannot be cut open
  const glass = { skin: 'greyGlass', top: 'dark', plant: false };
  tower(b, ring, { ...glass, h: deck, floors: 20, base: ['lobby', 2 * level, 0] }); tower(b, ring, { ...glass, y0: above, h, floors: 8, plant: true, apron: false });
  wall(b, 'blackGlass', offset(ring, -4), deck, above); lid(b, 'lawn', offset(ring, -0.8), deck + 1.7); for (const y of [deck + 0.5, above]) bandsOut(b, 'dark', ring, y, 0, 0, 1, 0.9, 1.4);
  lid(b, 'dark', back(offset(ring, 1.4)), above - 0.9);
  fins(b, 'slate', ring, 3.4, 2 * level, deck - 0.4, 0.6, 0.3); fins(b, 'slate', ring, 3.4, above, h + 5, 0.6, 0.3); wall(b, 'greyGlass', ring, h, h + 4.6); wall(b, 'greyGlass', back(offset(ring, -0.3)), h, h + 4.6);
  for (const { p, q, l, n } of edges(ring).filter(e => e.l > 50)) { const u = [(q[0] - p[0]) / l, (q[1] - p[1]) / l], P = (s, d, y) => [p[0] + u[0] * s + n[0] * d, y, p[1] + u[1] * s + n[1] * d]; b.at(); for (const [y0, y1] of [[2 * level, deck - 0.4], [above, h + 4.6]]) plate(b, 'dark', P, n, u, l * 0.6, l * 0.6 + 5, y0, y1, 0, 0.85); }
  const F = frameOf(ring), north = edges(ring).filter(e => e.l > 15).sort((a, c) => a.n[1] - c.n[1])[0], face = { at: [(north.p[0] + north.q[0]) / 2, (north.p[1] + north.q[1]) / 2], turn: F.turn }, side = (s, d) => ({ ...face, at: [face.at[0] + (north.p[0] - north.q[0]) / north.l * s, face.at[1] + (north.p[1] - north.q[1]) / north.l * s], r: [-1, -d, 1, d] });
  letters(b, side(-7.5, 0.1), 'TWO', [0, -1], h + 1.5, 5, 1.2); letters(b, side(6, 0.2), 'WEST', [0, -1], h + 1.5, 5, 1.2);
  const garden = plot.filter(p => p[1] < -447); b.at(); block(b, 'white', offset(garden, -2), 0, 0.5, 'lawn');
  return [...garden.map(p => [p[0] + (1246 - p[0]) * 0.25, p[1] + (-458 - p[1]) * 0.25, 5 + r() * 3]), ...[0, 1, 2, 3, 4].map(k => [1257 + k * 3.1, -341 - k * 15, 5 + r() * 2])];
}

// ---- Asembli: an events venue in smooth concrete with flowing edges, timber and planting ----
// The finish, curves, timber, planting and dome are published. GUESS: how the curves run, and the dome's place and size on the roof
function rounded(ring, r, n = 6) { // every corner drawn as a curve that starts r metres before it
  return ring.flatMap((c, i) => { const a = ring.at(i - 1), d = ring[(i + 1) % ring.length], on = q => { const l = Math.hypot(q[0] - c[0], q[1] - c[1]), k = Math.min(r, l * 0.48) / l; return [c[0] + (q[0] - c[0]) * k, c[1] + (q[1] - c[1]) * k]; }, s = on(a), e = on(d); return Array.from({ length: n + 1 }, (_, j) => { const t = j / n; return [0, 1].map(k => (1 - t) ** 2 * s[k] + 2 * t * (1 - t) * c[k] + t * t * e[k]); }); });
}
function buildAsembli(b, done, r) {
  const ring = rounded(O.asembli[0].filter((_, i) => i !== 1), 7), { h } = B.asembli, mid = 5.2, F = middles.asembli[0];
  const fine = q => edges(q).flatMap(({ p, q: e, l }) => { const n = Math.max(1, Math.round(l / 1.5)); return Array.from({ length: n }, (_, i) => [p[0] + (e[0] - p[0]) * i / n, p[1] + (e[1] - p[1]) * i / n]); });
  const ribbon = (out, low, high) => { const o = fine(offset(ring, out)), size = edges(o).reduce((t, e) => t + e.l, 0); let s = 0; b.at(); for (const { p, q, l, n } of edges(o)) { const [u, v] = [s, s + l].map(d => d / size * 2 * Math.PI), at = (c, y) => [c[0], y, c[1]], quad = (y0, y1, y2, y3) => { b.quad('raw', at(q, y1), at(p, y0), at(p, y2), at(q, y3), [n[0], 0, n[1]]); b.quad('raw', at(p, y0), at(q, y1), at(q, y3), at(p, y2), [-n[0], 0, -n[1]]); }; quad(low(u), low(v), high(u), high(v)); s += l; } };
  const plot = offset(hull(ring), 5); wall(b, 'paver', plot, 0, 0.12); lid(b, 'paver', plot, 0.12);
  wall(b, 'lobby', offset(ring, -1.8), 0.1, mid); wall(b, 'lobby', offset(ring, -0.6), mid, h); fins(b, 'timber', offset(ring, -1.8), 1.1, 0.1, mid, 0.25, 0.3); fins(b, 'timber', offset(ring, -0.6), 2.2, mid, h - 0.2, 0.3, 0.3);
  lid(b, 'rawDark', [...ring].reverse(), mid); lid(b, 'roof', offset(ring, 0.4), h);
  ribbon(1.1, u => mid - 0.7 + 0.5 * Math.sin(3 * u), u => mid + 1 + 0.6 * Math.sin(3 * u + 1)); ribbon(0.5, u => h - 0.9 + 0.6 * Math.sin(2 * u), u => h + 1 + 0.7 * Math.sin(2 * u + 0.6));
  bandsOut(b, 'lawn', ring, mid + 0.6, 0, 0, 1, 0.3, 1.05);
  b.at(); wall(b, 'raw', round([1059.5, -145], 11.4, 36), h, h + 1); dome(b, 'pearl', [1059.5, -145], 0, 11, 11, h + 1, 4.5, 36, 8);
  letters(b, { ...F, r: [F.r[0], F.r[1], F.r[2] - 12, F.r[3]] }, 'ASEMBLI', [0, 1], h - 2.3, 3.2, 1.8);
  return [[1034, -112], [1045, -108], [1057, -106], [1090, -148], [1091, -162]].map(p => [...p, 4 + r() * 2]);
}

// ---- Villas ----
const rows = key => villasOf(VILLAS[key]), villaSite = (key, accent) => ({ solids: () => rows(key).map(v => ({ of: key, ring: rectAt(v.at, v.turn, v.r), h: 7 })), draw: (b, done, r) => buildVillas(b, rows(key), accent, r) });
const special = {
  elixir: villaSite('elixir', 'timber'), templetree: villaSite('templetree', 'clay'), boulevard: villaSite('boulevard', 'slate'),
  krinss: { solids: () => [...rows('krinss').map(v => ({ of: 'krinss', ring: rectAt(v.at, v.turn, v.r), h: 10 })), { of: 'krinssclub', ring: O.krinss[0], h: B.krinssclub.h }],
    draw(b, done, r) { tower(b, O.krinss[0], { ...B.krinssclub, ...low('showroom', { trim: ['white', 0.8, 1], top: 'pearl' }) }); return buildVillas(b, rows('krinss'), 'timber', r); } },
  asembli: { solids: () => [{ of: 'asembli', ring: O.asembli[0], h: B.asembli.h }], draw: buildAsembli },
  twowest: { solids: state => [{ of: 'twowest', ring: O.twowest[0], h: state === 'done' ? B.twowest.h : 1.2 }], draw: buildTwoWest },
  openskies: { solids: () => [{ of: 'earthwoods', ring: O.openskies[0], h: B.earthwoods.h }, ...rows('openskies').map(v => ({ of: 'openskies', ring: rectAt(v.at, v.turn, v.r), h: 7 }))],
    draw(b, done, r) { tower(b, O.openskies[0], { ...B.earthwoods, ...flat('flatsPeach', { stripe: ['timber', 24, 2], crown: ['cream', 2.4, 0.6] }) }); return buildVillas(b, rows('openskies'), 'timber', r); } },
};

// ---- Cards: name, whether the height is an estimate, floors as published or "about" where counted by eye, further rows ----
const flats = ['Type', 'apartments'], office = ['Type', 'office'], use = ['Status', 'In use'], villa = ['Type', 'villas'], school = ['Type', 'school'], college = ['Type', 'college'], card = cardsFor(B);
const homes = (key, name, floors, ...rest) => [key, { name, rows: () => [['Height', 10, 1], ['Floors', floors], ...rest, villa] }];
// A building still going up: height today while it rises, planned height once finished
const going = (key, name, guess, floors, text, ...rest) => [key, { name, rows: (s, part) => {
  const e = B[key], i = part && e.names ? Math.max(0, e.names.indexOf(part)) : 0, now = soFar(e, i), h = Array.isArray(e.h) ? e.h[i] : e.h, up = s === 'now' && now < h;
  return [status(s, text), up ? ['Height so far', now, 1] : ['Height', h, ...guess ? [1] : []], ...up ? [['Planned height', h, ...guess ? [1] : []]] : [], ['Floors', part && Array.isArray(e.floors) ? `about ${e.floors[i]}` : floors], ...rest];
} }];
const cards = Object.fromEntries([
  card('cyient', 'Cyient', 1, '3 to 5', ['Buildings', '5 drawn, their numbers are ours'], use, office), card('capgemini', 'Capgemini', 1, '2 to 6', ['Buildings', '7 drawn, and a car park under solar panels'], use, office),
  card('jairaj', 'Jairaj Orange Tower', 1, '10', ['Also called', 'Amazon HYD11 on Google Maps'], use, office), card('broadcom', 'Broadcom', 1, 'about 4 to 5', ['Earlier', 'CA Technologies'], ['Buildings', '3 drawn, their numbers are ours'], use, office),
  card('polaris', 'Virtusa, second campus', 1, 'about 6', ['Earlier', 'Polaris'], use, office), card('franklin2', 'Franklin Templeton, southern plot', 1, 'about 2 to 3', use, office),
  card('apsfc', 'APSFC Golden Jubilee Building', 1, 'about 6', ['Also here', 'Karvy Gateway, at the same pin'], use, office), card('zf', 'ZF India', 1, 'about 6', use, office), card('onyx', 'Trendset Onyx', 1, 'about 5', use, office),
  going('newoffice', 'Vasavi Waterfront', 1, '21', 'Under construction, floors so far are a guess', ['Towers', '2, on 4.4 acres'], office),
  card('ppsmotors', 'Skoda and Kia service centres', 1, 'about 2', use, ['Type', 'showroom']), card('anvaya', 'Anvaya Conventions', 1, 'about 2', ['Type', 'event venue']), card('pradhan', 'Pradhan Conventions', 1, 'about 2', ['Type', 'event venue']),
  ...[1, 2, 3, 4].map(n => card(`sv${n}`, `ISB Student Village ${n}`, 1, 'about 4', ['Blocks', `${O[`sv${n}`].length} drawn`], ['Type', 'student housing'])),
  card('rhapsody', 'Manbhum Rhapsody', 1, 'about 5', ['Homes', '40'], ['Status', 'Complete'], flats), card('krishe', 'My Home Krishe', 1, '26', ['Towers', '4, on 6.7 acres'], ['Homes', '650'], ['Status', 'Complete'], flats),
  card('vihanga', 'My Home Vihanga', 1, 'about 14', ['Towers', '20, joined in pairs, on 21 acres'], ['Homes', '1,996'], ['Ready', '2017'], flats),

  going('vue', 'The Vue Residences', 1, '18 to 36', 'Under construction', ['Towers', '7. Which one has which height is a guess'], ['Homes', '1,154, another page says 2,255'], ['Ready', 'from October 2027'], flats),
  card('cymbol', 'Vaishnavi Cymbol', 1, 'Ground + 10', ['Built', '2014'], use, office), going('gateway', 'Ashoka Gateway', 1, 'not published, 10 drawn as a guess', 'Under construction, first floors', ['Plot', '2.15 acres'], ['Ready', 'January 2029'], office),
  card('liviano', 'Ashoka Liviano', 1, '14 to 15', ['Homes', '182'], ['Status', 'Complete'], flats), card('urbana', 'Empire Urbana', 1, '8', ['Homes', '34'], ['Status', 'Complete'], flats),
  homes('elixir', 'Aparna Elixir', '2 to 3', ['Homes', '72 villas'], ['Status', 'Complete']), card('saisig', 'Sai Signature', 1, 'about 10', ['Blocks', '3'], ['Status', 'Complete'], flats),
  card('alekhya', 'Alekhya Homes and Palm Woods', 1, 'about 3 to 5', ['Blocks', '4 drawn'], ['Status', 'Complete'], flats), homes('templetree', 'Jayabheri Temple Tree', '2 to 3', ['Homes', '70 villas on 16 acres'], ['Status', 'Complete']),
  card('sankara', 'Sankara Eye Hospital', 1, 'about 5', ['Type', 'hospital']), card('npci', 'National Payments Corporation of India', 1, 'about 6', use, office),

  card('greengrace', 'Green Grace', 1, 'about 12', ['Blocks', '3'], ['Status', 'Complete'], flats), card('oakridge', 'Oakridge International School', 1, 'about 4', school), card('dps', 'Delhi Public School, Khajaguda', 1, 'about 2 to 4', school),
  card('lancotech', 'Lanco Hills Technology Park', 1, 'about 7', ['Tenant', 'Sutherland Global Services'], use, office), card('techridge', 'Divyasree Techridge, second block', 1, 'about 10', use, office),
  card('niharika', 'Niharika Exotica', 1, 'about 10', ['Homes', '297, on 3.5 acres'], ['Status', 'Complete'], flats), card('westside', 'Aparna Westside', 1, 'about 10', ['Homes', '128, on 1.7 acres'], ['Status', 'Complete'], flats),
  card('carlton', 'Jains Carlton Creek', 1, 'about 14', ['Blocks', '11, on 13.6 acres'], ['Homes', '1,664'], ['Status', 'Complete'], flats),
  card('serene', 'L&T Serene County', 1, '12 to 15, sources differ', ['Towers', '10 listed. 7 blocks and the clubhouse are drawn from the open map'], ['Homes', '1,120'], ['Status', 'Complete'], flats),
  card('manuu', 'Maulana Azad National Urdu University', 1, '2 to 5', ['Drawn', 'the 23 largest buildings, some numbers are ours'], college), card('esci', 'Engineering Staff College of India', 1, 'about 2 to 4', ['Drawn', 'the 15 largest buildings, their numbers are ours'], college),
  card('niab', 'National Institute of Animal Biotechnology', 1, 'about 2 to 4', ['Type', 'research institute']), card('police', 'Cyberabad Police Commissionerate', 1, 'about 5', ['Type', 'public building']), card('care', 'CARE Hospitals, HITEC City', 1, 'about 8', ['Type', 'hospital']),

  card('gar', 'GAR Laxmi Infobahn', 1, '15 in Tower One', ['Buildings', '5 drawn, some numbers are ours'], use, office),
  card('westavenue', 'Rajapushpa West Avenue', 0, '29 with the parking levels, 25 of offices', ['Towers', '2, on 7.45 acres'], ['Offices', '3.6 million sq ft'], ['Status', 'At full height, being finished'], office),
  card('provincia', 'Rajapushpa Provincia', 0, 'Ground + 39', ['Towers', '11, on 24 acres'], ['Status', 'Blocks A to F certified in December 2024, the others being finished'], flats), card('vicinia', 'Hallmark Vicinia', 1, '12 to 13', ['Towers', '2, on 4.4 acres'], ['Homes', '434'], ['Status', 'Complete'], flats),
  going('apas', 'My Home APAS', 1, 'Ground + 44', 'Under construction, floors so far are a guess', ['Towers', '6, on 13.5 acres'], ['Ready', 'August 2028'], flats),
  card('trilight', 'The Trilight', 0, '47 to 57', ['Towers', '3, on 4.2 acres'], ['Status', 'About 90% complete in October 2026'], ['Ready', 'October 2027 to 2028, sources differ'], flats),
  going('palazzo', 'Poulomi Palazzo', 0, '55', 'Under construction, floors so far are a guess', ['Homes', '145, on 4.6 acres'], ['Ready', 'March 2028'], flats), going('aria', 'Aria by Fairmount', 1, 'not published, 17 drawn as a guess', 'Under construction, about 31% complete on the state register', ['Plot', '4 acres'], ['Ready', 'June 2030'], office),
  going('pinnacle', 'Jayabheri The Pinnacle', 0, '55', 'Under construction, floors so far are a guess', ['Towers', '2, four homes to a floor'], ['Ready', 'June 2028'], flats),
  card('odyssey', 'Ramky One Odyssey', 0, 'Ground + 36', ['Towers', '3, on 5.3 acres'], ['Status', 'Complete, listed as ready to move'], flats), card('astra', 'Ramky One Astra', 1, 'Ground + 14 to 19', ['Towers', '3, on 3.7 acres'], ['Ready', '2026'], flats),
  card('westbrook', 'Cybercity Westbrook', 0, 'Ground + 35', ['Towers', '3, on 7.8 acres'], ['Status', 'About 90% complete'], ['Ready', 'February 2027'], flats),
  homes('krinss', 'Krinss Villas by Terminus', 'Ground + 2', ['Homes', '47 villas on about 8 acres'], ['Also called', 'Mallikharjuna Krinss or Navanaami Krinss'], ['Built by', 'Terminus and Navanaami Projects'], ['Built', '2017 to 2018'], ['Status', 'Complete']),
  card('krinssclub', 'Krinss clubhouse', 1, '3', ['Size', '20,000 sq ft'], ['Type', 'clubhouse']),
  card('asembli', 'Asembli', 1, 'about 2', ['Size', '40,000 sq ft'], ['Used for', 'events, weddings, dining and live music'], ['Opened', 'October 2025'], ['Architect', 'Anirudh Osuri, Design Epicentre'], use, ['Type', 'events venue']),
  ['twowest', { name: 'Two West by Terminus', rows: s => [status(s, 'Digging the basements, about to start building up'), [s === 'done' ? 'Height' : 'Planned height', B.twowest.h], ['Floors', 'Ground + 28: 4 parking, 23 upper and a garden floor'], ['Space', '1.25 million sq ft to lease, with shops and restaurants low down'], ['Ready', 'May 2031'], office] }],
  homes('openskies', 'Rajapushpa Open Skies', '2 to 3', ['Villas', `${rows('openskies').length} drawn from the open map`], ['Status', 'Complete']), card('earthwoods', 'Elemental Earthwoods', 1, '10', ['Status', 'Complete'], flats), homes('boulevard', 'Grand Boulevard', '2 to 3', ['Homes', '25 villas'], ['Status', 'Complete']),
]);
const signs = { CYIENT: '#1f4f8f', CAPGEMINI: '#0f6fb0', BROADCOM: '#c8202e', VIRTUSA: '#ffffff', ZF: '#1f5fae', KIA: '#c8202e', SKODA: '#2f7d4a', SANKARA: '#1f5fae', OAKRIDGE: '#f4efe4', DPS: '#2f6d3f', CARE: '#c8202e', TWO: '#d8323c', WEST: '#ffffff', ASEMBLI: '#f7efe0' };

// ---- Models: neighbours together ----
const site = family({ outlines: { ...O, elixir: [], templetree: [], boulevard: [], twowest: [] }, villas: VILLAS, standsFor: STANDS_FOR, B, special, cards, signs, extra: { 'fd-openskies': ['flatsPeach'], 'fd-krinss': ['showroom'], 'fd-asembli': ['lobby'], 'fd-twowest': ['greyGlass', 'blackGlass', 'lobby'] } });
const S = Object.fromEntries([
  ['cyient', ['cyient', 'capgemini', 'jairaj']], ['broadcom', ['broadcom', 'polaris']], ['franklin2', ['franklin2', 'apsfc']], ['zf', ['zf']], ['onyx', ['onyx', 'rhapsody']], ['waterfront', ['newoffice'], both('Vasavi Waterfront finished')], ['motors', ['ppsmotors']], ['anvaya', ['anvaya']], ['pradhan', ['pradhan']],
  ['village1', ['sv1', 'sv2']], ['village2', ['sv3', 'sv4']], ['krishe', ['krishe']], ['vihanga', ['vihanga']],
  ['vue', ['vue'], both('All towers finished')], ['cymbol', ['cymbol']], ['gateway', ['gateway', 'liviano'], both('Ashoka Gateway finished')], ['urbana', ['urbana']], ['elixir', ['elixir']], ['saisig', ['saisig']], ['alekhya', ['alekhya']], ['templetree', ['templetree', 'sankara', 'npci']],
  ['greengrace', ['greengrace']], ['oakridge', ['oakridge']], ['carlton', ['carlton', 'dps', 'westside']], ['lancotech', ['lancotech']], ['techridge', ['techridge', 'niharika']], ['serene', ['serene']], ['manuu', ['manuu']], ['esci', ['esci']], ['niab', ['niab']], ['police', ['police', 'care']],
  ['gar', ['gar', 'boulevard']], ['westavenue', ['westavenue']], ['openskies', ['openskies']], ['krinss', ['krinss']], ['asembli', ['asembli']], ['twowest', ['twowest'], { ...both('Two West finished'), centre: [1226, -400], reach: 95 }], ['provincia', ['provincia']], ['vicinia', ['vicinia']], ['apas', ['apas'], both('My Home APAS finished')], ['trilight', ['trilight']], ['palazzo', ['palazzo'], both('Poulomi Palazzo finished')], ['pinnacle', ['aria', 'pinnacle'], both('Aria and Pinnacle finished')], ['odyssey', ['odyssey', 'astra']], ['westbrook', ['westbrook']],
].map(([id, keys, more]) => [id, site(`fd-${id}`, keys, more)]));
export const SIXTH_SET = Object.values(S);
// For the menu: name, building, model, zoom and bearing
const at = { cyient: 16.8, capgemini: 16.7, vihanga: 16.4, vue: 16.5, manuu: 15.8, esci: 16.4, templetree: 16.3, openskies: 16.3, krinss: 16.9, twowest: 16.9, provincia: 16.2, apas: 16.2, trilight: 16.3, palazzo: 16.4, pinnacle: 16.5, westavenue: 16.5, gar: 16.6, elixir: 16.6, carlton: 16.7, serene: 16.7, odyssey: 16.6 };
const place = (id, ...keys) => keys.map(k => [cards[k].name, k, S[id], at[k] ?? 17.3, 30]);
export const SIXTH_PLACES = [
  ...place('cyient', 'cyient', 'capgemini', 'jairaj'), ...place('broadcom', 'broadcom', 'polaris'), ...place('franklin2', 'franklin2', 'apsfc'), ...place('zf', 'zf'), ...place('onyx', 'onyx', 'rhapsody'), ...place('waterfront', 'newoffice'), ...place('motors', 'ppsmotors'), ...place('anvaya', 'anvaya'), ...place('pradhan', 'pradhan'),
  ...place('village1', 'sv1', 'sv2'), ...place('village2', 'sv3', 'sv4'), ...place('krishe', 'krishe'), ...place('vihanga', 'vihanga'), ...place('vue', 'vue'), ...place('cymbol', 'cymbol'), ...place('gateway', 'gateway', 'liviano'), ...place('urbana', 'urbana'), ...place('elixir', 'elixir'), ...place('saisig', 'saisig'), ...place('alekhya', 'alekhya'),
  ...place('templetree', 'templetree', 'sankara', 'npci'), ...place('greengrace', 'greengrace'), ...place('oakridge', 'oakridge'), ...place('carlton', 'dps', 'carlton', 'westside'), ...place('lancotech', 'lancotech'), ...place('techridge', 'techridge', 'niharika'), ...place('serene', 'serene'), ...place('manuu', 'manuu'), ...place('esci', 'esci'), ...place('niab', 'niab'), ...place('police', 'police', 'care'),
  ...place('gar', 'gar', 'boulevard'), ...place('westavenue', 'westavenue'), ...place('openskies', 'openskies', 'earthwoods'), ...place('krinss', 'krinss'), [cards.asembli.name, 'asembli', S.asembli, 18.6, -12], ...place('twowest', 'twowest'), ...place('provincia', 'provincia'), ...place('vicinia', 'vicinia'), ...place('apas', 'apas'), ...place('trilight', 'trilight'), ...place('palazzo', 'palazzo'), ...place('pinnacle', 'aria', 'pinnacle'), ...place('odyssey', 'odyssey', 'astra'), ...place('westbrook', 'westbrook')];
