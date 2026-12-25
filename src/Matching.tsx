import { useEffect, useState } from 'react';
import { computeChart, type Chart } from './engine/chart';
import type { Method } from './engine/daily';
import { doshaYoga } from './engine/highlights';
import { KOOTA_IDS, KOOTAS, match, rasiOf, type Partner } from './engine/matching';
import { NAKSHATRAS, RASIS, type Lang } from './engine/names';
import { MethodSelect } from './MethodSelect';
import { SouthChart } from './SouthChart';
import type { SavedChart } from './storage';

const TEXT = {
  en: {
    title: 'Marriage Matching', bride: 'Bride', groom: 'Groom', saved: 'Saved chart', choose: 'Choose', star: 'Birth star', pada: 'Padam',
    koota: 'Koota', points: 'Points', max: 'Out of', total: 'Total', kuja: 'Kuja dosha from Lagna / Moon / Venus', yes: 'Yes', no: 'No',
    great: 'Very good match', fair: 'Acceptable match', poor: 'Below 18: usually not advised', nadi: 'Nadi dosha', bhakoot: 'Rasi (Bhakoot) dosha', gana: 'Gana dosha',
    failed: 'That chart could not be read.',
    note: '18 or more of 36 is usually accepted. Cancellation (parihara) rules are not applied, and points alone do not settle a marriage: have the two charts read by an astrologer.',
  },
  te: {
    title: 'వివాహ పొంతన', bride: 'వధువు', groom: 'వరుడు', saved: 'దాచిన జాతకం', choose: 'ఎంచుకోండి', star: 'జన్మ నక్షత్రం', pada: 'పాదం',
    koota: 'కూటం', points: 'గుణాలు', max: 'మొత్తానికి', total: 'మొత్తం', kuja: 'కుజ దోషం: లగ్నం / చంద్రుడు / శుక్రుడు నుండి', yes: 'ఉంది', no: 'లేదు',
    great: 'చాలా మంచి పొంతన', fair: 'అంగీకరించదగిన పొంతన', poor: '18 కంటే తక్కువ: సాధారణంగా సూచించరు', nadi: 'నాడీ దోషం', bhakoot: 'రాశి కూట దోషం', gana: 'గణ దోషం',
    failed: 'ఆ జాతకం చదవలేకపోయాం.',
    note: '36లో 18 లేదా ఎక్కువ సాధారణంగా అంగీకరిస్తారు. పరిహార నియమాలు వర్తింపజేయలేదు; గుణాలు ఒక్కటే వివాహ నిర్ణయానికి చాలవు, రెండు జాతకాలు జ్యోతిష్యులకు చూపించండి.',
  },
};

interface Side {
  chartId: string;
  star?: number;
  pada: number;
  chart?: Chart;
}

const EMPTY: Side = { chartId: '', pada: 1 };

interface Props {
  lang: Lang;
  method: Method;
  onMethod: (method: Method) => void;
  charts: SavedChart[];
}

export function Matching({ lang, method, onMethod, charts }: Props) {
  const [bride, setBride] = useState<Side>(EMPTY);
  const [groom, setGroom] = useState<Side>(EMPTY);
  const [error, setError] = useState('');
  const t = TEXT[lang];

  // Fills one side from a saved chart; runs again when the method changes.
  function useSaved(chartId: string, set: typeof setBride) {
    useEffect(() => {
      const saved = charts.find((c) => c.id === chartId);
      if (!saved) return;
      let stale = false;
      setError('');
      computeChart(saved, saved.node, method).then(
        (chart) => { if (!stale) set({ chartId, chart, star: chart.planets.moon.nakshatra, pada: chart.planets.moon.pada }); },
        () => { if (!stale) setError(t.failed); },
      );
      return () => { stale = true; };
    }, [chartId, method]);
  }
  useSaved(bride.chartId, setBride);
  useSaved(groom.chartId, setGroom);

  const fields = (heading: string, side: Side, set: typeof setBride) => (
    <fieldset className="fields">
      <legend>{heading}</legend>
      {charts.length > 0 && (
        <label>{t.saved}
          <select value={side.chartId} onChange={(e) => set({ ...EMPTY, chartId: e.target.value })}>
            <option value="">{t.choose}</option>
            {charts.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </label>
      )}
      <label>{t.star}
        <select value={side.star ?? ''} onChange={(e) => set({ chartId: '', pada: side.pada, star: e.target.value === '' ? undefined : Number(e.target.value) })}>
          <option value="">{t.choose}</option>
          {NAKSHATRAS.map((n, i) => <option key={i} value={i}>{n[lang]}</option>)}
        </select>
      </label>
      <label>{t.pada}
        <select value={side.pada} onChange={(e) => set({ chartId: '', star: side.star, pada: Number(e.target.value) })}>
          {[1, 2, 3, 4].map((p) => <option key={p} value={p}>{p}</option>)}
        </select>
      </label>
      {side.star !== undefined && <p>{RASIS[rasiOf({ star: side.star, pada: side.pada })][lang].split(' ')[0]}</p>}
    </fieldset>
  );

  const partner = (s: Side): Partner | undefined => (s.star === undefined ? undefined : { star: s.star, pada: s.pada });
  const [b, g] = [partner(bride), partner(groom)];
  const result = b && g ? match(b, g) : undefined;
  const doshas = result ? (['nadi', 'bhakoot', 'gana'] as const).filter((k) => result.points[k] === 0) : [];

  const horoscope = (heading: string, chart: Chart) => {
    const { kuja } = doshaYoga(chart);
    return (
      <section>
        <h3>{heading}</h3>
        <p>{t.kuja}: <b>{[kuja.lagna, kuja.moon, kuja.venus].map((k) => (k.dosha ? t.yes : t.no)).join(' / ')}</b></p>
        <div className="charts">
          <SouthChart chart={chart} lang={lang} title="D1" pick={(p) => p.rasi} />
          <SouthChart chart={chart} lang={lang} title="D9" pick={(p) => p.navamsa} />
        </div>
      </section>
    );
  };

  return (
    <>
      <h2>{t.title}</h2>
      <div className="pair">
        {fields(t.bride, bride, setBride)}
        {fields(t.groom, groom, setGroom)}
      </div>
      <div className="fields"><MethodSelect lang={lang} value={method} onChange={onMethod} /></div>
      {error && <p role="alert">{error}</p>}
      {result && (
        <>
          <div className="current">
            <b>{t.total}: {result.total} / 36</b>
            <div className={result.total >= 18 ? 'good' : 'bad'}>{result.total >= 25 ? t.great : result.total >= 18 ? t.fair : t.poor}</div>
            {doshas.map((k) => <div key={k} className="bad">{t[k]}</div>)}
          </div>
          <table>
            <thead><tr><th>{t.koota}</th><th>{t.points}</th><th>{t.max}</th></tr></thead>
            <tbody>
              {KOOTA_IDS.map((k) => (
                <tr key={k}>
                  <td>{KOOTAS[k][lang]}</td>
                  <td className={result.points[k] === 0 ? 'bad' : result.points[k] === KOOTAS[k].max ? 'good' : ''}>{result.points[k]}</td>
                  <td>{KOOTAS[k].max}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="hint">{t.note}</p>
        </>
      )}
      {bride.chart && horoscope(t.bride, bride.chart)}
      {groom.chart && horoscope(t.groom, groom.chart)}
    </>
  );
}
