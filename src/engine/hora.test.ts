import { describe, expect, it } from 'vitest';
import { horas } from './hora';

const at = (s: string) => new Date(`${s}:00Z`);

describe('horas', () => {
  const day = (vaaram: number) => horas(vaaram, at('2026-12-25T06:00'), at('2026-12-25T17:00'), at('2026-12-26T06:00'));

  it('starts with the weekday lord and runs from sunrise to the next sunrise', () => {
    const friday = day(5);
    expect(friday).toHaveLength(24);
    expect(friday.slice(0, 4).map((h) => h.lord)).toEqual(['venus', 'mercury', 'moon', 'saturn']);
    expect(friday[11].end).toEqual(at('2026-12-25T17:00'));
    expect(friday[23].end).toEqual(at('2026-12-26T06:00'));
  });

  it('leads each day into the lord of the next', () => {
    const lords = ['sun', 'moon', 'mars', 'mercury', 'jupiter', 'venus', 'saturn'];
    for (let v = 0; v < 7; v++) {
      expect(day(v)[0].lord).toBe(lords[v]);
      // The hora after the 24th is the first of the following weekday.
      expect(day(v)[3].lord).toBe(lords[(v + 1) % 7]);
    }
  });
});
