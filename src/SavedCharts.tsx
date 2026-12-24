import { useState, type ChangeEvent } from 'react';
import type { Lang } from './engine/names';
import { mergeCharts, parseCharts, type SavedChart } from './storage';

const TEXT = {
  en: { saved: 'Saved charts', search: 'Search by name', edit: 'Open', remove: 'Delete', confirm: 'Delete the chart for', export: 'Export backup', import: 'Import backup', bad: 'That file is not a chart backup.' },
  te: { saved: 'దాచిన జాతకాలు', search: 'పేరుతో వెతకండి', edit: 'తెరువు', remove: 'తొలగించు', confirm: 'ఈ జాతకం తొలగించాలా:', export: 'బ్యాకప్ ఎగుమతి', import: 'బ్యాకప్ దిగుమతి', bad: 'ఇది జాతకాల బ్యాకప్ ఫైల్ కాదు.' },
};

interface Props {
  lang: Lang;
  charts: SavedChart[];
  onOpen: (chart: SavedChart) => void;
  onChange: (charts: SavedChart[]) => void;
}

export function SavedCharts({ lang, charts, onOpen, onChange }: Props) {
  const [filter, setFilter] = useState('');
  const [error, setError] = useState('');
  const t = TEXT[lang];
  const shown = charts.filter((c) => c.name.toLowerCase().includes(filter.trim().toLowerCase()));

  function exportBackup() {
    const link = document.createElement('a');
    link.href = URL.createObjectURL(new Blob([JSON.stringify(charts, null, 2)], { type: 'application/json' }));
    link.download = 'jyotish-charts.json';
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  }

  async function importBackup(e: ChangeEvent<HTMLInputElement>) {
    const input = e.target;
    const file = input.files?.[0];
    if (!file) return;
    try {
      onChange(mergeCharts(charts, parseCharts(await file.text())));
      setError('');
    } catch {
      setError(t.bad);
    }
    input.value = '';
  }

  return (
    <section className="saved">
      <h2>{t.saved} ({charts.length})</h2>
      <input placeholder={t.search} value={filter} onChange={(e) => setFilter(e.target.value)} />
      <ul>
        {shown.map((c) => (
          <li key={c.id}>
            <span><b>{c.name}</b><br />{c.date} {c.time} · {c.place}</span>
            <button type="button" onClick={() => onOpen(c)}>{t.edit}</button>
            <button type="button" onClick={() => { if (confirm(`${t.confirm} ${c.name}?`)) onChange(charts.filter((x) => x.id !== c.id)); }}>{t.remove}</button>
          </li>
        ))}
      </ul>
      <div className="backup">
        <button type="button" onClick={exportBackup} disabled={!charts.length}>{t.export}</button>
        <label>{t.import}<input type="file" accept="application/json,.json" onChange={importBackup} /></label>
      </div>
      {error && <p role="alert">{error}</p>}
    </section>
  );
}
