import { describe, expect, it } from 'vitest';
import { describe as position } from './chart';
import { dhanaYogas, moonYoga, parivartanas, rajaYogas, sunYoga, vipareetaYogas } from './moreYogas';
import { PLANET_IDS, type PlanetId } from './names';

/** Every graha in a rasi of its own choosing; unnamed ones stay in Meena. */
const chart = (rasis: Partial<Record<PlanetId, number>>) => ({
  lagna: position(0),
  planets: Object.fromEntries(PLANET_IDS.map((id) => [id, position((rasis[id] ?? 11) * 30 + 5)])) as Record<PlanetId, ReturnType<typeof position>>,
});

describe('more yogas', () => {
  it('joins kendra and trikona lords for Raja yoga, and wealth lords for Dhana', () => {
    // Mesha Lagna: the Moon rules the 4th, the Sun the 5th, Venus the 2nd.
    const c = chart({ moon: 2, sun: 2, venus: 4, mars: 0, jupiter: 8, mercury: 5, saturn: 9 });
    expect(rajaYogas(c)).toContainEqual({ pair: ['sun', 'moon'], how: 'together' });
    expect(dhanaYogas(chart({ venus: 4, sun: 4 }))).toContainEqual({ pair: ['sun', 'venus'], how: 'together' });
  });

  it('finds an exchange and names its kind', () => {
    const [found] = parivartanas(chart({ sun: 3, moon: 4 }));
    expect(found).toMatchObject({ pair: ['sun', 'moon'], kind: 'maha' });
  });

  it('finds a lord of 6, 8 or 12 in those houses', () => {
    expect(vipareetaYogas(chart({ mercury: 7 }))).toContainEqual({ from: 6, lord: 'mercury', house: 8 });
  });

  it('reads the grahas beside the Moon and the Sun', () => {
    expect(moonYoga(chart({ moon: 2, mars: 3, sun: 1 }))).toMatchObject({ kind: 'sunapha', grahas: ['mars'] });
    // Nothing beside the Moon; the rest in Meena, not a kendra from the Moon in Mesha or the Lagna.
    expect(moonYoga(chart({ moon: 4, sun: 4 }))).toMatchObject({ kind: 'kemadruma', cancelled: false });
    expect(sunYoga(chart({ sun: 4, mars: 5, saturn: 3 }))).toMatchObject({ kind: 'ubhayachari' });
    expect(sunYoga(chart({ sun: 4 }))).toBeUndefined();
  });
});
