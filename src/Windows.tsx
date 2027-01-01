import { useEffect, useState } from 'react';
import type { Chart } from './engine/chart';
import { doubleTransit } from './engine/doubleTransit';
import type { Lang } from './engine/names';
import { Rule } from './Finding';

const TEXT = {
  en: { title: 'Guru–Shani double transit (likely times)', now: 'now', rule: (h: number) => `Saturn and Jupiter both stand in or look at house ${h} or its lord. Events of that house are more likely then, if the running dasa also supports them.` },
  te: { title: 'గురు–శని ద్విగోచారం (అవకాశ కాలాలు)', now: 'ఇప్పుడు', rule: (h: number) => `శని, గురుడు ఇద్దరూ ${h}వ భావం లేదా దాని అధిపతిపై ఉండటం లేదా చూడటం. నడుస్తున్న దశ కూడా అనుకూలిస్తే ఆ భావ ఫలితాలకు అవకాశం ఎక్కువ.` },
};

export function Windows({ chart, house, lang, date }: { chart: Chart; house: number; lang: Lang; date: (d: Date) => string }) {
  const t = TEXT[lang];
  const [spans, setSpans] = useState<{ start: Date; end: Date }[]>([]);

  useEffect(() => {
    let stale = false;
    setSpans([]);
    doubleTransit(chart, house, new Date()).then((found) => { if (!stale) setSpans(found); }, () => undefined);
    return () => { stale = true; };
  }, [chart, house]);

  if (!spans.length) return null;
  return (
    <>
      <h4>{t.title}</h4>
      <ul>
        {spans.map((s) => <li key={s.start.getTime()}>{date(s.start)} – {date(s.end)}{s.start <= new Date() && ` · ${t.now}`}</li>)}
      </ul>
      <Rule lang={lang}>{t.rule(house)}</Rule>
    </>
  );
}
