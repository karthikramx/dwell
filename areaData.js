// Facts for the area page (area.html) that the building cards do not hold: home counts from listing pages, and the hospitals, schools and
// colleges that have no 3D model. Run `node tools/build-area.mjs` after changing this file or any building.

// Homes, by model part. `homes` replaces the figure on the card, `year` the latest handover year, and `note` is shown to visitors.
// None of these has been checked against the TG RERA register, which can only be searched by hand.
const sy = path => `https://www.squareyards.com/hyderabad-residential-property/${path}/project`;
export const HOMES = {
  cinq: { homes: 1225, source: sy('raghava-cinq/325385') },
  spectra: { homes: 1182, source: sy('asbl-spectra/113190') },
  loft: { homes: 894, source: sy('asbl-loft/230374'), note: 'The same page also says 180 homes, which does not fit two towers of 45 floors' },
  broadway: { homes: 885, source: sy('asbl-broadway/339056') },
  olympus: { homes: 854, source: sy('sumadhura-the-olympus/111333') },
  lumbini: { homes: 156, source: sy('lumbini-elysee/219963'), note: 'Listing pages still give a 2028 handover' },
  joc: { homes: 276, source: sy('jayabheri-orange-county/12983'), note: 'Another page says 300' },
  encanto: { homes: 699, source: sy('lansum-encanto/324796') },
  aurum: { homes: 593, year: 2032, source: sy('sree-varaaha-aurum/342336'), note: 'Another page says 550' },
  palma: { homes: 326, year: 2031, source: 'https://www.roofandfloor.com/hyderabad/project/myscape-palma-in-financial-district/8205', note: 'Another page says 2,376, which does not fit two towers of 33 floors' },
  destino: { homes: 540 }, // on the card, under Blocks
  bryant: { proposed: true },
};

// Projects that need more than one entry, or that only appear on the map as a neighbour of another model. `of` is the model part, one block near the middle where there are several.
export const EXTRA = [
  { of: 'skymarq-D', name: 'DSR Skymarq', homes: 666, year: 2028, source: sy('dsr-skymarq/223439'), note: 'Listed together with DSR The Twins as 752 homes' },
  { of: 'twins-B', name: 'DSR The Twins', homes: 86, source: 'https://rezy.in/project/457' },
  { of: 'candeur-D', name: 'Candeur Skyline', floors: '59 planned', homes: 282, source: sy('candeur-skyline/220600') },
  { of: 'etania-4', homes: 560, source: 'https://rezy.in/project/134' },
  { of: 'yashoda' }, { of: 'eon' }, { of: 'school' },
];
export const SPLIT = { // one card, two stages of building
  pacifica: [
    { name: 'Pacifica Hillcrest, phase 1', stage: 'standing' },
    { name: 'Pacifica Hillcrest, phase 2', stage: 'rising', homes: 1009, year: 2027, source: 'https://www.roofandfloor.com/hyderabad/project/pacifica-hillcrest-in-gachibowli/65', note: 'Another page says 1,840, possibly for both phases' },
  ],
};

// Places with no model: positions are from OpenStreetMap or Overture Maps, read one by one to drop doctors, duplicates and wrong tags.
export const PLACES = [ // name, kind, latitude, longitude, note
  ['CARE Hospitals, HITEC City', 'hospital', 17.43054, 78.37219],
  ['Omega Hospitals, Gachibowli', 'hospital', 17.43642, 78.36758],
  ['Arete Hospitals', 'hospital', 17.42767, 78.37491],
  ['AMVI Hospital', 'hospital', 17.39884, 78.36529],
  ['Sankara Eye Hospital', 'hospital', 17.40154, 78.34997],
  ["Dr Agarwal's Eye Hospital", 'hospital', 17.43102, 78.3717],
  ['Srija Hospital', 'hospital', 17.42792, 78.32408],
  ['Oakridge International School', 'school', 17.42002, 78.36406],
  ['Delhi Public School, Khajaguda', 'school', 17.41724, 78.37188],
  ['Nanakramguda Government Primary School', 'school', 17.41957, 78.35251],
  ['The Indian Public School', 'school', 17.41595, 78.37048],
  ['The Shri Ram Academy', 'school', 17.42822, 78.32321],
  ['The Integral School', 'school', 17.42957, 78.32568],
  ['Mount Litera Zee School', 'school', 17.40339, 78.37281],
  ['Arkaas Vignan School', 'school', 17.40201, 78.37279],
  ['Manikonda Government School', 'school', 17.40252, 78.37696],
  ['Maulana Azad National Urdu University', 'college', 17.4262, 78.36457],
  ['Engineering Staff College of India', 'college', 17.4269, 78.36876],
  ['ICAI Centre of Excellence', 'college', 17.42442, 78.33463],
];

// Where every large building has been looked at one by one. A circle that leaves this box is shown as incomplete.
export const CHECKED = { south: 17.398, north: 17.436, west: 78.325, east: 78.372, on: '28 December 2026' };
