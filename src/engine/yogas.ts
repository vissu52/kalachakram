import type { Chart } from './chart';
import { PLANET_IDS, type PlanetId } from './names';
import { RASI_LORDS } from './panchangaNames';
import { exaltation } from './strength';

type Positions = Pick<Chart, 'lagna' | 'planets'>;

const houseFrom = (rasi: number, from: number) => ((rasi - from + 12) % 12) + 1;

/** The house in which each graha has directional strength. */
export const DIGBALA = [
  ['jupiter', 1], ['mercury', 1], ['moon', 4], ['venus', 4], ['saturn', 7], ['sun', 10], ['mars', 10],
] as const;

/** 'full' in its own direction, 'none' in the house opposite to it. */
export function digbala({ lagna, planets }: Positions) {
  return DIGBALA.map(([planet, best]) => {
    const house = houseFrom(planets[planet].rasi, lagna.rasi);
    const strength = house === best ? 'full' : house === ((best + 5) % 12) + 1 ? 'none' : 'partial';
    return { planet, best, house, strength: strength as 'full' | 'none' | 'partial' };
  });
}

export const MAHAPURUSHA = [
  ['ruchaka', 'mars'], ['bhadra', 'mercury'], ['hamsa', 'jupiter'], ['malavya', 'venus'], ['sasa', 'saturn'],
] as const;

/** Pancha Mahapurusha yogas: the graha in its own or exaltation rasi, in a kendra from the Lagna or the Moon. */
export function mahapurusha({ lagna, planets }: Positions) {
  return MAHAPURUSHA.map(([yoga, planet]) => {
    const { rasi } = planets[planet];
    const strong = RASI_LORDS[rasi] === planet || exaltation(planet, rasi) === 'exalted';
    const inKendra = (from: number) => [1, 4, 7, 10].includes(houseFrom(rasi, from));
    return { yoga, planet, rasi, house: houseFrom(rasi, lagna.rasi), fromLagna: strong && inKendra(lagna.rasi), fromMoon: strong && inKendra(planets.moon.rasi) };
  });
}

/** Grahas sharing a rasi, listed by house from the Lagna. */
export function yutis({ lagna, planets }: Positions) {
  return Array.from({ length: 12 }, (_, i) => (lagna.rasi + i) % 12).flatMap((rasi, i) => {
    const grahas: PlanetId[] = PLANET_IDS.filter((id) => planets[id].rasi === rasi);
    if (grahas.length < 2) return [];
    const pairs = grahas.flatMap((a, x) => grahas.slice(x + 1).map((b) => [a, b] as const));
    return [{ house: i + 1, rasi, grahas, pairs }];
  });
}
