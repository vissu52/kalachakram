import type { Chart } from './chart';
import { aspectsOf } from './drishti';
import { combustion, neechaBhanga } from './highlights';
import type { PlanetId } from './names';
import { RASI_LORDS } from './panchangaNames';
import { bhinna, exaltation, sarva } from './strength';

type Positions = Pick<Chart, 'lagna' | 'planets'>;

export interface Extra {
  gender?: 'male' | 'female';
  /** Shadbala of each graha as a share of what it needs; 1 is just enough. */
  strength?: Partial<Record<PlanetId, number>>;
}

export type Area = 'education' | 'career' | 'marriage' | 'children' | 'wealth' | 'health';
export type Verdict = 'strong' | 'mixed' | 'care';

/** The houses and karakas examined for each part of life, and the divisional chart that confirms it. */
export const AREAS: { area: Area; houses: number[]; karakas: PlanetId[]; varga?: 7 | 9 | 10 | 24; limits: [care: number, strong: number] }[] = [
  { area: 'education', houses: [4, 5], karakas: ['mercury', 'jupiter'], varga: 24, limits: [2, 8] },
  { area: 'career', houses: [10], karakas: ['saturn', 'sun', 'mercury'], varga: 10, limits: [1, 7] },
  { area: 'marriage', houses: [7], karakas: ['venus'], varga: 9, limits: [1, 5] },
  { area: 'children', houses: [5], karakas: ['jupiter'], varga: 7, limits: [1, 5] },
  { area: 'wealth', houses: [2, 11], karakas: ['jupiter'], limits: [2, 8] },
  { area: 'health', houses: [1], karakas: ['sun', 'moon'], limits: [2, 6] },
];

export type Dignity = 'exalted' | 'own' | 'debilitated' | 'bhanga' | 'combust';

export type Factor = { good: boolean | null } & (
  | { kind: 'lordPlace'; house: number; lord: PlanetId; at: number }
  | { kind: 'dignity'; planet: PlanetId; dignity: Dignity }
  | { kind: 'occupant' | 'aspect'; house: number; planet: PlanetId }
  | { kind: 'karaka'; planet: PlanetId; at: number }
  | { kind: 'varga'; planet: PlanetId; n: number; strong: boolean }
  | { kind: 'shadbala'; planet: PlanetId; ratio: number }
  | { kind: 'sarva'; house: number; points: number }
  | { kind: 'bhinna'; planet: PlanetId; points: number }
);

const BENEFICS: PlanetId[] = ['jupiter', 'venus', 'mercury', 'moon'];
const mod = (x: number, n: number) => ((x % n) + n) % n;

/** Sign in divisional chart Dn for the charts used here (Parashara). */
export function divisionSign(longitude: number, n: 7 | 9 | 10 | 24): number {
  const sign = Math.floor(longitude / 30);
  const part = Math.floor(((longitude % 30) * n) / 30);
  const odd = sign % 2 === 0; // Mesha, index 0, is the first odd sign
  if (n === 9) return Math.floor((longitude * 9) / 30) % 12;
  if (n === 7) return mod(sign + (odd ? 0 : 6) + part, 12);
  if (n === 10) return mod(sign + (odd ? 0 : 8) + part, 12);
  return mod((odd ? 4 : 3) + part, 12); // D24 counts from Simha or Karka
}

/** A house 'supports' in a kendra or trikona, the 2nd or 11th; 6, 8 and 12 hinder; the 3rd is neither. */
const placeGood = (house: number) => ([6, 8, 12].includes(house) ? false : house === 3 ? null : true);

/** Guru is also read for marriage in a woman's chart. */
export function karakasOf(area: Area, gender?: 'male' | 'female'): PlanetId[] {
  const { karakas } = AREAS.find((a) => a.area === area)!;
  return area === 'marriage' && gender === 'female' ? [...karakas, 'jupiter'] : karakas;
}

