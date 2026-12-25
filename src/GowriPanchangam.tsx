import { useEffect, useState } from 'react';
import { DateTime } from 'luxon';
import { dailyPanchangam, type Place } from './engine/daily';
import { eighths, GOWRI, GOWRI_DAY, GOWRI_NIGHT, type Gowri } from './engine/gowri';
import type { Lang } from './engine/names';
import { VAARAMS } from './engine/panchangaNames';
import { message } from './messages';

const TEXT = {
  en: {
    times: 'Timings', actual: 'By sunrise and sunset', fixed: 'As in the book (6 to 6)',
    day: 'Day muhurtams', night: 'Night muhurtams', time: 'Time', result: 'Muhurtam', note: 'Green parts are favourable, red are not.',
  },
  te: {
    times: 'సమయాలు', actual: 'సూర్యోదయ, అస్తమయాల ప్రకారం', fixed: 'పుస్తకంలో వలె (6 నుండి 6)',
    day: 'పగటి ముహూర్తములు', night: 'రాత్రి ముహూర్తములు', time: 'సమయం', result: 'ముహూర్తం', note: 'ఆకుపచ్చ అనుకూలం, ఎరుపు అనుకూలం కాదు.',
  },
};

interface Props {
  lang: Lang;
  place: Place;
  date: string;
}

interface Day {
  vaaram: number;
  sunrise: Date;
  sunset: Date;
  nextSunrise: Date;
}

/** Shown within the panchangam screen, which chooses the date and place. */
export function GowriPanchangam({ lang, place, date }: Props) {
  const [fixed, setFixed] = useState(false);
  const [day, setDay] = useState<Day>();
  const [error, setError] = useState('');
  const t = TEXT[lang];

  useEffect(() => {
    let stale = false;
    setDay(undefined);
    setError('');
    const next = DateTime.fromISO(date).plus({ days: 1 }).toISODate() ?? '';
    Promise.all([dailyPanchangam(date, place), dailyPanchangam(next, place)]).then(
      ([a, b]) => { if (!stale) setDay({ vaaram: a.vaaram, sunrise: a.sunrise, sunset: a.sunset, nextSunrise: b.sunrise }); },
      (err: Error) => { if (!stale) setError(err.message); },
    );
    return () => { stale = true; };
  }, [date, place]);

  const clock = (d: Date) => {
    const local = DateTime.fromJSDate(d, { zone: place.timezone }).setLocale(lang);
    return local.toFormat(local.toISODate() === date ? 'hh:mm a' : 'dd LLL, hh:mm a');
  };
  const six = DateTime.fromISO(date, { zone: place.timezone }).set({ hour: 6 });
  const sunrise = fixed ? six.toJSDate() : day?.sunrise;
  const sunset = fixed ? six.set({ hour: 18 }).toJSDate() : day?.sunset;
  const nextSunrise = fixed ? six.plus({ days: 1 }).toJSDate() : day?.nextSunrise;
  const now = Date.now();

  const table = (heading: string, parts: Gowri[], from: Date, to: Date) => (
    <>
      <h3>{heading}</h3>
      <table>
        <thead><tr><th>{t.time}</th><th>{t.result}</th></tr></thead>
        <tbody>
          {eighths(from, to).map((s, i) => (
            <tr key={i} className={s.start.getTime() <= now && now < s.end.getTime() ? 'now' : ''}>
              <td>{clock(s.start)} – {clock(s.end)}</td>
              <td className={GOWRI[parts[i]].good ? 'good' : 'bad'}>{GOWRI[parts[i]][lang]}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );

  return (
    <>
      <div className="fields">
        <label>{t.times}
          <select value={fixed ? 'fixed' : 'actual'} onChange={(e) => setFixed(e.target.value === 'fixed')}>
            <option value="actual">{t.actual}</option>
            <option value="fixed">{t.fixed}</option>
          </select>
        </label>
      </div>
      {error && <p role="alert">{message(error, lang)}</p>}
      {day && sunrise && sunset && nextSunrise && (
        <>
          <p className="current"><b>{VAARAMS[day.vaaram][lang]}</b> · {DateTime.fromISO(date).setLocale(lang).toFormat('dd LLL yyyy')} · {place.name}</p>
          {table(t.day, GOWRI_DAY[day.vaaram], sunrise, sunset)}
          {table(t.night, GOWRI_NIGHT[day.vaaram], sunset, nextSunrise)}
          <p className="hint">{t.note}</p>
        </>
      )}
    </>
  );
}
