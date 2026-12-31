import { describe, expect, it } from 'vitest';
import { sadeSatis } from './sadesati';

const month = (d: Date) => d.toISOString().slice(0, 7);

describe('Sade Sati', () => {
  it('gives the dates of the one now ending for Kumbha, with the retrograde return', async () => {
    const all = await sadeSatis(10, new Date('1990-04-14T05:00:00Z'));
    const now = all.find((s) => s.start.getUTCFullYear() === 2020)!;
    expect(month(now.start)).toBe('2020-01');
    expect(now.stays.map((s) => [s.phase, month(s.start)])).toContainEqual([1, '2023-01']);
    expect(now.stays.map((s) => [s.phase, month(s.start)])).toContainEqual([2, '2025-03']);
    // Saturn enters Mesha in June 2027 and steps back into Meena until February 2028.
    expect(now.stays.at(-1)!.phase).toBe(2);
    expect(month(now.end)).toBe('2028-02');
  });

  it('keeps one already running at birth, and finds them about thirty years apart', async () => {
    const birth = new Date('2023-06-01T00:00:00Z');
    const all = await sadeSatis(10, birth);
    expect(all[0].start < birth && all[0].end > birth).toBe(true);
    for (let i = 1; i < all.length; i++) {
      const years = (all[i].start.getTime() - all[i - 1].start.getTime()) / (365.25 * 86400000);
      expect(years).toBeGreaterThan(27);
      expect(years).toBeLessThan(32);
    }
  });
});
