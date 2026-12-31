import { describe, expect, it } from 'vitest';
import { describe as position } from './chart';
import { divisionSign, judge } from './life';
import { PLANET_IDS, type PlanetId } from './names';
import { vargaSign } from './varga';

describe('life areas', () => {
  const chart = (rasis: Partial<Record<PlanetId, number>>) => ({
    lagna: position(0),
    planets: Object.fromEntries(PLANET_IDS.map((id) => [id, position((rasis[id] ?? 2) * 30 + 15)])) as Record<PlanetId, ReturnType<typeof position>>,
  });

  it('matches the divisional charts already shown', () => {
    for (let lon = 0.5; lon < 360; lon += 1.7) {
      for (const n of [7, 9, 10] as const) expect(divisionSign(lon, n)).toBe(vargaSign(lon, n));
    }
    expect([divisionSign(0.1, 24), divisionSign(30.1, 24)]).toEqual([4, 3]);
  });

  it('judges a house from its lord, karaka and the grahas on it', () => {
    // Mesha Lagna: Saturn rules the 10th (Makara). In Tula it is exalted, in a kendra.
    const good = judge(chart({ saturn: 6, jupiter: 9 }), 'career', { strength: { saturn: 1.3, sun: 1.3, mercury: 1.3 } });
    expect(good.verdict).toBe('strong');
    expect(good.factors).toContainEqual({ kind: 'dignity', planet: 'saturn', dignity: 'exalted', good: true });
    // Debilitated Saturn in Mesha is cancelled or not, but in the 8th it hinders.
    const bad = judge(chart({ saturn: 7, rahu: 9, mars: 3, sun: 7, mercury: 7 }), 'career');
    expect(bad.factors).toContainEqual({ kind: 'lordPlace', house: 10, lord: 'saturn', at: 8, good: false });
    expect(bad.score).toBeLessThan(good.score);
  });
});
