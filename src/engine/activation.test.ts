import { describe, expect, it } from 'vitest';
import { activation } from './activation';

describe('dasa activation', () => {
  it('joins the houses by birth with those touched in transit', () => {
    // Mesha lagna, Saturn born in Meena (12th) and now in Mesha (1st).
    const a = activation('saturn', 0, 11, 0);
    expect(a).toMatchObject({ sits: 12, owns: [10, 11], sees: [2, 6, 9], now: 1, nowSees: [3, 7, 10] });
    expect(a.byBirth).toEqual([2, 6, 9, 10, 11, 12]);
    expect(a.touched).toEqual([10]);
  });

  it('gives Rahu no house of its own', () => {
    expect(activation('rahu', 0, 0, 0).owns).toEqual([]);
  });
});
