import SwissEph from 'swisseph-wasm';
import { DateTime } from 'luxon';
import { vimshottari, type MahaDasa } from './dasa';
import { PLANET_IDS, type PlanetId } from './names';
import { limbs, panchanga, type Panchanga } from './panchanga';
import { suryaSiddhanta, type Method } from './siddhanta';

export interface BirthDetails {
  name: string;
  date: string; // YYYY-MM-DD, local
  time: string; // HH:mm, local
  latitude: number; // north positive
  longitude: number; // east positive
  timezone: string; // IANA name, e.g. Asia/Kolkata
  // These do not change the chart, only how it is read.
  gender?: 'male' | 'female';
  marital?: 'unmarried' | 'married';
  children?: 'none' | 'have';
  work?: 'student' | 'job' | 'business' | 'home' | 'retired';
  timeKnown?: 'exact' | 'approx';
}

export interface Position {
  longitude: number; // sidereal, 0-360
  rasi: number; // 0-11
  degree: number; // 0-30 within the rasi
  nakshatra: number; // 0-26
  pada: number; // 1-4
  navamsa: number; // 0-11
  retrograde: boolean;
}

export interface Chart {
  utc: Date;
  utcOffset: string;
  ayanamsa: number;
  lagna: Position;
  planets: Record<PlanetId, Position>;
  dasas: MahaDasa[];
  panchanga: Panchanga;
}

export function describe(longitude: number, retrograde = false): Position {
  const lon = ((longitude % 360) + 360) % 360;
  const span = 360 / 27;
  return {
    longitude: lon,
    rasi: Math.floor(lon / 30),
    degree: lon % 30,
    nakshatra: Math.floor(lon / span),
    pada: Math.floor((lon % span) / (span / 4)) + 1,
    navamsa: Math.floor((lon * 9) / 30) % 12,
    retrograde,
  };
}

let ready: Promise<SwissEph> | undefined;
export function loadEphemeris(): Promise<SwissEph> {
  ready ??= (async () => {
    const swe = new SwissEph();
    await swe.initSwissEph();
    return swe;
  })();
  return ready;
}

function bodyOf(swe: SwissEph, id: Exclude<PlanetId, 'ketu'>, node: 'mean' | 'true'): number {
  const bodies = {
    sun: swe.SE_SUN, moon: swe.SE_MOON, mars: swe.SE_MARS, mercury: swe.SE_MERCURY,
    jupiter: swe.SE_JUPITER, venus: swe.SE_VENUS, saturn: swe.SE_SATURN,
    rahu: node === 'true' ? swe.SE_TRUE_NODE : swe.SE_MEAN_NODE,
  };
  return bodies[id];
}

/** Sidereal longitude of one graha. Expects the sidereal mode to be set already. */
export function planetLongitude(swe: SwissEph, jd: number, id: PlanetId, node: 'mean' | 'true'): number {
  const xx = swe.calc_ut(jd, bodyOf(swe, id === 'ketu' ? 'rahu' : id, node), swe.SEFLG_SWIEPH | swe.SEFLG_SIDEREAL);
  return id === 'ketu' ? (xx[0] + 180) % 360 : xx[0];
}

/** Sidereal positions of the nine grahas. Expects the sidereal mode to be set already. */
export function planetPositions(swe: SwissEph, jd: number, node: 'mean' | 'true'): Record<PlanetId, Position> {
  const flags = swe.SEFLG_SWIEPH | swe.SEFLG_SIDEREAL | swe.SEFLG_SPEED;
  const planets = {} as Record<PlanetId, Position>;
  for (const id of PLANET_IDS) {
    if (id === 'ketu') continue;
    const xx = swe.calc_ut(jd, bodyOf(swe, id, node), flags);
    planets[id] = describe(xx[0], id !== 'rahu' && xx[3] < 0);
  }
  planets.ketu = describe(planets.rahu.longitude + 180);
  return planets;
}

export async function computeChart(birth: BirthDetails, node: 'mean' | 'true' = 'mean', method: Method = 'surya'): Promise<Chart> {
  const local = DateTime.fromISO(`${birth.date}T${birth.time}`, { zone: birth.timezone });
  if (!local.isValid) throw new Error('Check the date, time and time zone.');
  if (local.year < 1800 || local.year > 2399) throw new Error('Year must be between 1800 and 2399.');
  if (!(Math.abs(birth.latitude) <= 66) || !(Math.abs(birth.longitude) <= 180)) {
    throw new Error('Latitude must be within ±66 and longitude within ±180.');
  }

  const swe = await loadEphemeris();
  const u = local.toUTC();
  const jd = swe.julday(u.year, u.month, u.day, u.hour + u.minute / 60 + u.second / 3600);

  swe.set_sid_mode(swe.SE_SIDM_LAHIRI, 0, 0);
  const planets = planetPositions(swe, jd, node);
  let limbsAtBirth = panchanga(swe, jd, birth);
  if (method === 'surya') {
    const { sun, moon } = suryaSiddhanta(jd);
    planets.sun = describe(sun);
    planets.moon = describe(moon);
    limbsAtBirth = { ...limbsAtBirth, ...limbs(sun, moon) };
  }
  const { ascmc } = swe.houses_ex(jd, swe.SEFLG_SIDEREAL, birth.latitude, birth.longitude, 'P');

  const utc = u.toJSDate();
  return {
    utc,
    utcOffset: local.toFormat('ZZ'),
    ayanamsa: swe.get_ayanamsa_ut(jd),
    lagna: describe(ascmc[0]),
    planets,
    dasas: vimshottari(planets.moon.longitude, utc),
    panchanga: limbsAtBirth,
  };
}
