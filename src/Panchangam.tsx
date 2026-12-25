import { message } from './messages';
import { useEffect, useState, type ReactNode } from 'react';
import { DateTime } from 'luxon';
import { dailyPanchangam, kalams, type DailyPanchangam, type Method, type Place, type Span } from './engine/daily';
import { NAKSHATRAS, type Lang } from './engine/names';
import * as N from './engine/panchangaNames';
import { muhurtamDay, type MuhurtamDay } from './engine/muhurtam';
import { DayLimbs } from './DayLimbs';
import { MethodSelect } from './MethodSelect';
import { PlaceSearch } from './PlaceSearch';
import { GowriPanchangam } from './GowriPanchangam';
import { HoraTable } from './HoraTable';
import { Muhurtam } from './Muhurtam';
import type { SavedChart } from './storage';

const TEXT = {
  en: {
    title: 'Panchangam', muhurtam: 'Personal Auspicious Time', panchangam: 'Panchangam', gowri: 'Gowri Panchangam', hora: 'Hora', date: 'Date', place: 'Place', upto: 'until', tithi: 'Tithi', nakshatra: 'Nakshatram', yoga: 'Yogam', karana: 'Karanam',
    sunrise: 'Sunrise', sunset: 'Sunset', rahu: 'Rahu Kalam', yama: 'Yamagandam', gulika: 'Gulika Kalam', abhijit: 'Abhijit Muhurtam',
    times: 'Rahu Kalam timings', actual: 'By sunrise and sunset', fixed: 'As in the book (6 to 6)',
    avoid: 'Avoid', note: 'Tithi and Nakshatram are those running at sunrise. Yogam and Karanam are listed up to the next sunrise.',
  },
  te: {
    title: 'పంచాంగం', muhurtam: 'వ్యక్తిగత ముహూర్తం', panchangam: 'పంచాంగం', gowri: 'గౌరీ పంచాంగం', hora: 'హోర', date: 'తేదీ', place: 'ఊరు', upto: 'వరకు', tithi: 'తిథి', nakshatra: 'నక్షత్రం', yoga: 'యోగం', karana: 'కరణం',
    sunrise: 'సూర్యోదయం', sunset: 'సూర్యాస్తమయం', rahu: 'రాహు కాలం', yama: 'యమగండం', gulika: 'గుళిక కాలం', abhijit: 'అభిజిత్ ముహూర్తం',
    times: 'రాహు కాలం సమయాలు', actual: 'సూర్యోదయ, అస్తమయాల ప్రకారం', fixed: 'పుస్తకంలో వలె (6 నుండి 6)',
    avoid: 'వర్జించవలసినది', note: 'తిథి, నక్షత్రం సూర్యోదయ సమయానికి ఉన్నవి. యోగం, కరణం మరుసటి సూర్యోదయం వరకు చూపబడ్డాయి.',
  },
};

interface Props {
  lang: Lang;
  place: Place;
  onPlace: (place: Place) => void;
  method: Method;
  onMethod: (method: Method) => void;
  charts: SavedChart[];
}

