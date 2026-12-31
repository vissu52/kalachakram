import type { Chart } from './chart';
import { doshaYoga } from './highlights';
import { aspectsOf } from './drishti';
import { PLANET_IDS } from './names';
import { exaltation } from './strength';

type Positions = Pick<Chart, 'lagna' | 'planets'>;

const mod = (x: number, n: number) => ((x % n) + n) % n;

/**
 * Kala Sarpa: all seven grahas on one side of the Rahu-Ketu line. `type` is Rahu's
 * house (1-12), which names it. `forward` when they lie from Rahu on to Ketu.
 */
export function kalaSarpa({ lagna, planets }: Positions) {
  const sides = PLANET_IDS.filter((id) => id !== 'rahu' && id !== 'ketu').map((id) => mod(planets[id].longitude - planets.rahu.longitude, 360) < 180);
  if (!sides.every((side) => side === sides[0])) return undefined;
  return { type: mod(planets.rahu.rasi - lagna.rasi, 12) + 1, forward: sides[0] };
}

export type Parihara = 'ownSign' | 'jupiter' | 'moon' | 'houseSign' | 'lagna';

// Rasis in which Mars in that house is commonly said not to give the dosha.
const HOUSE_SIGNS: Record<number, number[]> = { 2: [2, 5], 4: [0, 7], 7: [3, 9], 8: [8, 11], 12: [1, 6] };

/** Kuja dosha from Lagna, Moon and Venus, with the commonly cited cancellations that apply. */
export function kujaDosha(chart: Positions) {
  const { lagna, planets } = chart;
  const { kuja } = doshaYoga(chart);
  const from = (['lagna', 'moon', 'venus'] as const).filter((f) => kuja[f].dosha).map((f) => ({ from: f, house: kuja[f].house }));
  if (!from.length) return { from, parihara: [] as Parihara[] };

  const mars = planets.mars.rasi;
  const jupiterSees = [1, ...aspectsOf('jupiter')].some((n) => mod(planets.jupiter.rasi + n - 1, 12) === mars);
  const checks: [Parihara, boolean][] = [
    ['ownSign', mars === 0 || mars === 7 || exaltation('mars', mars) === 'exalted'],
    ['jupiter', jupiterSees],
    ['moon', planets.moon.rasi === mars],
    ['houseSign', from.some((f) => HOUSE_SIGNS[f.house]?.includes(mars))],
    // Karka and Simha Lagna, for which Mars is yogakaraka.
    ['lagna', lagna.rasi === 3 || lagna.rasi === 4],
  ];
  return { from, parihara: checks.filter(([, ok]) => ok).map(([rule]) => rule) };
}

/** The Sun or Moon sharing a rasi with Rahu or Ketu. */
export function grahanaDosha({ planets }: Positions) {
  return (['sun', 'moon'] as const).flatMap((light) =>
    (['rahu', 'ketu'] as const).flatMap((node) =>
      planets[light].rasi === planets[node].rasi
        ? [{ light, node, apart: Math.abs(mod(planets[light].longitude - planets[node].longitude + 180, 360) - 180) }]
        : [],
    ),
  );
}

export type BirthFlaw = 'gandamula' | 'amavasya' | 'chaturdashi' | 'vyatipata' | 'vaidhriti' | 'vishti';

/** Ashwini, Ashlesha, Magha, Jyeshtha, Mula and Revati. */
const GANDAMULA = [0, 8, 9, 17, 18, 26];

/** What at birth is traditionally given a shanti. */
export function janmaShanti({ planets, panchanga: p }: Pick<Chart, 'planets' | 'panchanga'>): BirthFlaw[] {
  const checks: [BirthFlaw, boolean][] = [
    ['gandamula', GANDAMULA.includes(planets.moon.nakshatra)],
    ['amavasya', p.tithi === 15],
    ['chaturdashi', p.paksha === 1 && p.tithi === 13],
    ['vyatipata', p.yoga === 16],
    ['vaidhriti', p.yoga === 26],
    ['vishti', p.karana === 6],
  ];
  return checks.filter(([, ok]) => ok).map(([flaw]) => flaw);
}

/** Saturn now 4th (Ardhashtama) or 8th (Ashtama) from the Janma Rasi. */
export function saturnFromMoon(moonRasi: number, saturnRasi: number): 'ashtama' | 'ardhashtama' | undefined {
  const house = mod(saturnRasi - moonRasi, 12) + 1;
  return house === 8 ? 'ashtama' : house === 4 ? 'ardhashtama' : undefined;
}
