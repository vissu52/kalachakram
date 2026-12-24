import { useEffect, useState } from 'react';
import { DateTime } from 'luxon';
import type { Chart, Position } from './engine/chart';
import { nextRasiChanges, transits, type RasiChange } from './engine/daily';
import { NAKSHATRAS, PLANETS, PLANET_IDS, RASIS, type Lang, type PlanetId } from './engine/names';
import { SouthChart } from './SouthChart';

const TEXT = {
  en: {
    when: 'Date and time', title: 'Gochara', graha: 'Graha', rasi: 'Rasi', star: 'Nakshatra', moon: 'From Raasi', lagna: 'From Lagna',
    next: 'Next change of Rasi', to: 'Moves to', on: 'Date and time', back: 'A graha moving backwards (retrograde, and usually Rahu and Ketu) goes to the previous Rasi.',
    hint: 'Choose or generate a birth chart to count houses from its Raasi and Lagna.',
    sade: ['Elinati Shani: first phase (Saturn in 12th from Raasi)', 'Elinati Shani: middle phase (Saturn in your Raasi)', 'Elinati Shani: last phase (Saturn in 2nd from Raasi)'],
    ashtama: 'Ashtama Shani (Saturn in 8th from Raasi)', ardha: 'Ardhashtama Shani (Saturn in 4th from Raasi)',
  },
  te: {
    when: 'తేదీ, సమయం', title: 'గోచారం', graha: 'గ్రహం', rasi: 'రాశి', star: 'నక్షత్రం', moon: 'రాశి నుండి', lagna: 'లగ్నం నుండి',
    next: 'తదుపరి రాశి మార్పు', to: 'ప్రవేశించే రాశి', on: 'తేదీ, సమయం', back: 'వక్రగతిలో ఉన్న గ్రహం (సాధారణంగా రాహు కేతువులు కూడా) వెనుక రాశికి వెళ్తుంది.',
    hint: 'రాశి, లగ్నం నుండి స్థానాలు చూడాలంటే ఒక జాతకాన్ని ఎంచుకోండి.',
    sade: ['ఏలినాటి శని: మొదటి భాగం (రాశి నుండి 12వ స్థానంలో శని)', 'ఏలినాటి శని: మధ్య భాగం (జన్మ రాశిలో శని)', 'ఏలినాటి శని: చివరి భాగం (రాశి నుండి 2వ స్థానంలో శని)'],
    ashtama: 'అష్టమ శని (రాశి నుండి 8వ స్థానంలో శని)', ardha: 'అర్ధాష్టమ శని (రాశి నుండి 4వ స్థానంలో శని)',
  },
};

interface Props {
  lang: Lang;
  chart?: Chart;
  node: 'mean' | 'true';
  timezone: string;
}

export function Gochara({ lang, chart, node, timezone }: Props) {
  const [when, setWhen] = useState(() => DateTime.now().setZone(timezone).toFormat("yyyy-MM-dd'T'HH:mm"));
  const [positions, setPositions] = useState<Record<PlanetId, Position>>();
  const [changes, setChanges] = useState<Record<PlanetId, RasiChange>>();
  const [error, setError] = useState('');
  const t = TEXT[lang];

  useEffect(() => {
    let stale = false;
    const at = DateTime.fromISO(when, { zone: timezone });
    setPositions(undefined);
    setChanges(undefined);
    setError('');
    if (!at.isValid || at.year < 1800 || at.year > 2399) return;
    transits(at.toJSDate(), node).then(
      (result) => { if (!stale) setPositions(result); },
      (err: Error) => { if (!stale) setError(err.message); },
    );
    nextRasiChanges(at.toJSDate(), node).then(
      (result) => { if (!stale) setChanges(result); },
      (err: Error) => { if (!stale) setError(err.message); },
    );
    return () => { stale = true; };
  }, [when, node, timezone]);

  const houseFrom = (rasi: number, from: number) => ((rasi - from + 12) % 12) + 1;

  const moment = (d: Date) => DateTime.fromJSDate(d, { zone: timezone }).toFormat('dd LLL yyyy, hh:mm a');

  let saturn = '';
  if (chart && positions) {
    const house = houseFrom(positions.saturn.rasi, chart.planets.moon.rasi);
    saturn = { 12: t.sade[0], 1: t.sade[1], 2: t.sade[2], 8: t.ashtama, 4: t.ardha }[house] ?? '';
  }

  return (
    <>
      <div className="fields">
        <label>{t.when} ({timezone})<input type="datetime-local" value={when} onChange={(e) => setWhen(e.target.value)} /></label>
      </div>
      {error && <p role="alert">{error}</p>}
      {!chart && <p className="hint">{t.hint}</p>}
      {saturn && <p className="current">{saturn}</p>}
      {positions && (
        <>
          <div className="charts">
            <SouthChart chart={{ lagna: chart?.lagna, planets: positions }} lang={lang} title={t.title} pick={(p) => p.rasi} />
          </div>
          <table>
            <thead>
              <tr><th>{t.graha}</th><th>{t.rasi}</th><th>{t.star}</th>{chart && <><th>{t.moon}</th><th>{t.lagna}</th></>}</tr>
            </thead>
            <tbody>
              {PLANET_IDS.map((id) => {
                const p = positions[id];
                return (
                  <tr key={id}>
                    <td>{PLANETS[id][lang]}{p.retrograde ? ' (R)' : ''}</td>
                    <td>{RASIS[p.rasi][lang].split(' ')[0]} {Math.floor(p.degree)}°</td>
                    <td>{NAKSHATRAS[p.nakshatra][lang]} - {p.pada}</td>
                    {chart && <><td>{houseFrom(p.rasi, chart.planets.moon.rasi)}</td><td>{houseFrom(p.rasi, chart.lagna.rasi)}</td></>}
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
