import { useEffect, useState } from 'react';
import { activation } from './engine/activation';
import type { Chart, Position } from './engine/chart';
import { nextRasiChanges, transits, type Method, type RasiChange } from './engine/daily';
import { PLANETS, RASIS, type Lang, type PlanetId } from './engine/names';
import { phalam } from './engine/phalam';
import { BHAVAS } from './HouseLords';
import { dignities, transitPoints, type Dignity } from './engine/strength';
import { message } from './messages';

const TEXT = {
  en: {
    title: 'What is active now', pratyantar: 'Pratyantar dasa', strength: 'Strength at birth', nowStrength: 'Strength now', plain: 'ordinary', points: 'Ashtakavarga', own: 'its own', total: 'total for the rasi',
    overall: { good: 'On balance: favourable', bad: 'On balance: take care', mixed: 'On balance: mixed' },
    dignity: { exalted: 'exalted', debilitated: 'debilitated', own: 'own rasi', combust: 'combust', retrograde: 'retrograde' },
    maha: 'Mahadasa', antar: 'Antardasa', birth: 'At birth', sits: 'Sits in house', owns: 'Owns', sees: 'Looks at',
    now: 'Now in transit', inHouse: (h: number, r: string) => `In ${r}: house ${h} from Lagna`, fromRasi: (h: number) => `House ${h} from Janma Rasi`,
    upto: 'until', both: 'Activated both by birth and now', none: 'No house is activated both ways at present.',
    note: 'Houses activated by birth and touched again in transit are where results are most likely to show. The transit result is counted from the Janma Rasi. A general guide only.',
  },
  te: {
    title: 'ఇప్పుడు ఏవి క్రియాశీలం', pratyantar: 'ప్రత్యంతర్దశ', strength: 'జాతకంలో బలం', nowStrength: 'ప్రస్తుత బలం', plain: 'సాధారణం', points: 'అష్టకవర్గం', own: 'స్వంత బిందువులు', total: 'రాశి సర్వాష్టక బిందువులు',
    overall: { good: 'మొత్తం మీద: అనుకూలం', bad: 'మొత్తం మీద: జాగ్రత్త', mixed: 'మొత్తం మీద: మధ్యమం' },
    dignity: { exalted: 'ఉచ్ఛ', debilitated: 'నీచ', own: 'స్వక్షేత్రం', combust: 'అస్తంగతం', retrograde: 'వక్రం' },
    maha: 'మహాదశ', antar: 'అంతర్దశ', birth: 'జాతకంలో', sits: 'ఉన్న భావం', owns: 'అధిపత్యం', sees: 'చూసే భావాలు',
    now: 'ప్రస్తుత గోచారం', inHouse: (h: number, r: string) => `${r}లో: లగ్నం నుండి ${h}వ భావం`, fromRasi: (h: number) => `జన్మ రాశి నుండి ${h}వ స్థానం`,
    upto: 'వరకు', both: 'జాతకంలోనూ, ఇప్పుడూ క్రియాశీలమైన భావాలు', none: 'ప్రస్తుతం రెండు విధాలా క్రియాశీలమైన భావం లేదు.',
    note: 'జాతకంలో క్రియాశీలమై, గోచారంలో మళ్ళీ తాకిన భావాలలో ఫలితం ఎక్కువగా కనిపించే అవకాశం ఉంది. గోచార ఫలితం జన్మ రాశి నుండి. ఇది సాధారణ సూచన మాత్రమే.',
  },
};

interface Props {
  chart: Chart;
  lang: Lang;
  maha: PlanetId;
  antar: PlanetId;
  pratyantar?: PlanetId;
  node: 'mean' | 'true';
  method: Method;
  date: (d: Date) => string;
}

