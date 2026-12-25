import { useEffect, useState } from 'react';
import { DateTime } from 'luxon';
import { computeChart } from './engine/chart';
import type { Method, Place } from './engine/daily';
import { abhijit, ADVANCED_RULES, blocks, goodTimes, goodTithi, muhurtamDay, overlap, TARA_RULES, TIME_RULES, type MuhurtamDay, type Person, type Rule } from './engine/muhurtam';
import type { Span } from './engine/daily';
import { NAKSHATRAS, RASIS, type Lang } from './engine/names';
import { PAKSHAS, TITHIS } from './engine/panchangaNames';
import { TARAS, taraBalam } from './engine/tara';
import { message } from './messages';
import { DayLimbs } from './DayLimbs';
import type { SavedChart } from './storage';

const TEXT = {
  en: {
    general: 'Good times for everyone, from the panchangam. Choose a saved chart or birth star to add your Tarabalam.', saved: 'Take from a saved chart', choose: 'Choose', star: 'Birth star', pada: 'Padam', rasi: 'Janma Rasi',
    main: 'Main', advanced: 'Advanced', night: 'Include the night', failed: 'The birth star could not be read from that chart.',
    step: 'Level', check: 'What is checked', remaining: 'Good times left', none: 'None', good: 'Good', bad: 'Not good', mixed: 'Middling',
    tithi: 'Tithi', tithiNote: 'General, for everyone. Tarabalam outranks it, so no time is removed here.',
    tara: 'Tarabalam', taraNote: 'Only the times of a favourable tara are kept. Janma tara is not counted.',
    times: 'Bad times removed', amrita: 'Amrita and Abhijit', amritaNote: 'Specially good if available. If not, the times above are still fine.',
    best: 'Times to use', special: 'Specially good', notAvailable: 'Not available in the good times. That is all right.',
    ashtamaWarn: 'Ashtama Chandra: the Moon is 8th from your Rasi for part of this day. See the Advanced tab.',
    advancedNote: 'Starts from the good times on the Main tab. Each filter removes more. Untick one to skip it.',
    note: 'For everyday work. Marriage, griha pravesham and the like need further rules, including the Lagna.',
    names: {
      durmuhurtam: 'Durmuhurtam', varjyam: 'Varjyam', rahu: 'Rahu Kalam', yamagandam: 'Yamagandam', ashtama: 'Ashtama Chandra', yoga: 'Bad Yogam',
      karana: 'Bad Karanam', gulika: 'Gulika Kalam', moonWeak: 'Moon 4th or 12th', moonMiddle: 'Moon 2nd, 5th or 9th', vaaram: 'Tuesday or Saturday',
      taraBad: 'Bad tara', taraJanma: 'Janma tara',
    },
  },
  te: {
    general: 'పంచాంగం ప్రకారం అందరికీ శుభ సమయాలు. మీ తారాబలం కోసం దాచిన జాతకం లేదా జన్మ నక్షత్రం ఎంచుకోండి.', saved: 'దాచిన జాతకం నుండి', choose: 'ఎంచుకోండి', star: 'జన్మ నక్షత్రం', pada: 'పాదం', rasi: 'జన్మ రాశి',
    main: 'ప్రధానం', advanced: 'అదనపు', night: 'రాత్రి కూడా చూపు', failed: 'ఆ జాతకం నుండి నక్షత్రం తీయలేకపోయాం.',
    step: 'స్థాయి', check: 'చూసేది', remaining: 'మిగిలిన శుభ సమయాలు', none: 'లేవు', good: 'అనుకూలం', bad: 'అనుకూలం కాదు', mixed: 'మధ్యమం',
    tithi: 'తిథి', tithiNote: 'అందరికీ సాధారణం. తారాబలానికే ప్రాధాన్యం, కాబట్టి ఇక్కడ ఏ సమయమూ తీసివేయబడదు.',
    tara: 'తారాబలం', taraNote: 'అనుకూల తార ఉన్న సమయాలు మాత్రమే ఉంచబడతాయి. జన్మ తార లెక్కలోకి రాదు.',
    times: 'దోష సమయాలు తీసివేత', amrita: 'అమృతం, అభిజిత్', amritaNote: 'ఉంటే విశేష శుభం. లేకపోయినా పై సమయాలు పనికివస్తాయి.',
    best: 'వాడదగిన సమయాలు', special: 'విశేష శుభ సమయాలు', notAvailable: 'శుభ సమయాలలో లేవు. ఫరవాలేదు.',
    ashtamaWarn: 'అష్టమ చంద్రుడు: ఈ రోజు కొంత సమయం చంద్రుడు మీ రాశి నుండి 8వ స్థానంలో ఉన్నాడు. అదనపు విభాగం చూడండి.',
    advancedNote: 'ప్రధాన విభాగంలోని శుభ సమయాల నుండి మొదలు. ఒక్కో నియమం మరికొంత తీసివేస్తుంది. వద్దనుకుంటే టిక్ తీయండి.',
    note: 'రోజువారీ పనుల కోసం. వివాహం, గృహప్రవేశం వంటి వాటికి లగ్నంతో సహా మరిన్ని నియమాలు చూడాలి.',
    names: {
      durmuhurtam: 'దుర్ముహూర్తం', varjyam: 'వర్జ్యం', rahu: 'రాహు కాలం', yamagandam: 'యమగండం', ashtama: 'అష్టమ చంద్రుడు', yoga: 'దుష్ట యోగం',
      karana: 'దుష్ట కరణం', gulika: 'గుళిక కాలం', moonWeak: 'చంద్రుడు 4, 12', moonMiddle: 'చంద్రుడు 2, 5, 9', vaaram: 'మంగళ లేదా శనివారం',
      taraBad: 'ప్రతికూల తార', taraJanma: 'జన్మ తార',
    },
  },
};

