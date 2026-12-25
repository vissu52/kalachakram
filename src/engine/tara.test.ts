import { describe, expect, it } from 'vitest';
import { TARAS, taraBalam } from './tara';

describe('taraBalam', () => {
  it('counts the birth star itself as Janma', () => {
    expect(taraBalam(5, 5)).toEqual({ count: 1, tara: 0, cycle: 1 });
  });
  it('wraps past Revati', () => {
    // Revati (26) birth, Ashwini day: second star, Sampat.
    expect(taraBalam(26, 0)).toEqual({ count: 2, tara: 1, cycle: 1 });
  });
  it('repeats in three cycles of nine', () => {
    expect(taraBalam(0, 9)).toEqual({ count: 10, tara: 0, cycle: 2 });
    expect(taraBalam(0, 26)).toEqual({ count: 27, tara: 8, cycle: 3 });
    expect(TARAS[taraBalam(0, 24).tara].en).toBe('Naidhana');
  });
});
