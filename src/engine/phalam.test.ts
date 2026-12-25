import { describe, expect, it } from 'vitest';
import { PLANET_IDS } from './names';
import { phalam } from './phalam';

describe('gochara phalam', () => {
  it('has a result for every graha in every house, in both languages', () => {
    for (const id of PLANET_IDS) {
      for (let house = 1; house <= 12; house++) {
        for (const lang of ['te', 'en'] as const) expect(phalam(id, house, lang).text.length).toBeGreaterThan(3);
      }
    }
  });

  it('is favourable for every graha in the eleventh and for none in the twelfth', () => {
    for (const id of PLANET_IDS) {
      expect(phalam(id, 11, 'te').nature).toBe('good');
      expect(phalam(id, 12, 'te').nature).toBe('bad');
    }
  });
});
