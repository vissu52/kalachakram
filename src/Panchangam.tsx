import { useEffect, useState } from 'react';
import { DateTime } from 'luxon';
import { dailyPanchangam, type DailyPanchangam, type Place, type Span } from './engine/daily';
import { NAKSHATRAS, type Lang } from './engine/names';
import * as N from './engine/panchangaNames';
import { PlaceSearch } from './PlaceSearch';

const TEXT = {
  en: {
    date: 'Date', place: 'Place', upto: 'until', tithi: 'Tithi', nakshatra: 'Nakshatram', yoga: 'Yogam', karana: 'Karanam',
    sunrise: 'Sunrise', sunset: 'Sunset', rahu: 'Rahu Kalam', yama: 'Yamagandam', gulika: 'Gulika Kalam', abhijit: 'Abhijit Muhurtam',
    note: 'Tithi, Nakshatram, Yogam and Karanam are those running at sunrise.',
  },
  te: {
    date: 'తేదీ', place: 'ఊరు', upto: 'వరకు', tithi: 'తిథి', nakshatra: 'నక్షత్రం', yoga: 'యోగం', karana: 'కరణం',
    sunrise: 'సూర్యోదయం', sunset: 'సూర్యాస్తమయం', rahu: 'రాహు కాలం', yama: 'యమగండం', gulika: 'గుళిక కాలం', abhijit: 'అభిజిత్ ముహూర్తం',
    note: 'తిథి, నక్షత్రం, యోగం, కరణం సూర్యోదయ సమయానికి ఉన్నవి.',
  },
};

interface Props {
  lang: Lang;
  place: Place;
  onPlace: (place: Place) => void;
}

export function Panchangam({ lang, place, onPlace }: Props) {
  const [date, setDate] = useState(() => DateTime.now().setZone(place.timezone).toISODate() ?? '');
  const [query, setQuery] = useState(place.name);
  const [day, setDay] = useState<DailyPanchangam>();
  const [error, setError] = useState('');
  const t = TEXT[lang];

  useEffect(() => {
    let stale = false;
    setDay(undefined);
    setError('');
    dailyPanchangam(date, place).then(
      (result) => { if (!stale) setDay(result); },
      (err: Error) => { if (!stale) setError(err.message); },
    );
    return () => { stale = true; };
  }, [date, place]);

  // A time falling on a later date than the one chosen is shown with its date.
  const time = (d: Date) => {
    const local = DateTime.fromJSDate(d, { zone: place.timezone });
    return local.toFormat(local.toISODate() === date ? 'hh:mm a' : 'dd LLL, hh:mm a');
  };
  const range = (s: Span) => `${time(s.start)} – ${time(s.end)}`;
  const until = (d: Date) => (lang === 'te' ? `${time(d)} ${t.upto}` : `${t.upto} ${time(d)}`);

  const rows: [string, string][] = day
    ? [
        [t.tithi, `${N.PAKSHAS[day.paksha][lang]} ${N.TITHIS[day.tithi][lang]}, ${until(day.tithiEnds)}`],
        [t.nakshatra, `${NAKSHATRAS[day.nakshatra][lang]}, ${until(day.nakshatraEnds)}`],
        [t.yoga, `${N.YOGAS[day.yoga][lang]}, ${until(day.yogaEnds)}`],
        [t.karana, `${N.KARANAS[day.karana][lang]}, ${until(day.karanaEnds)}`],
        [t.sunrise, time(day.sunrise)],
        [t.sunset, time(day.sunset)],
        [t.rahu, range(day.rahuKalam)],
        [t.yama, range(day.yamagandam)],
        [t.gulika, range(day.gulikaKalam)],
        [t.abhijit, range(day.abhijit)],
      ]
    : [];

  return (
    <>
      <div className="fields">
        <label>{t.date}<input type="date" value={date} onChange={(e) => setDate(e.target.value)} /></label>
        <PlaceSearch lang={lang} label={t.place} value={query} onType={setQuery} onPick={(p) => { setQuery(p.name); onPlace(p); }} />
      </div>
      {error && <p role="alert">{error}</p>}
      {day && (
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
