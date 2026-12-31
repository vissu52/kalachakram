import { describe, expect, it } from 'vitest';
import { describe as position } from './chart';
import { PLANET_IDS, type PlanetId } from './names';
import { positivity } from './positivity';

describe('most positive graha', () => {
  it('puts an exalted graha in a kendra first and a debilitated one in a dusthana last', () => {
    const planets = Object.fromEntries(PLANET_IDS.map((id) => [id, position(65)])) as Record<PlanetId, ReturnType<typeof position>>;
    planets.jupiter = position(95); // Karka, exalted, 4th from Mesha
    planets.venus = position(155); // Kanya, debilitated, 6th
    const ranked = positivity({ lagna: position(0), planets });
    expect(ranked[0].planet).toBe('jupiter');
    expect(ranked[0].points).toEqual(expect.arrayContaining(['exalted', 'goodHouse', 'trikonaLord']));
    const venus = ranked.find((r) => r.planet === 'venus')!;
    expect(venus.points).toEqual(expect.arrayContaining(['debilitated', 'dusthana']));
    expect(venus.score).toBeLessThan(0);
  });
});
