import { loadEphemeris, planetLongitude } from './chart';

const DAY = 86400000;
const YEAR = 365.25 * DAY;
const toJd = (ms: number) => ms / DAY + 2440587.5;

/** 0: Saturn in the 12th from the Janma Rasi, 1: in the Janma Rasi, 2: in the 2nd. */
export type Phase = 0 | 1 | 2;

export interface Stay {
  phase: Phase;
  start: Date;
  end: Date;
}

/** One Sade Sati. Retrograde Saturn can leave and come back, so a phase may appear more than once. */
export interface SadeSati {
  start: Date;
  end: Date;
  stays: Stay[];
}

/** Every Sade Sati from birth through a hundred years of life, by Lahiri transit of Saturn. */
export async function sadeSatis(moonRasi: number, birth: Date): Promise<SadeSati[]> {
  const swe = await loadEphemeris();
  swe.set_sid_mode(swe.SE_SIDM_LAHIRI, 0, 0);
  const rasi = (ms: number) => Math.floor(planetLongitude(swe, toJd(ms), 'saturn', 'mean') / 30);

  const stays: { rasi: number; start: number; end: number }[] = [];
  // One already running at birth began less than eight years earlier; the last may end after the hundredth year.
  const from = birth.getTime() - 8 * YEAR;
  const to = birth.getTime() + 109 * YEAR;
  let current = { rasi: rasi(from), start: from, end: from };
  for (let t = from + 2 * DAY; t <= to; t += 2 * DAY) {
    const next = rasi(t);
    if (next === current.rasi) continue;
    let low = t - 2 * DAY;
    let high = t;
    while (high - low > 60000) {
      const middle = (low + high) / 2;
      if (rasi(middle) === current.rasi) low = middle;
      else high = middle;
    }
    stays.push({ ...current, end: high });
    current = { rasi: next, start: high, end: high };
  }

  const all: SadeSati[] = [];
  for (const stay of stays) {
    const phase = (stay.rasi - moonRasi + 13) % 12;
    if (phase > 2) continue;
    const found: Stay = { phase: phase as Phase, start: new Date(stay.start), end: new Date(stay.end) };
    const last = all[all.length - 1];
    // Saturn takes over twenty years to come round again; a short gap is a retrograde step out.
    if (last && stay.start - last.end.getTime() < 5 * YEAR) {
      last.stays.push(found);
      last.end = found.end;
    } else {
      all.push({ start: found.start, end: found.end, stays: [found] });
    }
  }
  return all.filter((s) => s.end > birth && s.start.getTime() < birth.getTime() + 100 * YEAR);
}
