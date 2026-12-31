import { useEffect, useState } from 'react';
import type { Chart } from './engine/chart';
import { nextRasiChanges, transits, type Method } from './engine/daily';
import { grahanaDosha, janmaShanti, kalaSarpa, kujaDosha, saturnFromMoon, type BirthFlaw, type Parihara } from './engine/doshas';
import { doshaYoga, gandantaGrahas } from './engine/highlights';
import { NAKSHATRAS, PLANET_IDS, PLANETS, RASIS, type Lang, type PlanetId } from './engine/names';
import { KARANAS, TITHIS, YOGAS } from './engine/panchangaNames';
import { Finding, LABELS, type Tone } from './Finding';

const TEXT = {
  en: {
    cancelledBadge: 'Present, with parihara',
    marsAt: (from: string, h: number) => `${from}: Mars in house ${h}`,
    split: (a: string, b: string) => `Grahas are on both sides of Rahu–Ketu: ${a} on one, ${b} on the other`, together: 'All seven grahas are on one side of Rahu–Ketu',
    in: (g: string, r: string) => `${g} in ${r}`, birth: (n: string, t: string, y: string, k: string) => `Nakshatra ${n}, tithi ${t}, yoga ${y}, karana ${k}`,
    clear: 'No Lagna or graha is near a junction', saturnAt: (h: number) => `Saturn is now in the ${h}th place from your Janma Rasi`, house: (n: number) => `house ${n}`, apart: 'apart', until: 'until', sandhi: 'from the junction', lagna: 'Lagna',
    kala: ['Kala Sarpa dosha', 'All seven grahas between Rahu and Ketu. A later tradition, not found in the older classics.'],
    reverse: 'from Ketu to Rahu (some call this Kala Amrita and treat it as milder)',
    types: ['Ananta', 'Kulika', 'Vasuki', 'Shankhapala', 'Padma', 'Mahapadma', 'Takshaka', 'Karkotaka', 'Shankhachuda', 'Ghataka', 'Vishadhara', 'Sheshanaga'],
    kuja: ['Kuja dosha', 'Mars in house 1, 2, 4, 7, 8 or 12. Looked at for marriage.'],
    from: { lagna: 'From Lagna', moon: 'From Moon', venus: 'From Venus' }, cancelled: 'Parihara (cancellation) applies:', notCancelled: 'No common parihara applies.',
    parihara: { ownSign: 'Mars in own or exaltation Rasi', jupiter: 'Mars with or aspected by Jupiter', moon: 'Mars with the Moon', houseSign: 'Exception for this house and Rasi', lagna: 'Karka or Simha Lagna' } satisfies Record<Parihara, string>,
    grahana: ['Grahana dosha', 'The Sun or Moon in the same Rasi as Rahu or Ketu. Closer is stronger.'],
    shanti: ['Janma shanti', 'Nakshatra, tithi, yoga or karana at birth for which tradition advises a shanti.'],
    flaws: { gandamula: 'Gandamula nakshatra', amavasya: 'Born on Amavasya', chaturdashi: 'Born on Krishna Chaturdashi', vyatipata: 'Vyatipata yoga', vaidhriti: 'Vaidhriti yoga', vishti: 'Vishti (Bhadra) karana' } satisfies Record<BirthFlaw, string>,
    ganda: ['Gandanta', 'Lagna or a graha within 3°20′ of a water–fire junction.'],
    shani: ['Ashtama / Ardhashtama Shani (now)', 'Saturn passing through the 8th or 4th from the Janma Rasi.'],
    saturn: { ashtama: 'Ashtama Shani', ardhashtama: 'Ardhashtama Shani' },
    note: 'A dosha is one factor, not a verdict. Rules and pariharas differ between traditions; ask a priest or astrologer before any shanti.',
  },
  te: {
    cancelledBadge: 'ఉంది, పరిహారం ఉంది',
    marsAt: (from: string, h: number) => `${from}: కుజుడు ${h}వ భావంలో`,
    split: (a: string, b: string) => `గ్రహాలు రాహు కేతువులకు రెండు వైపులా ఉన్నాయి: ఒకవైపు ${a}; మరోవైపు ${b}`, together: 'ఏడు గ్రహాలూ రాహు కేతువులకు ఒకే వైపు ఉన్నాయి',
    in: (g: string, r: string) => `${g} ${r} రాశిలో`, birth: (n: string, t: string, y: string, k: string) => `నక్షత్రం ${n}, తిథి ${t}, యోగం ${y}, కరణం ${k}`,
    clear: 'లగ్నం, గ్రహాలు ఏవీ సంధికి దగ్గరగా లేవు', saturnAt: (h: number) => `శని ప్రస్తుతం మీ జన్మ రాశి నుండి ${h}వ స్థానంలో ఉన్నాడు`, house: (n: number) => `${n}వ భావం`, apart: 'దూరం', until: 'వరకు', sandhi: 'సంధి నుండి', lagna: 'లగ్నం',
    kala: ['కాలసర్ప దోషం', 'ఏడు గ్రహాలూ రాహు కేతువుల మధ్య ఉండటం. ఇది తర్వాతి సంప్రదాయం; ప్రాచీన గ్రంథాలలో లేదు.'],
    reverse: 'కేతువు నుండి రాహువు వైపు (కొందరు దీనిని కాల అమృతం అని, తక్కువ దోషమని అంటారు)',
    types: ['అనంత', 'గుళిక', 'వాసుకి', 'శంఖపాల', 'పద్మ', 'మహాపద్మ', 'తక్షక', 'కర్కోటక', 'శంఖచూడ', 'ఘాతక', 'విషధర', 'శేషనాగ'],
    kuja: ['కుజ దోషం', 'కుజుడు 1, 2, 4, 7, 8, 12 భావాలలో ఉండటం. వివాహానికి చూస్తారు.'],
    from: { lagna: 'లగ్నం నుండి', moon: 'చంద్రుడి నుండి', venus: 'శుక్రుడి నుండి' }, cancelled: 'పరిహారం ఉంది:', notCancelled: 'సాధారణ పరిహార నియమాలు ఏవీ వర్తించవు.',
    parihara: { ownSign: 'కుజుడు స్వక్షేత్రం లేదా ఉచ్ఛలో', jupiter: 'కుజుడికి గురు యుతి లేదా దృష్టి', moon: 'చంద్ర కుజ యుతి', houseSign: 'ఈ భావం, రాశికి మినహాయింపు', lagna: 'కర్కాటక లేదా సింహ లగ్నం' } satisfies Record<Parihara, string>,
    grahana: ['గ్రహణ దోషం', 'సూర్యుడు లేదా చంద్రుడు రాహు కేతువులతో ఒకే రాశిలో ఉండటం. దగ్గరైతే బలం ఎక్కువ.'],
    shanti: ['జన్మ శాంతి', 'శాంతి చేయించాలని చెప్పే జన్మ నక్షత్రం, తిథి, యోగం లేదా కరణం.'],
    flaws: { gandamula: 'గండమూల నక్షత్రం', amavasya: 'అమావాస్య జననం', chaturdashi: 'కృష్ణ చతుర్దశి జననం', vyatipata: 'వ్యతీపాత యోగం', vaidhriti: 'వైధృతి యోగం', vishti: 'విష్టి (భద్ర) కరణం' } satisfies Record<BirthFlaw, string>,
    ganda: ['గండాంతం', 'జల–అగ్ని రాశుల సంధికి 3°20′ లోపు లగ్నం లేదా గ్రహం.'],
    shani: ['అష్టమ / అర్ధాష్టమ శని (ప్రస్తుతం)', 'జన్మ రాశి నుండి 8 లేదా 4వ స్థానంలో శని సంచారం.'],
    saturn: { ashtama: 'అష్టమ శని', ardhashtama: 'అర్ధాష్టమ శని' },
    note: 'దోషం ఒక అంశం మాత్రమే, తుది తీర్పు కాదు. నియమాలు, పరిహారాలు సంప్రదాయాన్ని బట్టి మారుతాయి; శాంతి చేయించే ముందు పురోహితుడు లేదా జ్యోతిష్యుడిని సంప్రదించండి.',
  },
};

