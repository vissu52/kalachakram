import { describe, expect, it } from 'vitest';
import { aspectsOf, drishti } from './drishti';

describe('graha drishti', () => {
  it('gives the special aspects of Mars, Jupiter and Saturn', () => {
    expect(aspectsOf('sun')).toEqual([7]);
    expect(aspectsOf('mars')).toEqual([4, 7, 8]);
    expect(aspectsOf('jupiter')).toEqual([5, 7, 9]);
    expect(aspectsOf('saturn')).toEqual([3, 7, 10]);
  });

  it('sees the 2nd, 6th and 9th houses from Saturn in the 12th', () => {
    expect(drishti('saturn', 11, 0).map((d) => d.house)).toEqual([2, 6, 9]);
  });

  it('counts a look at its own house as support', () => {
    // Mars in Tula sees Mesha, its own rasi, with its 7th aspect.
    expect(drishti('mars', 6, 0).find((d) => d.rasi === 0)).toMatchObject({ count: 7, nature: 'good' });
  });
});
