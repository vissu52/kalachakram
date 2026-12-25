import type SwissEph from 'swisseph-wasm';
import { DateTime } from 'luxon';

export interface Panchanga {
  samvatsara: number; // 0 = Prabhava
  ayanam: 0 | 1;
  ritu: number;
  masam: number; // 0 = Chaitra (amanta month)
  adhika: boolean;
  paksha: 0 | 1;
  tithi: number; // index into TITHIS
  vaaram: number; // 0 = Sunday; the day runs sunrise to sunrise
  yoga: number;
  karana: number;
  sunrise: Date;
  sunset: Date;
}

const mod = (x: number, n: number) => ((x % n) + n) % n;
const toDate = (jd: number) => new Date(Math.round((jd - 2440587.5) * 86400000));
const ELONGATION_PER_DAY = 12.1907;

/** The tithi, paksha, yoga and karana that follow from the two longitudes. */
export function limbs(sun: number, moon: number): Pick<Panchanga, 'paksha' | 'tithi' | 'yoga' | 'karana'> {
  const angle = mod(moon - sun, 360);
  const tithiNumber = Math.floor(angle / 12); // 0-29
  const half = Math.floor(angle / 6); // 0-59
  return {
    paksha: tithiNumber < 15 ? 0 : 1,
    tithi: tithiNumber === 29 ? 15 : tithiNumber === 14 ? 14 : tithiNumber % 15,
    yoga: Math.floor(mod(sun + moon, 360) / (360 / 27)),
    karana: half === 0 ? 10 : half >= 57 ? half - 50 : (half - 1) % 7,
  };
}

/** Expects the sidereal mode to be set already. */
export function panchanga(
  swe: SwissEph,
  jd: number,
  place: { latitude: number; longitude: number; timezone: string },
): Panchanga {
  const flags = swe.SEFLG_SWIEPH | swe.SEFLG_SIDEREAL;
  const sunAt = (t: number) => swe.calc_ut(t, swe.SE_SUN, flags)[0];
  const moonAt = (t: number) => swe.calc_ut(t, swe.SE_MOON, flags)[0];
  const elongation = (t: number) => mod(moonAt(t) - sunAt(t), 360);

  const newMoonNear = (guess: number) => {
    let t = guess;
    for (let i = 0; i < 10; i++) t -= (mod(elongation(t) + 180, 360) - 180) / ELONGATION_PER_DAY;
    return t;
  };

  const riseOrSet = (from: number, what: number) => {
    const r = swe.rise_trans(from, swe.SE_SUN, '', swe.SEFLG_SWIEPH, what, [place.longitude, place.latitude, 0], 0, 0);
    if (!r) throw new Error('Sunrise could not be calculated for this place.');
    return r[0];
  };

  // Last sunrise at or before the given moment.
  let sunrise = riseOrSet(jd - 2, swe.SE_CALC_RISE);
  for (let next = riseOrSet(sunrise + 0.01, swe.SE_CALC_RISE); next <= jd; next = riseOrSet(sunrise + 0.01, swe.SE_CALC_RISE)) {
    sunrise = next;
  }

  const sun = sunAt(jd);
  const angle = elongation(jd);

  const previous = newMoonNear(jd - angle / ELONGATION_PER_DAY);
  const next = newMoonNear(previous + 29.53);
  const signAtPrevious = Math.floor(sunAt(previous) / 30);
  const masam = (signAtPrevious + 1) % 12;

  const local = DateTime.fromJSDate(toDate(jd), { zone: place.timezone });
  // Months from Margashira onward seen in January-April belong to the year that began the previous Ugadi.
  const lunarYear = local.month <= 4 && masam >= 8 ? local.year - 1 : local.year;
  const sunSign = Math.floor(sun / 30);

  return {
    samvatsara: mod(lunarYear - 1987, 60),
    ayanam: sunSign >= 9 || sunSign <= 2 ? 0 : 1,
    ritu: Math.floor(masam / 2),
    masam,
    adhika: Math.floor(sunAt(next) / 30) === signAtPrevious,
    ...limbs(sun, moonAt(jd)),
    vaaram: DateTime.fromJSDate(toDate(sunrise), { zone: place.timezone }).weekday % 7,
    sunrise: toDate(sunrise),
    sunset: toDate(riseOrSet(sunrise, swe.SE_CALC_SET)),
  };
}
