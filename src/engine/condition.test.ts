import { describe, expect, it } from 'vitest';
import { birthTimeMargins } from './birthTime';
import { computeChart } from './chart';
import { baladi, gatiOf, jagradadi, motions } from './condition';
import { doubleTransit } from './doubleTransit';
import { vargaSign } from './varga';

const birth = { name: '', date: '1990-04-14', time: '10:30', latitude: 17.385, longitude: 78.4867, timezone: 'Asia/Kolkata' };

describe('graha condition', () => {
  it('reads the avasthas and motion', () => {
    expect([baladi(0, 2), baladi(1, 2), baladi(0, 14)]).toEqual(['bala', 'mrita', 'yuva']);
    expect([jagradadi('sun', 0), jagradadi('sun', 6), jagradadi('sun', 2)]).toEqual(['jagrat', 'sushupti', 'svapna']);
    expect([gatiOf('mars', -0.2, 10), gatiOf('mars', 0.524, 10), gatiOf('saturn', 0.001, 5)]).toEqual(['vakra', 'sama', 'vikala']);
  });

  it('gives a motion for the five star grahas', async () => {
    const found = await motions(await computeChart(birth, 'mean', 'drik'));
    expect(Object.keys(found.gati)).toHaveLength(5);
  });

  it('follows Parashara for the higher divisional charts', () => {
    expect([vargaSign(31, 16), vargaSign(31, 20), vargaSign(31, 24), vargaSign(31, 27)]).toEqual([4, 8, 3, 3]);
    expect([vargaSign(2, 30), vargaSign(32, 30), vargaSign(31, 40), vargaSign(61, 45), vargaSign(1, 60)]).toEqual([0, 1, 7, 9, 2]);
  });

  it('finds how near the birth time is to a change, and when Saturn and Jupiter act together', async () => {
    const chart = await computeChart(birth, 'mean', 'drik');
    const [lagna, navamsa] = await birthTimeMargins(chart, birth, 'drik');
    expect(lagna.before!.minutes + lagna.after!.minutes).toBeLessThan(180);
    expect(navamsa.after!.minutes).toBeLessThanOrEqual(lagna.after!.minutes);
    const spans = await doubleTransit(chart, 7, new Date('2027-01-01'));
    expect(spans).toHaveLength(3);
    expect(spans.every((s) => s.end > s.start)).toBe(true);
  });
});
