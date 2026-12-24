import { useState } from 'react';
import type { Place } from './engine/daily';
import type { Lang } from './engine/names';

const TEXT = {
  en: { find: 'Find', none: 'No place found.', offline: 'Place search failed. Check the internet connection.' },
  te: { find: 'వెతుకు', none: 'ఊరు దొరకలేదు.', offline: 'వెతకడం విఫలమైంది. ఇంటర్నెట్ చూడండి.' },
};

interface Result extends Place {
  id: number;
  admin1?: string;
  country?: string;
}

interface Props {
  lang: Lang;
  label: string;
  value: string;
  onType: (text: string) => void;
  onPick: (place: Place) => void;
}

export function PlaceSearch({ lang, label, value, onType, onPick }: Props) {
  const [results, setResults] = useState<Result[]>([]);
  const [error, setError] = useState('');
  const t = TEXT[lang];

  async function find() {
    setError('');
    setResults([]);
    try {
      const res = await fetch(`https://geocoding-api.open-meteo.com/v1/search?count=6&name=${encodeURIComponent(value)}`);
      if (!res.ok) throw new Error();
      const found: Result[] = (await res.json()).results ?? [];
      setResults(found);
      if (!found.length) setError(t.none);
    } catch {
      setError(t.offline);
    }
  }

  return (
    <>
      <label>{label}
        <span className="search">
          <input value={value} onChange={(e) => onType(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); find(); } }} />
          <button type="button" onClick={find}>{t.find}</button>
        </span>
      </label>
      {error && <p role="alert">{error}</p>}
      {results.map((r) => (
        <button type="button" className="place" key={r.id} onClick={() => {
          onPick({ name: r.name, latitude: r.latitude, longitude: r.longitude, timezone: r.timezone });
          setResults([]);
        }}>
          {[r.name, r.admin1, r.country].filter(Boolean).join(', ')}
        </button>
      ))}
    </>
  );
}
