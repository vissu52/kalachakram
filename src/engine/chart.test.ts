import { describe as suite, expect, it } from 'vitest';
import { computeChart, describe } from './chart';
import { vimshottari } from './dasa';

const DAY = 86400000;

suite('positions', () => {
  it('splits a longitude into rasi, nakshatra, pada and navamsa', () => {
    expect(describe(0)).toMatchObject({ rasi: 0, nakshatra: 0, pada: 1, navamsa: 0 });
    expect(describe(359.99)).toMatchObject({ rasi: 11, nakshatra: 26, pada: 4, navamsa: 11 });
    expect(describe(30)).toMatchObject({ rasi: 1, navamsa: 9 });
  });

  it('matches known Lahiri values for 1 Jan 2000, 12:00 UT', async () => {
    const c = await computeChart({ name: '', date: '2000-01-01', time: '17:30', latitude: 17.385, longitude: 78.4867, timezone: 'Asia/Kolkata' }, 'mean', 'drik');
    expect(c.utc.toISOString()).toBe('2000-01-01T12:00:00.000Z');
    expect(c.ayanamsa).toBeCloseTo(23.85, 1);
    expect(c.planets.sun.longitude).toBeCloseTo(280.37 - 23.85, 1);
    expect((c.planets.ketu.longitude - c.planets.rahu.longitude + 360) % 360).toBeCloseTo(180, 6);
  });

  it('puts the Lagna near the Sun at sunrise', async () => {
    const c = await computeChart({ name: '', date: '2000-01-01', time: '06:47', latitude: 17.385, longitude: 78.4867, timezone: 'Asia/Kolkata' });
    const gap = Math.abs(c.lagna.longitude - c.planets.sun.longitude);
    expect(gap).toBeLessThan(3);
  });
});

suite('vimshottari', () => {
  const birth = new Date('2000-01-01T00:00:00Z');

  it('starts with a full Ketu dasa at 0 degrees Aries and covers 120 years', () => {
    const d = vimshottari(0, birth);
    expect(d[0].lord).toBe('ketu');
    expect(d[0].antar).toHaveLength(9);
    expect((d[8].end.getTime() - birth.getTime()) / DAY).toBeCloseTo(120 * 365.25, 3);
  });

  it('gives the remaining balance when born midway through a nakshatra', () => {
    const d = vimshottari((360 / 27) * 1.5, birth); // middle of Bharani: Venus, 10 years left
    expect(d[0].lord).toBe('venus');
    expect((d[0].end.getTime() - birth.getTime()) / DAY).toBeCloseTo(10 * 365.25, 3);
    expect(d[0].antar[0].start).toEqual(birth);
  });
});
