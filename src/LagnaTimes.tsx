import { useEffect, useState } from 'react';
import { DateTime } from 'luxon';
import { lagnaEnds, type LagnaEnd, type Place } from './engine/daily';
import { RASIS, type Lang } from './engine/names';
import { message } from './messages';
import { PlaceSearch } from './PlaceSearch';

const TEXT = {
  en: {
    title: 'Lagna End Times', date: 'Date', place: 'Place', lagna: 'Lagna', ends: 'Ends at',
    note: 'Starts with the Lagna rising at sunrise. Each Lagna begins when the one above it ends.',
  },
  te: {
    title: 'లగ్నాంత్య కాలములు', date: 'తేదీ', place: 'ఊరు', lagna: 'లగ్నం', ends: 'అంత్య కాలం',
    note: 'సూర్యోదయ లగ్నంతో మొదలవుతుంది. పై లగ్నం ముగిసినప్పుడు తరువాతి లగ్నం మొదలవుతుంది.',
  },
};

interface Props {
  lang: Lang;
  place: Place;
  onPlace: (place: Place) => void;
}

export function LagnaTimes({ lang, place, onPlace }: Props) {
  const [date, setDate] = useState(() => DateTime.now().setZone(place.timezone).toISODate() ?? '');
  const [query, setQuery] = useState(place.name);
  const [ends, setEnds] = useState<LagnaEnd[]>();
  const [error, setError] = useState('');
  const t = TEXT[lang];

  useEffect(() => {
    let stale = false;
    setEnds(undefined);
    setError('');
    lagnaEnds(date, place).then(
      (result) => { if (!stale) setEnds(result.ends); },
      (err: Error) => { if (!stale) setError(err.message); },
    );
    return () => { stale = true; };
  }, [date, place]);

  // A time falling on a later date than the one chosen is shown with its date.
  const time = (d: Date) => {
    const local = DateTime.fromJSDate(d, { zone: place.timezone }).setLocale(lang);
    return local.toFormat(local.toISODate() === date ? 'hh:mm a' : 'dd LLL, hh:mm a');
  };
  // Marks the Lagna running now, if now falls within the listed day.
  const now = Date.now();
  const running = ends?.findIndex((e) => e.start.getTime() <= now && now < e.end.getTime());

  return (
    <>
      <h2>{t.title}</h2>
      <div className="fields">
        <label>{t.date}<input type="date" value={date} onChange={(e) => setDate(e.target.value)} /></label>
        <PlaceSearch lang={lang} label={t.place} value={query} onType={setQuery} onPick={(p) => { setQuery(p.name); onPlace(p); }} />
      </div>
      {error && <p role="alert">{message(error, lang)}</p>}
      {ends && (
        <>
          <table>
            <thead><tr><th>{t.lagna}</th><th>{t.ends}</th></tr></thead>
            <tbody>
              {ends.map((e, i) => (
                <tr key={e.rasi} className={i === running ? 'now' : ''}>
                  <td>{RASIS[e.rasi][lang].split(' ')[0]}</td>
                  <td>{time(e.end)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="hint">{t.note}</p>
        </>
      )}
    </>
  );
}
