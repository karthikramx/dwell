// Real estate attributes keyed by Overture building id.
// Anything added here is merged into the click popup, with no re-tiling.
// Later this can be fetched from a database (for example Supabase) and applied with setFeatureState.
// Manual floor counts keyed by building name; these override the mapped height (floors × 3.2 m).
export const byName = {
  'Vajras Jasmine County': { floors: 15 },
  'Google Hyderabad': { floors: 25 }
};

export default {
  'ec64212b-83ea-47f3-80dd-ebb2cb28bf4f': {
    'Listing data': 'Sample row from buildingData.js (units, sqft, price, facing go here)'
  }
};
