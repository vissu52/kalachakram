import type { Name, PlanetId } from './names';

const zip = (en: string, te: string): Name[] => {
  const t = te.split(',');
  return en.split(',').map((e, i) => ({ en: e, te: t[i] }));
};

/** 1-14 of either paksha, then Pournami (index 14) and Amavasya (index 15). */
export const TITHIS = zip(
  'Padyami,Vidiya,Tadiya,Chavithi,Panchami,Shashthi,Saptami,Ashtami,Navami,Dashami,Ekadashi,Dvadashi,Trayodashi,Chaturdashi,Pournami,Amavasya',
  'పాడ్యమి,విదియ,తదియ,చవితి,పంచమి,షష్ఠి,సప్తమి,అష్టమి,నవమి,దశమి,ఏకాదశి,ద్వాదశి,త్రయోదశి,చతుర్దశి,పౌర్ణమి,అమావాస్య',
);
export const PAKSHAS = zip('Shukla,Krishna', 'శుక్ల పక్షం,కృష్ణ పక్షం');

/** Sunday first. */
export const VAARAMS = zip(
  'Sunday,Monday,Tuesday,Wednesday,Thursday,Friday,Saturday',
  'ఆదివారం,సోమవారం,మంగళవారం,బుధవారం,గురువారం,శుక్రవారం,శనివారం',
);

export const YOGAS = zip(
  'Vishkambha,Priti,Ayushman,Saubhagya,Shobhana,Atiganda,Sukarma,Dhriti,Shula,Ganda,Vriddhi,Dhruva,Vyaghata,Harshana,Vajra,Siddhi,Vyatipata,Variyan,Parigha,Shiva,Siddha,Sadhya,Shubha,Shukla,Brahma,Aindra,Vaidhriti',
  'విష్కంభం,ప్రీతి,ఆయుష్మాన్,సౌభాగ్యం,శోభనం,అతిగండం,సుకర్మ,ధృతి,శూలం,గండం,వృద్ధి,ధ్రువం,వ్యాఘాతం,హర్షణం,వజ్రం,సిద్ధి,వ్యతీపాతం,వరీయాన్,పరిఘం,శివం,సిద్ధం,సాధ్యం,శుభం,శుక్లం,బ్రహ్మం,ఐంద్రం,వైధృతి',
);

/** Seven repeating karanas, then the four fixed ones. */
export const KARANAS = zip(
  'Bava,Balava,Kaulava,Taitila,Garaji,Vanija,Vishti (Bhadra),Shakuni,Chatushpada,Naga,Kimstughna',
  'బవ,బాలవ,కౌలవ,తైతిల,గరజి,వణిజ,విష్టి (భద్ర),శకుని,చతుష్పాద,నాగవం,కింస్తుఘ్నం',
);

export const MASAMS = zip(
  'Chaitra,Vaishakha,Jyeshtha,Ashadha,Shravana,Bhadrapada,Ashvayuja,Kartika,Margashira,Pushya,Magha,Phalguna',
  'చైత్రం,వైశాఖం,జ్యేష్ఠం,ఆషాఢం,శ్రావణం,భాద్రపదం,ఆశ్వయుజం,కార్తీకం,మార్గశిరం,పుష్యం,మాఘం,ఫాల్గుణం',
);
export const ADHIKA: Name = { en: 'Adhika', te: 'అధిక' };

export const RITUS = zip(
  'Vasanta,Grishma,Varsha,Sharad,Hemanta,Shishira',
  'వసంత ఋతువు,గ్రీష్మ ఋతువు,వర్ష ఋతువు,శరదృతువు,హేమంత ఋతువు,శిశిర ఋతువు',
);
export const AYANAMS = zip('Uttarayanam,Dakshinayanam', 'ఉత్తరాయణం,దక్షిణాయనం');

/** 60-year cycle starting with Prabhava (1987-88). */
export const SAMVATSARAS = zip(
  'Prabhava,Vibhava,Shukla,Pramoduta,Prajotpatti,Angirasa,Shrimukha,Bhava,Yuva,Dhata,Ishvara,Bahudhanya,Pramathi,Vikrama,Vrisha,Chitrabhanu,Svabhanu,Tarana,Parthiva,Vyaya,Sarvajit,Sarvadhari,Virodhi,Vikriti,Khara,Nandana,Vijaya,Jaya,Manmatha,Durmukhi,Hevilambi,Vilambi,Vikari,Sharvari,Plava,Shubhakritu,Shobhakritu,Krodhi,Vishvavasu,Parabhava,Plavanga,Kilaka,Saumya,Sadharana,Virodhikritu,Paridhavi,Pramadicha,Ananda,Rakshasa,Nala,Pingala,Kalayukti,Siddharthi,Raudri,Durmati,Dundubhi,Rudhirodgari,Raktakshi,Krodhana,Akshaya',
  'ప్రభవ,విభవ,శుక్ల,ప్రమోదూత,ప్రజోత్పత్తి,అంగీరస,శ్రీముఖ,భావ,యువ,ధాత,ఈశ్వర,బహుధాన్య,ప్రమాది,విక్రమ,వృష,చిత్రభాను,స్వభాను,తారణ,పార్థివ,వ్యయ,సర్వజిత్,సర్వధారి,విరోధి,వికృతి,ఖర,నందన,విజయ,జయ,మన్మథ,దుర్ముఖి,హేవిళంబి,విళంబి,వికారి,శార్వరి,ప్లవ,శుభకృత్,శోభకృత్,క్రోధి,విశ్వావసు,పరాభవ,ప్లవంగ,కీలక,సౌమ్య,సాధారణ,విరోధికృత్,పరీధావి,ప్రమాదీచ,ఆనంద,రాక్షస,నల,పింగళ,కాళయుక్తి,సిద్ధార్థి,రౌద్రి,దుర్మతి,దుందుభి,రుధిరోద్గారి,రక్తాక్షి,క్రోధన,అక్షయ',
);

export const GANAS = zip('Deva,Manushya,Rakshasa', 'దేవ,మనుష్య,రాక్షస');
export const NADIS = zip('Adi,Madhya,Antya', 'ఆది,మధ్య,అంత్య');
export const YONIS = zip(
  'Horse,Elephant,Sheep,Serpent,Dog,Cat,Rat,Cow,Buffalo,Tiger,Deer,Monkey,Mongoose,Lion',
  'అశ్వం,గజం,మేకం,సర్పం,శునకం,మార్జాలం,మూషికం,గోవు,మహిషం,వ్యాఘ్రం,మృగం,వానరం,నకులం,సింహం',
);

/** Per nakshatra, Ashwini first. */
export const NAKSHATRA_GANA = [...'DMRMDMDDRRMMDRDRDRRMMDRRMMD'].map((c) => 'DMR'.indexOf(c));
export const NAKSHATRA_YONI = [0, 1, 2, 3, 3, 4, 5, 2, 5, 6, 6, 7, 8, 9, 8, 9, 10, 10, 4, 11, 12, 11, 13, 0, 13, 7, 1];
export const nadiOf = (nakshatra: number) => [0, 1, 2, 2, 1, 0][nakshatra % 6];

export const RASI_LORDS: PlanetId[] = [
  'mars', 'venus', 'mercury', 'moon', 'sun', 'mercury', 'venus', 'mars', 'jupiter', 'saturn', 'saturn', 'jupiter',
];
