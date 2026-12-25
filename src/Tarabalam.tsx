import { message } from './messages';
import { useEffect, useState } from 'react';
import { DateTime } from 'luxon';
import { computeChart } from './engine/chart';
import { dailyPanchangam, type DailyPanchangam, type Method, type Place } from './engine/daily';
import { NAKSHATRAS, type Lang } from './engine/names';
import { TARAS, taraBalam } from './engine/tara';
import { MethodSelect } from './MethodSelect';
import { PlaceSearch } from './PlaceSearch';
import type { SavedChart } from './storage';

const TEXT = {
  en: {
    title: 'Tarabalam Check', saved: 'Take from a saved chart', choose: 'Choose', star: 'Birth star (Janma Nakshatram)', date: 'Date', place: 'Place',
    from: 'From sunrise', upto: 'until', after: 'After', count: 'Count', cycle: 'Paryaya', failed: 'The birth star could not be read from that chart.',
    good: 'Favourable', bad: 'Not favourable', mixed: 'Middling',
  },
  te: {
    title: 'తారాబలం', saved: 'దాచిన జాతకం నుండి', choose: 'ఎంచుకోండి', star: 'జన్మ నక్షత్రం', date: 'తేదీ', place: 'ఊరు',
    from: 'సూర్యోదయం నుండి', upto: 'వరకు', after: 'తరువాత', count: 'సంఖ్య', cycle: 'పర్యాయం', failed: 'ఆ జాతకం నుండి నక్షత్రం తీయలేకపోయాం.',
    good: 'అనుకూలం', bad: 'అనుకూలం కాదు', mixed: 'మధ్యమం',
  },
};

interface Props {
  lang: Lang;
  place: Place;
  onPlace: (place: Place) => void;
  method: Method;
  onMethod: (method: Method) => void;
  charts: SavedChart[];
  star: number | undefined;
  onStar: (star: number | undefined) => void;
}

export function Tarabalam({ lang, place, onPlace, method, onMethod, charts, star, onStar }: Props) {
  const [date, setDate] = useState(() => DateTime.now().setZone(place.timezone).toISODate() ?? '');
  const [query, setQuery] = useState(place.name);
  const [chartId, setChartId] = useState('');
  const [day, setDay] = useState<DailyPanchangam>();
  const [error, setError] = useState('');
  const t = TEXT[lang];

  useEffect(() => {
    let stale = false;
    setDay(undefined);
    setError('');
    dailyPanchangam(date, place, method).then(
      (result) => { if (!stale) setDay(result); },
      (err: Error) => { if (!stale) setError(err.message); },
    );
    return () => { stale = true; };
  }, [date, place, method]);

  async function fromChart(id: string, using = method) {
    setChartId(id);
    setError('');
    onStar(undefined);
    const saved = charts.find((c) => c.id === id);
    if (!saved) return;
    try {
      onStar((await computeChart(saved, saved.node, using)).planets.moon.nakshatra);
    } catch {
      setError(t.failed);
    }
  }

  const time = (d: Date) => {
    const local = DateTime.fromJSDate(d, { zone: place.timezone });
    return local.setLocale(lang).toFormat(local.toISODate() === date ? 'hh:mm a' : 'dd LLL, hh:mm a');
  };

  const card = (heading: string, nakshatra: number) => {
    const { count, tara, cycle } = taraBalam(star!, nakshatra);
    const { result } = TARAS[tara];
    return (
      <section className={`tara ${result}`}>
        <p>{heading}</p>
        <h3>{NAKSHATRAS[nakshatra][lang]}: {TARAS[tara][lang]}</h3>
        <p><b>{t[result]}</b> · {t.count} {count} · {t.cycle} {cycle}</p>
      </section>
    );
  };

  const range = day && (lang === 'te' ? `${time(day.nakshatraEnds)} ${t.upto}` : `${t.upto} ${time(day.nakshatraEnds)}`);
  // The star usually changes during the day, which changes the tara as well.
  const changes = day && day.nakshatraEnds.getTime() < day.sunrise.getTime() + 86400000;

  return (
    <>
      <h2>{t.title}</h2>
      <div className="fields">
        {charts.length > 0 && (
          <label>{t.saved}
            <select value={chartId} onChange={(e) => fromChart(e.target.value)}>
              <option value="">{t.choose}</option>
              {charts.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </label>
        )}
        <label>{t.star}
          <select value={star ?? ''} onChange={(e) => { setChartId(''); onStar(e.target.value === '' ? undefined : Number(e.target.value)); }}>
            <option value="">{t.choose}</option>
            {NAKSHATRAS.map((n, i) => <option key={i} value={i}>{n[lang]}</option>)}
          </select>
        </label>
        <label>{t.date}<input type="date" value={date} onChange={(e) => setDate(e.target.value)} /></label>
        <PlaceSearch lang={lang} label={t.place} value={query} onType={setQuery} onPick={(p) => { setQuery(p.name); onPlace(p); }} />
        <MethodSelect lang={lang} value={method} onChange={(m) => { onMethod(m); if (chartId) fromChart(chartId, m); }} />
      </div>
      {error && <p role="alert">{message(error, lang)}</p>}
      {day && star !== undefined && (
        <>
          {card(`${t.from}, ${range}`, day.nakshatra)}
          {changes && card(lang === 'te' ? `${time(day.nakshatraEnds)} ${t.after}` : `${t.after} ${time(day.nakshatraEnds)}`, (day.nakshatra + 1) % 27)}
        </>
      )}
    </>
  );
}
