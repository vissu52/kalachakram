import { loadEphemeris } from './chart';
import { dailyPanchangam, kalams, type Method, type Place, type Span } from './daily';
import { avoidedInYoga, goodKarana } from './quality';
import { suryaSiddhanta } from './siddhanta';
import { TARAS, taraBalam } from './tara';

const DAY = 86400000;
const mod = (x: number, n: number) => ((x % n) + n) % n;
const toDate = (jd: number) => new Date(Math.round((jd - 2440587.5) * DAY));
const toJd = (date: Date) => date.getTime() / DAY + 2440587.5;

// Ghatis (of the 60 a nakshatra is divided into) after which Varjyam and Amrita
// ghadiyalu begin; each lasts four. Ashwini first. Mula has two Varjyams.
const VARJYAM = [[50], [24], [30], [40], [14], [21], [30], [20], [32], [30], [20], [18], [21], [20], [14], [14], [10], [14], [20, 56], [24], [20], [10], [10], [18], [16], [24], [30]];
const AMRITA = [42, 48, 54, 52, 38, 35, 54, 44, 56, 54, 44, 42, 45, 44, 38, 38, 34, 38, 44, 48, 44, 34, 34, 42, 40, 48, 54];

// Which of the fifteen muhurtas of the day are Durmuhurtam, Sunday first (0 = first).
const DURMUHURTAM = [[13], [8, 11], [3], [7], [5, 11], [3, 8], [0, 1]];
const TUESDAY_NIGHT = 6;

export interface Indexed extends Span {
  index: number;
}

export interface MuhurtamDay {
  vaaram: number;
  sunrise: Date;
  sunset: Date;
  nextSunrise: Date;
  tithis: Indexed[]; // 0-29
  karanas: Indexed[]; // 0-10
  nakshatras: Indexed[];
  yogas: Indexed[];
  rasis: Indexed[]; // of the Moon
  varjyam: Span[];
  amrita: Span[];
  durmuhurtam: Span[];
}

const karanaOf = (half: number) => (half === 0 ? 10 : half >= 57 ? half - 50 : (half - 1) % 7);

/** Everything that changes between one sunrise and the next. */
export async function muhurtamDay(date: string, place: Place, method: Method = 'surya'): Promise<MuhurtamDay> {
  const next = new Date(Date.parse(`${date}T00:00:00Z`) + DAY).toISOString().slice(0, 10);
  const [today, tomorrow] = await Promise.all([dailyPanchangam(date, place, method), dailyPanchangam(next, place, method)]);
  const { vaaram, sunrise, sunset } = today;
  const nextSunrise = tomorrow.sunrise;

  const swe = await loadEphemeris();
  swe.set_sid_mode(swe.SE_SIDM_LAHIRI, 0, 0);
  const flags = swe.SEFLG_SWIEPH | swe.SEFLG_SIDEREAL;
  const at = (t: number) =>
    method === 'surya' ? suryaSiddhanta(t) : { sun: swe.calc_ut(t, swe.SE_SUN, flags)[0], moon: swe.calc_ut(t, swe.SE_MOON, flags)[0] };

  /** Stretches during which the angle stays in one division, covering the whole day. */
  const spans = (size: number, angle: (p: { sun: number; moon: number }) => number): Indexed[] => {
    const index = (t: number) => Math.floor(mod(angle(at(t)), 360) / size);
    const found: Indexed[] = [];
    // Starting early gives the true start of whatever is running at sunrise.
    let start = toJd(sunrise) - 1.5;
    let current = index(start);
    for (let t = start + 0.05; start < toJd(nextSunrise); t += 0.05) {
      if (index(t) === current) continue;
      let low = t - 0.05;
      let high = t;
      for (let i = 0; i < 22; i++) {
        const middle = (low + high) / 2;
        if (index(middle) === current) low = middle;
        else high = middle;
      }
      found.push({ index: current, start: toDate(start), end: toDate(high) });
      start = high;
      current = index(t);
    }
    return found.filter((s) => s.end > sunrise && s.start < nextSunrise);
  };

  const nakshatras = spans(360 / 27, (p) => p.moon);
  // A part of the nakshatra, counted in its own sixty ghatis.
  const ghatis = (n: Indexed, from: number): Span => {
    const ghati = (n.end.getTime() - n.start.getTime()) / 60;
    return { start: new Date(n.start.getTime() + ghati * from), end: new Date(n.start.getTime() + ghati * (from + 4)) };
  };
  const within = (s: Span) => s.end > sunrise && s.start < nextSunrise;

  const muhurta = (from: Date, to: Date, i: number): Span => {
    const length = (to.getTime() - from.getTime()) / 15;
    return { start: new Date(from.getTime() + length * i), end: new Date(from.getTime() + length * (i + 1)) };
  };
  const durmuhurtam = DURMUHURTAM[vaaram].map((i) => muhurta(sunrise, sunset, i));
  if (vaaram === 2) durmuhurtam.push(muhurta(sunset, nextSunrise, TUESDAY_NIGHT));

  return {
    vaaram,
    sunrise,
    sunset,
    nextSunrise,
    nakshatras,
    tithis: spans(12, (p) => p.moon - p.sun),
    karanas: spans(6, (p) => p.moon - p.sun).map((s) => ({ ...s, index: karanaOf(s.index) })),
    yogas: spans(360 / 27, (p) => p.moon + p.sun),
    rasis: spans(30, (p) => p.moon),
    varjyam: nakshatras.flatMap((n) => VARJYAM[n.index].map((g) => ghatis(n, g))).filter(within),
    amrita: nakshatras.map((n) => ghatis(n, AMRITA[n.index])).filter(within),
    durmuhurtam,
  };
}

