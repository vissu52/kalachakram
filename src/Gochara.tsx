import { message } from './messages';
import { useEffect, useState } from 'react';
import { DateTime } from 'luxon';
import type { Chart, Position } from './engine/chart';
import { nextRasiChanges, transits, type Method, type RasiChange } from './engine/daily';
import { MethodSelect } from './MethodSelect';
import { NAKSHATRAS, PLANETS, PLANET_IDS, RASIS, type Lang, type PlanetId } from './engine/names';
import { SouthChart } from './SouthChart';
import { GocharaPhalam } from './GocharaPhalam';
import type { SavedChart } from './storage';

const TEXT = {
  en: {
    saved: 'Saved chart', janma: 'Janma Rasi', choose: 'Choose', counting: 'Houses counted from the chart of', when: 'Date and time', title: 'Gochara', graha: 'Graha', rasi: 'Rasi', star: 'Nakshatra', moon: 'From Raasi', lagna: 'From Lagna',
    next: 'Next change of Rasi', to: 'Moves to', on: 'Date and time', back: 'A graha moving backwards (retrograde, and usually Rahu and Ketu) goes to the previous Rasi.',
    hint: 'Choose your Janma Rasi for your results, or a birth chart to count from its Lagna too.',
    sade: ['Elinati Shani: first phase (Saturn in 12th from Raasi)', 'Elinati Shani: middle phase (Saturn in your Raasi)', 'Elinati Shani: last phase (Saturn in 2nd from Raasi)'],
    ashtama: 'Ashtama Shani (Saturn in 8th from Raasi)', ardha: 'Ardhashtama Shani (Saturn in 4th from Raasi)',
  },
  te: {
    saved: 'దాచిన జాతకం', janma: 'జన్మ రాశి', choose: 'ఎంచుకోండి', counting: 'ఈ జాతకం నుండి స్థానాలు:', when: 'తేదీ, సమయం', title: 'గోచారం', graha: 'గ్రహం', rasi: 'రాశి', star: 'నక్షత్రం', moon: 'రాశి నుండి', lagna: 'లగ్నం నుండి',
    next: 'తదుపరి రాశి మార్పు', to: 'ప్రవేశించే రాశి', on: 'తేదీ, సమయం', back: 'వక్రగతిలో ఉన్న గ్రహం (సాధారణంగా రాహు కేతువులు కూడా) వెనుక రాశికి వెళ్తుంది.',
    hint: 'మీ ఫలితాల కోసం జన్మ రాశి ఎంచుకోండి; లగ్నం నుండి కూడా చూడాలంటే జాతకం ఎంచుకోండి.',
    sade: ['ఏలినాటి శని: మొదటి భాగం (రాశి నుండి 12వ స్థానంలో శని)', 'ఏలినాటి శని: మధ్య భాగం (జన్మ రాశిలో శని)', 'ఏలినాటి శని: చివరి భాగం (రాశి నుండి 2వ స్థానంలో శని)'],
    ashtama: 'అష్టమ శని (రాశి నుండి 8వ స్థానంలో శని)', ardha: 'అర్ధాష్టమ శని (రాశి నుండి 4వ స్థానంలో శని)',
  },
};

interface Props {
  lang: Lang;
  chart?: Chart;
  node: 'mean' | 'true';
  timezone: string;
  charts: SavedChart[];
  chartId: string | undefined;
  name: string;
  onPick: (id: string) => void;
  method: Method;
  onMethod: (method: Method) => void;
}

