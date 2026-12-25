import type { Span } from './daily';
import type { PlanetId } from './names';

// Horas follow this order; the first of the day belongs to the lord of the weekday.
const ORDER: PlanetId[] = ['sun', 'venus', 'mercury', 'moon', 'saturn', 'jupiter', 'mars'];
const DAY_LORDS: PlanetId[] = ['sun', 'moon', 'mars', 'mercury', 'jupiter', 'venus', 'saturn']; // Sunday first

/** The general nature of each graha's hora. */
export const HORA_NATURE: Partial<Record<PlanetId, 'good' | 'bad' | 'mixed'>> = {
  jupiter: 'good', venus: 'good', mercury: 'good', moon: 'good', sun: 'mixed', saturn: 'bad', mars: 'bad',
};

/** Kinds of work, and the grahas whose horas suit each. */
export const PURPOSES = {
  education: { en: 'Education', te: 'విద్య, చదువు', lords: ['mercury', 'jupiter'] },
  puja: { en: 'Puja and auspicious rites', te: 'పూజ, శుభకార్యాలు', lords: ['jupiter'] },
  marriage: { en: 'Marriage matters', te: 'వివాహ విషయాలు', lords: ['venus', 'jupiter'] },
  buying: { en: 'Purchases and jewellery', te: 'కొనుగోళ్లు, ఆభరణాలు', lords: ['venus'] },
  business: { en: 'Business', te: 'వ్యాపారం', lords: ['mercury'] },
  writing: { en: 'Writing and documents', te: 'రాతకోతలు, పత్రాలు', lords: ['mercury'] },
  travel: { en: 'Travel', te: 'ప్రయాణం', lords: ['moon'] },
  beginning: { en: 'Starting new work', te: 'కొత్త పనులు', lords: ['moon', 'jupiter'] },
  government: { en: 'Government work, meeting officials', te: 'ప్రభుత్వ పనులు, అధికారులను కలవడం', lords: ['sun'] },
  land: { en: 'Iron and land work', te: 'ఇనుము, భూమి పనులు', lords: ['saturn'] },
  surgery: { en: 'Surgery', te: 'శస్త్రచికిత్స', lords: ['mars'] },
  dispute: { en: 'Land disputes', te: 'భూ వివాదాలు', lords: ['mars'] },
} satisfies Record<string, { en: string; te: string; lords: PlanetId[] }>;

export type Purpose = keyof typeof PURPOSES;

export interface Hora extends Span {
  lord: PlanetId;
}

/** Twelve equal horas from sunrise to sunset, and twelve from sunset to the next sunrise. */
export function horas(vaaram: number, sunrise: Date, sunset: Date, nextSunrise: Date): Hora[] {
  const first = ORDER.indexOf(DAY_LORDS[vaaram]);
  return Array.from({ length: 24 }, (_, i) => {
    const [from, to, n] = i < 12 ? [sunrise, sunset, i] : [sunset, nextSunrise, i - 12];
    const at = (k: number) => new Date(from.getTime() + ((to.getTime() - from.getTime()) * k) / 12);
    return { lord: ORDER[(first + i) % 7], start: at(n), end: at(n + 1) };
  });
}
