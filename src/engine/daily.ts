import { DateTime } from 'luxon';
import type SwissEph from 'swisseph-wasm';
import { describe as place, loadEphemeris, planetLongitude, planetPositions, type Position } from './chart';
import { limbs, panchanga, type Panchanga } from './panchanga';
import { suryaSiddhanta, type Method } from './siddhanta';
import { PLANET_IDS, type PlanetId } from './names';

export interface Place {
  name: string;
  latitude: number;
  longitude: number;
  timezone: string;
}

export type { Method };

export interface Span {
  start: Date;
  end: Date;
}

export interface DailyPanchangam extends Panchanga {
  /** The limbs running at sunrise, and when each one ends. */
  nakshatra: number;
  tithiEnds: Date;
  nakshatraEnds: Date;
  yogaStarts: Date;
  yogaEnds: Date;
  karanaEnds: Date;
  rahuKalam: Span;
  yamagandam: Span;
  gulikaKalam: Span;
  abhijit: Span;
}

// Which eighth of the daytime (0-7) each period takes, Sunday first.
const RAHU = [7, 1, 6, 4, 5, 3, 2];
const YAMA = [4, 3, 2, 1, 0, 6, 5];
const GULIKA = [6, 5, 4, 3, 2, 1, 0];

const mod = (x: number, n: number) => ((x % n) + n) % n;
const toDate = (jd: number) => new Date(Math.round((jd - 2440587.5) * 86400000));
const toJd = (date: Date) => date.getTime() / 86400000 + 2440587.5;

/** First moment after `from` at which the angle moves into its next division. */
function divisionEnd(from: number, span: number, angle: (jd: number) => number, step = 0.1): Date {
  const index = (t: number) => Math.floor(mod(angle(t), 360) / span);
  const first = index(from);
  let low = from;
  let high = from + step;
  while (index(high) === first) {
    low = high;
    high += step;
  }
  for (let i = 0; i < 25; i++) {
    const middle = (low + high) / 2;
    if (index(middle) === first) low = middle;
    else high = middle;
  }
  return toDate(high);
}

/** Rahu kalam, Yamagandam and Gulika kalam for a day running from `start` to `end`. */
export function kalams(vaaram: number, start: Date, end: Date): { rahuKalam: Span; yamagandam: Span; gulikaKalam: Span } {
  const eighth = (i: number): Span => ({
    start: new Date(start.getTime() + ((end.getTime() - start.getTime()) * i) / 8),
    end: new Date(start.getTime() + ((end.getTime() - start.getTime()) * (i + 1)) / 8),
  });
  return { rahuKalam: eighth(RAHU[vaaram]), yamagandam: eighth(YAMA[vaaram]), gulikaKalam: eighth(GULIKA[vaaram]) };
}

export async function dailyPanchangam(date: string, place: Place, method: Method = 'surya'): Promise<DailyPanchangam> {
  const midnight = DateTime.fromISO(date, { zone: place.timezone }).startOf('day');
  if (!midnight.isValid || midnight.year < 1800 || midnight.year > 2399) throw new Error('Check the date and time zone.');

  const swe: SwissEph = await loadEphemeris();
  swe.set_sid_mode(swe.SE_SIDM_LAHIRI, 0, 0);
  const flags = swe.SEFLG_SWIEPH | swe.SEFLG_SIDEREAL;
  const sun = (t: number) => (method === 'surya' ? suryaSiddhanta(t).sun : swe.calc_ut(t, swe.SE_SUN, flags)[0]);
  const moon = (t: number) => (method === 'surya' ? suryaSiddhanta(t).moon : swe.calc_ut(t, swe.SE_MOON, flags)[0]);

  const rise = swe.rise_trans(toJd(midnight.toJSDate()), swe.SE_SUN, '', swe.SEFLG_SWIEPH, swe.SE_CALC_RISE, [place.longitude, place.latitude, 0], 0, 0);
  if (!rise) throw new Error('Sunrise could not be calculated for this place.');
  const jd = rise[0] + 1 / 86400; // one second after sunrise

  const base = panchanga(swe, jd, place);
  const length = base.sunset.getTime() - base.sunrise.getTime();
  const part = (index: number, of: number): Span => ({
    start: new Date(base.sunrise.getTime() + (length * index) / of),
    end: new Date(base.sunrise.getTime() + (length * (index + 1)) / of),
  });

  // The yoga at sunrise began at the last change before it; none lasts as long as a day and a half.
  const yogaAngle = (t: number) => moon(t) + sun(t);
  let yogaStarts = divisionEnd(jd - 1.5, 360 / 27, yogaAngle);
  for (let next = divisionEnd(toJd(yogaStarts) + 0.01, 360 / 27, yogaAngle); toJd(next) <= jd; next = divisionEnd(toJd(yogaStarts) + 0.01, 360 / 27, yogaAngle)) {
    yogaStarts = next;
  }

  return {
    ...base,
    yogaStarts,
    ...limbs(sun(jd), moon(jd)),
    nakshatra: Math.floor(moon(jd) / (360 / 27)),
    tithiEnds: divisionEnd(jd, 12, (t) => moon(t) - sun(t)),
    nakshatraEnds: divisionEnd(jd, 360 / 27, moon),
    yogaEnds: divisionEnd(jd, 360 / 27, yogaAngle),
    karanaEnds: divisionEnd(jd, 6, (t) => moon(t) - sun(t)),
    ...kalams(base.vaaram, base.sunrise, base.sunset),
    abhijit: part(7, 15),
  };
}

