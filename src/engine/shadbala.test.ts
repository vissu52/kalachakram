import { describe, expect, it } from 'vitest';
import { computeChart } from './chart';
import { aspectStrength, SEVEN, shadbala } from './shadbala';

const birth = { name: '', date: '1990-04-14', time: '10:30', latitude: 17.385, longitude: 78.4867, timezone: 'Asia/Kolkata' };

describe('Shadbala', () => {
  it('gives full aspect to the opposite point and the special aspects', () => {
    expect(aspectStrength('sun', 180)).toBe(60);
    expect(aspectStrength('sun', 20)).toBe(0);
    expect(aspectStrength('saturn', 75)).toBe(75);
    expect(aspectStrength('mars', 210)).toBe(60);
  });

  it('adds six strengths to a believable number of rupas', async () => {
    const all = await shadbala(await computeChart(birth, 'mean', 'drik'), birth);
    for (const id of SEVEN) {
      const s = all[id];
      expect(s.total, id).toBeCloseTo((s.sthana + s.dig + s.kala + s.cheshta + s.naisargika + s.drik) / 60);
      expect(s.total, id).toBeGreaterThan(3);
      expect(s.total, id).toBeLessThan(13);
      expect(s.dig).toBeLessThanOrEqual(60);
    }
    // The Sun near its exaltation degree and high in the late morning sky.
    expect(all.sun.dig).toBeGreaterThan(40);
    console.log(SEVEN.map((id) => `${id} ${all[id].total.toFixed(2)}/${all[id].required}`).join(' | '));
  });
});
