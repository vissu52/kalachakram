import { loadEphemeris, planetLongitude, type Chart } from './chart';
import { aspectsOf } from './drishti';
import { RASI_LORDS } from './panchangaNames';

const DAY = 86400000;
const mod = (x: number, n: number) => ((x % n) + n) % n;

/**
 * Times when Saturn and Jupiter both touch a house or its lord, by standing there or looking at it.
 * Returns up to `count` spans that end after `from`.
 */
export async function doubleTransit(chart: Pick<Chart, 'lagna' | 'planets'>, house: number, from: Date, count = 3) {
  const swe = await loadEphemeris();
  swe.set_sid_mode(swe.SE_SIDM_LAHIRI, 0, 0);
  const sign = mod(chart.lagna.rasi + house - 1, 12);
  const targets = [sign, chart.planets[RASI_LORDS[sign]].rasi];
  const touches = (id: 'saturn' | 'jupiter', ms: number) => {
    const rasi = Math.floor(planetLongitude(swe, ms / DAY + 2440587.5, id, 'mean') / 30);
    return [1, ...aspectsOf(id)].some((n) => targets.includes(mod(rasi + n - 1, 12)));
  };

  const spans: { start: Date; end: Date }[] = [];
  let start: number | undefined;
  // Looks back a year so that a span already running is given its true start.
  for (let t = from.getTime() - 400 * DAY; spans.length < count && t < from.getTime() + 40 * 365 * DAY; t += 5 * DAY) {
    const both = touches('saturn', t) && touches('jupiter', t);
    if (both && start === undefined) start = t;
    if (!both && start !== undefined) {
      if (t > from.getTime() && t - start >= 30 * DAY) spans.push({ start: new Date(start), end: new Date(t) });
      start = undefined;
    }
  }
  return spans;
}
