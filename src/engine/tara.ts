import type { Name } from './names';

/** The nine taras, counted from the birth star. */
export const TARAS: (Name & { result: 'good' | 'bad' | 'mixed' })[] = [
  { en: 'Janma', te: 'జన్మ తార', result: 'mixed' },
  { en: 'Sampat', te: 'సంపత్ తార', result: 'good' },
  { en: 'Vipat', te: 'విపత్ తార', result: 'bad' },
  { en: 'Kshema', te: 'క్షేమ తార', result: 'good' },
  { en: 'Pratyak', te: 'ప్రత్యక్ తార', result: 'bad' },
  { en: 'Sadhana', te: 'సాధన తార', result: 'good' },
  { en: 'Naidhana', te: 'నైధన తార', result: 'bad' },
  { en: 'Mitra', te: 'మిత్ర తార', result: 'good' },
  { en: 'Parama Mitra', te: 'పరమ మిత్ర తార', result: 'good' },
];

/** `count` is 1-27, both stars included; `tara` indexes TARAS; `cycle` is the paryaya, 1-3. */
export function taraBalam(birth: number, day: number) {
  const count = ((day - birth + 27) % 27) + 1;
  return { count, tara: (count - 1) % 9, cycle: Math.ceil(count / 9) };
}
