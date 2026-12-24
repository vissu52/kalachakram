export type Lang = 'en' | 'te';
export type Name = Record<Lang, string>;

const zip = (en: string, te: string): Name[] => {
  const t = te.split(',');
  return en.split(',').map((e, i) => ({ en: e, te: t[i] }));
};

export const PLANET_IDS = ['sun', 'moon', 'mars', 'mercury', 'jupiter', 'venus', 'saturn', 'rahu', 'ketu'] as const;
export type PlanetId = (typeof PLANET_IDS)[number];

const planetList = zip(
  'Sun,Moon,Mars,Mercury,Jupiter,Venus,Saturn,Rahu,Ketu',
  'సూర్యుడు,చంద్రుడు,కుజుడు,బుధుడు,గురుడు,శుక్రుడు,శని,రాహువు,కేతువు',
);
const shortList = zip('Su,Mo,Ma,Me,Ju,Ve,Sa,Ra,Ke', 'సూ,చం,కు,బు,గు,శు,శ,రా,కే');

export const PLANETS = Object.fromEntries(PLANET_IDS.map((id, i) => [id, planetList[i]])) as Record<PlanetId, Name>;
export const PLANET_SHORT = Object.fromEntries(PLANET_IDS.map((id, i) => [id, shortList[i]])) as Record<PlanetId, Name>;

export const RASIS = zip(
  'Mesha (Aries),Vrishabha (Taurus),Mithuna (Gemini),Karka (Cancer),Simha (Leo),Kanya (Virgo),Tula (Libra),Vrischika (Scorpio),Dhanu (Sagittarius),Makara (Capricorn),Kumbha (Aquarius),Meena (Pisces)',
  'మేషం,వృషభం,మిథునం,కర్కాటకం,సింహం,కన్య,తుల,వృశ్చికం,ధనుస్సు,మకరం,కుంభం,మీనం',
);

export const NAKSHATRAS = zip(
  'Ashwini,Bharani,Krittika,Rohini,Mrigashira,Ardra,Punarvasu,Pushya,Ashlesha,Magha,Purva Phalguni,Uttara Phalguni,Hasta,Chitra,Swati,Vishakha,Anuradha,Jyeshtha,Mula,Purva Ashadha,Uttara Ashadha,Shravana,Dhanishta,Shatabhisha,Purva Bhadrapada,Uttara Bhadrapada,Revati',
  'అశ్విని,భరణి,కృత్తిక,రోహిణి,మృగశిర,ఆర్ద్ర,పునర్వసు,పుష్యమి,ఆశ్లేష,మఖ,పుబ్బ,ఉత్తర,హస్త,చిత్త,స్వాతి,విశాఖ,అనూరాధ,జ్యేష్ఠ,మూల,పూర్వాషాఢ,ఉత్తరాషాఢ,శ్రవణం,ధనిష్ఠ,శతభిషం,పూర్వాభాద్ర,ఉత్తరాభాద్ర,రేవతి',
);
