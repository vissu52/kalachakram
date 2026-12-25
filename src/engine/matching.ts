import type { Name, PlanetId } from './names';
import { NAKSHATRA_GANA, NAKSHATRA_YONI, nadiOf, RASI_LORDS } from './panchangaNames';

// Ashtakoota (36 points) as commonly tabulated. Tables differ in places, and no
// cancellation (parihara) rules are applied.

export interface Partner {
  star: number; // 0-26
  pada: number; // 1-4
}

export const rasiOf = ({ star, pada }: Partner) => Math.floor((star * 4 + pada - 1) / 9);
/** Degrees within the rasi at the middle of the padam. */
const degreeOf = ({ star, pada }: Partner) => (((star * 4 + pada - 1) % 9) + 0.5) * (30 / 9);

// Water signs rank highest, then fire, earth and air.
const VARNA = [3, 2, 1, 4, 3, 2, 1, 4, 3, 2, 1, 4];

/** 0 four-footed, 1 human, 2 water, 3 wild, 4 insect. */
function vashya(p: Partner): number {
  const rasi = rasiOf(p);
  if (rasi === 8) return degreeOf(p) < 15 ? 1 : 0;
  if (rasi === 9) return degreeOf(p) < 15 ? 0 : 2;
  return [0, 0, 1, 2, 3, 1, 1, 4, 1, 2, 1, 2][rasi];
}
const VASHYA = [
  [2, 1, 1, 1.5, 1],
  [1, 2, 1.5, 0, 1],
  [1, 1.5, 2, 1, 1],
  [0, 0, 0, 2, 0],
  [1, 1, 1, 0, 2],
];

// Rows and columns in the order of YONIS.
const YONI = [
  '42232221013321', '24332222312320', '23421213312031', '33242111122202', '22124212210211',
  '22212402213321', '22111042222212', '12312224303221', '03312223412221', '11121120141121',
  '32220323214221', '33022322212432', '22301212222342', '10121121111224',
];

// Natural friends and enemies of the sign lords.
const FRIENDS: Partial<Record<PlanetId, [friends: PlanetId[], enemies: PlanetId[]]>> = {
  sun: [['moon', 'mars', 'jupiter'], ['venus', 'saturn']],
  moon: [['sun', 'mercury'], []],
  mars: [['sun', 'moon', 'jupiter'], ['mercury']],
  mercury: [['sun', 'venus'], ['moon']],
  jupiter: [['sun', 'moon', 'mars'], ['mercury', 'venus']],
  venus: [['mercury', 'saturn'], ['sun', 'moon']],
  saturn: [['mercury', 'venus'], ['sun', 'moon', 'mars']],
};

function maitri(a: PlanetId, b: PlanetId): number {
  if (a === b) return 5;
  const view = (from: PlanetId, to: PlanetId) => (FRIENDS[from]![0].includes(to) ? 2 : FRIENDS[from]![1].includes(to) ? 0 : 1);
  // Indexed by the sum of the two views (enemy 0, neutral 1, friend 2), except friend with enemy.
  const [x, y] = [view(a, b), view(b, a)].sort();
  if (x === 0 && y === 2) return 1;
  return [0, 0.5, 3, 4, 5][x + y];
}

// Groom's gana by row, bride's by column: Deva, Manushya, Rakshasa.
const GANA = [
  [6, 6, 0],
  [5, 6, 0],
  [1, 0, 6],
];

export type KootaId = 'varna' | 'vashya' | 'tara' | 'yoni' | 'maitri' | 'gana' | 'bhakoot' | 'nadi';

export const KOOTAS: Record<KootaId, Name & { max: number }> = {
  varna: { en: 'Varna', te: 'వర్ణ కూటం', max: 1 },
  vashya: { en: 'Vashya', te: 'వశ్య కూటం', max: 2 },
  tara: { en: 'Tara', te: 'తారా కూటం', max: 3 },
  yoni: { en: 'Yoni', te: 'యోని కూటం', max: 4 },
  maitri: { en: 'Graha Maitri', te: 'గ్రహ మైత్రి', max: 5 },
  gana: { en: 'Gana', te: 'గణ కూటం', max: 6 },
  bhakoot: { en: 'Bhakoot (Rasi)', te: 'రాశి కూటం', max: 7 },
  nadi: { en: 'Nadi', te: 'నాడీ కూటం', max: 8 },
};
export const KOOTA_IDS = Object.keys(KOOTAS) as KootaId[];

export function match(bride: Partner, groom: Partner) {
  const [br, gr] = [rasiOf(bride), rasiOf(groom)];
  // Counting from one star to the other, the 3rd, 5th and 7th taras are unfavourable.
  const tara = (from: number, to: number) => ([3, 5, 7].includes((((to - from + 27) % 27) + 1) % 9) ? 0 : 1.5);
  const apart = ((gr - br + 12) % 12) + 1;

  const points: Record<KootaId, number> = {
    varna: VARNA[gr] >= VARNA[br] ? 1 : 0,
    vashya: VASHYA[vashya(bride)][vashya(groom)],
    tara: tara(bride.star, groom.star) + tara(groom.star, bride.star),
    yoni: Number(YONI[NAKSHATRA_YONI[bride.star]][NAKSHATRA_YONI[groom.star]]),
    maitri: maitri(RASI_LORDS[br], RASI_LORDS[gr]),
    gana: GANA[NAKSHATRA_GANA[groom.star]][NAKSHATRA_GANA[bride.star]],
    bhakoot: [2, 12, 5, 9, 6, 8].includes(apart) ? 0 : 7,
    nadi: nadiOf(bride.star) === nadiOf(groom.star) ? 0 : 8,
  };
  return { points, total: KOOTA_IDS.reduce((sum, k) => sum + points[k], 0) };
}