/** The rules a time can break. */
export type Rule =
  | 'taraBad' | 'taraJanma' | 'durmuhurtam' | 'varjyam' | 'rahu' | 'yamagandam'
  | 'ashtama' | 'yoga' | 'karana' | 'gulika' | 'moonWeak' | 'moonMiddle' | 'vaaram';

// The family's order: Tarabalam comes first and outranks the tithi, so the tithi is
// only reported and never removes a time. Then the times nobody starts work in.
export const TARA_RULES: Rule[] = ['taraBad', 'taraJanma'];
export const TIME_RULES: Rule[] = ['durmuhurtam', 'varjyam', 'rahu', 'yamagandam'];
/** The other filters, applied one at a time in this order. */
export const ADVANCED_RULES: Rule[] = ['ashtama', 'yoga', 'karana', 'gulika', 'moonWeak', 'moonMiddle', 'vaaram'];

// Amavasya, Ashtami and the Rikta tithis (0 = Shukla Padyami).
const BAD_TITHIS = [3, 7, 8, 13, 18, 22, 23, 28, 29];
export const goodTithi = (tithi: number) => !BAD_TITHIS.includes(tithi);

export interface Person {
  star: number; // 0-26
  rasi: number; // 0-11
}

export interface Block extends Span {
  rule: Rule;
}

/** Every stretch of the day that breaks a rule. The personal rules need a person. */
export function blocks(day: MuhurtamDay, person?: Person): Block[] {
  const out: Block[] = [];
  const add = (rule: Rule, spans: Span[]) => spans.forEach(({ start, end }) => out.push({ rule, start, end }));

  const bad = kalams(day.vaaram, day.sunrise, day.sunset);
  add('rahu', [bad.rahuKalam]);
  add('yamagandam', [bad.yamagandam]);
  add('gulika', [bad.gulikaKalam]);
  add('durmuhurtam', day.durmuhurtam);
  add('varjyam', day.varjyam);

  const whole = { start: day.sunrise, end: day.nextSunrise };
  if (day.vaaram === 2 || day.vaaram === 6) add('vaaram', [whole]);
  add('karana', day.karanas.filter((s) => !goodKarana(s.index)));
  for (const y of day.yogas) {
    const avoid = avoidedInYoga(y.index, y);
    if (avoid) add('yoga', [avoid]);
  }
  if (!person) return out;
  for (const n of day.nakshatras) {
    const { result } = TARAS[taraBalam(person.star, n.index).tara];
    if (result !== 'good') add(result === 'bad' ? 'taraBad' : 'taraJanma', [n]);
  }
  for (const r of day.rasis) {
    const house = mod(r.index - person.rasi, 12) + 1;
    if (house === 8) add('ashtama', [r]);
    else if (house === 4 || house === 12) add('moonWeak', [r]);
    else if (house === 2 || house === 5 || house === 9) add('moonMiddle', [r]);
  }

  return out;
}

/** The eighth of the fifteen daytime muhurtas. */
export function abhijit({ sunrise, sunset }: Pick<MuhurtamDay, 'sunrise' | 'sunset'>): Span {
  const length = (sunset.getTime() - sunrise.getTime()) / 15;
  return { start: new Date(sunrise.getTime() + length * 7), end: new Date(sunrise.getTime() + length * 8) };
}

/** The stretches of `from`–`to` that break none of the rules. */
export function goodTimes(all: Block[], rules: Rule[], from: Date, to: Date): Span[] {
  const bad = all.filter((b) => rules.includes(b.rule)).sort((a, b) => a.start.getTime() - b.start.getTime());
  const out: Span[] = [];
  let free = from;
  const keep = (end: Date) => {
    // Anything shorter than five minutes is of no use.
    if (end.getTime() - free.getTime() >= 5 * 60000) out.push({ start: free, end });
  };
  for (const b of bad) {
    if (b.start >= to) break;
    if (b.start > free) keep(b.start);
    if (b.end > free) free = b.end;
  }
  if (free < to) keep(to);
  return out;
}

/** The parts of `times` that fall inside any of `others`. */
export function overlap(times: Span[], others: Span[]): Span[] {
  return times.flatMap((t) =>
    others
      .map((o) => ({ start: new Date(Math.max(t.start.getTime(), o.start.getTime())), end: new Date(Math.min(t.end.getTime(), o.end.getTime())) }))
      .filter((s) => s.end > s.start),
  );
}
