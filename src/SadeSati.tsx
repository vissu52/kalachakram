import { useEffect, useState } from 'react';
import type { Chart } from './engine/chart';
import { RASIS, type Lang } from './engine/names';
import { sadeSatis, type Phase, type SadeSati as Cycle } from './engine/sadesati';
import { message } from './messages';

const TEXT = {
  en: {
    title: 'Sade Sati', rasi: 'Janma Rasi', phase: 'Phase', from: 'From', to: 'To', age: 'age',
    past: 'Past', running: 'Running now', coming: 'Coming', now: 'Now', next: 'No Sade Sati now. The next begins on', working: 'Calculating…',
    phases: ['First: Saturn in the 12th', 'Second: Janma Shani (1st)', 'Third: Saturn in the 2nd'],
    note: 'Dates are when Saturn changes Rasi (Lahiri). A retrograde Saturn can step back and return, so a phase may be listed more than once. Results also depend on the chart and the running dasa; Sade Sati is not bad for everyone.',
  },
  te: {
    title: 'ఏలినాటి శని', rasi: 'జన్మ రాశి', phase: 'భాగం', from: 'నుండి', to: 'వరకు', age: 'వయస్సు',
    past: 'గడిచింది', running: 'ఇప్పుడు నడుస్తోంది', coming: 'రాబోతుంది', now: 'ప్రస్తుతం', next: 'ప్రస్తుతం ఏలినాటి శని లేదు. తదుపరిది మొదలయ్యే తేదీ:', working: 'లెక్కిస్తోంది…',
    phases: ['మొదటి భాగం: 12వ స్థానంలో శని', 'రెండవ భాగం: జన్మ శని', 'మూడవ భాగం: 2వ స్థానంలో శని'],
    note: 'శని రాశి మారే తేదీలు (లాహిరి). శని వక్రించినప్పుడు వెనక్కి వెళ్ళి మళ్ళీ వస్తాడు, కాబట్టి ఒక భాగం ఒకటి కంటే ఎక్కువసార్లు కనిపించవచ్చు. ఫలితం జాతకం, నడుస్తున్న దశ మీద కూడా ఆధారపడుతుంది; ఏలినాటి శని అందరికీ చెడు కాదు.',
  },
};

export function SadeSati({ chart, lang, date }: { chart: Chart; lang: Lang; date: (d: Date) => string }) {
  const [cycles, setCycles] = useState<Cycle[]>();
  const [error, setError] = useState('');
  const t = TEXT[lang];
  const moon = chart.planets.moon.rasi;

  useEffect(() => {
    let stale = false;
    setCycles(undefined);
    setError('');
    sadeSatis(moon, chart.utc).then(
      (found) => { if (!stale) setCycles(found); },
      (err: Error) => { if (!stale) setError(err.message); },
    );
    return () => { stale = true; };
  }, [moon, chart.utc]);

  if (error) return <p role="alert">{message(error, lang)}</p>;
  if (!cycles) return <p>{t.working}</p>;

  const now = new Date();
  const age = (d: Date) => Math.max(0, Math.floor((d.getTime() - chart.utc.getTime()) / (365.25 * 86400000)));
  const within = (s: { start: Date; end: Date }) => s.start <= now && now < s.end;
  const running = cycles.find(within);
  const upcoming = cycles.find((c) => c.start > now);
  const stay = running?.stays.find(within);
  const name = (p: Phase) => t.phases[p];

  return (
    <>
      <h2>{t.title}</h2>
      <p>{t.rasi}: <b>{RASIS[moon][lang].split(' ')[0]}</b></p>
      {running
        // Between two stays Saturn has stepped out for a while, though the Sade Sati is not over.
        ? <p className="current">{t.running}{stay && <>: <b>{name(stay.phase)}</b> ({date(stay.end)} {t.to})</>}</p>
        : upcoming && <p className="current">{t.next} <b>{date(upcoming.start)}</b></p>}
      {cycles.map((c, i) => (
        <details key={c.start.getTime()} open={c === (running ?? upcoming)}>
          <summary className={c === running ? 'now' : ''}>
            {i + 1}. {date(c.start)} – {date(c.end)} · {t.age} {age(c.start)}–{age(c.end)} · {c === running ? t.running : c.end <= now ? t.past : t.coming}
          </summary>
          <table>
            <thead><tr><th>{t.phase}</th><th>{t.from}</th><th>{t.to}</th></tr></thead>
            <tbody>
              {c.stays.map((s) => (
                <tr key={s.start.getTime()} className={within(s) ? 'now' : ''}>
                  <td>{name(s.phase)}{within(s) && ` · ${t.now}`}</td>
                  <td>{date(s.start)}</td>
                  <td>{date(s.end)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </details>
      ))}
      <p className="hint">{t.note}</p>
    </>
  );
}
