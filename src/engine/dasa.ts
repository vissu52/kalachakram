import type { PlanetId } from './names';

/** Vimshottari order, starting from the lord of Ashwini. Years total 120. */
export const DASA_ORDER: ReadonlyArray<readonly [PlanetId, number]> = [
  ['ketu', 7], ['venus', 20], ['sun', 6], ['moon', 10], ['mars', 7],
  ['rahu', 18], ['jupiter', 16], ['saturn', 19], ['mercury', 17],
];

const YEAR_MS = 365.25 * 24 * 60 * 60 * 1000;
const NAKSHATRA_SPAN = 360 / 27;

export interface Period {
  lord: PlanetId;
  start: Date;
  end: Date;
}
export interface MahaDasa extends Period {
  antar: Period[];
}

/**
 * Mahadasas and antardasas from the Moon's sidereal longitude at birth.
 * Periods that ended before birth are dropped; the running one starts at birth.
 */
export function vimshottari(moonLongitude: number, birth: Date): MahaDasa[] {
  const position = moonLongitude / NAKSHATRA_SPAN;
  const first = Math.floor(position) % 9;
  const elapsed = position - Math.floor(position);
  const birthMs = birth.getTime();
  let start = birthMs - elapsed * DASA_ORDER[first][1] * YEAR_MS;

  const result: MahaDasa[] = [];
  for (let i = 0; i < 9; i++) {
    const index = (first + i) % 9;
    const [lord, years] = DASA_ORDER[index];
    const end = start + years * YEAR_MS;

    let antarStart = start;
    const antar: Period[] = [];
    for (let j = 0; j < 9; j++) {
      const [antarLord, antarYears] = DASA_ORDER[(index + j) % 9];
      const antarEnd = antarStart + ((years * antarYears) / 120) * YEAR_MS;
      if (antarEnd > birthMs) {
        antar.push({ lord: antarLord, start: new Date(Math.max(antarStart, birthMs)), end: new Date(antarEnd) });
      }
      antarStart = antarEnd;
    }

    result.push({ lord, start: new Date(Math.max(start, birthMs)), end: new Date(end), antar });
    start = end;
  }
  return result;
}

export function periodAt<T extends Period>(periods: T[], at: Date): T | undefined {
  return periods.find((p) => at >= p.start && at < p.end);
}

/** The nine pratyantar dasas of an antardasa, starting with its own lord. */
export function pratyantars(maha: PlanetId, antar: Period): Period[] {
  const from = DASA_ORDER.findIndex(([lord]) => lord === antar.lord);
  const years = (lord: PlanetId) => DASA_ORDER.find(([l]) => l === lord)![1];
  const length = ((years(maha) * years(antar.lord)) / 120) * YEAR_MS;
  // Counted back from the end, since an antardasa running at birth is listed from the birth.
  let start = antar.end.getTime() - length;
  return Array.from({ length: 9 }, (_, i) => {
    const [lord, own] = DASA_ORDER[(from + i) % 9];
    const end = start + (length * own) / 120;
    const period = { lord, start: new Date(start), end: new Date(end) };
    start = end;
    return period;
  });
}
