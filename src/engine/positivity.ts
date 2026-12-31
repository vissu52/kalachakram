import type { Chart } from './chart';
import { chartHighlights, neechaBhanga } from './highlights';
import type { PlanetId } from './names';
import { RASI_LORDS } from './panchangaNames';
import { exaltation } from './strength';
import { digbala } from './yogas';

export type Point =
  | 'exalted' | 'own' | 'debilitated' | 'bhanga' | 'combust' | 'digbala' | 'noDigbala' | 'goodHouse' | 'dusthana'
  | 'yogakaraka' | 'trikonaLord' | 'dusthanaLord' | 'navamsaStrong' | 'navamsaWeak' | 'withBenefic' | 'withMalefic';

export const WEIGHT: Record<Point, number> = {
  exalted: 3, own: 2, debilitated: -3, bhanga: 2, combust: -2, digbala: 2, noDigbala: -1, goodHouse: 2, dusthana: -2,
  yogakaraka: 3, trikonaLord: 2, dusthanaLord: -1, navamsaStrong: 1, navamsaWeak: -1, withBenefic: 1, withMalefic: -1,
};

const SEVEN = ['sun', 'moon', 'mars', 'mercury', 'jupiter', 'venus', 'saturn'] as const;

/**
 * How well placed each of the seven grahas is, most positive first. A simple sum of
 * common considerations to compare them with one another; it is not Shadbala.
 */
export function positivity(chart: Pick<Chart, 'lagna' | 'planets'>) {
  const { lagna, planets } = chart;
  const h = chartHighlights(chart);
  const cancelled = neechaBhanga(chart).filter((n) => n.met.length).map((n) => n.planet as PlanetId);
  const directions = digbala(chart);

  return SEVEN.map((planet) => {
    const { rasi, navamsa } = planets[planet];
    const house = ((rasi - lagna.rasi + 12) % 12) + 1;
    const points: Point[] = [];
    const add = (when: boolean, point: Point) => { if (when) points.push(point); };
    const here = exaltation(planet, rasi);
    add(here === 'exalted', 'exalted');
    add(here !== 'exalted' && RASI_LORDS[rasi] === planet, 'own');
    add(here === 'debilitated', 'debilitated');
    add(cancelled.includes(planet), 'bhanga');
    add(h.combust.includes(planet), 'combust');
    const direction = directions.find((d) => d.planet === planet)!.strength;
    add(direction === 'full', 'digbala');
    add(direction === 'none', 'noDigbala');
    add([1, 4, 5, 7, 9, 10].includes(house), 'goodHouse');
    add([6, 8, 12].includes(house), 'dusthana');
    add(h.yogakaraka.includes(planet), 'yogakaraka');
    add(!h.yogakaraka.includes(planet) && h.trikonaLords.includes(planet), 'trikonaLord');
    add(!h.trikonaLords.includes(planet) && h.dusthanaLords.includes(planet), 'dusthanaLord');
    add(exaltation(planet, navamsa) === 'exalted' || RASI_LORDS[navamsa] === planet, 'navamsaStrong');
    add(exaltation(planet, navamsa) === 'debilitated', 'navamsaWeak');
    const joined = (ids: PlanetId[]) => ids.some((id) => id !== planet && planets[id].rasi === rasi);
    add(joined(['jupiter', 'venus']), 'withBenefic');
    add(joined(['saturn', 'mars', 'rahu', 'ketu']), 'withMalefic');
    return { planet, house, points, score: points.reduce((sum, p) => sum + WEIGHT[p], 0) };
  }).sort((a, b) => b.score - a.score);
}
