import { describe, expect, it } from 'vitest';
import { computeChart } from './chart';
import { dailyPanchangam, nextRasiChanges, transits } from './daily';

const place = { name: 'Hyderabad', latitude: 17.385, longitude: 78.4867, timezone: 'Asia/Kolkata' };
const local = (d: Date) => d.toLocaleString('sv-SE', { timeZone: place.timezone }).slice(0, 16).split(' ');
const chartAt = (d: Date) => computeChart({ ...place, date: local(d)[0], time: local(d)[1] });

describe('daily panchangam', () => {
  it('reports the limbs at sunrise and the moment each ends', async () => {
    const day = await dailyPanchangam('2000-01-01', place);
    expect(local(day.sunrise)[0]).toBe('2000-01-01');
    expect(day.vaaram).toBe(6);

    const before = await chartAt(new Date(day.nakshatraEnds.getTime() - 120000));
    const after = await chartAt(new Date(day.nakshatraEnds.getTime() + 120000));
    expect(before.planets.moon.nakshatra).toBe(day.nakshatra);
    expect(after.planets.moon.nakshatra).toBe((day.nakshatra + 1) % 27);

    const tithiAfter = await chartAt(new Date(day.tithiEnds.getTime() + 120000));
    expect(tithiAfter.panchanga.tithi).not.toBe(day.tithi);
  });

  it('places Rahu kalam in the third eighth on a Saturday', async () => {
    const day = await dailyPanchangam('2000-01-01', place);
    const eighth = (day.sunset.getTime() - day.sunrise.getTime()) / 8;
    expect(day.rahuKalam.start.getTime() - day.sunrise.getTime()).toBeCloseTo(2 * eighth, -1);
    expect(day.rahuKalam.end.getTime() - day.rahuKalam.start.getTime()).toBeCloseTo(eighth, -1);
  });
});

describe('transits', () => {
  it('matches the birth chart calculated for the same moment', async () => {
    const chart = await computeChart({ ...place, date: '2000-01-01', time: '17:30' });
    const now = await transits(chart.utc, 'mean');
    expect(now.saturn.longitude).toBeCloseTo(chart.planets.saturn.longitude, 5);
    expect(now.ketu.longitude).toBeCloseTo(chart.planets.ketu.longitude, 5);
  });
});

describe('next rasi change', () => {
  it('gives the moment each graha enters another rasi', async () => {
    const from = new Date('2000-01-01T00:00:00Z');
    const changes = await nextRasiChanges(from, 'mean');
    const start = await transits(from, 'mean');
    for (const id of Object.keys(changes) as (keyof typeof changes)[]) {
      const change = changes[id];
      expect(change.at.getTime()).toBeGreaterThan(from.getTime());
      const before = await transits(new Date(change.at.getTime() - 60000), 'mean');
      const after = await transits(new Date(change.at.getTime() + 60000), 'mean');
      expect(before[id].rasi).toBe(start[id].rasi);
      expect(after[id].rasi).toBe(change.rasi);
      expect(change.rasi).not.toBe(start[id].rasi);
    }
    expect(changes.rahu.rasi).toBe((start.rahu.rasi + 11) % 12);
    expect(changes.ketu.at).toEqual(changes.rahu.at);
  });
});