export function Gochara({ lang, chart, node, timezone, charts, chartId, name, onPick, method, onMethod }: Props) {
  const [when, setWhen] = useState(() => DateTime.now().setZone(timezone).toFormat("yyyy-MM-dd'T'HH:mm"));
  const [positions, setPositions] = useState<Record<PlanetId, Position>>();
  const [changes, setChanges] = useState<Record<PlanetId, RasiChange>>();
  const [error, setError] = useState('');
  const t = TEXT[lang];
  // A Rasi chosen by hand, used in place of the chart's.
  const [chosen, setChosen] = useState<number>();
  const janma = chosen ?? chart?.planets.moon.rasi;

  useEffect(() => {
    let stale = false;
    const at = DateTime.fromISO(when, { zone: timezone });
    setPositions(undefined);
    setChanges(undefined);
    setError('');
    if (!at.isValid || at.year < 1800 || at.year > 2399) return;
    transits(at.toJSDate(), node, method).then(
      (result) => { if (!stale) setPositions(result); },
      (err: Error) => { if (!stale) setError(err.message); },
    );
    nextRasiChanges(at.toJSDate(), node, method).then(
      (result) => { if (!stale) setChanges(result); },
      (err: Error) => { if (!stale) setError(err.message); },
    );
    return () => { stale = true; };
  }, [when, node, timezone, method]);

  const houseFrom = (rasi: number, from: number) => ((rasi - from + 12) % 12) + 1;

  const moment = (d: Date) => DateTime.fromJSDate(d, { zone: timezone }).setLocale(lang).toFormat('dd LLL yyyy, hh:mm a');

  let saturn = '';
  if (janma !== undefined && positions) {
    const house = houseFrom(positions.saturn.rasi, janma);
    saturn = { 12: t.sade[0], 1: t.sade[1], 2: t.sade[2], 8: t.ashtama, 4: t.ardha }[house] ?? '';
  }

  return (
    <>
      <h2>{t.title}</h2>
      <div className="fields">
        {charts.length > 0 && (
          <label>{t.saved}
            <select value={chosen === undefined ? chartId ?? '' : ''} onChange={(e) => { setChosen(undefined); onPick(e.target.value); }}>
              <option value="">{t.choose}</option>
              {charts.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </label>
        )}
        <label>{t.janma}
          <select value={janma ?? ''} onChange={(e) => setChosen(e.target.value === '' ? undefined : Number(e.target.value))}>
            <option value="">{t.choose}</option>
            {RASIS.map((r, i) => <option key={i} value={i}>{r[lang].split(' ')[0]}</option>)}
          </select>
        </label>
        <label>{t.when} ({timezone})<input type="datetime-local" value={when} onChange={(e) => setWhen(e.target.value)} /></label>
        <MethodSelect lang={lang} value={method} onChange={onMethod} />
      </div>
      {error && <p role="alert">{message(error, lang)}</p>}
      {janma === undefined && <p className="hint">{t.hint}</p>}
      {chart && name && chosen === undefined && <p className="hint">{t.counting} <b>{name}</b></p>}
      {saturn && <p className="current">{saturn}</p>}
      {positions && (
        <>
          {janma !== undefined && <GocharaPhalam lang={lang} rasi={janma} positions={positions} changes={changes} date={moment} />}
          <div className="charts">
            <SouthChart chart={{ lagna: chart?.lagna, planets: positions }} lang={lang} title={t.title} pick={(p) => p.rasi} />
          </div>
          <table>
            <thead>
              <tr><th>{t.graha}</th><th>{t.rasi}</th><th>{t.star}</th>{janma !== undefined && <th>{t.moon}</th>}{chart && chosen === undefined && <th>{t.lagna}</th>}</tr>
            </thead>
            <tbody>
              {PLANET_IDS.map((id) => {
                const p = positions[id];
                return (
                  <tr key={id}>
                    <td>{PLANETS[id][lang]}{p.retrograde ? ' (R)' : ''}</td>
                    <td>{RASIS[p.rasi][lang].split(' ')[0]} {Math.floor(p.degree)}°</td>
                    <td>{NAKSHATRAS[p.nakshatra][lang]} - {p.pada}</td>
                    {janma !== undefined && <td>{houseFrom(p.rasi, janma)}</td>}{chart && chosen === undefined && <td>{houseFrom(p.rasi, chart.lagna.rasi)}</td>}
                  </tr>
                );
              })}
            </tbody>
          </table>
          {changes && (
            <>
              <h2>{t.next}</h2>
              <table>
                <thead><tr><th>{t.graha}</th><th>{t.to}</th><th>{t.on}</th></tr></thead>
                <tbody>
                  {PLANET_IDS.map((id) => (
                    <tr key={id}>
                      <td>{PLANETS[id][lang]}</td>
                      <td>{RASIS[changes[id].rasi][lang].split(' ')[0]}</td>
                      <td>{moment(changes[id].at)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <p className="hint">{t.back}</p>
            </>
          )}
        </>
      )}
    </>
  );
}