export function Panchangam({ lang, place, onPlace, method, onMethod, charts }: Props) {
  const [date, setDate] = useState(() => DateTime.now().setZone(place.timezone).toISODate() ?? '');
  const [query, setQuery] = useState(place.name);
  const [day, setDay] = useState<DailyPanchangam>();
  const [error, setError] = useState('');
  const [whole, setWhole] = useState<MuhurtamDay>();
  const [view, setView] = useState<'panchangam' | 'gowri' | 'muhurtam' | 'hora'>('panchangam');
  const [fixed, setFixed] = useState(false);
  const t = TEXT[lang];

  useEffect(() => {
    let stale = false;
    setDay(undefined);
    setWhole(undefined);
    setError('');
    Promise.all([dailyPanchangam(date, place, method), muhurtamDay(date, place, method)]).then(
      ([result, all]) => { if (!stale) { setDay(result); setWhole(all); } },
      (err: Error) => { if (!stale) setError(err.message); },
    );
    return () => { stale = true; };
  }, [date, place, method]);

  // A time falling on a later date than the one chosen is shown with its date.
  const time = (d: Date) => {
    const local = DateTime.fromJSDate(d, { zone: place.timezone });
    return local.setLocale(lang).toFormat(local.toISODate() === date ? 'hh:mm a' : 'dd LLL, hh:mm a');
  };
  // When either end falls on another date, both are dated so that neither is mistaken.
  const range = (s: Span) => {
    const [from, to] = [s.start, s.end].map((d) => DateTime.fromJSDate(d, { zone: place.timezone }).setLocale(lang));
    const dated = from.toISODate() !== date || to.toISODate() !== date;
    return [from, to].map((d) => d.toFormat(dated ? 'dd LLL, hh:mm a' : 'hh:mm a')).join(' – ');
  };
  const until = (d: Date) => (lang === 'te' ? `${time(d)} ${t.upto}` : `${t.upto} ${time(d)}`);

  const six = DateTime.fromISO(date, { zone: place.timezone }).set({ hour: 6 });
  const bad = day && (fixed ? kalams(day.vaaram, six.toJSDate(), six.set({ hour: 18 }).toJSDate()) : day);

  const rows: [label: string, value: ReactNode][] = day && whole && bad
    ? [
        [t.tithi, `${N.PAKSHAS[day.paksha][lang]} ${N.TITHIS[day.tithi][lang]}, ${until(day.tithiEnds)}`],
        [t.nakshatra, `${NAKSHATRAS[day.nakshatra][lang]}, ${until(day.nakshatraEnds)}`],
        [t.yoga, <DayLimbs lang={lang} kind="yoga" spans={whole.yogas} range={range} />],
        [t.karana, <DayLimbs lang={lang} kind="karana" spans={whole.karanas} range={range} />],
        [t.sunrise, time(day.sunrise)],
        [t.sunset, time(day.sunset)],
        [t.rahu, range(bad.rahuKalam)],
        [t.yama, range(bad.yamagandam)],
        [t.gulika, range(bad.gulikaKalam)],
        [t.abhijit, range(day.abhijit)],
      ]
    : [];

  return (
    <>
      <h2>{t.title}</h2>
      <div className="chips four">
        {(['panchangam', 'gowri', 'muhurtam', 'hora'] as const).map((id) => (
          <button type="button" key={id} className={view === id ? 'active' : ''} aria-pressed={view === id} onClick={() => setView(id)}>{t[id]}</button>
        ))}
      </div>
      {(view === 'panchangam' || view === 'muhurtam') && (
        <div className="fields">
          <label>{t.date}<input type="date" value={date} onChange={(e) => setDate(e.target.value)} /></label>
          <PlaceSearch lang={lang} label={t.place} value={query} onType={setQuery} onPick={(p) => { setQuery(p.name); onPlace(p); }} />
          <MethodSelect lang={lang} value={method} onChange={onMethod} />
          {view === 'panchangam' && (
            <label>{t.times}
              <select value={fixed ? 'fixed' : 'actual'} onChange={(e) => setFixed(e.target.value === 'fixed')}>
                <option value="actual">{t.actual}</option>
                <option value="fixed">{t.fixed}</option>
              </select>
            </label>
          )}
        </div>
      )}
      {/* Kept while hidden, so that the chosen chart and star are not lost on changing tabs. */}
      <div hidden={view !== 'muhurtam'}><Muhurtam lang={lang} place={place} date={date} method={method} charts={charts} /></div>
      {view === 'hora' && <HoraTable lang={lang} place={place} date={date} method={method} />}
      {view === 'gowri' && <GowriPanchangam lang={lang} place={place} date={date} />}
      {view === 'panchangam' && error && <p role="alert">{message(error, lang)}</p>}
      {view === 'panchangam' && day && (
        <>
          <p className="current">
            <b>{N.VAARAMS[day.vaaram][lang]}</b><br />
            {N.SAMVATSARAS[day.samvatsara][lang]}, {N.AYANAMS[day.ayanam][lang]}, {N.RITUS[day.ritu][lang]}, {day.adhika ? `${N.ADHIKA[lang]} ` : ''}{N.MASAMS[day.masam][lang]} · {place.name}
          </p>
          <table>
            <tbody>
              {rows.map(([label, value]) => <tr key={label}><th>{label}</th><td>{value}</td></tr>)}
            </tbody>
          </table>
          <p className="hint">{t.note}</p>
        </>
      )}
    </>
  );
}
