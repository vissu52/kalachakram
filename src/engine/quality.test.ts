import { describe, expect, it } from 'vitest';
import { dailyPanchangam } from './daily';
import { avoidedInYoga, goodKarana, goodYoga } from './quality';

const span = { start: new Date('2026-01-01T00:00:00Z'), end: new Date('2026-01-02T00:00:00Z') };

describe('yoga and karana quality', () => {
  it('marks nine yogas and four karanas as inauspicious', () => {
    expect(Array.from({ length: 27 }, (_, i) => i).filter((y) => !goodYoga(y))).toHaveLength(9);
    expect(Array.from({ length: 11 }, (_, i) => i).filter((k) => !goodKarana(k))).toEqual([6, 7, 8, 9]);
  });

  it('gives the part of a yoga to avoid', () => {
    expect(avoidedInYoga(1, span)).toBeUndefined();
    expect(avoidedInYoga(0, span)?.end.toISOString()).toBe('2026-01-01T01:12:00.000Z');
    expect(avoidedInYoga(18, span)?.end.toISOString()).toBe('2026-01-01T12:00:00.000Z');
    expect(avoidedInYoga(16, span)).toEqual(span);
  });

  it('knows when the yoga running at sunrise began', async () => {
    const place = { name: 'Hyderabad', latitude: 17.385, longitude: 78.4867, timezone: 'Asia/Kolkata' };
    const before = await dailyPanchangam('2026-12-24', place);
    const day = await dailyPanchangam('2026-12-25', place);
    expect(day.yogaStarts.getTime()).toBeLessThan(day.sunrise.getTime() + 1000);
    expect(day.yogaStarts.getTime()).toBeCloseTo(before.yogaEnds.getTime(), -3);
  });
});
