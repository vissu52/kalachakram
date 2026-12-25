/**
 * Sun and Moon by the Surya Siddhanta, used for tithi, nakshatra, yoga and karana.
 * The Relangi Tangirala panchangam, which the family follows, agrees with this
 * (no bija correction, with the bhujantara correction).
 */

/** How the Sun and Moon are placed: Surya Siddhanta, or the modern drik calculation. */
export type Method = 'surya' | 'drik';

const DAYS_PER_YUGA = 1577917828;
const KALI_EPOCH = 588465.5; // Julian day, midnight at Ujjain
const UJJAIN = 75.7885; // degrees east
const RAD = Math.PI / 180;

const mod = (x: number) => ((x % 360) + 360) % 360;

/** Longitude after `days` since the epoch of a body making `revolutions` in a yuga. */
const mean = (days: number, revolutions: number) => mod((((revolutions * days) / DAYS_PER_YUGA) % 1) * 360);

/** Applies the equation of centre; the epicycle shrinks by 20' towards the quadrant ends. */
function manda(longitude: number, apogee: number, epicycle: number): number {
  const anomaly = Math.sin((longitude - apogee) * RAD);
  const circumference = epicycle - Math.abs(anomaly) / 3;
  return mod(longitude - Math.asin((circumference / 360) * anomaly) / RAD);
}

function atDays(days: number) {
  const meanSun = mean(days, 4320000);
  const sun = manda(meanSun, 77.29, 14);
  const moon = manda(mean(days, 57753336), mod(mean(days, 488203) + 90), 32);
  return { sun, moon, equation: mod(sun - meanSun + 180) - 180 };
}

/** Sidereal longitudes at the given Julian day (UT). */
export function suryaSiddhanta(jd: number): { sun: number; moon: number } {
  const days = jd + UJJAIN / 360 - KALI_EPOCH;
  // Bhujantara: apparent midnight differs from mean midnight by the Sun's equation.
  const { sun, moon } = atDays(days + atDays(days).equation / 360);
  return { sun, moon };
}
