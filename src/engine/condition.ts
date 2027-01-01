// The state each graha is in: avastha, motion, planetary war and friendship (BPHS).
import { loadEphemeris, type Chart } from './chart';
import type { PlanetId } from './names';
import { RASI_LORDS } from './panchangaNames';
import { exaltation } from './strength';

export const SEVEN = ['sun', 'moon', 'mars', 'mercury', 'jupiter', 'venus', 'saturn'] as const;
export type Graha = (typeof SEVEN)[number];
type Positions = Pick<Chart, 'planets'>;

const mod = (x: number, n: number) => ((x % n) + n) % n;

const FRIENDS: Record<Graha, [friends: Graha[], enemies: Graha[]]> = {
  sun: [['moon', 'mars', 'jupiter'], ['venus', 'saturn']],
  moon: [['sun', 'mercury'], []],
  mars: [['sun', 'moon', 'jupiter'], ['mercury']],
  mercury: [['sun', 'venus'], ['moon']],
  jupiter: [['sun', 'moon', 'mars'], ['mercury', 'venus']],
  venus: [['mercury', 'saturn'], ['sun', 'moon']],
  saturn: [['mercury', 'venus'], ['sun', 'moon', 'mars']],
};

export const natural = (of: Graha, to: Graha) => (FRIENDS[of][0].includes(to) ? 1 : FRIENDS[of][1].includes(to) ? -1 : 0);

/** Panchadha maitri, -2 (great enemy) to 2 (great friend). Temporal friends stand 2, 3, 4, 10, 11 or 12 rasis away. */
export function compound({ planets }: Positions, of: Graha, to: Graha): number {
  return natural(of, to) + ([1, 2, 3, 9, 10, 11].includes(mod(planets[to].rasi - planets[of].rasi, 12)) ? 1 : -1);
}

export const BALADI = ['bala', 'kumara', 'yuva', 'vriddha', 'mrita'] as const;

/** By the degree: six to each, counted backwards in even rasis. */
export function baladi(rasi: number, degree: number): (typeof BALADI)[number] {
  const part = Math.min(4, Math.floor(degree / 6));
  return BALADI[rasi % 2 === 0 ? part : 4 - part];
}

/** Awake in its own or exaltation rasi, asleep in an enemy's or in debilitation, otherwise dreaming. */
export function jagradadi(id: Graha, rasi: number): 'jagrat' | 'svapna' | 'sushupti' {
  const lord = RASI_LORDS[rasi] as Graha;
  if (lord === id || exaltation(id, rasi) === 'exalted') return 'jagrat';
  return exaltation(id, rasi) === 'debilitated' || natural(id, lord) === -1 ? 'sushupti' : 'svapna';
}

export type Gati = 'vakra' | 'anuvakra' | 'vikala' | 'mandatara' | 'manda' | 'sama' | 'chara' | 'atichara';

const MEAN_SPEED: Record<Graha, number> = { sun: 0.986, moon: 13.18, mars: 0.524, mercury: 0.986, jupiter: 0.083, venus: 0.986, saturn: 0.033 };

/** The motion of Mars to Saturn, read from the daily speed against the usual one. */
export function gatiOf(id: Graha, speed: number, degree: number): Gati {
  const pace = speed / MEAN_SPEED[id];
  if (Math.abs(pace) < 0.1) return 'vikala';
  if (pace < 0) return degree < 1 ? 'anuvakra' : 'vakra';
  if (pace < 0.5) return 'mandatara';
  if (pace < 0.9) return 'manda';
  if (pace <= 1.1) return 'sama';
  return pace <= 1.5 ? 'chara' : 'atichara';
}

const STARS = ['mars', 'mercury', 'jupiter', 'venus', 'saturn'] as const;

/** Speed and latitude of Mars to Saturn, for their motion and for planetary war. */
export async function motions(chart: Pick<Chart, 'utc' | 'planets'>) {
  const swe = await loadEphemeris();
  swe.set_sid_mode(swe.SE_SIDM_LAHIRI, 0, 0);
  const jd = chart.utc.getTime() / 86400000 + 2440587.5;
  const body = { mars: swe.SE_MARS, mercury: swe.SE_MERCURY, jupiter: swe.SE_JUPITER, venus: swe.SE_VENUS, saturn: swe.SE_SATURN };
  const sky = STARS.map((id) => {
    const xx = swe.calc_ut(jd, body[id], swe.SEFLG_SWIEPH | swe.SEFLG_SIDEREAL | swe.SEFLG_SPEED);
    return { id, latitude: xx[1], gati: gatiOf(id, xx[3], chart.planets[id].degree) };
  });
  // Two of these within a degree are at war; the one further north is held to win.
  const wars = sky.flatMap((a, i) =>
    sky.slice(i + 1).flatMap((b) => {
      const apart = Math.abs(mod(chart.planets[a.id].longitude - chart.planets[b.id].longitude + 180, 360) - 180);
      return apart <= 1 ? [{ apart, winner: (a.latitude > b.latitude ? a.id : b.id) as PlanetId, loser: (a.latitude > b.latitude ? b.id : a.id) as PlanetId }] : [];
    }),
  );
  return { gati: Object.fromEntries(sky.map((s) => [s.id, s.gati])) as Partial<Record<Graha, Gati>>, wars };
}
