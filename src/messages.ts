import type { Lang } from './engine/names';

// Errors and notices are raised in English; this gives their Telugu wording.
const TE: Record<string, string> = {
  'Saved charts could not be read. Saving is off so that they are not overwritten.': 'దాచిన జాతకాలు చదవలేకపోయాం. అవి చెరిగిపోకుండా దాచడం ఆపివేయబడింది.',
  'The browser could not save the charts.': 'బ్రౌజర్ జాతకాలను దాచలేకపోయింది.',
  'Check the date, time and time zone.': 'తేదీ, సమయం, టైమ్ జోన్ సరిచూడండి.',
  'Check the date and time zone.': 'తేదీ, టైమ్ జోన్ సరిచూడండి.',
  'Year must be between 1800 and 2399.': 'సంవత్సరం 1800 నుండి 2399 మధ్య ఉండాలి.',
  'Latitude must be within ±66 and longitude within ±180.': 'అక్షాంశం ±66 లోపు, రేఖాంశం ±180 లోపు ఉండాలి.',
  'Sunrise could not be calculated for this place.': 'ఈ ఊరికి సూర్యోదయం లెక్కించలేకపోయాం.',
};

export const message = (text: string, lang: Lang) => (lang === 'te' ? TE[text] ?? text : text);
