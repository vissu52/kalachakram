import { useState, type FormEvent } from 'react';
import { computeChart, type BirthDetails, type Chart, type Position } from './engine/chart';
import { periodAt } from './engine/dasa';
import { NAKSHATRAS, PLANETS, PLANET_IDS, RASIS, type Lang } from './engine/names';
import { VARGAS, VARGA_NAMES, vargaSign, type Varga } from './engine/varga';
import { SouthChart } from './SouthChart';
import { BirthDetailsCard } from './BirthDetailsCard';
import { HouseLords } from './HouseLords';
import { Highlights } from './Highlights';
import { SavedCharts } from './SavedCharts';
import { PlaceSearch } from './PlaceSearch';
import { Panchangam } from './Panchangam';
import { Gochara } from './Gochara';
import type { Place } from './engine/daily';
import { loadPlace, storePlace } from './storage';
import { Icon, type IconName } from './Icon';
import { loadCharts, mergeCharts, storeCharts, type SavedChart } from './storage';

const TEXT = {
  en: {
    title: 'Jyotish', name: 'Name', date: 'Birth date', time: 'Birth time', place: 'Birth place',
    lat: 'Latitude', lon: 'Longitude', zone: 'Time zone', node: 'Rahu/Ketu', mean: 'Mean', true: 'True',
    go: 'Generate chart', planet: 'Graha', rasi: 'Rasi', degree: 'Degree',
    nakshatra: 'Nakshatra', pada: 'Pada', lagna: 'Lagna', current: 'Current dasa',
    save: 'Save chart', update: 'Update saved chart', fresh: 'New chart', needName: 'Enter a name before saving.', done: 'Saved.',
    tabs: { panchangam: 'Today', gochara: 'Gochara', birth: 'Birth', details: 'Details', charts: 'Charts', grahas: 'Grahas', bhavas: 'Bhavas', dasa: 'Dasa', saved: 'Saved' },
  },
  te: {
    title: 'జ్యోతిష్యం', name: 'పేరు', date: 'పుట్టిన తేదీ', time: 'పుట్టిన సమయం', place: 'పుట్టిన ఊరు',
    lat: 'అక్షాంశం', lon: 'రేఖాంశం', zone: 'టైమ్ జోన్', node: 'రాహు/కేతు', mean: 'సగటు', true: 'స్పష్ట',
    go: 'జాతకం చూపించు', planet: 'గ్రహం', rasi: 'రాశి', degree: 'డిగ్రీలు',
    nakshatra: 'నక్షత్రం', pada: 'పాదం', lagna: 'లగ్నం', current: 'ప్రస్తుత దశ',
    save: 'జాతకం దాచు', update: 'మార్పులు దాచు', fresh: 'కొత్త జాతకం', needName: 'దాచే ముందు పేరు ఇవ్వండి.', done: 'దాచబడింది.',
    tabs: { panchangam: 'పంచాంగం', gochara: 'గోచారం', birth: 'జననం', details: 'వివరాలు', charts: 'చక్రాలు', grahas: 'గ్రహాలు', bhavas: 'భావాలు', dasa: 'దశలు', saved: 'దాచినవి' },
  },
};

const TABS: IconName[] = ['panchangam', 'gochara', 'birth', 'saved', 'details', 'charts', 'grahas', 'bhavas', 'dasa'];
const needsChart = (tab: IconName) => !['panchangam', 'gochara', 'birth', 'saved'].includes(tab);

const dms = (deg: number) => {
  const total = Math.floor(deg * 60);
  return `${Math.floor(total / 60)}° ${String(total % 60).padStart(2, '0')}′`;
};

