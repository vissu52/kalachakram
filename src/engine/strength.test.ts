import { describe, expect, it } from 'vitest';
import { computeChart } from './chart';
import { periodAt, pratyantars } from './dasa';
import { bhinna, dignities, sarva } from './strength';

const birth = { name: '', date: '1990-06-15', time: '10:30', latitude: 17.385, longitude: 78.4867, timezone: 'Asia/Kolkata' };
const sum = (x: number[]) => x.reduce((a, b) => a + b, 0);

describe('ashtakavarga', () => {
  it('gives each graha its fixed total, 337 in all', async () => {
    const { lagna, planets } = await computeChart(birth);
    const ids = ['sun', 'moon', 'mars', 'mercury', 'jupiter', 'venus', 'saturn'] as const;
    expect(ids.map((id) => sum(bhinna(id, lagna, planets)))).toEqual([48, 49, 39, 54, 56, 52, 39]);
    expect(sum(sarva(lagna, planets))).toBe(337);
  });

  it('names exaltation and debilitation', async () => {
    const { lagna, planets } = await computeChart(birth);
    const sun = { ...planets, sun: { ...planets.sun, rasi: 6 } };
    expect(dignities('sun', lagna, sun)).toContain('debilitated');
    expect(dignities('rahu', lagna, planets)).toEqual([]);
  });
});

describe('pratyantar dasa', () => {
  it('divides an antardasa into nine parts that fill it', async () => {
    const { dasas } = await computeChart(birth);
    const at = new Date('2026-12-25T00:00:00Z');
    const maha = periodAt(dasas, at)!;
    const antar = periodAt(maha.antar, at)!;
    const parts = pratyantars(maha.lord, antar);
    expect(parts).toHaveLength(9);
    expect(parts[0].lord).toBe(antar.lord);
    expect(Math.abs(parts[8].end.getTime() - antar.end.getTime())).toBeLessThan(1000);
    expect(periodAt(parts, at)).toBeDefined();
  });
});
