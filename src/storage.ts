import type { BirthDetails } from './engine/chart';
import type { Method, Place } from './engine/daily';

export interface SavedChart extends BirthDetails {
  id: string;
  place: string;
  node: 'mean' | 'true';
}

const KEY = 'jyotish.charts.v1';

function isSavedChart(x: unknown): x is SavedChart {
  const c = x as SavedChart;
  return (
    !!c &&
    [c.id, c.name, c.date, c.time, c.timezone, c.place].every((v) => typeof v === 'string') &&
    Number.isFinite(c.latitude) &&
    Number.isFinite(c.longitude) &&
    (c.node === 'mean' || c.node === 'true')
  );
}

/** Parses stored or imported JSON. Throws if any entry is not a chart. */
export function parseCharts(json: string): SavedChart[] {
  const data: unknown = JSON.parse(json);
  if (!Array.isArray(data) || !data.every(isSavedChart)) throw new Error('Not a chart backup file.');
  return data;
}

/** Entries in `incoming` replace those with the same id. */
export function mergeCharts(current: SavedChart[], incoming: SavedChart[]): SavedChart[] {
  const byId = new Map([...current, ...incoming].map((c) => [c.id, c]));
  return [...byId.values()].sort((a, b) => a.name.localeCompare(b.name));
}

export function loadCharts(): SavedChart[] {
  const raw = localStorage.getItem(KEY);
  return raw ? parseCharts(raw) : [];
}

export function storeCharts(charts: SavedChart[]): void {
  localStorage.setItem(KEY, JSON.stringify(charts));
}

const PLACE_KEY = 'jyotish.place.v1';

/** Where the daily panchangam is calculated for. */
export function loadPlace(): Place {
  try {
    const p = JSON.parse(localStorage.getItem(PLACE_KEY) ?? 'null') as Place | null;
    if (p && typeof p.name === 'string' && typeof p.timezone === 'string' && Number.isFinite(p.latitude) && Number.isFinite(p.longitude)) return p;
  } catch {
    // fall through to the default
  }
  return { name: 'Hyderabad', latitude: 17.385, longitude: 78.4867, timezone: 'Asia/Kolkata' };
}

export function storePlace(place: Place): void {
  try {
    localStorage.setItem(PLACE_KEY, JSON.stringify(place));
  } catch {
    // the choice then lasts only until the page is closed
  }
}

const METHOD_KEY = 'jyotish.method.v1';

/** How tithi, nakshatra, yoga and karana are calculated. */
export function loadMethod(): Method {
  try {
    return localStorage.getItem(METHOD_KEY) === 'drik' ? 'drik' : 'surya';
  } catch {
    return 'surya';
  }
}

export function storeMethod(method: Method): void {
  try {
    localStorage.setItem(METHOD_KEY, method);
  } catch {
    // the choice then lasts only until the page is closed
  }
}
