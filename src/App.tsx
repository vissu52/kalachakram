import { message } from './messages';
import { useEffect, useState, type FormEvent } from 'react';
import { computeChart, type BirthDetails, type Chart } from './engine/chart';
import { periodAt, pratyantars } from './engine/dasa';
import { PLANETS, type Lang, type PlanetId } from './engine/names';
import { VARGAS, VARGA_NAMES, vargaSign, type Varga } from './engine/varga';
import { LEGEND, SouthChart } from './SouthChart';
import { GrahaCard } from './GrahaCard';
import { dms, GrahaTable } from './GrahaTable';
import { Jathakam } from './Jathakam';
import { PdfButton } from './PdfButton';
import { SadeSati } from './SadeSati';
import { Yogas } from './Yogas';
import { Doshas } from './Doshas';
import { Life } from './Life';
import { Condition } from './Condition';
import { BirthTime } from './BirthTime';
import { PersonFields } from './PersonFields';
import { DasaEffects } from './DasaEffects';
import { COLOURS, Drishti } from './Drishti';
import { aspectsOf } from './engine/drishti';
import { MethodSelect } from './MethodSelect';
import { BirthDetailsCard } from './BirthDetailsCard';
import { HouseLords } from './HouseLords';
import { Highlights } from './Highlights';
import { SavedCharts } from './SavedCharts';
import { PlaceSearch } from './PlaceSearch';
import { Panchangam } from './Panchangam';
import { Gochara } from './Gochara';
import { LagnaTimes } from './LagnaTimes';
import { Matching } from './Matching';
import { Home, type Screen } from './Home';
import type { Method, Place } from './engine/daily';
import { loadMethod, loadPlace, storeMethod, storePlace } from './storage';
import { Icon, type IconName } from './Icon';
import { loadCharts, mergeCharts, storeCharts, type SavedChart } from './storage';

const TEXT = {
  en: {
    title: 'Kalachakram', name: 'Name', date: 'Birth date', time: 'Birth time', place: 'Birth place',
    lat: 'Latitude', lon: 'Longitude', zone: 'Time zone', node: 'Rahu/Ketu', mean: 'Mean', true: 'True',
    home: 'Home', go: 'Generate chart', planet: 'Graha', rasi: 'Rasi', degree: 'Degree',
    nakshatra: 'Nakshatra', pada: 'Pada', lagna: 'Lagna', current: 'Current dasa',
    save: 'Save chart', edit: 'Edit details', editing: 'Editing the saved chart of', print: 'Print jathakam', update: 'Update saved chart', fresh: 'New chart', needName: 'Enter a name before saving.', done: 'Saved.',
    tabs: { birth: 'Birth', details: 'Details', charts: 'Charts', yogas: 'Yogas', doshas: 'Doshas', life: 'Life', condition: 'Condition', grahas: 'Grahas', bhavas: 'Bhavas', dasa: 'Dasa', sani: 'Sade Sati', saved: 'Saved' },
  },
  te: {
    title: 'కాలచక్రం', name: 'పేరు', date: 'పుట్టిన తేదీ', time: 'పుట్టిన సమయం', place: 'పుట్టిన ఊరు',
    lat: 'అక్షాంశం', lon: 'రేఖాంశం', zone: 'టైమ్ జోన్', node: 'రాహు/కేతు', mean: 'సగటు', true: 'స్పష్ట',
    home: 'హోమ్', go: 'జాతకం చూపించు', planet: 'గ్రహం', rasi: 'రాశి', degree: 'డిగ్రీలు',
    nakshatra: 'నక్షత్రం', pada: 'పాదం', lagna: 'లగ్నం', current: 'ప్రస్తుత దశ',
    save: 'జాతకం దాచు', edit: 'వివరాలు మార్చు', editing: 'మార్చుతున్న జాతకం:', print: 'జాతకం ప్రింట్', update: 'మార్పులు దాచు', fresh: 'కొత్త జాతకం', needName: 'దాచే ముందు పేరు ఇవ్వండి.', done: 'దాచబడింది.',
    tabs: { birth: 'జననం', details: 'వివరాలు', charts: 'చక్రాలు', yogas: 'యోగాలు', doshas: 'దోషాలు', life: 'జీవితం', condition: 'గ్రహ స్థితి', grahas: 'గ్రహాలు', bhavas: 'భావాలు', dasa: 'దశలు', sani: 'ఏలినాటి శని', saved: 'దాచినవి' },
  },
};

type Tab = keyof (typeof TEXT)['en']['tabs'];
const TABS: Tab[] = ['birth', 'saved', 'details', 'charts', 'yogas', 'doshas', 'life', 'grahas', 'condition', 'bhavas', 'dasa', 'sani'];
const needsChart = (tab: IconName) => !['birth', 'saved'].includes(tab);