export function judge(chart: Positions, area: Area, extra: Extra = {}) {
  const { lagna, planets } = chart;
  const { houses, varga, limits } = AREAS.find((a) => a.area === area)!;
  const karakas = karakasOf(area, extra.gender);
  const totals = sarva(lagna, planets);
  const measured = new Set<PlanetId>();
  /** Shadbala, and the graha's own Ashtakavarga points where it stands. */
  const measure = (planet: PlanetId) => {
    if (planet === 'rahu' || planet === 'ketu' || measured.has(planet)) return;
    measured.add(planet);
    const ratio = extra.strength?.[planet];
    if (ratio !== undefined) factors.push({ kind: 'shadbala', planet, ratio, good: ratio >= 1.25 ? true : ratio < 1 ? false : null });
    const points = bhinna(planet, lagna, planets)[planets[planet].rasi];
    factors.push({ kind: 'bhinna', planet, points, good: points >= 5 ? true : points <= 3 ? false : null });
  };
  const houseOf = (rasi: number) => mod(rasi - lagna.rasi, 12) + 1;
  const rasiOf = (house: number) => mod(lagna.rasi + house - 1, 12);
  const combust = combustion(chart).map((c) => c.planet as PlanetId);
  const cancelled = neechaBhanga(chart).filter((b) => b.met.length).map((b) => b.planet as PlanetId);
  const factors: Factor[] = [];
  const graded = new Set<PlanetId>();

  const dignity = (planet: PlanetId) => {
    if (graded.has(planet)) return;
    graded.add(planet);
    const { rasi } = planets[planet];
    const ex = exaltation(planet, rasi);
    if (ex === 'exalted') factors.push({ kind: 'dignity', planet, dignity: 'exalted', good: true });
    else if (RASI_LORDS[rasi] === planet) factors.push({ kind: 'dignity', planet, dignity: 'own', good: true });
    else if (ex === 'debilitated') {
      const saved = cancelled.includes(planet);
      factors.push({ kind: 'dignity', planet, dignity: saved ? 'bhanga' : 'debilitated', good: saved ? null : false });
    }
    if (combust.includes(planet)) factors.push({ kind: 'dignity', planet, dignity: 'combust', good: false });
  };

  for (const house of houses) {
    const rasi = rasiOf(house);
    const lord = RASI_LORDS[rasi];
    const at = houseOf(planets[lord].rasi);
    factors.push({ kind: 'lordPlace', house, lord, at, good: placeGood(at) });
    dignity(lord);
    measure(lord);
    factors.push({ kind: 'sarva', house, points: totals[rasi], good: totals[rasi] >= 30 ? true : totals[rasi] <= 25 ? false : null });
    for (const [id, p] of Object.entries(planets) as [PlanetId, (typeof planets)['sun']][]) {
      // A graha in or looking at its own house protects it, whatever its nature.
      const good = BENEFICS.includes(id) || id === lord;
      if (p.rasi === rasi) factors.push({ kind: 'occupant', house, planet: id, good });
      // Aspects of Rahu and Ketu are disputed and left out.
      else if (id !== 'rahu' && id !== 'ketu' && aspectsOf(id).some((n) => mod(p.rasi + n - 1, 12) === rasi)) {
        factors.push({ kind: 'aspect', house, planet: id, good });
      }
    }
  }

  for (const planet of karakas) {
    const at = houseOf(planets[planet].rasi);
    factors.push({ kind: 'karaka', planet, at, good: placeGood(at) });
    dignity(planet);
    measure(planet);
  }

  if (varga) {
    const lord = RASI_LORDS[rasiOf(houses[houses.length - 1])];
    const sign = divisionSign(planets[lord].longitude, varga);
    const strong = exaltation(lord, sign) === 'exalted' || RASI_LORDS[sign] === lord;
    if (strong || exaltation(lord, sign) === 'debilitated') factors.push({ kind: 'varga', planet: lord, n: varga, strong, good: strong });
  }

  // The lord's place and dignity weigh double: they carry the house. The limits of each area are
  // set so that about a third of charts come out strong and a third need care.
  const score = factors.reduce((sum, f) => sum + (f.good === null ? 0 : (f.good ? 1 : -1) * (f.kind === 'lordPlace' || f.kind === 'dignity' ? 2 : 1)), 0);
  const verdict: Verdict = score >= limits[1] ? 'strong' : score <= limits[0] ? 'care' : 'mixed';
  const main = houses[0];
  const lord = RASI_LORDS[rasiOf(main)];
  return { area, houses, factors, score, verdict, lord, at: houseOf(planets[lord].rasi) };
}
