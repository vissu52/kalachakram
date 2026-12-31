import { BirthDetailsCard } from './BirthDetailsCard';
import type { BirthDetails, Chart } from './engine/chart';
import type { Method } from './engine/daily';
import { PLANETS, type Lang } from './engine/names';
import { dms, GrahaTable } from './GrahaTable';
import { SouthChart } from './SouthChart';

const TEXT = {
  en: { title: 'Jathakam', rasi: 'D1 Rasi', navamsa: 'D9 Navamsa', dasa: 'Vimshottari Dasa', ends: 'Antardasa (ending date)', surya: 'Surya Siddhanta', drik: 'Drik', mean: 'Mean Rahu/Ketu', true: 'True Rahu/Ketu' },
  te: { title: 'జాతకం', rasi: 'D1 రాశి', navamsa: 'D9 నవాంశ', dasa: 'వింశోత్తరి దశలు', ends: 'అంతర్దశలు (ముగింపు తేదీ)', surya: 'సూర్య సిద్ధాంతం', drik: 'దృక్ సిద్ధాంతం', mean: 'సగటు రాహు/కేతు', true: 'స్పష్ట రాహు/కేతు' },
};

interface Props {
  chart: Chart;
  lang: Lang;
  birth: BirthDetails;
  place: string;
  method: Method;
  node: 'mean' | 'true';
  date: (d: Date) => string;
}

/** The pages that are printed; not shown on the screen. */
export function Jathakam({ chart, lang, birth, place, method, node, date }: Props) {
  const t = TEXT[lang];
  return (
    <div className="jathakam">
      <section>
        <h1>{t.title}{birth.name && ` · ${birth.name}`}</h1>
        <p>{date(chart.utc)}, {birth.time} · {place} ({birth.latitude.toFixed(3)}, {birth.longitude.toFixed(3)}) · UTC{chart.utcOffset}</p>
        <p>{t[method]} · Lahiri {dms(chart.ayanamsa)} · {t[node]}</p>
        <BirthDetailsCard chart={chart} lang={lang} timezone={birth.timezone} />
        <div className="charts">
          <SouthChart chart={chart} lang={lang} title={t.rasi} pick={(p) => p.rasi} detail="degrees" />
          <SouthChart chart={chart} lang={lang} title={t.navamsa} pick={(p) => p.navamsa} detail="marks" />
        </div>
      </section>
      <section className="next-page">
        <GrahaTable chart={chart} lang={lang} />
        <h2>{t.dasa}</h2>
        <p>{t.ends}</p>
        <div className="dasas">
          {chart.dasas.map((d) => (
            <div key={d.lord}>
              <b>{PLANETS[d.lord][lang]}: {date(d.start)} – {date(d.end)}</b>
              {d.antar.map((a) => <div key={a.lord}>{PLANETS[a.lord][lang]}: {date(a.end)}</div>)}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
