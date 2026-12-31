import type { Chart } from './chart';
import { PLANET_IDS, type PlanetId } from './names';
import { RASI_LORDS } from './panchangaNames';

// The seven grahas that own a rasi; Rahu and Ketu are left out of these rules.
const SEVEN = ['sun', 'moon', 'mars', 'mercury', 'jupiter', 'venus', 'saturn'] as const;
type Graha = (typeof SEVEN)[number];

const EXALTED: Record<Graha, number> = { sun: 0, moon: 1, mars: 9, mercury: 5, jupiter: 3, venus: 11, saturn: 6 };

// Degrees from the Sun within which a graha is combust: [direct, retrograde].
const COMBUST: [Graha, number, number][] = [
  ['moon', 12, 12], ['mars', 17, 17], ['mercury', 14, 12], ['jupiter', 11, 11], ['venus', 10, 8], ['saturn', 15, 15],
];

/** Each graha near enough to the Sun to be combust, with its distance and the limit in degrees. */
export function combustion({ planets }: Pick<Chart, 'planets'>) {
  return COMBUST.map(([planet, direct, retro]) => ({
    planet,
    apart: Math.abs(((planets[planet].longitude - planets.sun.longitude + 540) % 360) - 180),
    limit: planets[planet].retrograde ? retro : direct,
  })).filter((c) => c.apart <= c.limit);
}

/** Owner of the given house (1-12), counted by whole signs from the Lagna. */
const lordOf = (lagna: number, house: number) => RASI_LORDS[(lagna + house - 1) % 12];
const lordsOf = (lagna: number, houses: number[]) => [...new Set(houses.map((h) => lordOf(lagna, h)))];

/** Facts that follow from the Lagna alone (Parashari rules). */
export function lagnaHighlights(lagna: number) {
  const kendra = lordsOf(lagna, [4, 7, 10]);
  const trikona = lordsOf(lagna, [5, 9]);
  const badhakaHouse = [11, 9, 7][lagna % 3]; // movable, fixed, dual Lagna
  return {
    lagnaLord: lordOf(lagna, 1),
    yogakaraka: kendra.filter((p) => trikona.includes(p)),
    trikonaLords: lordsOf(lagna, [1, 5, 9]),
    dusthanaLords: lordsOf(lagna, [6, 8, 12]),
    marakaLords: lordsOf(lagna, [2, 7]),
    badhakaHouse,
    badhakaLord: lordOf(lagna, badhakaHouse),
  };
}

export function chartHighlights({ lagna, planets }: Pick<Chart, 'lagna' | 'planets'>) {
  const vargottama: (PlanetId | 'lagna')[] = PLANET_IDS.filter((id) => planets[id].rasi === planets[id].navamsa);
  if (lagna.rasi === lagna.navamsa) vargottama.unshift('lagna');

  return {
    ...lagnaHighlights(lagna.rasi),
    atmakaraka: SEVEN.reduce<Graha>((best, p) => (planets[p].degree > planets[best].degree ? p : best), 'sun'),
    exalted: SEVEN.filter((p) => planets[p].rasi === EXALTED[p]),
    debilitated: SEVEN.filter((p) => planets[p].rasi === (EXALTED[p] + 6) % 12),
    ownSign: SEVEN.filter((p) => RASI_LORDS[planets[p].rasi] === p),
    combust: combustion({ planets }).map((c) => c.planet),
    // Rahu and Ketu always move backwards, so they are not listed.
    retrograde: SEVEN.filter((p) => planets[p].retrograde),
    vargottama,
  };
}

/** The South Indian list, with the 1st house added. */
const KUJA_HOUSES = [1, 2, 4, 7, 8, 12];

/** Kuja dosha and Gajakesari yoga. Cancellations of the dosha are not applied. */
export function doshaYoga({ lagna, planets }: Pick<Chart, 'lagna' | 'planets'>) {
  const houseFrom = (rasi: number, from: number) => ((rasi - from + 12) % 12) + 1;
  const kuja = (from: number) => {
    const house = houseFrom(planets.mars.rasi, from);
    return { house, dosha: KUJA_HOUSES.includes(house) };
  };
  const { combust, debilitated } = chartHighlights({ lagna, planets });
  const present = [1, 4, 7, 10].includes(houseFrom(planets.jupiter.rasi, planets.moon.rasi));

  return {
    kuja: { lagna: kuja(lagna.rasi), moon: kuja(planets.moon.rasi), venus: kuja(planets.venus.rasi) },
    gajakesari: { present, weak: present && (combust.includes('jupiter') || debilitated.includes('jupiter')) },
  };
}

/**
 * The lagna and grahas in Gandanta: within one padam (3°20′) either side of the
 * junction of a water and a fire rasi. `apart` is the distance from the junction.
 */
export function gandantaGrahas({ lagna, planets }: Pick<Chart, 'lagna' | 'planets'>) {
  return (['lagna', ...PLANET_IDS] as const).flatMap((id) => {
    const longitude = (id === 'lagna' ? lagna : planets[id]).longitude;
    const past = longitude % 120;
    const apart = Math.min(past, 120 - past);
    return apart < 10 / 3 ? [{ id, apart, rasi: Math.floor(longitude / 30) }] : [];
  });
}

export type BhangaRule = 'signLord' | 'exaltLord' | 'exaltedThere' | 'aspect' | 'navamsa';

/** Whole-sign aspects, counted from the aspecting graha. All aspect the 7th. */
const SPECIAL_ASPECTS: Partial<Record<Graha, number[]>> = { mars: [4, 8], jupiter: [5, 9], saturn: [3, 10] };

/**
 * Neecha Bhanga Raja Yoga: each debilitated graha with the cancellation conditions it meets.
 * A graha cannot cancel its own debilitation.
 */
export function neechaBhanga({ lagna, planets }: Pick<Chart, 'lagna' | 'planets'>) {
  const houseFrom = (rasi: number, from: number) => ((rasi - from + 12) % 12) + 1;
  const inKendra = (p: Graha) => [lagna.rasi, planets.moon.rasi].some((from) => [1, 4, 7, 10].includes(houseFrom(planets[p].rasi, from)));

  return SEVEN.filter((p) => planets[p].rasi === (EXALTED[p] + 6) % 12).map((planet) => {
    const rasi = planets[planet].rasi;
    const signLord = RASI_LORDS[rasi] as Graha;
    const exaltLord = RASI_LORDS[EXALTED[planet]] as Graha;
    const exaltedThere = SEVEN.find((p) => EXALTED[p] === rasi);
    const reach = houseFrom(rasi, planets[signLord].rasi);

    const checks: [BhangaRule, Graha | undefined, boolean][] = [
      ['signLord', signLord, signLord !== planet && inKendra(signLord)],
      ['exaltLord', exaltLord, exaltLord !== planet && inKendra(exaltLord)],
      ['exaltedThere', exaltedThere, !!exaltedThere && inKendra(exaltedThere)],
      ['aspect', signLord, reach === 1 || reach === 7 || !!SPECIAL_ASPECTS[signLord]?.includes(reach)],
      ['navamsa', planet, planets[planet].navamsa === EXALTED[planet]],
    ];
    return { planet, met: checks.filter(([, , ok]) => ok).map(([rule, by]) => ({ rule, by: by! })) };
  });
}
