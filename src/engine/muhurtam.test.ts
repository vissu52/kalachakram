import { describe, expect, it } from 'vitest';
import { ADVANCED_RULES, blocks, goodTimes, muhurtamDay, overlap, TARA_RULES, TIME_RULES, type MuhurtamDay } from './muhurtam';
import type { Span } from './daily';

const place = { name: 'Rajahmundry', latitude: 17.0005, longitude: 81.804, timezone: 'Asia/Kolkata' };

// Start times printed in the Relangi Tangirala panchangam: [date, Varjyam, Amrita, Durmuhurtam].
// "+" marks a time after midnight.
const PRINTED: [string, string[], string[], string[]][] = [
  ['04-20', ['22:54'], ['05:46'], []],
  ['04-23', ['14:23'], ['23:25'], []],
  ['04-26', ['11:19'], ['20:43'], []],
  ['04-29', ['08:03'], ['18:00'], []],
  ['05-02', ['09:31'], ['20:01'], []],
  ['05-04', ['14:16'], ['00:55+'], []],
  ['08-23', ['16:38', '05:02+'], ['11:19'], []],
  ['08-28', ['10:19'], ['20:21'], []],
  ['08-31', ['16:20'], ['01:47+'], []],
  ['12-20', ['07:13', '20:26'], [], ['15:58']],
  ['12-21', ['21:49'], [], ['12:19', '14:30']],
  ['12-22', ['00:22+'], ['06:59'], ['08:41', '22:40']],
  ['12-23', ['13:08'], ['22:06'], ['11:36']],
  ['12-24', ['14:10'], ['19:23'], ['10:10', '14:32']],
  ['12-25', ['15:53'], ['00:49+'], ['08:42', '12:21']],
  ['12-26', ['10:32'], ['19:29'], ['06:32']],
  ['12-27', ['13:30'], ['22:32'], ['16:01']],
];

const printed = (date: string, time: string) =>
  Date.parse(`2026-${date}T${time.slice(0, 5)}:00+05:30`) + (time.endsWith('+') ? 86400000 : 0);
const nearest = (spans: Span[], at: number) => Math.min(...spans.map((s) => Math.abs(s.start.getTime() - at))) / 60000;

describe('muhurtam', () => {
  it('finds Varjyam, Amrita ghadiyalu and Durmuhurtam as printed', async () => {
    const wrong: string[] = [];
    for (const [date, ...lists] of PRINTED) {
      // A morning time can belong to the day that began at the previous sunrise.
      const before = new Date(Date.parse(`2026-${date}T00:00:00Z`) - 86400000).toISOString().slice(0, 10);
      const days: MuhurtamDay[] = [await muhurtamDay(before, place), await muhurtamDay(`2026-${date}`, place)];
      (['varjyam', 'amrita', 'durmuhurtam'] as const).forEach((kind, i) => {
        for (const time of lists[i]) {
          const off = nearest(days.flatMap((d) => d[kind]), printed(date, time));
          if (off > 20) wrong.push(`${date} ${kind} ${time}: ${off.toFixed(0)} minutes`);
        }
      });
    }
    expect(wrong).toEqual([]);
  });

  it('gives general good times without a birth star', async () => {
    const day = await muhurtamDay('2026-12-25', place);
    const all = blocks(day);
    for (const rule of [...TARA_RULES, 'ashtama', 'moonWeak', 'moonMiddle']) expect(all.map((b) => b.rule)).not.toContain(rule);
    expect(goodTimes(all, TIME_RULES, day.sunrise, day.sunset).length).toBeGreaterThan(0);
  });

  it('narrows the good times step by step, leaving the tithi out of it', async () => {
    const day = await muhurtamDay('2026-12-25', place);
    const total = (spans: Span[]) => spans.reduce((sum, s) => sum + s.end.getTime() - s.start.getTime(), 0);
    for (let star = 0; star < 27; star += 4) {
      const all = blocks(day, { star, rasi: Math.floor((star * 4) / 9) });
      expect(all.map((b) => b.rule)).not.toContain('tithi');
      const rules = [...TARA_RULES];
      let previous = total(goodTimes(all, rules, day.sunrise, day.sunset));
      for (const rule of [...TIME_RULES, ...ADVANCED_RULES]) {
        rules.push(rule);
        const good = goodTimes(all, rules, day.sunrise, day.sunset);
        expect(total(good)).toBeLessThanOrEqual(previous);
        for (const b of all.filter((x) => rules.includes(x.rule))) expect(total(overlap(good, [b]))).toBe(0);
        previous = total(good);
      }
    }
  });
});
