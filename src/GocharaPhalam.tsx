import type { Position } from './engine/chart';
import type { RasiChange } from './engine/daily';
import { PLANETS, PLANET_IDS, type Lang, type PlanetId } from './engine/names';
import { phalam } from './engine/phalam';

const TEXT = {
  en: {
    title: 'Results for your Rasi', graha: 'Graha', house: 'House', result: 'Result', upto: 'Until',
    long: 'Long-running', short: 'For now', good: 'Favourable', care: 'Take care', none: 'none',
    advice: { good: 'The long-running grahas lean in your favour: a suitable time to take important steps.', care: 'The long-running grahas are mostly against: go carefully with large commitments, money and health.', even: 'The long-running grahas are evenly placed: go ahead with planned work, with ordinary care.' },
    note: 'Counted from the Janma Rasi only. It is general to everyone of that Rasi; the dasa and the birth chart can change it.',
  },
  te: {
    title: 'మీ రాశికి గ్రహచార ఫలములు', graha: 'గ్రహం', house: 'స్థానం', result: 'ఫలితం', upto: 'వరకు',
    long: 'దీర్ఘకాలం', short: 'ప్రస్తుతానికి', good: 'అనుకూలం', care: 'జాగ్రత్త', none: 'లేవు',
    advice: { good: 'దీర్ఘకాల గ్రహాలు ఎక్కువగా అనుకూలం: ముఖ్యమైన పనులు మొదలుపెట్టడానికి మంచి కాలం.', care: 'దీర్ఘకాల గ్రహాలు ఎక్కువగా ప్రతికూలం: పెద్ద నిర్ణయాలు, డబ్బు, ఆరోగ్యం విషయంలో జాగ్రత్త.', even: 'దీర్ఘకాల గ్రహాలు సమానంగా ఉన్నాయి: అనుకున్న పనులు సాధారణ జాగ్రత్తతో చేయవచ్చు.' },
    note: 'జన్మ రాశి నుండి మాత్రమే. ఆ రాశి వారందరికీ సాధారణం; దశ, జాతకం బట్టి ఫలితం మారవచ్చు.',
  },
};

// The grahas that stay a year or more in a rasi.
const LONG: PlanetId[] = ['jupiter', 'saturn', 'rahu', 'ketu'];

interface Props {
  lang: Lang;
  rasi: number; // janma rasi
  positions: Record<PlanetId, Position>;
  changes?: Record<PlanetId, RasiChange>;
  date: (d: Date) => string;
}

export function GocharaPhalam({ lang, rasi, positions, changes, date }: Props) {
  const t = TEXT[lang];
  const rows = PLANET_IDS.map((id) => {
    const house = ((positions[id].rasi - rasi + 12) % 12) + 1;
    return { id, house, ...phalam(id, house, lang) };
  });
  const long = rows.filter((r) => LONG.includes(r.id));
  const balance = long.filter((r) => r.nature === 'good').length - long.filter((r) => r.nature === 'bad').length;
  const names = (list: typeof rows) => list.map((r) => PLANETS[r.id][lang]).join(', ') || t.none;

  const summary = (heading: string, list: typeof rows) => (
    <div>
      <b>{heading}</b>
      <div className="good">{t.good}: {names(list.filter((r) => r.nature === 'good'))}</div>
      <div className="bad">{t.care}: {names(list.filter((r) => r.nature === 'bad'))}</div>
    </div>
  );

  return (
    <>
      <h2>{t.title}</h2>
      <div className="current">
        <p>{t.advice[balance > 0 ? 'good' : balance < 0 ? 'care' : 'even']}</p>
        {summary(t.long, long)}
        {summary(t.short, rows.filter((r) => !LONG.includes(r.id)))}
      </div>
      <table>
        <thead><tr><th>{t.graha}</th><th>{t.house}</th><th>{t.result}</th><th>{t.upto}</th></tr></thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.id}>
              <td>{PLANETS[r.id][lang]}</td>
              <td>{r.house}</td>
              <td className={r.nature === 'mixed' ? '' : r.nature}>{r.text}</td>
              <td>{changes ? date(changes[r.id].at) : '…'}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="hint">{t.note}</p>
    </>
  );
}
