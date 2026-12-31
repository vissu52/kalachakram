// Shadbala after Brihat Parashara Hora Shastra, ch. 27, in virupas (60 = 1 rupa).
// Simplified in three places: Cheshta bala uses the eight motions read from the daily
// speed, the lords of the year and month are the weekdays of the last Mesha and solar
// sankranti, and Yuddha bala (planetary war) is not applied.
import { DateTime } from 'luxon';
import { loadEphemeris, type BirthDetails, type Chart } from './chart';
import type { PlanetId } from './names';
import { RASI_LORDS } from './panchangaNames';
import { vargaSign, type Varga } from './varga';

export const SEVEN = ['sun', 'moon', 'mars', 'mercury', 'jupiter', 'venus', 'saturn'] as const;
export type Graha = (typeof SEVEN)[number];

export interface Shadbala {
  sthana: number;
  dig: number;
  kala: number;
  cheshta: number;
  naisargika: number;
  drik: number;
  total: number; // rupas
  required: number; // rupas
  ratio: number;
}

const mod = (x: number, n: number) => ((x % n) + n) % n;
/** Smaller angle between two longitudes, 0-180. */
const arc = (a: number, b: number) => Math.abs(mod(a - b + 180, 360) - 180);

const EXALTATION: Record<Graha, number> = { sun: 10, moon: 33, mars: 298, mercury: 165, jupiter: 95, venus: 357, saturn: 200 };
const NAISARGIKA: Record<Graha, number> = { sun: 60, moon: 51.43, mars: 17.14, mercury: 25.71, jupiter: 34.29, venus: 42.86, saturn: 8.57 };
const REQUIRED: Record<Graha, number> = { sun: 6.5, moon: 6, mars: 5, mercury: 7, jupiter: 6.5, venus: 5.5, saturn: 5 };
const MOOLATRIKONA: Record<Graha, [rasi: number, from: number, to: number]> = {
  sun: [4, 0, 20], moon: [1, 4, 30], mars: [0, 0, 12], mercury: [5, 16, 20], jupiter: [8, 0, 10], venus: [6, 0, 15], saturn: [10, 0, 20],
};
const FRIENDS: Record<Graha, [friends: Graha[], enemies: Graha[]]> = {
  sun: [['moon', 'mars', 'jupiter'], ['venus', 'saturn']],
  moon: [['sun', 'mercury'], []],
  mars: [['sun', 'moon', 'jupiter'], ['mercury']],
  mercury: [['sun', 'venus'], ['moon']],
  jupiter: [['sun', 'moon', 'mars'], ['mercury', 'venus']],
  venus: [['mercury', 'saturn'], ['sun', 'moon']],
  saturn: [['mercury', 'venus'], ['sun', 'moon', 'mars']],
};

/** Parashara's trimsamsa: unequal parts given to five grahas. */
function trimsamsa(longitude: number): number {
  const sign = Math.floor(longitude / 30);
  const degree = longitude % 30;
  const parts: [number, number][] = sign % 2 === 0 ? [[5, 0], [10, 10], [18, 8], [25, 2], [30, 6]] : [[5, 1], [12, 5], [20, 11], [25, 9], [30, 7]];
  return parts.find(([end]) => degree < end)![1];
}

/** Sphuta drishti: the strength of the aspect of a graha on a point `angle` degrees ahead. */
export function aspectStrength(from: Graha, angle: number): number {
  const a = mod(angle, 360);
  let v = 0;
  if (a >= 30 && a < 60) v = (a - 30) / 2;
  else if (a >= 60 && a < 90) v = a - 60 + 15;
  else if (a >= 90 && a < 120) v = (120 - a) / 2 + 30;
  else if (a >= 120 && a < 150) v = 150 - a;
  else if (a >= 150 && a < 180) v = (a - 150) * 2;
  else if (a >= 180 && a < 300) v = (300 - a) / 2;
  const house = Math.floor(a / 30);
  if (from === 'saturn' && (house === 2 || house === 9)) v += 45;
  if (from === 'mars' && (house === 3 || house === 7)) v += 15;
  if (from === 'jupiter' && (house === 4 || house === 8)) v += 30;
  return v;
}

