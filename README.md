# Hyderabad 3D map demo (DWELL)

- MapLibre GL JS 6.19.0 (ESM, in `lib/`), pmtiles 4.5.0. No API keys.
- Data: Overture Maps release 2026-11-18.0, bbox 78.33,17.40,78.41,17.47 (HITEC City, Madhapur, Kondapur, Gachibowli, Financial District).
  - buildings (z10-14, source-layers `building` and `building_part`, string id in `id`, height in `height`, floors in `num_floors`)
  - base (water, land_use, land_cover) and transportation (`segment`, z10-13) form the basemap.
- `data/*.txt` are the .pmtiles archives base64-encoded (the Claude artifact host only serves text). Run locally with any static server, e.g. `python3 -m http.server`.
  On a normal host (Cloudflare R2/Pages), serve the .pmtiles files directly and use `new pmtiles.PMTiles(url)`.

## Re-extract for another area
```
go install github.com/protomaps/go-pmtiles@latest
U=https://overturemaps-extras-us-west-2.s3.amazonaws.com/tiles/2026-11-18.0
go-pmtiles extract $U/buildings.pmtiles buildings.pmtiles --bbox=78.33,17.40,78.41,17.47 --minzoom=10
go-pmtiles extract $U/base.pmtiles base.pmtiles --bbox=... --minzoom=10
go-pmtiles extract $U/transportation.pmtiles transportation.pmtiles --bbox=... --minzoom=10 --maxzoom=13
```
This bbox is 2.1 MB base, 7.5 MB buildings, 3.1 MB roads.

## Finding
Only about 1% of buildings in this area carry an Overture height or floor count, so most are drawn at the 6 m default.
Real heights need another source (Google Open Buildings 2.5D, GlobalBuildingAtlas, or RERA floor counts).

`buildingData.js` is the stub for real-estate attributes keyed by Overture id; it is merged into the click popup.

## Sunlight and shadows
`sun.js` works out the sun's position, then checks patches of the selected building's walls and roof against every building within 800 m
(read from the zoom 14 tiles, so buildings outside the view count too). Times are IST. It assumes a clear sky and ignores trees and terrain.
Results are only as good as the heights: most neighbours are at the 6 m default, so real shadows are often longer. Adding floor counts to
`byName` in `buildingData.js` corrects both the map and the shadows.
`lib/tile-tools.js` is @mapbox/vector-tile, pbf and earcut bundled with esbuild.
