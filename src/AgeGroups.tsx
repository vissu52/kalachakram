import { useEffect, useState } from 'react';
import type { Chart } from './engine/chart';
import type { Area, Verdict } from './engine/life';
import { PLANETS, type Lang, type PlanetId } from './engine/names';
import { AGE_GROUPS, dasaLord, dasasBetween, periodAt, turningPoints, YEAR, type Quality, type TurningPoint } from './engine/timeline';
import { LABELS, Rule, type Tone } from './Finding';
import { Fold } from './Fold';
import { THROUGH } from './lifeTexts';
import { message } from './messages';

// The areas of life that matter most at each age, in the order of AGE_GROUPS.
const FOCUS: Area[][] = [['health', 'education'], ['education', 'career'], ['career', 'marriage', 'children'], ['career', 'wealth', 'children'], ['wealth', 'health'], ['health', 'wealth']];

const TEXT = {
  en: {
    groups: ['Childhood', 'Youth and study', 'Work and family', 'Building up', 'Maturity', 'Elder years'],
    age: 'age', now: 'Now', past: 'Past', coming: 'Coming', dasa: 'dasa', antar: 'Running antardasa', antars: 'Antardasas', focus: 'Matters of this age', inHouse: (h: number) => `in house ${h}`, rules: (h: string) => `rules ${h}`,
    via: (g: string) => `acts through its rasi lord ${g}`, brings: 'Brings forward', sade: 'Sade Sati falls in these years.',
    quality: { good: 'Favourable', mixed: 'Mixed', care: 'Take care' } satisfies Record<Quality, string>,
    points: 'Turning points', when: 'When', what: 'Change',
    change: (a: string, b: string) => `${a} dasa ends, ${b} dasa begins`,
    events: { sadeStart: 'Sade Sati begins', sadeEnd: 'Sade Sati ends', saturnReturn: 'Saturn returns to its birth rasi', rahuReturn: 'Rahu returns to its birth rasi' },
    means: {
      dasa: 'A new mahadasa is the biggest change of direction: the matters of the new lord’s houses come to the front.',
      sadeStart: 'A period of pressure, duty and reorganising.', sadeEnd: 'Pressure eases and what was built settles.',
      saturnReturn: 'A time of taking stock: responsibility and serious decisions, about every 29 years.', rahuReturn: 'Restlessness and a pull towards something new, about every 18 years.',
    },
    theme: {
      sun: 'authority, confidence, father, recognition', moon: 'mind, home, mother, people', mars: 'energy, courage, property, contest', mercury: 'study, skill, speech, trade',
      jupiter: 'learning, children, growth, guidance', venus: 'marriage, comfort, art, vehicles', saturn: 'work, discipline, delay, service', rahu: 'ambition, new or foreign things, sudden turns', ketu: 'detachment, inner search, endings',
    } satisfies Record<PlanetId, string>,
    ageRule: 'Ages are read from the Vimshottari mahadasa: its lord gives the results of the house it stands in and the houses it rules. Favourable or not follows the lord’s placement and Shadbala (Rahu and Ketu: their house and rasi lord).',
    pointRule: 'Turning points are dates of dasa change, Sade Sati, and the return of Saturn and Rahu. They mark when change is likely, not what will happen.',
    working: 'Calculating…',
  },
  te: {
    groups: ['బాల్యం', 'యవ్వనం, విద్య', 'వృత్తి, కుటుంబం', 'స్థిరపడే కాలం', 'పరిణత వయస్సు', 'పెద్ద వయస్సు'],
    age: 'వయస్సు', now: 'ఇప్పుడు', past: 'గడిచింది', coming: 'రాబోతుంది', dasa: 'దశ', antar: 'నడుస్తున్న అంతర్దశ', antars: 'అంతర్దశలు', focus: 'ఈ వయస్సులో ముఖ్య విషయాలు', inHouse: (h: number) => `${h}వ భావంలో`, rules: (h: string) => `${h} భావాల అధిపతి`,
    via: (g: string) => `రాశ్యాధిపతి ${g} ద్వారా ఫలితం`, brings: 'ముందుకు తెచ్చేవి', sade: 'ఈ సంవత్సరాలలో ఏలినాటి శని ఉంది.',
    quality: { good: 'అనుకూలం', mixed: 'మధ్యమం', care: 'జాగ్రత్త' } satisfies Record<Quality, string>,
    points: 'జీవితంలో మలుపులు', when: 'ఎప్పుడు', what: 'మార్పు',
    change: (a: string, b: string) => `${a} దశ ముగిసి ${b} దశ ప్రారంభం`,
    events: { sadeStart: 'ఏలినాటి శని ప్రారంభం', sadeEnd: 'ఏలినాటి శని ముగింపు', saturnReturn: 'శని జన్మ రాశికి తిరిగి రాక', rahuReturn: 'రాహువు జన్మ రాశికి తిరిగి రాక' },
    means: {
      dasa: 'కొత్త మహాదశ జీవిత దిశలో పెద్ద మార్పు: కొత్త దశాధిపతి భావాల విషయాలు ముందుకు వస్తాయి.',
      sadeStart: 'ఒత్తిడి, బాధ్యతలు, పునర్వ్యవస్థీకరణ కాలం.', sadeEnd: 'ఒత్తిడి తగ్గి, కట్టుకున్నది స్థిరపడుతుంది.',
      saturnReturn: 'సమీక్షా కాలం: బాధ్యతలు, ముఖ్య నిర్ణయాలు. సుమారు 29 ఏళ్ళకొకసారి.', rahuReturn: 'అశాంతి, కొత్తదాని వైపు ఆకర్షణ. సుమారు 18 ఏళ్ళకొకసారి.',
    },
    theme: {
      sun: 'అధికారం, ఆత్మవిశ్వాసం, తండ్రి, గుర్తింపు', moon: 'మనసు, ఇల్లు, తల్లి, ప్రజలు', mars: 'శక్తి, ధైర్యం, ఆస్తి, పోటీ', mercury: 'చదువు, నైపుణ్యం, వాక్కు, వ్యాపారం',
      jupiter: 'విద్య, సంతానం, వృద్ధి, మార్గదర్శనం', venus: 'వివాహం, సుఖం, కళలు, వాహనం', saturn: 'పని, క్రమశిక్షణ, ఆలస్యం, సేవ', rahu: 'ఆశయం, కొత్త లేదా విదేశీ విషయాలు, ఆకస్మిక మలుపులు', ketu: 'వైరాగ్యం, అంతరాన్వేషణ, ముగింపులు',
    } satisfies Record<PlanetId, string>,
    ageRule: 'వయస్సు దశలను వింశోత్తరి మహాదశ నుండి చూస్తారు: దశాధిపతి తాను ఉన్న భావం, తన ఆధిపత్య భావాల ఫలితాలు ఇస్తాడు. అనుకూలం, కాదు అనేది అతని స్థితి, షడ్బలం బట్టి (రాహు కేతువులకు భావం, రాశ్యాధిపతి).',
    pointRule: 'మలుపులు అంటే దశ మారే తేదీలు, ఏలినాటి శని, శని రాహువులు జన్మ రాశికి తిరిగి వచ్చే కాలం. మార్పు ఎప్పుడు రావచ్చో చెప్తాయి; ఏం జరుగుతుందో కాదు.',
    working: 'లెక్కిస్తోంది…',
  },
};

