import { useEffect, useState } from 'react';
import { DateTime } from 'luxon';
import type { Method, Place, Span } from './engine/daily';
import { HORA_NATURE, horas, PURPOSES, type Purpose } from './engine/hora';
import { blocks, goodTimes, muhurtamDay, TIME_RULES, type MuhurtamDay, type Rule } from './engine/muhurtam';
import { PLANETS, type Lang } from './engine/names';
import { VAARAMS } from './engine/panchangaNames';
import { message } from './messages';

const TEXT = {
  en: {
    purpose: 'Purpose of the work', any: 'Any work', suited: 'Suitable horas', best: 'Times for this work', none: 'No clear time on this day.', other: 'Not for this work',
    time: 'Time', hora: 'Hora', result: 'Result', good: 'Good', part: 'Good in part', bad: 'Not good',
    note: 'Colour of the Hora: the usual nature of its graha. Result: also takes out Durmuhurtam, Varjyam, Rahu Kalam and Yamagandam.',
    names: { durmuhurtam: 'Durmuhurtam', varjyam: 'Varjyam', rahu: 'Rahu Kalam', yamagandam: 'Yamagandam' },
  },
  te: {
    purpose: 'ఏ పని కోసం', any: 'ఏ పనైనా', suited: 'అనువైన హోరలు', best: 'ఈ పనికి అనువైన సమయాలు', none: 'ఈ రోజు స్పష్టమైన సమయం లేదు.', other: 'ఈ పనికి కాదు',
    time: 'సమయం', hora: 'హోర', result: 'ఫలితం', good: 'శుభం', part: 'కొంత భాగం శుభం', bad: 'అనుకూలం కాదు',
    note: 'హోర రంగు: ఆ గ్రహ సాధారణ స్వభావం. ఫలితం: దుర్ముహూర్తం, వర్జ్యం, రాహు కాలం, యమగండం కూడా తీసివేసి చూసినది.',
    names: { durmuhurtam: 'దుర్ముహూర్తం', varjyam: 'వర్జ్యం', rahu: 'రాహు కాలం', yamagandam: 'యమగండం' },
  },
};

interface Props {
  lang: Lang;
  place: Place;
  date: string;
  method: Method;
}

/** Shown within the panchangam screen, which chooses the date and place. */
export function HoraTable({ lang, place, date, method }: Props) {
  const [day, setDay] = useState<MuhurtamDay>();
  const [error, setError] = useState('');
  const [purpose, setPurpose] = useState<Purpose | ''>('');
  const t = TEXT[lang];

  useEffect(() => {
    let stale = false;
    setDay(undefined);
    setError('');
    muhurtamDay(date, place, method).then(
      (result) => { if (!stale) setDay(result); },
      (err: Error) => { if (!stale) setError(err.message); },
    );
    return () => { stale = true; };
  }, [date, place, method]);

  if (error) return <p role="alert">{message(error, lang)}</p>;
  if (!day) return null;

  const clock = (d: Date) => {
    const local = DateTime.fromJSDate(d, { zone: place.timezone }).setLocale(lang);
    return local.toFormat(local.toISODate() === date ? 'hh:mm a' : 'dd LLL, hh:mm a');
  };
  const range = (s: Span) => `${clock(s.start)} – ${clock(s.end)}`;
  const all = blocks(day);
  const now = Date.now();
  const list = horas(day.vaaram, day.sunrise, day.sunset, day.nextSunrise);
  // A purpose decides which grahas suit; without one their general nature is used.
  const lords: string[] = purpose ? PURPOSES[purpose].lords : [];
  const best = list.filter((h) => lords.includes(h.lord)).flatMap((h) => goodTimes(all, TIME_RULES, h.start, h.end).map((s) => ({ ...s, lord: h.lord })));

  return (
    <>
      <p className="current"><b>{VAARAMS[day.vaaram][lang]}</b> · {DateTime.fromISO(date).setLocale(lang).toFormat('dd LLL yyyy')} · {place.name}</p>
      <div className="fields">
        <label>{t.purpose}
          <select value={purpose} onChange={(e) => setPurpose(e.target.value as Purpose | '')}>
            <option value="">{t.any}</option>
            {Object.entries(PURPOSES).map(([id, p]) => <option key={id} value={id}>{p[lang]}</option>)}
          </select>
        </label>
      </div>
      {purpose && (
        <div className="current">
          <p>{t.suited}: <b>{PURPOSES[purpose].lords.map((l) => PLANETS[l as keyof typeof PLANETS][lang]).join(', ')}</b></p>
          <b>{t.best}</b>
          {best.length ? best.map((s) => <div key={s.start.getTime()} className="good">{range(s)} · {PLANETS[s.lord][lang]}</div>) : <div className="bad">{t.none}</div>}
        </div>
      )}
      <table>
        <thead><tr><th>{t.time}</th><th>{t.hora}</th><th>{t.result}</th></tr></thead>
        <tbody>
          {list.map((h) => {
            const nature = purpose ? (lords.includes(h.lord) ? 'good' : 'bad') : HORA_NATURE[h.lord]!;
            const spoilt = all.filter((b) => TIME_RULES.includes(b.rule) && b.start < h.end && b.end > h.start);
            const clear = goodTimes(all, TIME_RULES, h.start, h.end);
            const verdict = nature === 'bad' || !clear.length ? 'bad' : spoilt.length ? 'part' : 'good';
            return (
              <tr key={h.start.getTime()} className={h.start.getTime() <= now && now < h.end.getTime() ? 'now' : ''}>
                <td>{range(h)}</td>
                <td className={nature === 'mixed' ? '' : nature}>{PLANETS[h.lord][lang]}</td>
                <td className={verdict === 'part' ? '' : verdict}>
                  {purpose && nature === 'bad' ? t.other : t[verdict]}
                  {verdict === 'part' && clear.map((s) => <div key={s.start.getTime()} className="good">{range(s)}</div>)}
                  {spoilt.map((b) => <div key={b.rule + b.start.getTime()}><small>{t.names[b.rule as Extract<Rule, keyof typeof t.names>]}</small></div>)}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <p className="hint">{t.note}</p>
    </>
  );
}
