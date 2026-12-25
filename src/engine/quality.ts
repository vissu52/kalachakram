import type { Span } from './daily';

// Traditional rules. A ghati is taken as 24 minutes; texts differ on some of the counts.
const GHATI = 24 * 60000;

/** Inauspicious yogas (0 = Vishkambha) and how much of each, from its start, is avoided. */
const BAD_YOGAS: Record<number, number | 'half' | 'all'> = {
  0: 3, 5: 6, 8: 5, 9: 6, 12: 9, 14: 3, 16: 'all', 18: 'half', 26: 'all',
};

/** Vishti (Bhadra), Shakuni, Chatushpada and Nagavam. */
const BAD_KARANAS = [6, 7, 8, 9];

export const goodYoga = (yoga: number) => !(yoga in BAD_YOGAS);
export const goodKarana = (karana: number) => !BAD_KARANAS.includes(karana);

/** The part of a yoga to be avoided, or nothing if the yoga is a good one. */
export function avoidedInYoga(yoga: number, { start, end }: Span): Span | undefined {
  const rule = BAD_YOGAS[yoga];
  if (rule === undefined) return undefined;
  if (rule === 'all') return { start, end };
  const length = rule === 'half' ? (end.getTime() - start.getTime()) / 2 : rule * GHATI;
  return { start, end: new Date(start.getTime() + length) };
}
