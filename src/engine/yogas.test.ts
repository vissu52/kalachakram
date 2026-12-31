import { describe, expect, it } from 'vitest';
import { YUTI } from '../yutiTexts';
import { describe as position } from './chart';
import { combustion } from './highlights';
import { PLANET_IDS, type PlanetId } from './names';
import { digbala, mahapurusha, yutis } from './yogas';

const at = (longitude: number) => Object.fromEntries(PLANET_IDS.map((id) => [id, position(longitude)])) as Record<PlanetId, ReturnType<typeof position>>;

describe('yogas', () => {
  it('gives digbalam in the graha’s own direction and none opposite to it', () => {
    const planets = at(0); // every graha in the 1st from a Mesha Lagna
    const found = Object.fromEntries(digbala({ lagna: position(0), planets }).map((d) => [d.planet, d.strength]));
    expect(found).toMatchObject({ jupiter: 'full', mercury: 'full', saturn: 'none', moon: 'partial' });
  });

  it('finds a Mahapurusha yoga only for a strong graha in a kendra', () => {
    const planets = at(30); // Vrishabha
    planets.jupiter = position(100); // Karka, exalted: 4th from Mesha
    planets.mars = position(215); // Vrischika, own: 8th from Mesha
    const found = Object.fromEntries(mahapurusha({ lagna: position(0), planets }).map((m) => [m.yoga, m]));
    expect(found.hamsa.fromLagna).toBe(true);
    expect(found.ruchaka).toMatchObject({ fromLagna: false, fromMoon: true });
    expect(found.sasa).toMatchObject({ fromLagna: false, fromMoon: false });
  });

  it('pairs the grahas that share a rasi', () => {
    const planets = at(0);
    for (const [i, id] of PLANET_IDS.entries()) planets[id] = position(i * 30 + 5);
    planets.mercury = position(8); // joins the Sun
    const [only, ...rest] = yutis({ lagna: position(0), planets });
    expect(rest).toEqual([]);
    expect(only).toMatchObject({ house: 1, pairs: [['sun', 'mercury']] });
  });

  it('has a note for every pair that can meet', () => {
    PLANET_IDS.forEach((a, i) => PLANET_IDS.slice(i + 1).forEach((b) => {
      if (a !== 'rahu') expect(YUTI[`${a}-${b}`], `${a}-${b}`).toBeDefined();
    }));
  });

  it('measures combustion from the Sun', () => {
    const planets = at(180);
    planets.sun = position(10);
    planets.mercury = position(20);
    expect(combustion({ planets })).toEqual([{ planet: 'mercury', apart: 10, limit: 14 }]);
  });
});