export function App() {
  const [lang, setLang] = useState<Lang>('en');
  const [tab, setTab] = useState<IconName>('birth');
  const [varga, setVarga] = useState<Varga>(1);
  const [form, setForm] = useState<BirthDetails>({
    name: '', date: '', time: '', latitude: 17.385, longitude: 78.4867, timezone: 'Asia/Kolkata',
  });
  const [query, setQuery] = useState('Hyderabad');
  const [here, setHere] = useState<Place>(loadPlace);
  const [node, setNode] = useState<'mean' | 'true'>('mean');
  const [chart, setChart] = useState<Chart>();
  const [error, setError] = useState('');
  const [initial] = useState(() => {
    try {
      return { charts: loadCharts(), broken: false };
    } catch {
      return { charts: [] as SavedChart[], broken: true };
    }
  });
  const [saved, setSaved] = useState(initial.charts);
  const [savedId, setSavedId] = useState<string>();
  const [notice, setNotice] = useState(initial.broken ? 'Saved charts could not be read. Saving is off so that they are not overwritten.' : '');
  const t = TEXT[lang];

  const set = (patch: Partial<BirthDetails>) => {
    setForm((f) => ({ ...f, ...patch }));
    setChart(undefined);
    setNotice('');
  };

  function keep(charts: SavedChart[]): boolean {
    if (initial.broken) return false;
    try {
      storeCharts(charts);
    } catch {
      setError('The browser could not save the charts.');
      return false;
    }
    setSaved(charts);
    if (savedId && !charts.some((c) => c.id === savedId)) setSavedId(undefined);
    return true;
  }

  function save() {
    if (!form.name.trim()) {
      setError(t.needName);
      return;
    }
    const id = savedId ?? Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
    if (keep(mergeCharts(saved, [{ ...form, name: form.name.trim(), id, place: query, node }]))) {
      setSavedId(id);
      setError('');
      setNotice(t.done);
    }
  }

  async function generate(details: BirthDetails, nodeType: 'mean' | 'true') {
    setError('');
    try {
      setChart(await computeChart(details, nodeType));
      setTab('details');
    } catch (err) {
      setChart(undefined);
      setTab('birth');
      setError(err instanceof Error ? err.message : String(err));
    }
  }

  function open({ id, place, node: savedNode, ...details }: SavedChart) {
    setForm(details);
    setQuery(place);
    setNode(savedNode);
    setSavedId(id);
    setNotice('');
    generate(details, savedNode);
  }

  function fresh() {
    set({ name: '', date: '', time: '' });
    setSavedId(undefined);
    setError('');
  }

  function movePlace(place: Place) {
    setHere(place);
    storePlace(place);
  }
  function submit(e: FormEvent) {
    e.preventDefault();
    generate(form, node);
  }

  const day = (d: Date) => d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', timeZone: form.timezone });
  const now = new Date();
  const maha = chart && periodAt(chart.dasas, now);
  const antar = maha && periodAt(maha.antar, now);

  const row = (label: string, p: Position) => (
    <tr key={label}>
      <td>{label}{p.retrograde ? ' (R)' : ''}</td>
      <td>{RASIS[p.rasi][lang]}</td>
      <td>{dms(p.degree)}</td>
      <td>{NAKSHATRAS[p.nakshatra][lang]} - {p.pada}</td>
    </tr>
  );

  // D1 and D9 are read together, so they share one button.
  const shown = (n: Varga): Varga[] => (n === 1 ? [1, 9] : [n]);

  const vargaChart = (n: Varga) => chart && (
    <SouthChart key={n} chart={chart} lang={lang} title={`D${n} ${VARGA_NAMES[n][lang]}`} pick={(p) => vargaSign(p.longitude, n)} />
  );

  return (
    <main>
      <header>
        <h1>{t.title}</h1>
        <button type="button" onClick={() => setLang(lang === 'en' ? 'te' : 'en')}>{lang === 'en' ? 'తెలుగు' : 'English'}</button>
      </header>

      <nav>
        {TABS.map((id) => (
          <button type="button" key={id} className={id === tab ? 'active' : ''} aria-current={id === tab ? 'page' : undefined} disabled={needsChart(id) && !chart} onClick={() => setTab(id)}>
            <Icon name={id} />
            <span>{t.tabs[id]}</span>
          </button>
        ))}
      </nav>

      {error && <p role="alert">{error}</p>}
      {notice && <p role="status">{notice}</p>}

      {chart && needsChart(tab) && (
        <p className="who">
          <b>{form.name}</b> {day(chart.utc)}, {form.time} · {query}
          <button type="button" onClick={save} disabled={initial.broken}>{savedId ? t.update : t.save}</button>
        </p>
      )}

      {tab === 'panchangam' && <Panchangam lang={lang} place={here} onPlace={movePlace} />}
      {tab === 'gochara' && <Gochara lang={lang} chart={chart} node={node} timezone={here.timezone} />}

      {tab === 'saved' && <SavedCharts lang={lang} charts={saved} onOpen={open} onChange={keep} />}

      {tab === 'birth' && (
        <form onSubmit={submit}>
          <label>{t.name}<input value={form.name} onChange={(e) => set({ name: e.target.value })} /></label>
          <label>{t.date}<input type="date" required value={form.date} onChange={(e) => set({ date: e.target.value })} /></label>
          <label>{t.time}<input type="time" required value={form.time} onChange={(e) => set({ time: e.target.value })} /></label>

          <PlaceSearch lang={lang} label={t.place} value={query} onType={setQuery} onPick={({ name, ...where }) => { set(where); setQuery(name); }} />
          <label>{t.lat}<input type="number" step="any" required value={form.latitude} onChange={(e) => set({ latitude: e.target.valueAsNumber })} /></label>
          <label>{t.lon}<input type="number" step="any" required value={form.longitude} onChange={(e) => set({ longitude: e.target.valueAsNumber })} /></label>
          <label>{t.zone}<input required value={form.timezone} onChange={(e) => set({ timezone: e.target.value })} /></label>
          <label>{t.node}
            <select value={node} onChange={(e) => { setNode(e.target.value as 'mean' | 'true'); setChart(undefined); }}>
              <option value="mean">{t.mean}</option>
              <option value="true">{t.true}</option>
            </select>
          </label>
          <button type="submit">{t.go}</button>
          {savedId && <button type="button" onClick={fresh}>{t.fresh}</button>}
        </form>
      )}

      {chart && tab === 'details' && (
        <>
          <BirthDetailsCard chart={chart} lang={lang} timezone={form.timezone} />
          <p>UTC{chart.utcOffset} · Lahiri {dms(chart.ayanamsa)}</p>
          <Highlights chart={chart} lang={lang} />
        </>
      )}

      {chart && tab === 'charts' && (
        <>
          <div className="chips">
            {VARGAS.filter((n) => n !== 9).map((n) => (
              <button type="button" key={n} className={n === varga ? 'active' : ''} aria-pressed={n === varga} title={shown(n).map((v) => VARGA_NAMES[v][lang]).join(', ')} onClick={() => setVarga(n)}>{shown(n).map((v) => `D${v}`).join(', ')}</button>
            ))}
          </div>
          <div className="charts">{shown(varga).map(vargaChart)}</div>
        </>
      )}

      {chart && tab === 'grahas' && (
        <table>
          <thead><tr><th>{t.planet}</th><th>{t.rasi}</th><th>{t.degree}</th><th>{t.nakshatra} - {t.pada}</th></tr></thead>
          <tbody>
            {row(t.lagna, chart.lagna)}
            {PLANET_IDS.map((id) => row(PLANETS[id][lang], chart.planets[id]))}
          </tbody>
        </table>
      )}

      {chart && tab === 'bhavas' && <HouseLords chart={chart} lang={lang} />}

      {chart && tab === 'dasa' && (
        <>
          {maha && antar && (
            <p className="current">
              {t.current}: <b>{PLANETS[maha.lord][lang]} / {PLANETS[antar.lord][lang]}</b> ({day(antar.start)} – {day(antar.end)})
            </p>
          )}
          {chart.dasas.map((d) => (
            <details key={d.lord} open={d === maha}>
              <summary>{PLANETS[d.lord][lang]}: {day(d.start)} – {day(d.end)}</summary>
              <ul>
                {d.antar.map((a) => (
                  <li key={a.lord} className={a === antar ? 'now' : ''}>{PLANETS[a.lord][lang]}: {day(a.start)} – {day(a.end)}</li>
                ))}
              </ul>
            </details>
          ))}
        </>
      )}
    </main>
  );
}
