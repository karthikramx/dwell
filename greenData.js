// Lakes, parks and hills on the map: names for places that the map data draws, and outlines for the ones it lacks. [longitude, latitude].
// `trees` is the space per tree in square metres, for tools/build-trees.mjs.

// Not in the map data. Outlines traced from Sentinel-2 satellite images of March and December 2026, which show 10 m to a pixel, so edges are rough.
export const SHAPES = [
  { kind: 'water', name: 'Ranglal Kunta', // water seen here in March 2026 and dry ground in December; the restored lake is said to be 3.5 acres with its banks
    ring: [[78.34706, 17.41619], [78.34735, 17.41619], [78.34754, 17.41601], [78.34755, 17.41573], [78.34726, 17.41545], [78.34688, 17.41545], [78.34678, 17.41564], [78.34686, 17.41591]] },
  { kind: 'water', name: 'Gosai Kunta',
    ring: [[78.32853, 17.4293], [78.32852, 17.42957], [78.32861, 17.42966], [78.32871, 17.42966], [78.32872, 17.42951], [78.32886, 17.42939], [78.32907, 17.42941], [78.32937, 17.42958], [78.32937, 17.4294], [78.32902, 17.4293], [78.32881, 17.42903], [78.32862, 17.42903]] },
  { kind: 'water', // a pond that is full all year; its name was not found
    ring: [[78.35073, 17.41596], [78.35082, 17.41641], [78.3511, 17.41669], [78.35157, 17.4166], [78.35195, 17.41634], [78.35196, 17.41598], [78.35158, 17.41575], [78.35111, 17.41578]] },
];

// Drawn by the map data without a name.
export const NAMES = [
  ['Khajaguda Lake', 'water', 78.3615, 17.4147], ['Khajaguda Talab', 'water', 78.3727, 17.4253], ['Manikonda Cheruvu', 'water', 78.3744, 17.4138], ['Kokapet Lake', 'water', 78.3262, 17.4022],
  ['Wipro Lake', 'water', 78.3418, 17.4250], ['Chintal Cheruvu', 'water', 78.3485, 17.4295], ['Microsoft Lake', 'water', 78.3398, 17.4303], ['ISB Lake', 'water', 78.3394, 17.4324],
  ['Pond by Lemon Tree Premier', 'water', 78.3322, 17.4243], ['Boulder Hills golf course', 'park', 78.3535, 17.4290], ['Khajaguda Hills', 'hill', 78.3656, 17.4101],
  ['Durgam Cheruvu', 'water', 78.3894, 17.4290], ['Golden Mile Park', 'park', 78.3360, 17.4015], ['Central Park, L&T Serene County', 'park', 78.3626, 17.4336], ['Telecom Nagar Park', 'park', 78.3660, 17.4345],
];
