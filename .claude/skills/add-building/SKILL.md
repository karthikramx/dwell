---
name: add-building
description: Add a building, monument, bridge or other landmark to the DWELL 3D map, or change one. Use for any "add X to the map" ask, for one building or several.
---
# Add a building to the map

Aim for a good likeness, quickly. Approximate is fine: the owner asked for speed over accuracy (January 2027). Mark estimates `GUESS` in the code and "estimated" on the card, and stop researching after two or three sources.
Do the steps side by side, and do not read all of `index.html` or the other models: this page has what is needed.

## 1. Start everything at once
- `node tools/near.mjs <lat> <lon>`: mapped outlines, ids, heights and roads near the place. If it says the place is outside the data, add the area first (README, "Re-extract for another area"), which takes about a minute, and say so to the owner.
- One or two web searches: height, floors, size, year, status, and how it looks. Published numbers win.
- `bash tools/photos.sh /tmp/photos "<file>" ...` **in the background**. Never wait for photos: build from the outline and the numbers, then correct by the photos. A photo of the front gives every other height by proportion to the published one.

## 2. Write the model
Pick the nearest match and copy its shape:

| It is | Copy from | Goes in |
| --- | --- | --- |
| A tower, office, hotel, school or villas | a line in `B`, a card and a place in `models/findist6.js`, outline in `findist6-outlines.js` | the same files |
| Something with its own shape (mall, unusual front) | `MALL_SITE` in `models/madhapur.js` | the file for its area |
| A bridge or road | `BRIDGE` in `models/madhapur.js` | the file for its area |
| A monument with arches, domes or round towers | `models/oldcity.js`: `opening`, `arcade`, `spun`, `dome`, `gallery` | `models/oldcity.js` |

Rules that save a second round:
- `make(id, { cards, signs, site, centre, reach, replaces, blocks, draw, extra })` from `findist.js`. `site` has `bearingX` and `bearingZ` = `bearingX` + 90; turn it to the walls so that the model is square to its axes.
- `blocks` are convex rings with the real heights. They take clicks and cast the shadow sums, and are what phones show from afar.
- `replaces` lists the ids of the mapped building **and its parts**, and of small stalls that would be drawn 6 m tall in front of it.
- Flat details on a wall need at least 6 cm between layers, or they flicker from a distance. Quads run counter-clockwise seen from outside.
- Stay under 60,000 triangles. Trees are returned by `draw` as `[x, z, height]`; keep them clear of outlines and roads.
- Finished and unfinished looks: `states: ['now', 'done']`.

## 3. Connect it
In an existing file, adding the place to its `..._PLACES` list is all, and a new model also goes in the list of models in `index.html` (search `MALL_SITE`).
A new file with a new `..._PLACES` list goes in `index.html` (import, search entries, `goBuilding` for the area count, the list of models, `places` of `createAir`) and in `tools/buildings.mjs`.

## 4. Check
- While building: `node tools/shots.mjs <model id>/<building> --views south,card`. It loads only that model, in about 15 seconds. Put pictures side by side and look once.
- Once at the end: `node tools/shots.mjs <model id>/<building> --all --views card,phone`, then `--views hero` for the picture to send. In a new area also `--views balcony,fly`.
- `node tools/build-guide.mjs`, `node tools/build-area.mjs`, and, for a building in the Financial District, `node tools/build-trees.mjs`.

## 5. Hand over
- A short paragraph in README under "Detailed models": what is published and what is guessed.
- A pull request to `main` that says the same. Send the owner the picture, the link, and what was estimated. Merging puts it live.
- Once it is live, update the building list and project memory.
