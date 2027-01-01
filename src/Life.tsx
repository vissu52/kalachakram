import { useEffect, useState } from 'react';
import type { BirthDetails, Chart } from './engine/chart';
import { kujaDosha } from './engine/doshas';
import { AREAS, judge, karakasOf, type Area, type Dignity, type Factor, type Verdict } from './engine/life';
import { dhanaYogas, rajaYogas } from './engine/moreYogas';
import { NAKSHATRAS, PLANETS, RASIS, type Lang, type PlanetId } from './engine/names';
import { positivity } from './engine/positivity';
import { RASI_LORDS } from './engine/panchangaNames';
import { SEVEN, shadbala, type Graha, type Shadbala } from './engine/shadbala';
import { Strengths } from './Strengths';
import { AgeGroups } from './AgeGroups';
import { Windows } from './Windows';
import { message } from './messages';
import { Rule, type Tone } from './Finding';
import { Fold } from './Fold';
import { FIELDS, LAGNA, MOON, THROUGH } from './lifeTexts';

const TEXT = {
  en: {
    working: 'Calculating…', approx: 'The birth time is approximate. The Lagna, houses and divisional charts may be wrong, so read this with caution.',
    noGender: 'Choose the gender on the Birth tab for a fuller reading of marriage.',
    married: 'You are married: read this for married life and the bond with your spouse.', haveChildren: 'You have children: read this for their progress and your bond with them.',
    work: { student: 'As a student, use these fields when choosing a course.', job: 'In a job: the 10th and 6th houses matter most.', business: 'In business: the 7th, 10th and 11th houses matter too.', home: 'Home maker: read this for the standing and work you take on.', retired: 'Retired: read this for your standing and what you take up now.' },
    shadbala: (g: string, pct: number) => `${g}: Shadbala ${pct}% of what is needed`, sarva: (h: number, p: number) => `House ${h}: ${p} Ashtakavarga points`, bhinna: (g: string, p: number) => `${g}: ${p} of 8 own points`,
    views: ['Life areas', 'Ages and turning points'],
    overview: 'Overview', reading: 'In your chart', reasons: 'Why', total: 'Total points', ordinary: 'No special strength or weakness.',
    person: (lagna: string, nature: string) => `With ${lagna} rising, the nature is ${nature}.`,
    mind: (rasi: string, star: string, mood: string) => `The Moon is in ${rasi} (${star}), so the mind is ${mood}.`,
    lagnaLord: (g: string, h: number, t: string) => `The Lagna lord ${g} is in house ${h}: much of life turns around ${t}.`,
    best: (g: string) => `${g} is the best placed graha.`,
    strongAreas: (a: string) => `Naturally supported: ${a}.`, careAreas: (a: string) => `Needs more effort: ${a}.`,
    names: { education: 'Education', career: 'Career', marriage: 'Marriage', children: 'Children', wealth: 'Wealth', health: 'Health' } satisfies Record<Area, string>,
    verdict: { strong: 'Strong', mixed: 'Moderate', care: 'Needs care' } satisfies Record<Verdict, string>,
    result: {
      strong: (a: string) => `${a} is well supported in this chart; results tend to come with reasonable effort.`,
      mixed: (a: string) => `${a} has both support and obstacles; results depend on effort and on the running dasa.`,
      care: (a: string) => `${a} asks for patience and steady effort; results may come later than expected.`,
    },
    through: (a: string, h: number, t: string) => `${a} works through house ${h}: ${t}.`,
    fields: (f: string) => `Suited fields: ${f}.`,
    raja: 'A Raja yoga involves the 10th lord, which helps rise in position.', dhana: 'A Dhana yoga is present, which helps build wealth.',
    kuja: 'Kuja dosha is present; see the Doshas tab and match charts before marriage.', kujaOk: 'Kuja dosha is present but has a parihara; see the Doshas tab.',
    healthNote: 'This is not medical advice; see a doctor for any health concern.', childNote: 'This is not a medical judgement on having children.',
    lordPlace: (h: number, g: string, at: number) => `Lord of house ${h}, ${g}, is in house ${at}`,
    dignity: { exalted: 'is exalted', own: 'is in its own rasi', debilitated: 'is debilitated', bhanga: 'is debilitated, but cancelled (neecha bhanga)', combust: 'is combust' } satisfies Record<Dignity, string>,
    occupant: (g: string, h: number) => `${g} is in house ${h}`, aspect: (g: string, h: number) => `${g} looks at house ${h}`,
    karaka: (g: string, at: number) => `Karaka ${g} is in house ${at}`,
    varga: (g: string, n: number, strong: boolean) => `${g} is ${strong ? 'strong' : 'debilitated'} in D${n}`,
    rule: (houses: string, karakas: string, care: number, strong: number, varga?: number) => `Judged from house ${houses}, its lord, the karaka ${karakas}${varga ? `, D${varga}` : ''}, Shadbala and Ashtakavarga. Lords in 1, 2, 4, 5, 7, 9, 10, 11 help; in 6, 8, 12 they hinder. Each ✓ is +1 and each ✗ −1 (the lord’s house and dignity count twice). Total ${strong} or more: strong; ${care} or less: needs care.`,
    note: 'A reading by Parashari principles from the house, its lord and karaka. It shows tendencies, not fixed events; dasa and transit decide the timing.',
  },
  te: {
    working: 'లెక్కిస్తోంది…', approx: 'పుట్టిన సమయం సుమారుగా ఇచ్చారు. లగ్నం, భావాలు, వర్గ చక్రాలు మారవచ్చు, కాబట్టి జాగ్రత్తగా చూడండి.',
    noGender: 'వివాహ ఫలం పూర్తిగా చూడటానికి జననం ట్యాబ్‌లో లింగం ఎంచుకోండి.',
    married: 'మీరు వివాహితులు: దీనిని దాంపత్య జీవితం, జీవిత భాగస్వామితో బంధంగా చూడండి.', haveChildren: 'మీకు సంతానం ఉంది: దీనిని వారి అభివృద్ధి, వారితో బంధంగా చూడండి.',
    work: { student: 'విద్యార్థి: కోర్సు ఎంచుకునేటప్పుడు ఈ రంగాలు చూడండి.', job: 'ఉద్యోగం: 10, 6 భావాలు ముఖ్యం.', business: 'వ్యాపారం: 7, 10, 11 భావాలు కూడా ముఖ్యం.', home: 'గృహ నిర్వహణ: మీరు చేపట్టే పనులు, గుర్తింపుగా చూడండి.', retired: 'విశ్రాంత జీవితం: గౌరవం, ఇప్పుడు చేపట్టే పనులుగా చూడండి.' },
    shadbala: (g: string, pct: number) => `${g}: షడ్బలం కావలసిన దానిలో ${pct}%`, sarva: (h: number, p: number) => `${h}వ భావంలో సర్వాష్టక బిందువులు ${p}`, bhinna: (g: string, p: number) => `${g}: స్వంత బిందువులు 8కి ${p}`,
    views: ['జీవిత రంగాలు', 'వయస్సు దశలు, మలుపులు'],
    overview: 'సాధారణ పరిచయం', reading: 'మీ జాతకంలో', reasons: 'కారణాలు', total: 'మొత్తం బిందువులు', ordinary: 'ప్రత్యేక బలం గాని, లోపం గాని లేదు.',
    person: (lagna: string, nature: string) => `${lagna} లగ్నం కావడం వల్ల స్వభావంలో ${nature} కనిపిస్తాయి.`,
    mind: (rasi: string, star: string, mood: string) => `చంద్రుడు ${rasi} రాశిలో (${star}) ఉన్నాడు, కాబట్టి మనసు ${mood} ఉంటుంది.`,
    lagnaLord: (g: string, h: number, t: string) => `లగ్నాధిపతి ${g} ${h}వ భావంలో ఉన్నాడు: జీవితంలో ముఖ్య భాగం ${t} చుట్టూ తిరుగుతుంది.`,
    best: (g: string) => `${g} అత్యంత అనుకూల స్థితిలో ఉన్నాడు.`,
    strongAreas: (a: string) => `సహజంగా అనుకూలమైనవి: ${a}.`, careAreas: (a: string) => `ఎక్కువ ప్రయత్నం కావలసినవి: ${a}.`,
    names: { education: 'విద్య', career: 'వృత్తి', marriage: 'వివాహం', children: 'సంతానం', wealth: 'ధనం', health: 'ఆరోగ్యం' } satisfies Record<Area, string>,
    verdict: { strong: 'బలం', mixed: 'మధ్యమం', care: 'శ్రద్ధ అవసరం' } satisfies Record<Verdict, string>,
    result: {
      strong: (a: string) => `ఈ జాతకంలో ${a} విషయానికి మంచి బలం ఉంది; తగిన ప్రయత్నంతో ఫలితం వస్తుంది.`,
      mixed: (a: string) => `${a} విషయంలో అనుకూలత, అడ్డంకులు రెండూ ఉన్నాయి; ప్రయత్నం, నడుస్తున్న దశ బట్టి ఫలితం.`,
      care: (a: string) => `${a} విషయంలో ఓర్పు, నిలకడైన ప్రయత్నం అవసరం; ఫలితం అనుకున్నదానికంటే ఆలస్యం కావచ్చు.`,
    },
    through: (a: string, h: number, t: string) => `${a} విషయం ${h}వ భావం ద్వారా నడుస్తుంది: ${t}.`,
    fields: (f: string) => `అనుకూల రంగాలు: ${f}.`,
    raja: '10వ అధిపతికి రాజ యోగ సంబంధం ఉంది; పదవిలో ఎదుగుదలకు సహాయం.', dhana: 'ధన యోగం ఉంది; సంపద కూడబెట్టడానికి సహాయం.',
    kuja: 'కుజ దోషం ఉంది; దోషాలు ట్యాబ్ చూడండి, వివాహానికి ముందు జాతకాలు పొంతన చూడండి.', kujaOk: 'కుజ దోషం ఉన్నా పరిహారం ఉంది; దోషాలు ట్యాబ్ చూడండి.',
    healthNote: 'ఇది వైద్య సలహా కాదు; ఆరోగ్య సమస్యలకు వైద్యుడిని సంప్రదించండి.', childNote: 'ఇది సంతానం కలగడంపై వైద్యపరమైన నిర్ణయం కాదు.',
    lordPlace: (h: number, g: string, at: number) => `${h}వ అధిపతి ${g} ${at}వ భావంలో ఉన్నాడు`,
    dignity: { exalted: 'ఉచ్ఛలో ఉన్నాడు', own: 'స్వక్షేత్రంలో ఉన్నాడు', debilitated: 'నీచలో ఉన్నాడు', bhanga: 'నీచలో ఉన్నా భంగమైంది', combust: 'అస్తంగతుడు' } satisfies Record<Dignity, string>,
    occupant: (g: string, h: number) => `${g} ${h}వ భావంలో ఉన్నాడు`, aspect: (g: string, h: number) => `${g} ${h}వ భావాన్ని చూస్తున్నాడు`,
    karaka: (g: string, at: number) => `కారకుడు ${g} ${at}వ భావంలో ఉన్నాడు`,
    varga: (g: string, n: number, strong: boolean) => `D${n}లో ${g} ${strong ? 'బలంగా ఉన్నాడు' : 'నీచలో ఉన్నాడు'}`,
    rule: (houses: string, karakas: string, care: number, strong: number, varga?: number) => `${houses} భావం, దాని అధిపతి, కారకుడు (${karakas})${varga ? `, D${varga}` : ''}, షడ్బలం, అష్టకవర్గం చూస్తారు. అధిపతులు 1, 2, 4, 5, 7, 9, 10, 11లో ఉంటే అనుకూలం; 6, 8, 12లో ఉంటే ఆటంకం. ప్రతి ✓ కి +1, ✗ కి −1 (అధిపతి స్థానం, బలం రెండు రెట్లు). మొత్తం ${strong} లేదా ఎక్కువ: బలం; ${care} లేదా తక్కువ: శ్రద్ధ అవసరం.`,
    note: 'భావం, భావాధిపతి, కారకుల ఆధారంగా పరాశర పద్ధతిలో చేసిన పఠనం. ఇవి ధోరణులు మాత్రమే, కచ్చితమైన సంఘటనలు కాదు; ఎప్పుడు జరుగుతుందో దశ, గోచారం నిర్ణయిస్తాయి.',
  },
};