export function DasaEffects({ chart, lang, maha, antar, pratyantar, node, method, date }: Props) {
  const [sky, setSky] = useState<{ positions: Record<PlanetId, Position>; changes: Record<PlanetId, RasiChange> }>();
  const [error, setError] = useState('');
  const t = TEXT[lang];

  useEffect(() => {
    let stale = false;
    const now = new Date();
    setSky(undefined);
    setError('');
    Promise.all([transits(now, node, method), nextRasiChanges(now, node, method)]).then(
      ([positions, changes]) => { if (!stale) setSky({ positions, changes }); },
      (err: Error) => { if (!stale) setError(err.message); },
    );
    return () => { stale = true; };
  }, [node, method]);

  if (error) return <p role="alert">{message(error, lang)}</p>;
  if (!sky) return null;

  const houses = (list: number[]) => list.join(', ') || '–';
  const rasiName = (r: number) => RASIS[r][lang].split(' ')[0];

  const card = (role: string, id: PlanetId) => {
    const at = sky.positions[id];
    const a = activation(id, chart.lagna.rasi, chart.planets[id].rasi, at.rasi);
    const fromRasi = ((at.rasi - chart.planets.moon.rasi + 12) % 12) + 1;
    const result = phalam(id, fromRasi, lang);
    // Retrograde alone is neither a help nor a harm here.
    const born = dignities(id, chart.lagna, chart.planets);
    const current = dignities(id, chart.lagna, sky.positions);
    const points = transitPoints(id, at.rasi, chart.lagna, chart.planets);
    const lift = (list: Dignity[]) =>
      (list.includes('exalted') || list.includes('own') ? 1 : 0) - (list.includes('debilitated') || list.includes('combust') ? 1 : 0);
    const score =
      (result.nature === 'good' ? 1 : result.nature === 'bad' ? -1 : 0) +
      (points.own === undefined ? 0 : points.own >= 5 ? 1 : points.own <= 3 ? -1 : 0) +
      (points.total >= 30 ? 1 : points.total < 25 ? -1 : 0) +
      lift(current);
    const overall = score > 0 ? 'good' : score < 0 ? 'bad' : 'mixed';
    const named = (list: Dignity[]) => list.map((d) => t.dignity[d]).join(', ') || t.plain;
    return (
      <section key={role} className="effect">
        <h3>{role}: {PLANETS[id][lang]}</h3>
        <p><b>{t.birth}</b> · {t.sits} {a.sits} · {t.owns} {houses(a.owns)} · {t.sees} {houses(a.sees)}</p>
        <p>
          <b>{t.now}</b> · {t.inHouse(a.now, rasiName(at.rasi))} · {t.sees} {houses(a.nowSees)} ({date(sky.changes[id].at)} {t.upto})
        </p>
        <p className={result.nature === 'mixed' ? '' : result.nature}>{t.fromRasi(fromRasi)}: {result.text}</p>
        <p><b>{t.strength}</b>: {named(born)}</p>
        <p><b>{t.nowStrength}</b>: {named(current)}</p>
        <p>
          <b>{t.points}</b>:{' '}
          {points.own !== undefined && <span className={points.own >= 5 ? 'good' : points.own <= 3 ? 'bad' : ''}>{t.own} {points.own}/8 · </span>}
          <span className={points.total >= 30 ? 'good' : points.total < 25 ? 'bad' : ''}>{t.total} {points.total}</span>
        </p>
        <p className={overall === 'mixed' ? '' : overall}><b>{t.overall[overall]}</b></p>
        <p><b>{t.both}</b></p>
        {a.touched.length === 0 && <p>{t.none}</p>}
        <ul>
          {a.touched.map((h) => <li key={h}><b>{h}. {BHAVAS[h - 1][lang][0]}</b>: {BHAVAS[h - 1][lang][1]}</li>)}
        </ul>
      </section>
    );
  };

  return (
    <>
      <h2>{t.title}</h2>
      {card(t.maha, maha)}
      {card(t.antar, antar)}
      {pratyantar && card(t.pratyantar, pratyantar)}
      <p className="hint">{t.note}</p>
    </>
  );
}
