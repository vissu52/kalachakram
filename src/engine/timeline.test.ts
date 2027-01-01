import { describe, expect, it } from 'vitest';
import { computeChart } from './chart';
import { AGE_GROUPS, dasaLord, dasasBetween, turningPoints, YEAR } from './timeline';

const birth = { name: '', date: '1990-04-14', time: '10:30', latitude: 17.385, longitude: 78.4867, timezone: 'Asia/Kolkata' };

describe('age groups and turning points', () => {
  it('covers each age group with dasas, without gaps', async () => {
    const chart = await computeChart(birth, 'mean', 'drik');
    for (const [from, to] of AGE_GROUPS) {
      const found = dasasBetween(chart.dasas, chart.utc, from, to);
      const years = found.reduce((sum, d) => sum + (d.end.getTime() - d.start.getTime()) / YEAR, 0);
      expect(years).toBeCloseTo(to - from, 1);
    }
    expect(dasaLord(chart, 'jupiter')).toMatchObject({ at: 1, rules: [7, 10] });
    expect(dasaLord(chart, 'rahu').dispositor).toBe('saturn');
  });

  it('dates the returns of Saturn and Rahu at their known ages', async () => {
    const points = await turningPoints(await computeChart(birth, 'mean', 'drik'), 'mean');
    const ages = (kind: string) => points.filter((p) => p.kind === kind).map((p) => p.age);
    expect(ages('saturnReturn')[0]).toBeGreaterThanOrEqual(27);
    expect(ages('saturnReturn')[0]).toBeLessThanOrEqual(30);
    expect(ages('rahuReturn')[0]).toBeGreaterThanOrEqual(17);
    expect(ages('rahuReturn')[0]).toBeLessThanOrEqual(19);
    expect(ages('dasa').length).toBeGreaterThan(3);
    expect(points.every((p, i) => i === 0 || p.date >= points[i - 1].date)).toBe(true);
  });
});
