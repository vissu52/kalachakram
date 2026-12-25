import { describe, expect, it } from 'vitest';
import { eighths, GOWRI_DAY, GOWRI_NIGHT } from './gowri';

describe('Gowri panchangam', () => {
  it('has eight named parts for every day and night', () => {
    for (const table of [GOWRI_DAY, GOWRI_NIGHT]) {
      expect(table).toHaveLength(7);
      for (const parts of table) {
        expect(parts).toHaveLength(8);
        expect(parts.every(Boolean)).toBe(true);
      }
    }
  });

  it('gives parts of an hour and a half between 6 and 6', () => {
    const parts = eighths(new Date('2026-12-25T06:00:00Z'), new Date('2026-12-25T18:00:00Z'));
    expect(parts[1].start.toISOString()).toBe('2026-12-25T07:30:00.000Z');
    expect(parts[7].end.toISOString()).toBe('2026-12-25T18:00:00.000Z');
  });
});
