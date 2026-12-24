import { describe, expect, it } from 'vitest';
import { mergeCharts, parseCharts, type SavedChart } from './storage';

const chart: SavedChart = {
  id: '1', name: 'Test', date: '2000-01-01', time: '10:00', latitude: 17, longitude: 78,
  timezone: 'Asia/Kolkata', place: 'Hyderabad', node: 'mean',
};

describe('saved charts', () => {
  it('reads back a backup', () => {
    expect(parseCharts(JSON.stringify([chart]))).toEqual([chart]);
  });

  it('rejects other files', () => {
    expect(() => parseCharts('{"a":1}')).toThrow();
    expect(() => parseCharts('[{"name":"x"}]')).toThrow();
  });

  it('replaces by id when merging, without duplicates', () => {
    const merged = mergeCharts([chart], [{ ...chart, name: 'New' }, { ...chart, id: '2', name: 'Abc' }]);
    expect(merged.map((c) => c.name)).toEqual(['Abc', 'New']);
  });
});