const TONE: Record<Quality, Tone> = { good: 'good', mixed: 'mixed', care: 'bad' };

interface Props {
  chart: Chart;
  lang: Lang;
  node: 'mean' | 'true';
  date: (d: Date) => string;
  strength: Partial<Record<PlanetId, number>>;
  areas: { area: Area; name: string; verdict: Verdict; label: string }[];
}

export function AgeGroups({ chart, lang, node, date, strength, areas }: Props) {
  const t = TEXT[lang];
  const [points, setPoints] = useState<TurningPoint[]>();
  const [error, setError] = useState('');
  const name = (id: PlanetId) => PLANETS[id][lang];
  const now = new Date();
  const ageNow = (now.getTime() - chart.utc.getTime()) / YEAR;

  useEffect(() => {
    let stale = false;
    setPoints(undefined);
    setError('');
    turningPoints(chart, node).then(
      (found) => { if (!stale) setPoints(found); },
      (err: Error) => { if (!stale) setError(err.message); },
    );
    return () => { stale = true; };
  }, [chart, node]);

  if (error) return <p role="alert">{message(error, lang)}</p>;
  if (!points) return <p>{t.working}</p>;

  const antar = periodAt(periodAt(chart.dasas, now)?.antar ?? [], now);
  const next = points.find((p) => p.date > now);
  const title = (p: TurningPoint) => (p.kind === 'dasa' ? t.change(name(p.from), name(p.to)) : t.events[p.kind]);

  return (
    <>
      {AGE_GROUPS.map(([from, to], i) => {
        const current = ageNow >= from && ageNow < to;
        // One lasts about seven and a half years; its end also shows one already running at birth.
        const sade = points.some((p) => (p.kind === 'sadeStart' && p.age < to && p.age + 7 >= from) || (p.kind === 'sadeEnd' && p.age >= from && p.age < to + 7));
        return (
          <Fold key={from} open={current} title={`${from}–${to} · ${t.groups[i]}`} result={current ? t.now : ageNow >= to ? t.past : t.coming}>
            {dasasBetween(chart.dasas, chart.utc, from, to).map((d) => {
              const lord = dasaLord(chart, d.lord, strength);
              const running = d.start <= now && now < d.end;
              return (
                <section key={d.lord} className="finding">
                  <h3><span>{name(d.lord)} {t.dasa}{running && ` · ${t.now}`}</span><b className={`badge ${TONE[lord.quality]}`}>{t.quality[lord.quality]}</b></h3>
                  <p className="hint">{date(d.start)} – {date(d.end)}</p>
                  <h4>{LABELS[lang].yours}</h4>
                  <p>
                    {name(d.lord)} {t.inHouse(lord.at)}
                    {lord.rules.length > 0 && `; ${t.rules(lord.rules.join(', '))}`}
                    {lord.dispositor && `; ${t.via(name(lord.dispositor))}`}
                  </p>
                  <p><b>{t.brings}</b>: {[...new Set([lord.at, ...lord.rules])].map((h) => THROUGH[lang][h - 1]).join('; ')}</p>
                  {running && antar && <p><b>{t.antar}</b>: {name(antar.lord)} ({date(antar.end)})</p>}
                  <details>
                    <summary>{t.antars}</summary>
                    <ul>
                      {d.antar.map((a) => (
                        <li key={a.lord} className={a.start <= now && now < a.end ? 'now' : ''}>
                          {name(a.lord)}: {date(a.start)} – {date(a.end)} · <span className={dasaLord(chart, a.lord, strength).quality === 'good' ? 'good' : dasaLord(chart, a.lord, strength).quality === 'care' ? 'bad' : ''}>{t.quality[dasaLord(chart, a.lord, strength).quality]}</span>
                        </li>
                      ))}
                    </ul>
                  </details>
                  <Rule lang={lang} label={LABELS[lang].result}>{`${name(d.lord)} ${t.dasa}: ${t.theme[d.lord]}`}</Rule>
                </section>
              );
            })}
            <p><b>{t.focus}</b>: {FOCUS[i].map((area) => areas.find((a) => a.area === area)!).map((a) => `${a.name} (${a.label})`).join(', ')}</p>
            {sade && <p>{t.sade}</p>}
          </Fold>
        );
      })}
      <Rule lang={lang}>{t.ageRule}</Rule>

      <h2>{t.points}</h2>
      <table>
        <thead><tr><th>{t.when}</th><th>{t.what}</th></tr></thead>
        <tbody>
          {points.map((p) => (
            <tr key={`${p.kind}${p.date.getTime()}`} className={p === next ? 'now' : p.date < now ? 'gone' : ''}>
              <td>{date(p.date)}<br /><small>{t.age} {p.age}</small></td>
              <td><b>{title(p)}</b><br /><small>{t.means[p.kind]}</small></td>
            </tr>
          ))}
        </tbody>
      </table>
      <Rule lang={lang}>{t.pointRule}</Rule>
    </>
  );
}
