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

/** Panchangam follows the family panchangam; charts, gochara and matching follow drik. Each choice is kept separately. */
const METHODS = {
  panchangam: { key: 'jyotish.method.v1', fallback: 'surya' },
  chart: { key: 'jyotish.chartMethod.v1', fallback: 'drik' },
} as const;

export type MethodUse = keyof typeof METHODS;

export function loadMethod(use: MethodUse): Method {
  const { key, fallback } = METHODS[use];
  try {
    const stored = localStorage.getItem(key);
    return stored === 'surya' || stored === 'drik' ? stored : fallback;
  } catch {
    return fallback;
  }
}

export function storeMethod(use: MethodUse, method: Method): void {
  try {
    localStorage.setItem(METHODS[use].key, method);
  } catch {
    // the choice then lasts only until the page is closed
  }
}
