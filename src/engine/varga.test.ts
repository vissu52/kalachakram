import { describe, expect, it } from 'vitest';
import { VARGAS, vargaSign } from './varga';

describe('divisional charts', () => {
  it('stays within the twelve signs for every longitude', () => {
    for (const n of VARGAS) {
      for (let lon = 0; lon < 360; lon += 0.25) {
        const sign = vargaSign(lon, n);
        expect(Number.isInteger(sign) && sign >= 0 && sign < 12).toBe(true);
      }
    }
  });

  it('follows the Parashara starting signs', () => {
    expect([vargaSign(5, 2), vargaSign(20, 2), vargaSign(35, 2), vargaSign(50, 2)]).toEqual([4, 3, 3, 4]);
    expect(vargaSign(25, 3)).toBe(8); // third drekkana of Aries: Sagittarius
    expect(vargaSign(25, 4)).toBe(9); // fourth quarter of Aries: Capricorn
    expect(vargaSign(31, 5)).toBe(1); // start of Taurus: Taurus
    expect(vargaSign(30, 6)).toBe(6); // even sign starts from Libra
    expect(vargaSign(30, 7)).toBe(7); // Taurus starts from Scorpio
    expect([vargaSign(0, 8), vargaSign(30, 8), vargaSign(60, 8)]).toEqual([0, 8, 4]);
    expect(vargaSign(30, 9)).toBe(9); // Taurus starts from Capricorn
    expect(vargaSign(30, 10)).toBe(9); // Taurus starts from Capricorn
    expect([vargaSign(30, 12), vargaSign(59, 12)]).toEqual([1, 0]); // starts from the sign itself
  });
});
