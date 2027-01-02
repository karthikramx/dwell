# DWELL: See the city before it's built

Live at [dwell-pi.vercel.app](https://dwell-pi.vercel.app). A 3D map of HITEC City, Gachibowli, the Financial District and Charminar, with detailed models of the towers, how they
will look when finished, and how the sun falls on them. Orchestrated by [Karthik Ram](https://karthikram.vercel.app/).

The code is open source under the [MIT license](LICENSE). The map data, fonts and libraries keep their own terms: see [THIRD_PARTY_LICENSES.md](THIRD_PARTY_LICENSES.md).

- `index.html` is the whole app, with no build step. `buildings.html` and `sitemap.xml` are written by `node tools/build-guide.mjs`: run it after adding or changing a building.
- Phones get a lighter city (`lite` in `index.html`): full models only near the camera, plain blocks further away, and shadows on the selected model only.
- "Jump to the future" switches every model that has a `done` state. Shared links look like `#at=lng,lat,zoom,bearing,pitch&b=model/building&when=future`.
  A link works once and then leaves the address bar, so a reload opens the Financial District.

- `area.html` counts homes, offices, hospitals and schools within a chosen distance, on a flat map. It reads `data/area.json`, which `node tools/build-area.mjs`
  writes from the building cards and `areaData.js` (home counts with their sources, and places that have no model): run it after changing either.
  Home counts are from builders and listing pages, not from TG RERA. Hospital and school positions are from OpenStreetMap and Overture Maps places, read one by one.
  On a computer the "Area count" button on the 3D map opens it in a dialog over the map; phones go to the page.
  This page needs a server that supports range requests, such as `npx serve`.

- `air.js` is the helicopter and the balcony view, on computers only (`.desk` in the styles hides their buttons elsewhere). Both place the eye itself
  through `map.jumpTo` with an elevated centre. The helicopter keeps clear of buildings with a 4 m grid of heights, and its autopilot finds a route between
  tall towers with A*. A balcony goes on the wall that was clicked, or on one with an open view; floors are counted at 3.2 m each.

- MapLibre GL JS 6.19.0 (ESM, in `lib/`), pmtiles 4.5.0. No API keys.
- Data: Overture Maps release 2026-11-18.0, for two areas: 78.33,17.40,78.41,17.47 (HITEC City, Madhapur, Kondapur, Gachibowli, Financial District) and
  78.461,17.349,78.489,17.375 (the Old City round Charminar). Streets, water and ground also cover the city in between; buildings do not.
  - buildings (z10-14, source-layers `building` and `building_part`, string id in `id`, height in `height`, floors in `num_floors`)
  - base (water, land, land_use, land_cover) and transportation (`segment`, z10-14, slimmed to class and name) form the basemap. Small streets exist only at z14.
- `data/*.pmtiles` are read in pieces with HTTP range requests, so a visitor downloads only the tiles in view. Vercel supports this. Any static server works
  locally, e.g. `python3 -m http.server`; one without range support sends each file whole.

## Re-extract for another area
```
go install github.com/protomaps/go-pmtiles@latest
U=https://overturemaps-extras-us-west-2.s3.amazonaws.com/tiles/2026-11-18.0
go-pmtiles extract $U/buildings.pmtiles data/buildings.pmtiles --region=areas.geojson --minzoom=10    # a MultiPolygon with one box for each area
go-pmtiles extract $U/base.pmtiles data/base.pmtiles --bbox=78.33,17.345,78.495,17.47 --minzoom=10
go-pmtiles extract $U/transportation.pmtiles transportation.pmtiles --bbox=78.33,17.345,78.495,17.47 --minzoom=10
python3 tools/slim-roads.py transportation.pmtiles data/transportation.pmtiles
```
This gives 3.4 MB base, 16 MB buildings and 4 MB roads (30 MB before slimming). A new area also needs a box in `AREAS` in `air.js`, and room in `maxBounds` in `index.html`.

## Ground, streets and trees
- Streets are drawn at typical real widths for their class (`ROADS_DRAWN` in `index.html`), not measured ones.
- `greenData.js` names lakes, parks and hills and holds outlines for lakes the map data lacks, traced from 10 m satellite images.
- `data/trees.bin` holds about 6,900 trees for the Financial District, written by `node tools/build-trees.mjs`: run it after adding buildings, so that no
  tree stands in one. Rows along main roads are placed evenly, not surveyed. The others stand where Sentinel-2 images of March 2026 are green, or in mapped parks.
  To cover more of the city, widen `BOX` there and give `tools/greenness.json` the same area. `models/trees.js` draws them as instances; phones get 1,500 simpler ones.

## Finding
Only about 1% of buildings in this area carry an Overture height or floor count, so most are drawn at the 6 m default.
Real heights need another source (Google Open Buildings 2.5D, GlobalBuildingAtlas, or RERA floor counts).

`buildingData.js` is the stub for real-estate attributes keyed by Overture id; it is merged into the click popup.

## Sunlight and shadows
`sun.js` works out the sun's position, then checks patches of the selected building's walls and roof against every building within 800 m
(read from the zoom 14 tiles, so buildings outside the view count too). Times are IST.
The card offers today and four season days (`DAYS` in `index.html`): 21 Dec, 8 May (sun overhead in Hyderabad), 21 Jun and 22 Sep, with hours of sun for all of them side by side. It assumes a clear sky and ignores trees and terrain.
Results are only as good as the heights: most neighbours are at the 6 m default, so real shadows are often longer. Adding floor counts to
`byName` in `buildingData.js` corrects both the map and the shadows.
`lib/tile-tools.js` is @mapbox/vector-tile, pbf and earcut bundled with esbuild.

## Detailed models
A few buildings swap their mapped block for a detailed three.js model, drawn in the map's own WebGL context so it hides and is hidden by
other buildings. Neighbours cast shadows on the models at their mapped heights.
- `models/layer.js` is the MapLibre custom layer. `City` holds every model in one scene with one sun and one shadow map, which follows the camera, so
  memory for shadows does not grow with the number of buildings. `ModelLayer` places one model. Its header says what a model must provide.
- On a computer every model is built in full before the map appears, and stays that way. On phones and tablets a model starts as plain blocks made from
  its `parts()`; `sharpen()` in `index.html` builds the ones nearest to the camera in full, up to `BUDGET` triangles, and turns the others back into
  blocks. So `parts()` should have the real heights and rough shape, a model is best kept to neighbours within about 250 m and 60,000 triangles, and
  heavy work belongs in `build()`.
- `models/fuse.js` joins the plain-coloured meshes of a model into one or two and sorts their triangles from wide to thin. `City.skipThin` then leaves out
  parts thinner than about a third of a pixel (`FINE` in `layer.js`), for each model by its distance. Only parts made with `box()` or `plate()` have a known width;
  others are always drawn, so set `width` on the batch round many thin `quad()` calls. Textured and see-through materials stay separate meshes, so use few of them.
- On a dense screen, a computer that cannot keep up while the map moves gets fewer pixels (the `render` handler near the end of `index.html`).
- `models/jasmine.js` is Vajras Jasmine County. Click a flat for its block, floor, size and the way it faces. The layout comes from the
  builder's site plan, facades are modelled by eye from photos, and heights assume 3.1 m a floor.
- `models/google.js` is Google's new campus, with a switch between the building site and the finished design. It follows
  [AHMM's renders and physical models](https://www.ahmm.co.uk/projects/office/international/google-india/) and construction photos.
  Sizes are estimates, and the "about half built" stage is a snapshot from December 2026: change `NOW` and `buildNow` as work goes on.
- `models/destino.js` is Sunshine Destino with the buildings that shade it: DSR Skymarq, DSR The Twins, Candeur Skyline, Lansum Etania,
  Yashoda Hospitals, Navanaami Eon and The Future Kid's School. Click a flat for the hours of direct sun on each of its open sides. The switch
  shows December 2026 or all towers finished. Sunshine Destino follows the builder's site plan; the towers follow their layout plans and published
  heights. Floors built so far on Candeur Skyline and the size of the hospital are guesses, marked `GUESS` in the file.
- `models/findist.js` holds the Financial District in six models: Raghava Cinq, Jayabheri Orange County, Amazon, Hitachi Vantara and Hyatt (north);
  Nvidia, Rajapushpa Eterna and Lumbini Elysee (middle); ASBL Loft, ASBL Broadway, ASBL Spectra and Songs of the Sun (south); My Home Vyoma; Amaris, Western Marina and Keystone International School (east); and Myscape Road with Yoo Hyderabad. Footprints are measured on satellite
  images and mapped outlines, looks are by eye from photos and renders. Published heights are used for Cinq, Loft, Broadway, Amaris, Western Marina, My Home Vyoma, Yoo and Amazon; the other heights and
  the floors built so far on Cinq, Broadway and Songs of the Sun are marked `GUESS`. Western Marina's floors so far come from the builder's December 2026
  photos. Change `NOW` as they rise. `PLACES` fills the search box.
- `models/car.js` is the red Ferrari that laps the drive of Jayabheri Orange County (`JOC_DRIVE` in `findist.js`, a mapped road). It is drawn 1.3 times
  life size so it can be seen from above. While its path is on screen and close enough, `drive()` in `layer.js` asks for new frames; otherwise the map
  rests. It stays parked for visitors who ask for reduced motion, and casts a soft patch instead of a real shadow.
- `models/findist2.js` adds seven more models in the same way: Virtusa, Honeywell and Sattva Knowledge Capital (offices); Prestige High Fields; Myscape
  Isle of Sky, Otomo, Terraza, Weave and Loft (Myscape Road); Vensa One, Myscape Two One Two and Kalyani Trident (centre); Pacifica Hillcrest and
  Myscape Palma (hillside); Western Springs; and Nova by Raghava. Only Vensa One, Two One Two and Nova have published heights; the rest are estimated
  from their floors. The position of Two One Two on its plot, and which Western Springs towers are still bare, are guesses.
- `models/findist3.js` adds ten more in the same way: the Microsoft campus; ICICI Bank Towers and Sheraton; Prestige Skytech and Continental Hospitals;
  Sumadhura Olympus and Star Hospitals; Street No 2 (Financial Hub, Elemental, Vyjayanth Chalets, VEDA IIT/Cadence/Ocugen, PNP Towers, Myscape Stories);
  Kairos by Kurra Infra with Myscape Edition; Elan by Meenakshi; Pavani Mirai; Kalyani Tech Park B2; and ASBL Bryant Park. Olympus, Elan, Mirai, Kalyani B2
  and Bryant Park have published heights; the rest are marked `GUESS`. So are the tower positions at Kairos and the look and footprint of Kalyani B2.
  Bryant Park is only proposed and has no public design: its tower count, height and rough plot are published, and everything else about it is invented.
- `models/findist4.js`: R-One Diamond Towers, Western Windsor Park, Lansum Encanto, Aparna Zenon, Sumadhura Palais Royale, Phoenix Triton, Aurum, Capital 45, DSR Tech Park, Mantri Celestia, Sensation Hyderabad One, 9 FiDi and the US Consulate, in eight models. Heights are published for R-One, Encanto, Palais Royale, Triton, Aurum and Capital 45 and estimated for the rest; DSR Tech Park's floors are counted on the builder's picture. Floors built so far come from the builders' videos for R-One (November 2026) and Encanto (October 2026) and are guesses elsewhere: update `NOW` at the top as work goes on. The consulate shows only what is visible from the street and in published photos.
- `models/findist5.js` adds the rest of the building list: 60 homes, offices, hospitals, hotels, schools and public buildings in 34 small models. Outlines come from
  Overture Maps and OpenStreetMap, or satellite images where the map had none (`findist5-outlines.js`). Walls use small repeating textures, one tile to a floor and a bay,
  so the buildings stay light. Colours are by eye from photos. A height is published only where the card shows no "estimated"; West Wave's place on its plot and
  how far SAS iTower's Block B has risen are guesses.
- `models/towers.js` is the machinery behind the files `findist5.js` and `findist6.js`: a whole tower from one outline, wall patterns, villas, floors so far on
  unfinished towers (`now`), cards and models of neighbours. To add a building there, give it an outline, a line in `B`, a card and a place.
- `models/findist6.js` adds the 56 entries of the second building list in 42 small models, and Krinss Villas, Two West by Terminus and Asembli, added later: Cyient, Capgemini, Broadcom and others by ISB Road; My Home Vihanga and Krishe;
  The Vue Residences; Khajaguda and Gachibowli, with the MANUU campus; and the Kokapet edge from My Home APAS and The Trilight to Rajapushpa Provincia. Outlines are in
  `findist6-outlines.js`: Overture Maps, or satellite images for towers newer than the map. Heights without "estimated" are published. Floors so far on APAS, Palazzo, The Pinnacle,
  Aria, Vasavi Waterfront and two towers of The Vue are guesses, and so is the finished shape of Aria and Ashoka Gateway: they are marked `GUESS`.
  Two West's outline and height come from its published site plan; the direction of its sign and the level of its garden floor are guesses.
  Asembli stands on its mapped outline. Its smooth concrete, curves, timber, planting and dome follow written descriptions, not photos, so its height, the run of
  the curves and the dome's place on the roof are guesses.
- `models/kokapet.js` is SAS Crown and Prestige Beverly Hills in Kokapet, beside the Outer Ring Road. SAS Crown's 235 m is published; the slightly lower
  tops of its towers 2 and 5, the height of Beverly Hills and both clubhouse heights are marked `GUESS`.
  Trump Towers is a second model there, `TRUMP_SITE`: the towers stand where the architect's site plan of March 2025 puts them, looks follow the published renders, and
  the bridge's exact line and the height of the lit boxes on top are guesses. Today it shows the basement dig.
- `models/madhapur.js` is the Durgam Cheruvu cable bridge and Inorbit Mall. The bridge runs between the mapped carriageways with its published spans, width, pylon height and
  number of stays; the pylons' look is from photos. The map is flat, so the deck's height over the lake and the slope of its ramps are guesses. `UNDER` covers the flat road that
  the map would draw on the water below it. The mall stands on its mapped outline; its heights, the higher block and the front on Inorbit Mall Road are guesses.
- `models/oldcity.js` is Charminar. Its 48.7 m, the 11 m arches and the clocks are published, its corners are where the open map has them, and the other heights are measured on a
  photo of the front. The size of the mosque and the kiosk on the roof, and the garden trees, are by eye. Stalls that the map has on the square are left out.
- `models/kit.js` has the geometry helpers they share.
- `lib/three.js` is three.js 0.187.0, cut down to the parts used and minified with esbuild.
