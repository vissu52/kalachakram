import { describe, expect, it } from 'vitest';
import { describe as position } from './chart';
import { chartHighlights, doshaYoga, gandantaGrahas, lagnaHighlights, neechaBhanga } from './highlights';
import { PLANET_IDS, type PlanetId } from './names';

describe('chart highlights', () => {
  it('finds the yogakaraka only for the six lagnas that have one', () => {
    const all = Array.from({ length: 12 }, (_, lagna) => lagnaHighlights(lagna).yogakaraka.join());
    expect(all).toEqual(['', 'saturn', '', 'mars', 'mars', '', 'saturn', '', '', 'venus', 'venus', '']);
  });

  it('takes the badhaka house from the kind of lagna', () => {
    expect([0, 1, 2].map((l) => lagnaHighlights(l).badhakaLord)).toEqual(['saturn', 'saturn', 'jupiter']);
  });

  it('reads dignity, combustion and vargottama from the positions', () => {
    const planets = Object.fromEntries(PLANET_IDS.map((id) => [id, position(100)])) as Record<PlanetId, ReturnType<typeof position>>;
    planets.sun = position(10); // Aries, exalted
    planets.mercury = position(359); // 11 degrees behind the Sun
    planets.saturn = position(29.5); // highest degree, Aries: debilitated
    planets.venus = position(1); // vargottama in Aries
    const h = chartHighlights({ lagna: position(91), planets });
    expect(h.exalted).toContain('sun');
    expect(h.debilitated).toEqual(['mars', 'mercury', 'saturn']); // Mars is left in Cancer
    expect(h.atmakaraka).toBe('saturn');
    expect(h.combust).toEqual(['mercury', 'venus']);
    expect(h.vargottama).toEqual(expect.arrayContaining(['lagna', 'venus']));
  });
});

describe('dosha and yoga', () => {
  const at = (longitude: number) => Object.fromEntries(PLANET_IDS.map((id) => [id, position(longitude)])) as Record<PlanetId, ReturnType<typeof position>>;

  it('checks Kuja dosha separately from Lagna, Moon and Venus', () => {
    const planets = at(0);
    planets.mars = position(180); // Libra
    planets.venus = position(120); // Leo: Mars is 3rd from it
    const { kuja } = doshaYoga({ lagna: position(0), planets });
    expect(kuja.lagna).toEqual({ house: 7, dosha: true });
    expect(kuja.moon).toEqual({ house: 7, dosha: true });
    expect(kuja.venus).toEqual({ house: 3, dosha: false });
  });

  it('finds Gajakesari when Jupiter is in a kendra from the Moon', () => {
    const planets = at(0);
    planets.jupiter = position(90); // Cancer, 4th from the Moon
    expect(doshaYoga({ lagna: position(0), planets }).gajakesari).toEqual({ present: true, weak: false });
    planets.jupiter = position(270); // Capricorn, 10th and debilitated
    expect(doshaYoga({ lagna: position(0), planets }).gajakesari).toEqual({ present: true, weak: true });
    planets.jupiter = position(60);
    expect(doshaYoga({ lagna: position(0), planets }).gajakesari.present).toBe(false);
  });
});

describe('neecha bhanga', () => {
  const base = () => Object.fromEntries(PLANET_IDS.map((id) => [id, position(65)])) as Record<PlanetId, ReturnType<typeof position>>;

  it('lists the conditions met by a debilitated graha', () => {
    const planets = base();
    planets.sun = position(185); // Libra: debilitated
    planets.venus = position(5); // Aries: kendra from the Lagna, opposite the Sun
    planets.mars = position(35);
    planets.saturn = position(35);
    const [sun, ...others] = neechaBhanga({ lagna: position(0), planets });
    expect(others).toEqual([]);
    expect(sun.planet).toBe('sun');
    expect(sun.met.map((m) => m.rule)).toEqual(['signLord', 'aspect']);
  });

  it('reports a debilitation with no cancellation, and none when nothing is debilitated', () => {
    const planets = base(); // Moon and the rest in Gemini
    expect(neechaBhanga({ lagna: position(0), planets })).toEqual([]);
    planets.sun = position(185);
    planets.venus = position(35);
    planets.mars = position(35);
    planets.saturn = position(35);
    expect(neechaBhanga({ lagna: position(0), planets })).toEqual([{ planet: 'sun', met: [] }]);
  });
});

describe('graha gandanta', () => {
  it('takes one padam on each side of the water and fire junctions', () => {
    const at = (longitude: number) => ({ longitude }) as never;
    const planets = Object.fromEntries(PLANET_IDS.map((id) => [id, at(60)])) as Record<PlanetId, never>;
    planets.moon = at(118); // end of Karka
    planets.sun = at(242); // start of Dhanu
    planets.mars = at(359); // end of Meena
    planets.venus = at(4); // past the first padam of Mesha
    const found = gandantaGrahas({ lagna: at(123), planets });
    expect(found.map((g) => g.id)).toEqual(['lagna', 'sun', 'moon', 'mars']);
    expect(found[2]).toMatchObject({ rasi: 3, apart: 2 });
  });
});