export async function shadbala(chart: Chart, birth: BirthDetails): Promise<Record<Graha, Shadbala>> {
  const swe = await loadEphemeris();
  swe.set_sid_mode(swe.SE_SIDM_LAHIRI, 0, 0);
  const jd = chart.utc.getTime() / 86400000 + 2440587.5;
  const body = { sun: swe.SE_SUN, moon: swe.SE_MOON, mars: swe.SE_MARS, mercury: swe.SE_MERCURY, jupiter: swe.SE_JUPITER, venus: swe.SE_VENUS, saturn: swe.SE_SATURN };
  const { ascmc } = swe.houses_ex(jd, swe.SEFLG_SIDEREAL, birth.latitude, birth.longitude, 'P');
  const [ascendant, midheaven] = [ascmc[0], ascmc[1]];

  const at = chart.planets;
  const { sunrise, sunset, vaaram } = chart.panchanga;
  const time = chart.utc.getTime();
  const day = time >= sunrise.getTime() && time < sunset.getTime();
  const noon = (sunrise.getTime() + sunset.getTime()) / 2;
  // 1 at local noon, 0 at midnight.
  const towardsNoon = 1 - Math.abs(mod((time - noon) / 3600000 + 12, 24) - 12) / 12;

  // Lords of the day, hour, month and year.
  const HORA_ORDER: Graha[] = ['sun', 'venus', 'mercury', 'moon', 'saturn', 'jupiter', 'mars'];
  const dayLord = SEVEN[vaaram];
  const horaLord = HORA_ORDER[mod(HORA_ORDER.indexOf(dayLord) + Math.floor((time - sunrise.getTime()) / 3600000), 7)];
  const flags = swe.SEFLG_SWIEPH | swe.SEFLG_SIDEREAL;
  const sunAt = (t: number) => swe.calc_ut(t, swe.SE_SUN, flags)[0];
  const sankrantiLord = (sign: number) => {
    let t = jd;
    while (Math.floor(sunAt(t - 1) / 30) === sign || (Math.floor(sunAt(t) / 30) !== sign && t > jd - 370)) t -= 1;
    return SEVEN[DateTime.fromMillis((t - 2440587.5) * 86400000, { zone: birth.timezone }).weekday % 7];
  };
  const monthLord = sankrantiLord(Math.floor(sunAt(jd) / 30));
  const yearLord = sankrantiLord(0);

  // Third of the day or night, and whose it is.
  const nightStart = day ? 0 : time >= sunset.getTime() ? sunset.getTime() : sunset.getTime() - 86400000;
  const nightLength = 86400000 - (sunset.getTime() - sunrise.getTime());
  const third = Math.min(2, Math.max(0, Math.floor(day ? (3 * (time - sunrise.getTime())) / (sunset.getTime() - sunrise.getTime()) : (3 * (time - nightStart)) / nightLength)));
  const thirdLord: Graha = (day ? (['mercury', 'sun', 'saturn'] as const) : (['moon', 'venus', 'mars'] as const))[third];

  // Temporal friends stand 2, 3, 4, 10, 11 or 12 rasis away.
  const relation = (of: Graha, to: Graha) => {
    const natural = FRIENDS[of][0].includes(to) ? 1 : FRIENDS[of][1].includes(to) ? -1 : 0;
    const temporal = [1, 2, 3, 9, 10, 11].includes(mod(at[to].rasi - at[of].rasi, 12)) ? 1 : -1;
    return natural + temporal; // -2 great enemy ... 2 great friend
  };
  const BY_RELATION = [1.875, 3.75, 7.5, 15, 22.5];
  const elongation = mod(at.moon.longitude - at.sun.longitude, 360);
  const paksha = (elongation > 180 ? 360 - elongation : elongation) / 3;
  const benefic = (id: Graha) => ['moon', 'mercury', 'jupiter', 'venus'].includes(id);
  const MEAN_SPEED: Record<Graha, number> = { sun: 0.986, moon: 13.18, mars: 0.524, mercury: 0.986, jupiter: 0.083, venus: 0.986, saturn: 0.033 };

  const result = {} as Record<Graha, Shadbala>;
  for (const id of SEVEN) {
    const { longitude, rasi, degree } = at[id];

    const uchcha = arc(longitude, mod(EXALTATION[id] + 180, 360)) / 3;
    const saptavarga = ([1, 2, 3, 7, 9, 12, 30] as const).reduce((sum, n) => {
      const sign = n === 30 ? trimsamsa(longitude) : vargaSign(longitude, n as Varga);
      const [mtRasi, from, to] = MOOLATRIKONA[id];
      if (n === 1 && sign === mtRasi && degree >= from && degree < to) return sum + 45;
      const lord = RASI_LORDS[sign] as Graha;
      return sum + (lord === id ? 30 : BY_RELATION[relation(id, lord) + 2]);
    }, 0);
    const female = id === 'moon' || id === 'venus';
    const ojayugma = [rasi, at[id].navamsa].reduce((sum, s) => sum + ((s % 2 === 1) === female ? 15 : 0), 0);
    const kendradi = [60, 30, 15][mod(rasi - chart.lagna.rasi, 12) % 3];
    const wanted = id === 'sun' || id === 'mars' || id === 'jupiter' ? 0 : female ? 2 : 1;
    const drekkana = Math.floor(degree / 10) === wanted ? 15 : 0;
    const sthana = uchcha + saptavarga + ojayugma + kendradi + drekkana;

    // The point where each graha has no directional strength.
    const weakest = {
      jupiter: ascendant + 180, mercury: ascendant + 180, sun: midheaven + 180, mars: midheaven + 180,
      moon: midheaven, venus: midheaven, saturn: ascendant,
    }[id];
    const dig = arc(longitude, weakest) / 3;

    const declination = swe.calc_ut(jd, body[id], swe.SEFLG_SWIEPH | swe.SEFLG_EQUATORIAL)[1];
    const north = id === 'mercury' ? Math.abs(declination) : id === 'moon' || id === 'saturn' ? -declination : declination;
    const ayana = Math.max(0, Math.min(60, ((23.45 + north) / 46.9) * 60));
    const nathonnata = id === 'mercury' ? 60 : 60 * (id === 'sun' || id === 'jupiter' || id === 'venus' ? towardsNoon : 1 - towardsNoon);
    const phase = (benefic(id) ? paksha : 60 - paksha) * (id === 'moon' ? 2 : 1);
    const lords =
      (id === yearLord ? 15 : 0) + (id === monthLord ? 30 : 0) + (id === dayLord ? 45 : 0) + (id === horaLord ? 60 : 0);
    const thirds = id === thirdLord || id === 'jupiter' ? 60 : 0;
    const kala = nathonnata + phase + thirds + lords + ayana * (id === 'sun' ? 2 : 1);

    let cheshta: number;
    if (id === 'sun') cheshta = ayana;
    else if (id === 'moon') cheshta = paksha;
    else {
      const speed = swe.calc_ut(jd, body[id], flags | swe.SEFLG_SPEED)[3];
      const pace = speed / MEAN_SPEED[id];
      cheshta =
        Math.abs(pace) < 0.1 ? 15 // vikala, standing
        : pace < 0 ? (degree < 1 ? 30 : 60) // anuvakra, vakra
        : pace < 0.5 ? 15 // mandatara
        : pace < 0.9 ? 30 // manda
        : pace <= 1.1 ? 7.5 // sama
        : pace <= 1.5 ? 45 // chara
        : 30; // atichara
    }

    const drik = SEVEN.filter((other) => other !== id).reduce(
      (sum, other) => sum + (benefic(other) ? 1 : -1) * aspectStrength(other, longitude - at[other].longitude),
      0,
    ) / 4;

    const naisargika = NAISARGIKA[id];
    const total = (sthana + dig + kala + cheshta + naisargika + drik) / 60;
    result[id] = { sthana, dig, kala, cheshta, naisargika, drik, total, required: REQUIRED[id], ratio: total / REQUIRED[id] };
  }
  return result;
}

export const isGraha = (id: PlanetId): id is Graha => (SEVEN as readonly string[]).includes(id);
