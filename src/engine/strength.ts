import type { Position } from './chart';
import { chartHighlights } from './highlights';
import { PLANET_IDS, type PlanetId } from './names';
import { RASI_LORDS } from './panchangaNames';

const SEVEN = ['sun', 'moon', 'mars', 'mercury', 'jupiter', 'venus', 'saturn'] as const;
type Graha = (typeof SEVEN)[number];
const isGraha = (id: PlanetId): id is Graha => (SEVEN as readonly string[]).includes(id);

const EXALTED: Record<Graha, number> = { sun: 0, moon: 1, mars: 9, mercury: 5, jupiter: 3, venus: 11, saturn: 6 };

export type Dignity = 'exalted' | 'debilitated' | 'own' | 'combust' | 'retrograde';

/** Whether a graha standing in a rasi, of any divisional chart, is exalted or debilitated there. */
export function exaltation(id: PlanetId, rasi: number): 'exalted' | 'debilitated' | undefined {
  if (!isGraha(id)) return undefined;
  if (rasi === EXALTED[id]) return 'exalted';
  return rasi === (EXALTED[id] + 6) % 12 ? 'debilitated' : undefined;
}

/** What adds to or takes from a graha's strength in the given sky. Rahu and Ketu have none. */
export function dignities(id: PlanetId, lagna: Position, planets: Record<PlanetId, Position>): Dignity[] {
  if (!isGraha(id)) return [];
  const { rasi, retrograde } = planets[id];
  const out: Dignity[] = [];
  if (rasi === EXALTED[id]) out.push('exalted');
  if (rasi === (EXALTED[id] + 6) % 12) out.push('debilitated');
  // Mercury's own Kanya is also its exaltation, which is named once.
  if (RASI_LORDS[rasi] === id && !out.includes('exalted')) out.push('own');
  if (chartHighlights({ lagna, planets }).combust.includes(id)) out.push('combust');
  if (retrograde) out.push('retrograde');
  return out;
}

// Ashtakavarga (Parashara): for each graha, the houses that receive a point counted from the
// Sun, Moon, Mars, Mercury, Jupiter, Venus, Saturn and Lagna in turn.
const POINTS: Record<Graha, string> = {
  sun: '1,2,4,7,8,9,10,11|3,6,10,11|1,2,4,7,8,9,10,11|3,5,6,9,10,11,12|5,6,9,11|6,7,12|1,2,4,7,8,9,10,11|3,4,6,10,11,12',
  moon: '3,6,7,8,10,11|1,3,6,7,10,11|2,3,5,6,9,10,11|1,3,4,5,7,8,10,11|1,4,7,8,10,11,12|3,4,5,7,9,10,11|3,5,6,11|3,6,10,11',
  mars: '3,5,6,10,11|3,6,11|1,2,4,7,8,10,11|3,5,6,11|6,10,11,12|6,8,11,12|1,4,7,8,9,10,11|1,3,6,10,11',
  mercury: '5,6,9,11,12|2,4,6,8,10,11|1,2,4,7,8,9,10,11|1,3,5,6,9,10,11,12|6,8,11,12|1,2,3,4,5,8,9,11|1,2,4,7,8,9,10,11|1,2,4,6,8,10,11',
  jupiter: '1,2,3,4,7,8,9,10,11|2,5,7,9,11|1,2,4,7,8,10,11|1,2,4,5,6,9,10,11|1,2,3,4,7,8,10,11|2,5,6,9,10,11|3,5,6,12|1,2,4,5,6,7,9,10,11',
  venus: '8,11,12|1,2,3,4,5,8,9,11,12|3,5,6,9,11,12|3,5,6,9,11|5,8,9,10,11|1,2,3,4,5,8,9,10,11|3,4,5,8,9,10,11|1,2,3,4,5,8,9,11',
  saturn: '1,2,4,7,8,10,11|3,6,11|3,5,6,10,11,12|6,8,9,10,11,12|5,6,11,12|6,11,12|3,5,6,11|1,3,4,6,10,11',
};

/** Points in each of the twelve rasis for one graha. */
export function bhinna(id: Graha, lagna: Position, planets: Record<PlanetId, Position>): number[] {
  const from = [...SEVEN.map((p) => planets[p].rasi), lagna.rasi];
  const points = Array<number>(12).fill(0);
  POINTS[id].split('|').forEach((houses, i) => {
    for (const house of houses.split(',')) points[(from[i] + Number(house) - 1) % 12]++;
  });
  return points;
}

export const sarva = (lagna: Position, planets: Record<PlanetId, Position>): number[] =>
  SEVEN.map((id) => bhinna(id, lagna, planets)).reduce((total, one) => total.map((x, i) => x + one[i]));

/** The graha's own points and the total points of the rasi it is passing through. */
export function transitPoints(id: PlanetId, rasi: number, lagna: Position, planets: Record<PlanetId, Position>) {
  return { own: isGraha(id) ? bhinna(id, lagna, planets)[rasi] : undefined, total: sarva(lagna, planets)[rasi] };
}

