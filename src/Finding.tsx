import type { Lang } from './engine/names';

export type Tone = 'good' | 'bad' | 'mixed' | 'off';

export const LABELS = {
  en: { yours: 'In your chart', rule: 'General rule (how it is decided)', result: 'General result (what it is said to give)', yes: 'Present', no: 'Not present' },
  te: { yours: 'మీ జాతకంలో', rule: 'సాధారణ నియమం (ఎలా నిర్ణయిస్తారు)', result: 'సాధారణ ఫలితం (ఏమి ఇస్తుందని చెప్తారు)', yes: 'ఉంది', no: 'లేదు' },
};

interface Props {
  lang: Lang;
  name: string;
  status: string;
  tone: Tone;
  /** What this chart has towards it, and what it lacks. */
  there?: string[];
  missing?: string[];
  rule?: string;
  /** What it is said to give, which is not part of the rule. */
  result?: string;
}

/** One yoga or dosha: whether it is there, then this chart's facts, then the general rule, kept apart. */
export function Finding({ lang, name, status, tone, there = [], missing = [], rule, result }: Props) {
  const t = LABELS[lang];
  return (
    <section className="finding">
      <h3>
        <span>{name}</span>
        <b className={`badge ${tone}`}>{status}</b>
      </h3>
      {(there.length > 0 || missing.length > 0) && (
        <>
          <h4>{t.yours}</h4>
          <ul>
            {there.map((line) => <li key={line} className="has">{line}</li>)}
            {missing.map((line) => <li key={line} className="lacks">{line}</li>)}
          </ul>
        </>
      )}
      {rule && <Rule lang={lang}>{rule}</Rule>}
      {result && <Rule lang={lang} label={LABELS[lang].result}>{result}</Rule>}
    </section>
  );
}

export function Rule({ lang, label = LABELS[lang].rule, children }: { lang: Lang; label?: string; children: string }) {
  return (
    <p className="rule">
      <b>{label}</b>
      {children}
    </p>
  );
}
