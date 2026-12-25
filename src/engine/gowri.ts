import type { Name } from './names';
import type { Span } from './daily';

/** The nine qualities of a Gowri muhurtam. */
export const GOWRI = {
  udyogam: { en: 'Udyogam', te: 'ఉద్యోగం', good: true },
  amrutam: { en: 'Amrutam', te: 'అమృతం', good: true },
  labham: { en: 'Labham', te: 'లాభం', good: true },
  subham: { en: 'Subham', te: 'శుభం', good: true },
  dhanam: { en: 'Dhanam', te: 'ధనం', good: true },
  sukham: { en: 'Sukham', te: 'సుఖం', good: true },
  rogam: { en: 'Rogam', te: 'రోగం', good: false },
  visham: { en: 'Visham', te: 'విషం', good: false },
  jvaram: { en: 'Jvaram', te: 'జ్వరం', good: false },
  kalaham: { en: 'Kalaham', te: 'కలహం', good: false },
} satisfies Record<string, Name & { good: boolean }>;

export type Gowri = keyof typeof GOWRI;

const KEYS: Record<string, Gowri> = {
  U: 'udyogam', A: 'amrutam', L: 'labham', S: 'subham', D: 'dhanam', K: 'sukham', R: 'rogam', V: 'visham', J: 'jvaram', H: 'kalaham',
};
const row = (letters: string) => [...letters].map((c) => KEYS[c]);

// From the Relangi Tangirala panchangam, page 32. Sunday first; the eight parts in order.
export const GOWRI_DAY = ['ULVAKDAV', 'AVULJALD', 'RUJLAUVL', 'VASURKDA', 'UVJLAVHJ', 'RJAHLSKA', 'VAJUSLDL'].map(row);
export const GOWRI_NIGHT = ['SAJRHLUR', 'RLUDRAVJ', 'JUHLRLUD', 'LRVUSLDL', 'SRHLUJLU', 'AJHLSDAV', 'VUSAHRAL'].map(row);

/** Eight equal parts from `start` to `end`. */
export const eighths = (start: Date, end: Date): Span[] =>
  Array.from({ length: 8 }, (_, i) => {
    const at = (n: number) => new Date(start.getTime() + ((end.getTime() - start.getTime()) * n) / 8);
    return { start: at(i), end: at(i + 1) };
  });
