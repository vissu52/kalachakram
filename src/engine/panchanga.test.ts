import { describe, expect, it } from 'vitest';
import { computeChart } from './chart';
import { MASAMS, SAMVATSARAS, TITHIS, VAARAMS } from './panchangaNames';

const at = async (date: string, time: string) =>
  (await computeChart({ name: '', date, time, latitude: 17.385, longitude: 78.4867, timezone: 'Asia/Kolkata' }, 'mean', 'drik')).panchanga;

describe('panchanga', () => {
  it('has complete name lists', () => {
    expect(SAMVATSARAS).toHaveLength(60);
    expect(SAMVATSARAS.every((n) => n.en && n.te)).toBe(true);
    expect(TITHIS).toHaveLength(16);
  });

  it('gives 1 Jan 2000 as Saturday, Margashira Krishna paksha, Pramathi', async () => {
    const p = await at('2000-01-01', '17:30');
    expect(VAARAMS[p.vaaram].en).toBe('Saturday');
    expect(MASAMS[p.masam].en).toBe('Margashira');
    expect(SAMVATSARAS[p.samvatsara].en).toBe('Pramathi');
    expect(p.paksha).toBe(1);
  });

  it('keeps the previous vaaram before sunrise', async () => {
    const p = await at('2000-01-01', '05:00');
    expect(VAARAMS[p.vaaram].en).toBe('Friday');
  });

  it('starts Parabhava with Chaitra at Ugadi 2026', async () => {
    const p = await at('2026-03-20', '12:00');
    expect([SAMVATSARAS[p.samvatsara].en, MASAMS[p.masam].en, p.paksha, p.adhika]).toEqual(['Parabhava', 'Chaitra', 0, false]);
    const before = await at('2026-03-10', '12:00');
    expect([SAMVATSARAS[before.samvatsara].en, MASAMS[before.masam].en]).toEqual(['Vishvavasu', 'Phalguna']);
  });

  it('recognises Adhika Jyeshtha in 2026', async () => {
    const p = await at('2026-06-01', '12:00');
    expect([MASAMS[p.masam].en, p.adhika]).toEqual(['Jyeshtha', true]);
  });
});
