import { useEffect, useState } from 'react';
import type { Chart } from './engine/chart';
import { baladi, compound, jagradadi, motions, SEVEN, type BALADI, type Gati } from './engine/condition';
import { PLANETS, PLANET_SHORT, type Lang } from './engine/names';
import { LABELS, Finding, Rule } from './Finding';
import { Fold } from './Fold';
import { message } from './messages';

const TEXT = {
  en: {
    avastha: 'Avasthas and motion', graha: 'Graha', age: 'Age state', wake: 'Wakefulness', motion: 'Motion',
    baladi: { bala: 'Child', kumara: 'Youth', yuva: 'Prime', vriddha: 'Old', mrita: 'Spent' } satisfies Record<(typeof BALADI)[number], string>,
    jagrat: 'Awake', svapna: 'Dreaming', sushupti: 'Asleep',
    gati: { vakra: 'Retrograde', anuvakra: 'Retrograde into previous rasi', vikala: 'Standing', mandatara: 'Very slow', manda: 'Slow', sama: 'Even', chara: 'Fast', atichara: 'Very fast' } satisfies Record<Gati, string>,
    rule: 'Age state follows the degree, six to each (reversed in even rasis); the prime state gives most. Awake in own or exaltation rasi, asleep in an enemy’s or in debilitation. Motion compares the daily speed with the usual one.',
    war: 'Graha yuddha (planetary war)', warRule: 'Two of Kuja, Budha, Guru, Shukra and Shani within one degree. The one further north wins; the other is weakened.',
    beats: (a: string, b: string, d: string) => `${a} wins over ${b}, ${d}° apart`, noWar: 'No two of these grahas are within one degree.',
    maitri: 'Friendship (Panchadha Maitri)', marks: ['Great enemy', 'Enemy', 'Neutral', 'Friend', 'Great friend'], short: ['GE', 'E', 'N', 'F', 'GF'],
    maitriRule: 'Natural friendship added to friendship by position (2, 3, 4, 10, 11, 12 from each other). Read along a row: how that graha regards the others.',
    working: 'Calculating…',
  },
  te: {
    avastha: 'అవస్థలు, గతి', graha: 'గ్రహం', age: 'బాలాది అవస్థ', wake: 'జాగ్రదాది', motion: 'గతి',
    baladi: { bala: 'బాల', kumara: 'కుమార', yuva: 'యువ', vriddha: 'వృద్ధ', mrita: 'మృత' } satisfies Record<(typeof BALADI)[number], string>,
    jagrat: 'జాగ్రత్', svapna: 'స్వప్న', sushupti: 'సుషుప్తి',
    gati: { vakra: 'వక్రం', anuvakra: 'అనువక్రం', vikala: 'స్తంభన', mandatara: 'అతి మందం', manda: 'మందం', sama: 'సమం', chara: 'చరం', atichara: 'అతిచారం' } satisfies Record<Gati, string>,
    rule: 'బాలాది అవస్థ డిగ్రీల బట్టి, ఒక్కోటి 6° (సమ రాశులలో వెనుక నుండి); యువావస్థ పూర్తి ఫలం ఇస్తుంది. స్వక్షేత్రం, ఉచ్ఛలో జాగ్రత్; శత్రు రాశి, నీచలో సుషుప్తి. గతి రోజువారీ వేగం బట్టి.',
    war: 'గ్రహ యుద్ధం', warRule: 'కుజ, బుధ, గురు, శుక్ర, శనులలో ఇద్దరు ఒక డిగ్రీ లోపు ఉంటే యుద్ధం. ఉత్తరాన ఉన్న గ్రహం గెలుస్తుంది; ఓడిన గ్రహం బలహీనం.',
    beats: (a: string, b: string, d: string) => `${a} ${b} మీద గెలిచాడు, దూరం ${d}°`, noWar: 'ఈ గ్రహాలలో ఏ ఇద్దరూ ఒక డిగ్రీ లోపు లేరు.',
    maitri: 'పంచధా మైత్రి', marks: ['అతి శత్రు', 'శత్రు', 'సమ', 'మిత్ర', 'అతి మిత్ర'], short: ['అశ', 'శ', 'స', 'మి', 'అమి'],
    maitriRule: 'సహజ మైత్రికి తాత్కాలిక మైత్రి (ఒకరి నుండి మరొకరు 2, 3, 4, 10, 11, 12) కలుపుతారు. అడ్డు వరుసలో చదివితే ఆ గ్రహం ఇతరులను ఎలా చూస్తుందో తెలుస్తుంది.',
    working: 'లెక్కిస్తోంది…',
  },
};

export function Condition({ chart, lang }: { chart: Chart; lang: Lang }) {
  const t = TEXT[lang];
  const l = LABELS[lang];
  const [sky, setSky] = useState<Awaited<ReturnType<typeof motions>>>();
  const [error, setError] = useState('');

  useEffect(() => {
    let stale = false;
    setSky(undefined);
    setError('');
    motions(chart).then(
      (found) => { if (!stale) setSky(found); },
      (err: Error) => { if (!stale) setError(err.message); },
    );
    return () => { stale = true; };
  }, [chart]);

  if (error) return <p role="alert">{message(error, lang)}</p>;
  if (!sky) return <p>{t.working}</p>;

  return (
    <>
      <Fold title={t.avastha} open>
        <div className="scroll">
          <table>
            <thead><tr><th>{t.graha}</th><th>{t.age}</th><th>{t.wake}</th><th>{t.motion}</th></tr></thead>
            <tbody>
              {SEVEN.map((id) => {
                const p = chart.planets[id];
                const wake = jagradadi(id, p.rasi);
                const gati = sky.gati[id];
                return (
                  <tr key={id}>
                    <td>{PLANETS[id][lang]}</td>
                    <td className={baladi(p.rasi, p.degree) === 'yuva' ? 'good' : ''}>{t.baladi[baladi(p.rasi, p.degree)]}</td>
                    <td className={wake === 'jagrat' ? 'good' : wake === 'sushupti' ? 'bad' : ''}>{t[wake]}</td>
                    <td>{gati ? t.gati[gati] : '–'}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <Rule lang={lang}>{t.rule}</Rule>
      </Fold>

      <Fold title={t.war} result={sky.wars.length ? l.yes : l.no}>
        <Finding
          lang={lang} name={t.war} status={sky.wars.length ? l.yes : l.no} tone={sky.wars.length ? 'mixed' : 'off'}
          there={sky.wars.map((w) => t.beats(PLANETS[w.winner][lang], PLANETS[w.loser][lang], w.apart.toFixed(2)))}
          missing={sky.wars.length ? [] : [t.noWar]} rule={t.warRule}
        />
      </Fold>

      <Fold title={t.maitri}>
        <div className="scroll">
          <table className="tight">
            <thead><tr><th>{t.graha}</th>{SEVEN.map((id) => <th key={id}>{PLANET_SHORT[id][lang]}</th>)}</tr></thead>
            <tbody>
              {SEVEN.map((of) => (
                <tr key={of}>
                  <td>{PLANETS[of][lang]}</td>
                  {SEVEN.map((to) => {
                    if (of === to) return <td key={to}>–</td>;
                    const value = compound(chart, of, to);
                    return <td key={to} className={value > 0 ? 'good' : value < 0 ? 'bad' : ''} title={t.marks[value + 2]}>{t.short[value + 2]}</td>;
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="hint">{t.short.map((s, i) => `${s} = ${t.marks[i]}`).join(' · ')}</p>
        <Rule lang={lang}>{t.maitriRule}</Rule>
      </Fold>
    </>
  );
}