const TONE: Record<Verdict, Tone> = { strong: 'good', mixed: 'mixed', care: 'bad' };

export function Life({ chart, lang, birth, node, date }: { chart: Chart; lang: Lang; birth: BirthDetails; node: 'mean' | 'true'; date: (d: Date) => string }) {
  const [view, setView] = useState(0);
  const t = TEXT[lang];
  const [shad, setShad] = useState<{ for: Chart; values: Record<Graha, Shadbala> }>();
  const [error, setError] = useState('');

  useEffect(() => {
    let stale = false;
    setError('');
    shadbala(chart, birth).then(
      (values) => { if (!stale) setShad({ for: chart, values }); },
      (err: Error) => { if (!stale) setError(err.message); },
    );
    return () => { stale = true; };
    // The chart changes whenever anything that Shadbala uses does.
  }, [chart]);
  const name = (id: PlanetId) => PLANETS[id][lang];
  const rasiName = (r: number) => RASIS[r][lang].split(' ')[0];
  const moon = chart.planets.moon;
  const houseOf = (rasi: number) => ((rasi - chart.lagna.rasi + 12) % 12) + 1;
  const lagnaLord = RASI_LORDS[chart.lagna.rasi];
  const lordHouse = houseOf(chart.planets[lagnaLord].rasi);
  if (error) return <p role="alert">{message(error, lang)}</p>;
  if (shad?.for !== chart) return <p>{t.working}</p>;
  const strength = Object.fromEntries(SEVEN.map((id) => [id, shad.values[id].ratio]));
  const areas = AREAS.map((a) => ({ ...judge(chart, a.area, { gender: birth.gender, strength }), karakas: karakasOf(a.area, birth.gender), varga: a.varga, limits: a.limits }));
  const listed = (v: Verdict) => areas.filter((a) => a.verdict === v).map((a) => t.names[a.area]).join(', ');
  const kuja = kujaDosha(chart);
  const tenth = RASI_LORDS[(chart.lagna.rasi + 9) % 12];

  const reason = (f: Factor) => {
    switch (f.kind) {
      case 'lordPlace': return t.lordPlace(f.house, name(f.lord), f.at);
      case 'dignity': return `${name(f.planet)} ${t.dignity[f.dignity]}`;
      case 'occupant': return t.occupant(name(f.planet), f.house);
      case 'aspect': return t.aspect(name(f.planet), f.house);
      case 'karaka': return t.karaka(name(f.planet), f.at);
      case 'varga': return t.varga(name(f.planet), f.n, f.strong);
      case 'shadbala': return t.shadbala(name(f.planet), Math.round(f.ratio * 100));
      case 'sarva': return t.sarva(f.house, f.points);
      case 'bhinna': return t.bhinna(name(f.planet), f.points);
    }
  };

  /** What particular to this chart belongs in one area's write-up. */
  const extra = (area: Area, lord: PlanetId) => {
    const lines: string[] = [];
    // The lord of the area and any graha sitting in its house colour the choice of work.
    const house = area === 'career' ? 10 : area === 'education' ? 5 : 0;
    if (house && !(area === 'career' && birth.work === 'retired')) {
      const rasi = (chart.lagna.rasi + house - 1) % 12;
      const who = [lord === RASI_LORDS[rasi] ? lord : RASI_LORDS[rasi], ...(Object.keys(chart.planets) as PlanetId[]).filter((id) => chart.planets[id].rasi === rasi)];
      lines.push(t.fields([...new Set(who)].map((id) => `${name(id)} – ${FIELDS[lang][id]}`).join('; ')));
    }
    if (area === 'career' && rajaYogas(chart).some((y) => y.pair.includes(tenth))) lines.push(t.raja);
    if (area === 'wealth' && dhanaYogas(chart).length) lines.push(t.dhana);
    if (area === 'career' && birth.work) lines.push(t.work[birth.work]);
    if (area === 'marriage' && birth.marital === 'married') lines.push(t.married);
    if (area === 'marriage' && !birth.gender) lines.push(t.noGender);
    if (area === 'children' && birth.children === 'have') lines.push(t.haveChildren);
    if (area === 'marriage' && birth.marital !== 'married' && kuja.from.length) lines.push(kuja.parihara.length ? t.kujaOk : t.kuja);
    if (area === 'children') lines.push(t.childNote);
    if (area === 'health') lines.push(t.healthNote);
    return lines;
  };

  return (
    <>
      {birth.timeKnown === 'approx' && <p className="current">{t.approx}</p>}
      <div className="chips two">
        {t.views.map((label, i) => <button type="button" key={label} className={i === view ? 'active' : ''} aria-pressed={i === view} onClick={() => setView(i)}>{label}</button>)}
      </div>
      {view === 1 ? (
        <AgeGroups
          chart={chart} lang={lang} node={node} date={date} strength={strength}
          areas={areas.map((a) => ({ area: a.area, name: t.names[a.area], verdict: a.verdict, label: t.verdict[a.verdict] }))}
        />
      ) : <>
      <section className="finding">
        <h3><span>{t.overview}</span></h3>
        <p>{t.person(rasiName(chart.lagna.rasi), LAGNA[lang][chart.lagna.rasi])}</p>
        <p>{t.mind(rasiName(moon.rasi), NAKSHATRAS[moon.nakshatra][lang], MOON[lang][moon.rasi])}</p>
        <p>{t.lagnaLord(name(lagnaLord), lordHouse, THROUGH[lang][lordHouse - 1])}</p>
        <p>{t.best(name(positivity(chart)[0].planet))}</p>
        {listed('strong') && <p><b>{t.strongAreas(listed('strong'))}</b></p>}
        {listed('care') && <p><b>{t.careAreas(listed('care'))}</b></p>}
      </section>

      {areas.map((a) => (
        <Fold key={a.area} title={t.names[a.area]} result={t.verdict[a.verdict]}>
          <section className="finding">
            <h3><span>{t.reading}</span><b className={`badge ${TONE[a.verdict]}`}>{t.verdict[a.verdict]}</b></h3>
            <p>{t.result[a.verdict](t.names[a.area])}</p>
            <p>{t.through(t.names[a.area], a.at, THROUGH[lang][a.at - 1])}</p>
            {extra(a.area, a.lord).map((line) => <p key={line}>{line}</p>)}
            <h4>{t.reasons}</h4>
            <ul>
              {a.factors.map((f) => <li key={reason(f)} className={f.good === false ? 'lacks' : f.good ? 'has' : ''}>{reason(f)}</li>)}
            </ul>
            <p><b>{t.total}: {a.score > 0 ? `+${a.score}` : a.score}</b></p>
            {(a.area === 'career' || a.area === 'marriage' || a.area === 'children') && <Windows chart={chart} house={a.houses[0]} lang={lang} date={date} />}
            <Rule lang={lang}>{t.rule(a.houses.join(', '), a.karakas.map(name).join(', '), a.limits[0], a.limits[1], a.varga)}</Rule>
          </section>
        </Fold>
      ))}
      <Strengths chart={chart} lang={lang} shad={shad.values} />
      <p className="hint">{t.note}</p>
      </>}
    </>
  );
}
