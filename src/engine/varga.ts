import type { Name } from './names';

// In the order shown: the most used charts first.
export const VARGAS = [1, 9, 10, 2, 3, 4, 5, 6, 7, 8, 12] as const;
export type Varga = (typeof VARGAS)[number];

export const VARGA_NAMES: Record<Varga, Name> = {
  1: { en: 'Rasi', te: 'రాశి' },
  2: { en: 'Hora', te: 'హోర' },
  3: { en: 'Drekkana', te: 'ద్రేక్కాణం' },
  4: { en: 'Chaturthamsha', te: 'చతుర్థాంశ' },
  5: { en: 'Panchamsha', te: 'పంచమాంశ' },
  6: { en: 'Shashthamsha', te: 'షష్ఠాంశ' },
  7: { en: 'Saptamsha', te: 'సప్తమాంశ' },
  8: { en: 'Ashtamsha', te: 'అష్టమాంశ' },
  9: { en: 'Navamsa', te: 'నవాంశ' },
  10: { en: 'Dashamsha', te: 'దశమాంశ' },
  12: { en: 'Dwadashamsha', te: 'ద్వాదశాంశ' },
};

/**
 * Sign (0-11) that a sidereal longitude falls in for divisional chart Dn,
 * following the Parashara rules (D2 is the Sun/Moon hora).
 */
export function vargaSign(longitude: number, n: Varga): number {
  const lon = ((longitude % 360) + 360) % 360;
  const sign = Math.floor(lon / 30);
  const degree = lon % 30;
  const part = Math.floor((degree * n) / 30);
  const odd = sign % 2 === 0; // Aries (index 0) is the first, odd sign
  const modality = sign % 3; // 0 movable, 1 fixed, 2 dual

  switch (n) {
    case 1: return sign;
    case 2: return odd === (part === 0) ? 4 : 3; // Leo or Cancer
    case 3: return (sign + 4 * part) % 12;
    case 4: return (sign + 3 * part) % 12;
    case 5: return (odd ? [0, 10, 8, 2, 6] : [1, 5, 11, 9, 7])[part];
    case 6: return ((odd ? 0 : 6) + part) % 12;
    case 7: return (sign + (odd ? 0 : 6) + part) % 12;
    case 8: return ([0, 8, 4][modality] + part) % 12;
    case 9: return Math.floor((lon * 9) / 30) % 12;
    case 10: return (sign + (odd ? 0 : 8) + part) % 12;
    case 12: return (sign + part) % 12;
  }
}
