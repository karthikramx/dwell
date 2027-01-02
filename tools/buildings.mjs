// Every building with a card on the map, shared by the scripts that write buildings.html and data/area.json.
import DESTINO from '../models/destino.js';
import { PLACES } from '../models/findist.js';
import { MORE_PLACES } from '../models/findist2.js';
import { THIRD_PLACES } from '../models/findist3.js';
import { FOURTH_PLACES } from '../models/findist4.js';
import { FIFTH_PLACES } from '../models/findist5.js';
import { SIXTH_PLACES } from '../models/findist6.js';
import { KOKAPET_PLACES } from '../models/kokapet.js';
import { MADHAPUR_PLACES } from '../models/madhapur.js';
import { OLD_CITY_PLACES } from '../models/oldcity.js';

export const PLACED = [['Sunshine Destino', 'destino', DESTINO], ...PLACES, ...MORE_PLACES, ...THIRD_PLACES, ...FOURTH_PLACES, ...FIFTH_PLACES, ...SIXTH_PLACES, ...KOKAPET_PLACES, ...MADHAPUR_PLACES, ...OLD_CITY_PLACES];

// The rows of a card as they are today, as an object of text.
export function factsOf(model, of) {
  const facts = {};
  for (const [k, v, guess] of model.describe('now', { of }).rows) facts[k] = typeof v === 'number' ? `${Math.round(v)} m${guess ? ' (estimated)' : ''}` : v;
  return facts;
}

// A building with no mention of work still to do is taken as finished.
export const rising = facts => 'Planned height' in facts || 'Height so far' in facts || /under way|to come|being finished|under construction|going on|last (work|months)|% complete|due 2/i.test(facts.Status ?? '') || (+(facts.Ready?.match(/\d{4}$/)?.[0] ?? 0) >= 2027);
