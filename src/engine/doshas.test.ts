import { describe, expect, it } from 'vitest';
import { describe as position } from './chart';
import { grahanaDosha, janmaShanti, kalaSarpa, kujaDosha, saturnFromMoon } from './doshas';
import { PLANET_IDS, type PlanetId } from './names';

const at = (longitude: number) => Object.fromEntries(PLANET_IDS.map((id) => [id, position(longitude)])) as Record<PlanetId, ReturnType<typeof position>>;

describe('doshas', () => {
  it('finds Kala Sarpa only when all seven are on one side of the nodes', () => {
    const planets = at(100);
    planets.rahu = position(40);
    planets.ketu = position(220);
    expect(kalaSarpa({ lagna: position(0), planets })).toEqual({ type: 2, forward: true });
    planets.saturn = position(300);
    expect(kalaSarpa({ lagna: position(0), planets })).toBeUndefined();
  });

  it('gives the cancellations that apply to a Kuja dosha', () => {
    const planets = at(65); // Mithuna
    planets.mars = position(185); // Tula, 7th from Mesha
    planets.venus = position(125);
    planets.moon = position(65);
    const k = kujaDosha({ lagna: position(0), planets });
    expect(k.from.map((f) => f.from)).toContain('lagna');
    expect(k.parihara).toEqual(['jupiter']); // Jupiter in Mithuna looks at Tula by the 5th aspect
  });

  it('finds the Sun or Moon with a node', () => {
    const planets = at(100);
    planets.sun = position(10);
    planets.rahu = position(15);
    planets.ketu = position(195);
    expect(grahanaDosha({ lagna: position(0), planets })).toEqual([{ light: 'sun', node: 'rahu', apart: 5 }]);
  });

  it('lists what at birth takes a shanti', () => {
    const planets = at(0);
    planets.moon = position(245); // Mula
    const panchanga = { tithi: 13, paksha: 1, yoga: 16, karana: 6 } as never;
    expect(janmaShanti({ planets, panchanga })).toEqual(['gandamula', 'chaturdashi', 'vyatipata', 'vishti']);
  });

  it('names Saturn in the 4th and 8th from the Moon', () => {
    expect([saturnFromMoon(0, 7), saturnFromMoon(0, 3), saturnFromMoon(0, 0)]).toEqual(['ashtama', 'ardhashtama', undefined]);
  });
});
