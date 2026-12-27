// Writes buildings.html and sitemap.xml: the same facts as the cards on the map, as plain text for readers and search engines.
// Run `node tools/build-guide.mjs` after adding or changing a building.
import { writeFileSync } from 'node:fs';
import DESTINO from '../models/destino.js';
import GOOGLE from '../models/google.js';
import { PLACES } from '../models/findist.js';
import { MORE_PLACES } from '../models/findist2.js';
import { THIRD_PLACES } from '../models/findist3.js';
import { FOURTH_PLACES } from '../models/findist4.js';
import { FIFTH_PLACES } from '../models/findist5.js';
import { KOKAPET_PLACES } from '../models/kokapet.js';

const SITE = 'https://dwell-pi.vercel.app/';
const esc = v => String(v).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const all = [['Sunshine Destino', 'destino', DESTINO], ...PLACES, ...MORE_PLACES, ...THIRD_PLACES, ...FOURTH_PLACES, ...FIFTH_PLACES, ...KOKAPET_PLACES].map(([name, of, model]) => {
  const facts = {};
  for (const [k, v, guess] of model.describe('now', { of }).rows) facts[k] = typeof v === 'number' ? `${Math.round(v)} m${guess ? ' (estimated)' : ''}` : v;
  return { name, facts, link: `./#b=${model.id}/${of}`, type: facts.Type };
}).concat({ name: 'Google Hyderabad campus', type: 'office', link: `./#b=${GOOGLE.id}`,
  facts: { Status: 'Under construction, about half built', Floors: '23 planned', 'Built-up': '3 million sq ft', 'Room for': '18,000 people', Architect: 'AHMM' } }).filter(b => b.type !== 'road').sort((a, b) => a.name.localeCompare(b.name));

// A building with no mention of work still to do is taken as finished.
const rising = b => 'Planned height' in b.facts || 'Height so far' in b.facts || /under way|to come|being finished|under construction|going on|last (work|months)|% complete|due 2/i.test(b.facts.Status ?? '') || (+(b.facts.Ready?.match(/\d{4}$/)?.[0] ?? 0) >= 2027);
const homes = b => b.type === 'apartments' || b.type === 'villas';
const sections = [
  ['new-apartments', 'New and under-construction apartments', b => homes(b) && rising(b)],
  ['apartments', 'Completed apartments and villas', b => homes(b) && !rising(b)],
  ['new-offices', 'Offices under construction', b => /office/.test(b.type) && rising(b)],
  ['offices', 'Offices', b => /office/.test(b.type) && !rising(b)],
  ['places', 'Hotels, hospitals, schools and more', b => !homes(b) && !/office/.test(b.type)]
].map(([id, title, test]) => ({ id, title, rows: all.filter(test) }));
if (sections.reduce((n, s) => n + s.rows.length, 0) !== all.length) throw new Error('A building is missing from the guide, or in it twice');

const entry = ({ name, facts, link }) => `<li><h3><a href="${esc(link)}">${esc(name)}</a></h3><dl>${Object.entries(facts).filter(([k]) => k !== 'Type').map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl></li>`;
const title = 'Financial District Hyderabad: apartments, offices and new projects', about = `Floors, heights and completion dates of ${all.length} buildings in and around Hyderabad's Financial District, from finished offices to towers still going up. See each one in 3D.`;
writeFileSync(new URL('../buildings.html', import.meta.url), `<!DOCTYPE html>
<!-- Written by tools/build-guide.mjs. Change that file, not this one. -->
<html lang="en-IN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title} | DWELL</title>
<meta name="description" content="${esc(about)}">
<link rel="canonical" href="${SITE}buildings.html">
<meta property="og:title" content="${title}"><meta property="og:description" content="${esc(about)}"><meta property="og:image" content="${SITE}preview.jpg"><meta property="og:url" content="${SITE}buildings.html"><meta name="twitter:card" content="summary_large_image">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Geist:wght@400..700&display=swap">
<style>
:root{color-scheme:light dark;--bg:light-dark(#fff,#0a0a0a);--ink:light-dark(#0a0a0a,#fafafa);--mute:light-dark(#636363,#a1a1a1);--line:light-dark(#e4e4e7,#2e2e2e)}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.55 Geist,system-ui,sans-serif}
.wrap{max-width:1080px;margin:0 auto;padding:24px 20px 64px}
a{color:inherit;text-underline-offset:3px}a:focus-visible{outline:2px solid var(--ink);outline-offset:3px}
.home{font-weight:700;letter-spacing:-.02em;text-decoration:none}
h1{font-size:clamp(32px,5vw,56px);font-weight:600;letter-spacing:-.04em;line-height:1.05;max-width:18em;margin:64px 0 16px;text-wrap:balance}
p{max-width:65ch;margin:0 0 12px}.mute{color:var(--mute)}
nav{display:flex;flex-wrap:wrap;gap:6px 20px;margin:28px 0 0}
h2{font-size:24px;font-weight:600;letter-spacing:-.02em;margin:64px 0 8px}
ul{list-style:none;margin:0;padding:0}li{display:grid;grid-template-columns:260px 1fr;gap:4px 24px;padding:16px 0;border-top:1px solid var(--line)}
h3{font-size:16px;font-weight:600;margin:0}h3 a{text-decoration-color:var(--line)}
dl{display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:10px 20px;margin:0;font-size:14px}dt{color:var(--mute)}dd{margin:0}
@media(max-width:700px){li{grid-template-columns:1fr;gap:10px}dl{grid-template-columns:1fr 1fr}h1{margin-top:40px}}
</style>
</head>
<body><div class="wrap">
<a class="home" href="./">DWELL</a>
<main>
<h1>${title}</h1>
<p>${esc(about)}</p>
<p class="mute">Choose a name to fly to it on the map and see how the sun and the shadows of its neighbours fall on it. DWELL is not a broker and nothing here is an offer. Figures come from public sources, some are estimates, and dates move: check with the builder and TG RERA before you decide anything.</p>
<nav aria-label="On this page">${sections.map(s => `<a href="#${s.id}">${s.title}</a>`).join('')}</nav>
${sections.map(s => `<section id="${s.id}"><h2>${s.title}</h2><ul>\n${s.rows.map(entry).join('\n')}\n</ul></section>`).join('\n')}
</main>
</div></body>
</html>
`);
writeFileSync(new URL('../sitemap.xml', import.meta.url), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
<url><loc>${SITE}</loc></url>
<url><loc>${SITE}buildings.html</loc></url>
</urlset>
`);
for (const s of sections) console.log(s.title, s.rows.map(b => b.name).join(', '));
