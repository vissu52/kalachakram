import { describe, expect, it } from 'vitest';
import { computeChart } from './chart';
import { dailyPanchangam } from './daily';

const rajahmundry = { name: 'Rajahmundry', latitude: 17.0005, longitude: 81.804, timezone: 'Asia/Kolkata' };

// From the Relangi Tangirala panchangam of 2026 (pages 156, 157, 169 and 181): the end of
// the tithi, nakshatra and yoga running at sunrise. "+" marks a time after midnight, and
// "" a limb that lasts past the next sunrise.
const PRINTED: [date: string, tithi: string, nakshatra: string, yoga: string][] = [
  ['04-18', '15:35', '10:57', '01:57+'],
  ['04-19', '13:26', '09:35', '23:01'],
  ['04-20', '11:05', '08:00', '19:57'],
  ['04-21', '08:39', '06:20', '16:52'],
  ['04-22', '06:11', '03:07+', '13:48'],
  ['04-23', '01:42+', '01:41+', '10:49'],
  ['04-24', '23:45', '00:29+', '07:58'],
  ['04-25', '22:07', '23:35', '03:02+'],
  ['04-26', '20:50', '23:04', '01:00+'],
  ['04-27', '19:59', '22:58', '23:19'],
  ['04-28', '19:35', '23:21', '22:01'],
  ['04-29', '19:43', '00:14+', '21:06'],
  ['04-30', '20:21', '01:36+', '20:35'],
  ['05-01', '21:28', '03:26+', '20:28'],
  ['05-02', '23:01', '05:38+', '20:39'],
  ['05-03', '00:49+', '', '21:04'],
  ['05-04', '02:50+', '08:04', '21:40'],
  ['05-05', '04:51+', '10:41', '22:17'],
  ['05-06', '', '13:16', '22:49'],
  ['08-22', '01:34+', '15:48', '07:28'],
  ['08-23', '03:36+', '18:25', '08:07'],
  ['08-24', '05:30+', '20:57', '08:46'],
  ['08-25', '', '23:16', '09:17'],
  ['08-26', '07:11', '01:15+', '09:34'],
  ['08-27', '08:27', '02:49+', '09:33'],
  ['08-28', '09:14', '03:52+', '09:10'],
  ['08-29', '09:30', '04:26+', '08:23'],
  ['08-30', '09:16', '04:30+', '07:12'],
  ['08-31', '08:34', '04:09+', '03:35+'],
  ['12-18', '17:26', '11:29', '08:37'],
  ['12-19', '16:48', '11:32', '07:03'],
  ['12-20', '15:48', '11:09', '02:38+'],
  ['12-21', '14:12', '10:22', '00:06+'],
  ['12-22', '12:24', '09:16', '21:20'],
  ['12-23', '10:21', '07:55', '18:22'],
  ['12-24', '08:07', '04:43+', '15:17'],
  ['12-25', '03:25+', '03:03+', '12:08'],
  ['12-26', '01:09+', '01:28+', '08:57'],
  ['12-27', '23:02', '00:02+', '03:01+'],
];

const printed = (date: string, time: string) =>
  Date.parse(`2026-${date}T${time.slice(0, 5)}:00+05:30`) + (time.endsWith('+') ? 86400000 : 0);

describe('Surya Siddhanta panchangam', () => {
  it('agrees with the family panchangam to within sixteen minutes', async () => {
    const off: number[] = [];
    const wrong: string[] = [];
    for (const [date, ...times] of PRINTED) {
      const result = await dailyPanchangam(`2026-${date}`, rajahmundry);
      [result.tithiEnds, result.nakshatraEnds, result.yogaEnds].forEach((end, i) => {
        if (!times[i]) return;
        const minutes = (end.getTime() - printed(date, times[i])) / 60000;
        off.push(Math.abs(minutes));
        if (Math.abs(minutes) >= 16) wrong.push(`${date} limb ${i}: ${minutes.toFixed(1)} minutes`);
      });
    }
    expect(wrong).toEqual([]);
  });
});

// Page 28: when the Sun enters each rasi, from Mesha in April 2026.
const SANKRANTI = [
  '2026-04-14T11:49', '2026-05-15T10:04', '2026-06-15T20:16', '2026-07-17T11:53', '2026-08-17T23:13', '2026-09-17T23:28',
  '2026-10-18T09:47', '2026-11-17T07:11', '2026-12-16T19:04', '2027-01-15T02:59', '2027-02-13T13:49', '2027-03-15T09:28',
];

describe('Surya Siddhanta chart', () => {
  it('moves the Sun into each rasi within an hour of the printed time', async () => {
    for (const [rasi, at] of SANKRANTI.entries()) {
      const sunAt = async (minutes: number) => {
        const d = new Date(Date.parse(`${at}:00+05:30`) + minutes * 60000 + 19800000).toISOString();
        return (await computeChart({ ...rajahmundry, date: d.slice(0, 10), time: d.slice(11, 16) })).planets.sun.rasi;
      };
      expect(await sunAt(-60)).toBe((rasi + 11) % 12);
      expect(await sunAt(60)).toBe(rasi);
    }
  });
});
