import { describe, expect, it } from 'vitest';
import { KOOTA_IDS, KOOTAS, match, rasiOf } from './matching';

const all = Array.from({ length: 108 }, (_, i) => ({ star: Math.floor(i / 4), pada: (i % 4) + 1 }));

describe('ashtakoota matching', () => {
  it('adds up to 36 and keeps every koota within its maximum', () => {
    expect(KOOTA_IDS.reduce((sum, k) => sum + KOOTAS[k].max, 0)).toBe(36);
    for (const bride of all) {
      for (const groom of all) {
        const { points } = match(bride, groom);
        for (const k of KOOTA_IDS) {
          expect(points[k]).toBeGreaterThanOrEqual(0);
          expect(points[k]).toBeLessThanOrEqual(KOOTAS[k].max);
        }
      }
    }
  });

  it('takes the rasi from the star and padam', () => {
    expect(rasiOf({ star: 0, pada: 1 })).toBe(0);
    expect(rasiOf({ star: 2, pada: 2 })).toBe(1); // Krittika 2 is in Vrishabha
    expect(rasiOf({ star: 26, pada: 4 })).toBe(11);
  });

  it('scores the same star and padam as 28, losing only Nadi', () => {
    for (const p of all) expect(match(p, p)).toMatchObject({ total: 28, points: { nadi: 0 } });
  });
});