export function App() {
  const [lang, setLang] = useState<Lang>('te');
  const [screen, setScreen] = useState<Screen>('home');
  const [tab, setTab] = useState<IconName>('birth');
  const [varga, setVarga] = useState<Varga>(1);
  const [looking, setLooking] = useState<PlanetId>();
  const [form, setForm] = useState<BirthDetails>({
    name: '', date: '', time: '', latitude: 17.385, longitude: 78.4867, timezone: 'Asia/Kolkata',
  });
  const [query, setQuery] = useState('Hyderabad');
  const [here, setHere] = useState<Place>(loadPlace);
  const [method, setMethod] = useState<Method>(() => loadMethod('chart'));
  const [dayMethod, setDayMethod] = useState<Method>(() => loadMethod('panchangam'));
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

  useEffect(() => {
    document.documentElement.lang = lang;
    document.title = TEXT[lang].title;
  }, [lang]);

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

  async function generate(details: BirthDetails, nodeType: 'mean' | 'true', showTab = true, using = method) {
    setError('');
    try {
      setChart(await computeChart(details, nodeType, using));
      if (showTab) setTab('details');
      return true;
    } catch (err) {
      setChart(undefined);
      setTab('birth');
      setError(err instanceof Error ? err.message : String(err));
      return false;
    }
  }

  function open({ id, place, node: savedNode, ...details }: SavedChart, showTab = true) {
    setForm(details);
    setQuery(place);
    setNode(savedNode);
    setSavedId(id);
    setNotice('');
    generate(details, savedNode, showTab);
  }

  function edit(chartToEdit: SavedChart) {
    open(chartToEdit, false);
    setTab('birth');
  }

  async function saveChanges(formElement: HTMLFormElement) {
    if (formElement.reportValidity() && (await generate(form, node))) save();
  }

  function fresh() {
    set({ name: '', date: '', time: '', gender: undefined, marital: undefined, children: undefined, work: undefined, timeKnown: undefined });
    setSavedId(undefined);
    setError('');
  }

  function movePlace(place: Place) {
    setHere(place);
    storePlace(place);
  }
  function chooseMethod(next: Method) {
    setMethod(next);
    storeMethod('chart', next);
    if (chart) generate(form, node, false, next);
  }

  function chooseDayMethod(next: Method) {
    setDayMethod(next);
    storeMethod('panchangam', next);
  }

  function submit(e: FormEvent) {
    e.preventDefault();
    generate(form, node);
  }

  const day = (d: Date) => d.toLocaleDateString(lang === 'te' ? 'te-IN' : 'en-GB', { day: '2-digit', month: 'short', year: 'numeric', timeZone: form.timezone });
  const now = new Date();
  const maha = chart && periodAt(chart.dasas, now);
  const antar = maha && periodAt(maha.antar, now);
  const parts = maha && antar ? pratyantars(maha.lord, antar) : [];
  const pratyantar = periodAt(parts, now);

  // Drishti is read in the Rasi chart only.
  const marks = chart && looking && {
    colour: COLOURS[looking],
    from: chart.planets[looking].rasi,
    to: aspectsOf(looking).map((n) => (chart.planets[looking].rasi + n - 1) % 12),
  };

  const vargaChart = (n: Varga) => chart && (
    <SouthChart
      key={n} chart={chart} lang={lang} title={`D${n} ${VARGA_NAMES[n][lang]}`} pick={(p) => vargaSign(p.longitude, n)}
      marked={n === 1 ? marks : undefined} detail={n === 1 ? 'degrees' : 'marks'} onPick={varga === 1 ? setLooking : undefined}
    />
  );

  return (
    <main>
      <header>
        <h1>{t.title}</h1>
        {screen !== 'home' && (
          <button type="button" className="back" onClick={() => { setScreen('home'); setError(''); setNotice(''); }}>
            <Icon name="home" /> {t.home}
          </button>
        )}
        <button type="button" onClick={() => setLang(lang === 'en' ? 'te' : 'en')}>{lang === 'en' ? 'తెలుగు' : 'English'}</button>
      </header>

      {screen === 'home' && <Home lang={lang} onOpen={setScreen} />}
      {screen === 'today' && <Panchangam lang={lang} place={here} onPlace={movePlace} method={dayMethod} onMethod={chooseDayMethod} charts={saved} />}
      {screen === 'today' && notice && <p role="status">{message(notice, lang)}</p>}
      {screen === 'matching' && <Matching lang={lang} method={method} onMethod={chooseMethod} charts={saved} />}
      {screen === 'matching' && notice && <p role="status">{message(notice, lang)}</p>}
      {screen === 'lagna' && <LagnaTimes lang={lang} place={here} onPlace={movePlace} />}
      {screen === 'gochara' && (
        <>
          {error && <p role="alert">{message(error, lang)}</p>}
          {notice && <p role="status">{message(notice, lang)}</p>}
          <Gochara
            lang={lang} chart={chart} node={node} timezone={here.timezone} method={method} onMethod={chooseMethod}
            charts={saved} chartId={chart ? savedId : undefined} name={form.name}
            onPick={(id) => { const found = saved.find((c) => c.id === id); if (found) open(found, false); }}
          />
        </>
      )}

      {screen === 'chart' && (
        <>
          <nav>
            {TABS.map((id) => (
              <button type="button" key={id} className={id === tab ? 'active' : ''} aria-current={id === tab ? 'page' : undefined} disabled={needsChart(id) && !chart} onClick={() => setTab(id)}>
                <Icon name={id} />
                <span>{t.tabs[id]}</span>
              </button>
            ))}
          </nav>

          {error && <p role="alert">{message(error, lang)}</p>}
          {notice && <p role="status">{message(notice, lang)}</p>}

          {chart && needsChart(tab) && (
            <p className="who">
              <b>{form.name}</b> {day(chart.utc)}, {form.time} · {query}
              <span className="actions">
              <button type="button" onClick={() => setTab('birth')}>{t.edit}</button>
              <button type="button" onClick={save} disabled={initial.broken}>{savedId ? t.update : t.save}</button>
              {/* An iPhone home screen app ignores printing, so only the PDF is offered there. */}
              {!(navigator as { standalone?: boolean }).standalone && <button type="button" onClick={() => window.print()}>{t.print}</button>}
              <PdfButton lang={lang} name={form.name} source={chart} />
              </span>
            </p>
          )}

          {tab === 'saved' && <SavedCharts lang={lang} charts={saved} onOpen={(c) => open(c)} onEdit={edit} onChange={keep} />}

          {tab === 'birth' && (
            <form onSubmit={submit}>
              {savedId && <p className="current">{t.editing} <b>{saved.find((c) => c.id === savedId)?.name}</b></p>}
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
              <PersonFields lang={lang} value={form} onChange={set} />
              <MethodSelect lang={lang} value={method} onChange={chooseMethod} />
              <button type="submit">{t.go}</button>
              {savedId && <button type="button" onClick={(e) => saveChanges(e.currentTarget.form!)} disabled={initial.broken}>{t.update}</button>}
              {savedId && <button type="button" onClick={fresh}>{t.fresh}</button>}
            </form>
          )}

          {chart && tab === 'details' && (
            <>
              <BirthDetailsCard chart={chart} lang={lang} timezone={form.timezone} />
              <BirthTime chart={chart} birth={form} method={method} lang={lang} />
              <p>UTC{chart.utcOffset} · Lahiri {dms(chart.ayanamsa)}</p>
              <Highlights chart={chart} lang={lang} />
            </>
          )}

          {chart && tab === 'charts' && (
            <>
              <div className="chips">
                {VARGAS.map((n) => (
                  <button type="button" key={n} className={n === varga ? 'active' : ''} aria-pressed={n === varga} title={VARGA_NAMES[n][lang]} onClick={() => setVarga(n)}>D{n}</button>
                ))}
              </div>
              {/* The graha buttons sit above the Rasi chart, so that both are seen together. */}
              {varga === 1 ? (
                <Drishti chart={chart} lang={lang} planet={looking} onPlanet={setLooking}>
                  <div className="charts pair-charts">
                    {vargaChart(1)}
                    {looking && <GrahaCard chart={chart} lang={lang} planet={looking} />}
                    {vargaChart(9)}
                  </div>
                  <p className="hint">{LEGEND[lang]}</p>
                </Drishti>
              ) : (
                <>
                  <div className="charts">{vargaChart(varga)}</div>
                  <p className="hint">{LEGEND[lang]}</p>
                </>
              )}
            </>
          )}

          {chart && tab === 'grahas' && <GrahaTable chart={chart} lang={lang} />}

          {chart && tab === 'bhavas' && <HouseLords chart={chart} lang={lang} />}

          {chart && tab === 'yogas' && <Yogas chart={chart} lang={lang} />}

          {chart && tab === 'doshas' && <Doshas chart={chart} lang={lang} node={node} method={method} date={day} />}

          {chart && tab === 'life' && <Life chart={chart} lang={lang} birth={form} node={node} date={day} />}

          {chart && tab === 'condition' && <Condition chart={chart} lang={lang} />}

          {chart && tab === 'sani' && <SadeSati chart={chart} lang={lang} date={day} />}

          {chart && tab === 'dasa' && (
            <>
              {maha && antar && (
                <p className="current">
                  {t.current}: <b>{PLANETS[maha.lord][lang]} / {PLANETS[antar.lord][lang]}</b> ({day(antar.start)} – {day(antar.end)})
                </p>
              )}
              {pratyantar && (
                <details open>
                  <summary>{lang === 'te' ? 'ప్రత్యంతర్దశలు' : 'Pratyantar dasas'}: {PLANETS[antar!.lord][lang]}</summary>
                  <ul>
                    {parts.map((p) => <li key={p.lord} className={p === pratyantar ? 'now' : ''}>{PLANETS[p.lord][lang]}: {day(p.start)} – {day(p.end)}</li>)}
                  </ul>
                </details>
              )}
              {maha && antar && <DasaEffects chart={chart} lang={lang} maha={maha.lord} antar={antar.lord} pratyantar={pratyantar?.lord} node={node} method={method} date={day} />}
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
          {chart && <Jathakam chart={chart} lang={lang} birth={form} place={query} method={method} node={node} date={day} />}
        </>
      )}
    </main>
  );
}