interface Props {
  chart: Chart;
  lang: Lang;
  node: 'mean' | 'true';
  method: Method;
  date: (d: Date) => string;
}

export function Doshas({ chart, lang, node, method, date }: Props) {
  const t = TEXT[lang];
  const moon = chart.planets.moon;
  const [shani, setShani] = useState<{ kind?: 'ashtama' | 'ardhashtama'; house: number; until: Date }>();

  useEffect(() => {
    let stale = false;
    const now = new Date();
    setShani(undefined);
    Promise.all([transits(now, node, method), nextRasiChanges(now, node, method)]).then(([sky, changes]) => {
      const house = ((sky.saturn.rasi - moon.rasi + 12) % 12) + 1;
      if (!stale) setShani({ kind: saturnFromMoon(moon.rasi, sky.saturn.rasi), house, until: changes.saturn.at });
    }, () => undefined);
    return () => { stale = true; };
  }, [moon.rasi, node, method]);

  const kala = kalaSarpa(chart);
  const kuja = kujaDosha(chart);
  const grahana = grahanaDosha(chart);
  const shanti = janmaShanti(chart);
  const ganda = gandantaGrahas(chart);
  const degrees = (x: number) => `${Math.floor(x)}° ${String(Math.floor((x % 1) * 60)).padStart(2, '0')}′`;
  const rasiName = (r: number) => RASIS[r][lang].split(' ')[0];

  const l = LABELS[lang];
  const names = (ids: PlanetId[]) => ids.map((id) => PLANETS[id][lang]).join(', ');
  const marsHouses = (['lagna', 'moon', 'venus'] as const).map((from) => ({ from, ...doshaYoga(chart).kuja[from] }));
  const others = PLANET_IDS.filter((id) => id !== 'rahu' && id !== 'ketu');
  const ahead = others.filter((id) => (chart.planets[id].longitude - chart.planets.rahu.longitude + 360) % 360 < 180);
  const p = chart.panchanga;

  // Each dosha: its name and rule, whether it is there, and this chart's facts for and against.
  const all: { key: string; text: string[]; present: boolean; status?: string; tone?: Tone; there: string[]; missing: string[] }[] = [
    {
      key: 'kuja', text: t.kuja, present: kuja.from.length > 0,
      ...(kuja.parihara.length ? { status: t.cancelledBadge, tone: 'mixed' as Tone } : {}),
      there: [
        ...marsHouses.filter((m) => m.dosha).map((m) => t.marsAt(t.from[m.from], m.house)),
        ...kuja.parihara.map((x) => `${t.cancelled} ${t.parihara[x]}`),
      ],
      missing: [
        ...marsHouses.filter((m) => !m.dosha).map((m) => t.marsAt(t.from[m.from], m.house)),
        ...(kuja.from.length && !kuja.parihara.length ? [t.notCancelled] : []),
      ],
    },
    {
      key: 'kala', text: t.kala, present: !!kala,
      there: kala ? [t.together, `${t.types[kala.type - 1]} · ${t.house(kala.type)}`, ...(kala.forward ? [] : [t.reverse])] : [],
      missing: kala ? [] : [t.split(names(ahead), names(others.filter((id) => !ahead.includes(id))))],
    },
    {
      key: 'grahana', text: t.grahana, present: grahana.length > 0,
      there: grahana.map((g) => `${PLANETS[g.light][lang]} + ${PLANETS[g.node][lang]} · ${degrees(g.apart)} ${t.apart}`),
      missing: grahana.length ? [] : (['sun', 'moon', 'rahu', 'ketu'] as const).map((id) => t.in(PLANETS[id][lang], rasiName(chart.planets[id].rasi))),
    },
    {
      key: 'shanti', text: t.shanti, present: shanti.length > 0,
      there: shanti.map((f) => (f === 'gandamula' ? `${t.flaws[f]}: ${NAKSHATRAS[moon.nakshatra][lang]} - ${moon.pada}` : t.flaws[f])),
      missing: shanti.length ? [] : [t.birth(NAKSHATRAS[moon.nakshatra][lang], TITHIS[p.tithi][lang], YOGAS[p.yoga][lang], KARANAS[p.karana][lang])],
    },
    {
      key: 'ganda', text: t.ganda, present: ganda.length > 0,
      there: ganda.map((g) => `${g.id === 'lagna' ? t.lagna : PLANETS[g.id][lang]} · ${rasiName(g.rasi)} · ${degrees(g.apart)} ${t.sandhi}`),
      missing: ganda.length ? [] : [t.clear],
    },
    ...(shani ? [{
      key: 'shani', text: t.shani, present: !!shani.kind,
      there: shani.kind ? [t.saturnAt(shani.house), `${t.saturn[shani.kind]} · ${date(shani.until)} ${t.until}`] : [],
      missing: shani.kind ? [] : [t.saturnAt(shani.house)],
    }] : []),
  ];
  // Those that are there come first.
  const sorted = [...all].sort((a, b) => Number(b.present) - Number(a.present));

  return (
    <>
      {sorted.map((d) => (
        <Finding
          key={d.key} lang={lang} name={d.text[0]} status={d.status ?? (d.present ? l.yes : l.no)} tone={d.tone ?? (d.present ? 'bad' : 'off')}
          there={d.there} missing={d.missing} rule={d.text[1]}
        />
      ))}
      <p className="hint">{t.note}</p>
    </>
  );
}
