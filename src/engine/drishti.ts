import type { PlanetId } from './names';
import { RASI_LORDS } from './panchangaNames';

// Whole-sign aspects, counted from the graha's own rasi as the 1st. Every graha sees
// the 7th. Traditions differ on Rahu and Ketu; the 5th, 7th and 9th are used here.
const EXTRA: Partial<Record<PlanetId, number[]>> = { mars: [4, 8], jupiter: [5, 9], saturn: [3, 10], rahu: [5, 9], ketu: [5, 9] };

export const aspectsOf = (id: PlanetId) => [...(EXTRA[id] ?? []), 7].sort((a, b) => a - b);

const BENEFICS: PlanetId[] = ['moon', 'mercury', 'jupiter', 'venus'];

export type Reason = 'benefic' | 'malefic' | 'own' | 'trikona' | 'dusthana';

export interface Drishti {
  count: number; // 7 for the 7th aspect
  rasi: number;
  house: number; // from the Lagna
  nature: 'good' | 'bad' | 'mixed';
  reasons: Reason[];
}

/** The houses a graha sees, with a general guide to whether it helps each one. */
export function drishti(id: PlanetId, rasi: number, lagna: number): Drishti[] {
  const houseOf = (r: number) => ((r - lagna + 12) % 12) + 1;
  const ruled = RASI_LORDS.flatMap((lord, r) => (lord === id ? [houseOf(r)] : []));
  const trikona = ruled.some((h) => h === 1 || h === 5 || h === 9);
  const dusthana = !trikona && ruled.some((h) => h === 6 || h === 8 || h === 12);

  return aspectsOf(id).map((count) => {
    const seen = (rasi + count - 1) % 12;
    const own = RASI_LORDS[seen] === id;
    const benefic = BENEFICS.includes(id);
    const reasons: Reason[] = [benefic ? 'benefic' : 'malefic'];
    if (own) reasons.push('own');
    if (trikona) reasons.push('trikona');
    if (dusthana) reasons.push('dusthana');
    // A graha looking at its own house supports it, which outweighs its nature.
    const score = (benefic ? 1 : -1) + (own ? 2 : 0) + (trikona ? 1 : 0) - (dusthana ? 1 : 0);
    return { count, rasi: seen, house: houseOf(seen), nature: score > 0 ? 'good' : score < 0 ? 'bad' : 'mixed', reasons };
  });
}