interface Props {
  lang: Lang;
  place: Place;
  date: string;
  method: Method;
  charts: SavedChart[];
}

export function Muhurtam({ lang, place, date, method, charts }: Props) {
  const [chartId, setChartId] = useState('');
  const [star, setStar] = useState<number>();
  const [pada, setPada] = useState(1);
  const [tab, setTab] = useState<'main' | 'advanced'>('main');
  const [skipped, setSkipped] = useState<Rule[]>([]);
  const [night, setNight] = useState(false);
  const [day, setDay] = useState<MuhurtamDay>();
  const [error, setError] = useState('');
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

  // The star and padam of a saved chart, which depend on the method of calculation.
  useEffect(() => {
    const saved = charts.find((c) => c.id === chartId);
    if (!saved) return;
    let stale = false;
    computeChart(saved, saved.node, method).then(
      ({ planets }) => { if (!stale) { setStar(planets.moon.nakshatra); setPada(planets.moon.pada); } },
      () => { if (!stale) setError(t.failed); },
    );
    return () => { stale = true; };
  }, [chartId, method]);

  const person: Person | undefined = star === undefined ? undefined : { star, rasi: Math.floor((star * 4 + pada - 1) / 9) };
  const all = day && blocks(day, person);
  const to = day && (night ? day.nextSunrise : day.sunset);

  const clock = (d: Date) => {
    const local = DateTime.fromJSDate(d, { zone: place.timezone }).setLocale(lang);
    return local.toFormat(local.toISODate() === date ? 'hh:mm a' : 'dd LLL, hh:mm a');
  };
  // When either end falls on another date, both are dated so that neither is mistaken.
  const range = (s: Span) => {
    const [from, to] = [s.start, s.end].map((d) => DateTime.fromJSDate(d, { zone: place.timezone }).setLocale(lang));
    const dated = from.toISODate() !== date || to.toISODate() !== date;
    return [from, to].map((d) => d.toFormat(dated ? 'dd LLL, hh:mm a' : 'hh:mm a')).join(' – ');
  };
  const list = (spans: Span[], empty = t.none) =>
    spans.length ? spans.map((s) => <div key={s.start.getTime()} className="good">{range(s)}</div>) : <span className="bad">{empty}</span>;

  const results = () => {
    if (!day || !all || !to) return null;
    // Without a birth star only the panchangam is applied.
    const base = person ? [...TARA_RULES, ...TIME_RULES] : TIME_RULES;
    const filters = person ? ADVANCED_RULES : ADVANCED_RULES.filter((r) => !['ashtama', 'moonWeak', 'moonMiddle'].includes(r));
    const shown = <S extends Span>(spans: S[]) => spans.filter((s) => s.end > day.sunrise && s.start < to);
    const clipped = (s: Span) => range({ start: s.start < day.sunrise ? day.sunrise : s.start, end: s.end > to ? to : s.end });
    const good = (rules: Rule[]) => goodTimes(all, rules, day.sunrise, to);
    const byTara = good(TARA_RULES);
    const usable = good(base);
    const amrita = overlap(usable, day.amrita);
    const noon = overlap(usable, [abhijit(day)]);
    const eighthMoon = all.some((b) => b.rule === 'ashtama' && b.start < to && b.end > day.sunrise);

    // Each advanced filter adds to the ones before it.
    let applied = base;
    const advanced = filters.map((rule) => {
      const on = !skipped.includes(rule);
      if (on) applied = [...applied, rule];
      return { rule, on, left: good(applied) };
    });
    const final = good(applied);

    return (
      <>
        {person ? <p className="current">{t.rasi}: <b>{RASIS[person.rasi][lang].split(' ')[0]}</b></p> : <p className="current">{t.general}</p>}
        <div className="chips two">
          {(['main', 'advanced'] as const).map((id) => (
            <button type="button" key={id} className={tab === id ? 'active' : ''} aria-pressed={tab === id} onClick={() => setTab(id)}>{t[id]}</button>
          ))}
        </div>

        {tab === 'main' ? (
          <>
            {eighthMoon && <p role="alert">{t.ashtamaWarn}</p>}
            <table>
              <thead><tr><th>{t.step}</th><th>{t.check}</th><th>{t.remaining}</th></tr></thead>
              <tbody>
                <tr>
                  <td>1</td>
                  <td>
                    <b>{t.tithi}</b>
                    {shown(day.tithis).map((s) => (
                      <div key={s.start.getTime()} className={goodTithi(s.index) ? 'good' : 'bad'}>
                        {PAKSHAS[s.index < 15 ? 0 : 1][lang]} {TITHIS[s.index === 29 ? 15 : s.index === 14 ? 14 : s.index % 15][lang]}: {goodTithi(s.index) ? t.good : t.bad}
                        <br /><small>{clipped(s)}</small>
                      </div>
                    ))}
                    <p className="hint">{t.tithiNote}</p>
                  </td>
                  <td>{list([{ start: day.sunrise, end: to }])}</td>
                </tr>
                {person && (
                <tr>
                  <td>2</td>
                  <td>
                    <b>{t.tara}</b>
                    {shown(day.nakshatras).map((s) => {
                      const { tara } = taraBalam(person.star, s.index);
                      const { result } = TARAS[tara];
                      return (
                        <div key={s.start.getTime()} className={result === 'good' ? 'good' : 'bad'}>
                          {NAKSHATRAS[s.index][lang]}, {TARAS[tara][lang]}: {t[result]}
                          <br /><small>{clipped(s)}</small>
                        </div>
                      );
                    })}
                    <p className="hint">{t.taraNote}</p>
                  </td>
                  <td>{list(byTara)}</td>
                </tr>
                )}
                <tr>
                  <td>{person ? 3 : 2}</td>
                  <td>
                    <b>{t.times}</b>
                    {TIME_RULES.map((rule) => (
                      <div key={rule}>{t.names[rule]}{all.filter((b) => b.rule === rule && b.end > day.sunrise && b.start < to).map((b) => <div key={b.start.getTime()}><small>{range(b)}</small></div>)}</div>
                    ))}
                  </td>
                  <td>{list(usable)}</td>
                </tr>
                <tr>
                  <td>{person ? 4 : 3}</td>
                  <td><b>{t.amrita}</b><p className="hint">{t.amritaNote}</p></td>
                  <td>{list([...amrita, ...noon].sort((a, b) => a.start.getTime() - b.start.getTime()), t.notAvailable)}</td>
                </tr>
              </tbody>
            </table>
            <h3>{t.best}</h3>
            <div className="current">{list(usable)}</div>
            {amrita.length + noon.length > 0 && <p>{t.special}: {[...amrita, ...noon].map(range).join(', ')}</p>}
          </>
        ) : (
          <>
            <p className="hint">{t.advancedNote}</p>
            <table>
              <thead><tr><th>{t.check}</th><th>{t.remaining}</th></tr></thead>
              <tbody>
                {advanced.map(({ rule, on, left }) => (
                  <tr key={rule}>
                    <td>
                      <label className="check">
                        <input type="checkbox" checked={on} onChange={() => setSkipped(on ? [...skipped, rule] : skipped.filter((r) => r !== rule))} />
                        {t.names[rule]}
                      </label>
                      {rule === 'yoga' && <DayLimbs lang={lang} kind="yoga" spans={shown(day.yogas)} range={range} />}
                      {rule === 'karana' && <DayLimbs lang={lang} kind="karana" spans={shown(day.karanas)} range={range} />}
                    </td>
                    <td>{on ? list(left) : '–'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <h3>{t.best}</h3>
            <div className="current">{list(final)}</div>
          </>
        )}
        <p className="hint">{t.note}</p>
      </>
    );
  };

  return (
    <>
      <div className="fields">
        {charts.length > 0 && (
          <label>{t.saved}
            <select value={chartId} onChange={(e) => setChartId(e.target.value)}>
              <option value="">{t.choose}</option>
              {charts.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </label>
        )}
        <label>{t.star}
          <select value={star ?? ''} onChange={(e) => { setChartId(''); setStar(e.target.value === '' ? undefined : Number(e.target.value)); }}>
            <option value="">{t.choose}</option>
            {NAKSHATRAS.map((n, i) => <option key={i} value={i}>{n[lang]}</option>)}
          </select>
        </label>
        <label>{t.pada}
          <select value={pada} onChange={(e) => { setChartId(''); setPada(Number(e.target.value)); }}>
            {[1, 2, 3, 4].map((p) => <option key={p} value={p}>{p}</option>)}
          </select>
        </label>
      </div>
      <label className="check"><input type="checkbox" checked={night} onChange={(e) => setNight(e.target.checked)} />{t.night}</label>

      {error && <p role="alert">{message(error, lang)}</p>}
      {results()}
    </>
  );
}
