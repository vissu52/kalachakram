import { aspectsOf } from './drishti';
import type { PlanetId } from './names';
import { RASI_LORDS } from './panchangaNames';

const houseFrom = (rasi: number, from: number) => ((rasi - from + 12) % 12) + 1;
const seenBy = (id: PlanetId, rasi: number) => aspectsOf(id).map((n) => (rasi + n - 1) % 12);
const sorted = (houses: number[]) => [...new Set(houses)].sort((a, b) => a - b);

/**
 * The houses (from the Lagna) a dasa lord activates: by birth, the one it sits in,
 * those it owns and those it sees; in transit, the one it is in and those it sees.
 */
export function activation(id: PlanetId, lagna: number, birthRasi: number, nowRasi: number) {
  const house = (rasi: number) => houseFrom(rasi, lagna);
  const sits = house(birthRasi);
  const owns = sorted(RASI_LORDS.flatMap((lord, rasi) => (lord === id ? [house(rasi)] : [])));
  const sees = sorted(seenBy(id, birthRasi).map(house));
  const byBirth = sorted([sits, ...owns, ...sees]);
  const now = house(nowRasi);
  const nowSees = sorted(seenBy(id, nowRasi).map(house));
  return { sits, owns, sees, byBirth, now, nowSees, touched: byBirth.filter((h) => h === now || nowSees.includes(h)) };
}
