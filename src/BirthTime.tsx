import { useEffect, useState } from 'react';
import { birthTimeMargins, type Point } from './engine/birthTime';
import type { BirthDetails, Chart } from './engine/chart';
import type { Method } from './engine/daily';
import { NAKSHATRAS, RASIS, type Lang } from './engine/names';
import { Finding } from './Finding';

// Nearer than this many minutes, an error in the noted time could change the reading.
const NEAR: Record<Point, number> = { lagna: 10, navamsa: 3, pada: 15 };

const TEXT = {
  en: {
    title: 'Birth time check', safe: 'Steady', near: 'Check the time', names: { lagna: 'Lagna', navamsa: 'Navamsa Lagna', pada: 'Nakshatra padam' } satisfies Record<Point, string>,
    before: (n: string, m: number, to: string) => `${n}: ${to} if born ${m} min earlier`, after: (n: string, m: number, to: string) => `${n}: ${to} if born ${m} min later`,
    rule: 'Flagged when the Lagna changes within 10 minutes, the Navamsa Lagna within 3, or the Moon’s padam within 15. The higher divisional charts change faster still and need a very accurate time.',
  },
  te: {
    title: 'పుట్టిన సమయం పరిశీలన', safe: 'స్థిరం', near: 'సమయం సరిచూడండి', names: { lagna: 'లగ్నం', navamsa: 'నవాంశ లగ్నం', pada: 'నక్షత్ర పాదం' } satisfies Record<Point, string>,
    before: (n: string, m: number, to: string) => `${n}: ${m} నిమిషాలు ముందు పుడితే ${to}`, after: (n: string, m: number, to: string) => `${n}: ${m} నిమిషాలు తర్వాత పుడితే ${to}`,
    rule: 'లగ్నం 10, నవాంశ లగ్నం 3, చంద్రుడి పాదం 15 నిమిషాలలో మారితే హెచ్చరిస్తాం. పెద్ద వర్గ చక్రాలు ఇంకా త్వరగా మారతాయి; వాటికి చాలా కచ్చితమైన సమయం కావాలి.',
  },
};

export function BirthTime({ chart, birth, method, lang }: { chart: Chart; birth: BirthDetails; method: Method; lang: Lang }) {
  const t = TEXT[lang];
  const [margins, setMargins] = useState<Awaited<ReturnType<typeof birthTimeMargins>>>();

  useEffect(() => {
    let stale = false;
    setMargins(undefined);
    birthTimeMargins(chart, birth, method).then((found) => { if (!stale) setMargins(found); }, () => undefined);
    return () => { stale = true; };
    // The chart changes whenever the birth details or the method do.
  }, [chart]);

  if (!margins) return null;
  const label = (point: Point, value: number) =>
    point === 'pada' ? `${NAKSHATRAS[Math.floor(value / 4)][lang]} ${(value % 4) + 1}` : RASIS[value][lang].split(' ')[0];
  const lines = margins.flatMap(({ point, before, after }) =>
    [before && { near: before.minutes <= NEAR[point], text: t.before(t.names[point], before.minutes, label(point, before.to)) },
      after && { near: after.minutes <= NEAR[point], text: t.after(t.names[point], after.minutes, label(point, after.to)) }].filter((x) => !!x),
  );
  const close = lines.filter((x) => x.near);

  return (
    <Finding
      lang={lang} name={t.title} status={close.length ? t.near : t.safe} tone={close.length ? 'mixed' : 'good'}
      there={(close.length ? close : lines).map((x) => x.text)} rule={t.rule}
    />
  );
}