export async function transits(at: Date, node: 'mean' | 'true', method: Method = 'surya'): Promise<Record<PlanetId, Position>> {
  const swe = await loadEphemeris();
  swe.set_sid_mode(swe.SE_SIDM_LAHIRI, 0, 0);
  const positions = planetPositions(swe, toJd(at), node);
  if (method === 'surya') {
    const { sun, moon } = suryaSiddhanta(toJd(at));
    positions.sun = place(sun);
    positions.moon = place(moon);
  }
  return positions;
}

export interface RasiChange {
  at: Date;
  rasi: number; // the rasi being entered
}

/**
 * The next time after `at` that each graha enters another rasi. A retrograde graha
 * (and Rahu/Ketu as a rule) enters the previous one.
 */
export async function nextRasiChanges(at: Date, node: 'mean' | 'true', method: Method = 'surya'): Promise<Record<PlanetId, RasiChange>> {
  const swe = await loadEphemeris();
  swe.set_sid_mode(swe.SE_SIDM_LAHIRI, 0, 0);
  const from = toJd(at);

  const changes = {} as Record<PlanetId, RasiChange>;
  for (const id of PLANET_IDS) {
    const longitude = (t: number) =>
      method === 'surya' && (id === 'sun' || id === 'moon') ? suryaSiddhanta(t)[id] : planetLongitude(swe, t, id, node);
    // Steps are far shorter than a stay in one rasi.
    const moment = divisionEnd(from, 30, longitude, id === 'moon' ? 0.25 : 1);
    changes[id] = { at: moment, rasi: Math.floor(mod(longitude(toJd(moment) + 1e-5), 360) / 30) };
  }
  return changes;
}

export interface LagnaEnd extends Span {
  rasi: number;
}

/**
 * The twelve lagnas of a day, beginning with the one rising at sunrise. The first
 * entry starts at sunrise, although that lagna began rising earlier.
 */
export async function lagnaEnds(date: string, place: Place): Promise<{ sunrise: Date; ends: LagnaEnd[] }> {
  const { sunrise } = await dailyPanchangam(date, place);
  const swe = await loadEphemeris();
  swe.set_sid_mode(swe.SE_SIDM_LAHIRI, 0, 0);
  const lagna = (t: number) => swe.houses_ex(t, swe.SEFLG_SIDEREAL, place.latitude, place.longitude, 'P').ascmc[0];

  const ends: LagnaEnd[] = [];
  let start = sunrise;
  for (let i = 0; i < 12; i++) {
    const from = toJd(start) + 1 / 86400;
    const rasi = Math.floor(mod(lagna(from), 360) / 30);
    // Steps of about three minutes, shorter than any lagna at ordinary latitudes.
    const end = divisionEnd(from, 30, lagna, 0.002);
    ends.push({ rasi, start, end });
    start = end;
  }
  return { sunrise, ends };
}
