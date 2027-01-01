import { loadEphemeris, planetLongitude, type Chart } from './chart';
import { periodAt, type MahaDasa } from './dasa';
import type { PlanetId } from './names';
import { RASI_LORDS } from './panchangaNames';
import { positivity } from './positivity';
import { sadeSatis } from './sadesati';

const DAY = 86400000;
export const YEAR = 365.25 * DAY;

export const AGE_GROUPS: [from: number, to: number][] = [[0, 12], [12, 24], [24, 36], [36, 48], [48, 60], [60, 84]];

export type Quality = 'good' | 'mixed' | 'care';

/** The houses a dasa lord stands in and rules, and how well it is placed to give its results. */
export function dasaLord(chart: Pick<Chart, 'lagna' | 'planets'>, lord: PlanetId, strength: Partial<Record<PlanetId, number>> = {}) {
  const houseOf = (rasi: number) => ((rasi - chart.lagna.rasi + 12) % 12) + 1;
  const at = houseOf(chart.planets[lord].rasi);
  const rules = RASI_LORDS.flatMap((l, r) => (l === lord ? [houseOf(r)] : [])).sort((a, b) => a - b);
  const all = positivity(chart);
  const node = lord === 'rahu' || lord === 'ketu';
  // Rahu and Ketu give the results of their rasi lord, and do well in the 3rd, 6th, 10th and 11th.
  const judged: PlanetId = node ? RASI_LORDS[chart.planets[lord].rasi] : lord;
  const placed = all.find((p) => p.planet === judged)!.score;
  const ratio = strength[judged];
  const score = node
    ? ([3, 6, 10, 11].includes(at) ? 3 : [8, 12].includes(at) ? -2 : 0) + Math.sign(placed) * 1
    : placed + (ratio === undefined ? 0 : ratio >= 1.25 ? 1 : ratio < 1 ? -1 : 0);
  const quality: Quality = score >= 3 ? 'good' : score <= -1 ? 'care' : 'mixed';
  return { at, rules, quality, dispositor: node ? judged : undefined };
}

/** The mahadasas running between two ages, cut to that span. */
export function dasasBetween(dasas: MahaDasa[], birth: Date, from: number, to: number) {
  const start = birth.getTime() + from * YEAR;
  const end = birth.getTime() + to * YEAR;
  return dasas
    .filter((d) => d.end.getTime() > start && d.start.getTime() < end)
    .map((d) => ({
      lord: d.lord, start: new Date(Math.max(start, d.start.getTime())), end: new Date(Math.min(end, d.end.getTime())),
      antar: d.antar.filter((a) => a.end.getTime() > start && a.start.getTime() < end),
    }));
}

/** Each time a slow graha comes back to the rasi it held at birth: the first day of each visit. */
async function returns(id: 'saturn' | 'rahu', rasi: number, birth: Date, node: 'mean' | 'true', years: number): Promise<Date[]> {
  const swe = await loadEphemeris();
  swe.set_sid_mode(swe.SE_SIDM_LAHIRI, 0, 0);
  const inRasi = (ms: number) => Math.floor(planetLongitude(swe, ms / DAY + 2440587.5, id, node) / 30) === rasi;
  const found: Date[] = [];
  let lastSeen = birth.getTime();
  for (let t = birth.getTime() + 10 * DAY; t <= birth.getTime() + years * YEAR; t += 10 * DAY) {
    if (!inRasi(t)) continue;
    // Away for over five years means a new round; a shorter gap is a step back and forth.
    if (t - lastSeen > 5 * YEAR) {
      let low = t - 10 * DAY;
      let high = t;
      while (high - low > DAY / 4) {
        const middle = (low + high) / 2;
        if (inRasi(middle)) high = middle;
        else low = middle;
      }
      found.push(new Date(high));
    }
    lastSeen = t;
  }
  return found;
}

export type TurningPoint = { date: Date; age: number } & (
  | { kind: 'dasa'; from: PlanetId; to: PlanetId }
  | { kind: 'sadeStart' | 'sadeEnd' | 'saturnReturn' | 'rahuReturn' }
);

/** Dated points of change from birth to the 84th year, oldest first. */
export async function turningPoints(chart: Pick<Chart, 'utc' | 'dasas' | 'planets'>, node: 'mean' | 'true'): Promise<TurningPoint[]> {
  const birth = chart.utc;
  const age = (d: Date) => Math.floor((d.getTime() - birth.getTime()) / YEAR);
  const within = (d: Date) => d > birth && age(d) < 84;
  const points: TurningPoint[] = [];

  chart.dasas.forEach((d, i) => {
    if (i > 0 && within(d.start)) points.push({ kind: 'dasa', from: chart.dasas[i - 1].lord, to: d.lord, date: d.start, age: age(d.start) });
  });
  const add = (kind: 'sadeStart' | 'sadeEnd' | 'saturnReturn' | 'rahuReturn', date: Date) => {
    if (within(date)) points.push({ kind, date, age: age(date) });
  };
  for (const s of await sadeSatis(chart.planets.moon.rasi, birth)) {
    add('sadeStart', s.start);
    add('sadeEnd', s.end);
  }
  for (const d of await returns('saturn', chart.planets.saturn.rasi, birth, node, 84)) add('saturnReturn', d);
  for (const d of await returns('rahu', chart.planets.rahu.rasi, birth, node, 84)) add('rahuReturn', d);
  return points.sort((a, b) => a.date.getTime() - b.date.getTime());
}

export { periodAt };
