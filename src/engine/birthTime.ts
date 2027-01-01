import { loadEphemeris, type BirthDetails, type Chart } from './chart';
import type { Method } from './daily';
import { suryaSiddhanta } from './siddhanta';

export type Point = 'lagna' | 'navamsa' | 'pada';

export interface Change {
  minutes: number; // how far from the given time
  to: number; // the rasi, or the nakshatra-padam counted from Ashwini 1, on the other side
}

/** How many minutes earlier or later the Lagna, Navamsa Lagna or Moon's padam would change. */
export async function birthTimeMargins(chart: Pick<Chart, 'utc'>, birth: BirthDetails, method: Method) {
  const swe = await loadEphemeris();
  swe.set_sid_mode(swe.SE_SIDM_LAHIRI, 0, 0);
  const jd = chart.utc.getTime() / 86400000 + 2440587.5;
  const flags = swe.SEFLG_SWIEPH | swe.SEFLG_SIDEREAL;
  const lagna = (t: number) => swe.houses_ex(t, swe.SEFLG_SIDEREAL, birth.latitude, birth.longitude, 'P').ascmc[0];
  const moon = (t: number) => (method === 'surya' ? suryaSiddhanta(t).moon : swe.calc_ut(t, swe.SE_MOON, flags)[0]);
  const value: Record<Point, (t: number) => number> = {
    lagna: (t) => Math.floor(lagna(t) / 30),
    navamsa: (t) => Math.floor((lagna(t) * 9) / 30) % 12,
    pada: (t) => Math.floor(moon(t) / (360 / 108)),
  };

  return (Object.keys(value) as Point[]).map((point) => {
    const now = value[point](jd);
    const find = (direction: -1 | 1): Change | undefined => {
      for (let minutes = 1; minutes <= 480; minutes++) {
        const there = value[point](jd + (direction * minutes) / 1440);
        if (there !== now) return { minutes, to: there };
      }
      return undefined;
    };
    return { point, now, before: find(-1), after: find(1) };
  });
}
