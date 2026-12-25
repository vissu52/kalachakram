import type { Indexed } from './engine/muhurtam';
import type { Lang } from './engine/names';
import { KARANAS, YOGAS } from './engine/panchangaNames';
import { avoidedInYoga, goodKarana } from './engine/quality';
import type { Span } from './engine/daily';

interface Props {
  lang: Lang;
  kind: 'yoga' | 'karana';
  spans: Indexed[];
  range: (span: Span) => string;
}

/** Every yoga or karana between one sunrise and the next, green or red. */
export function DayLimbs({ lang, kind, spans, range }: Props) {
  return (
    <>
      {spans.map((s) => {
        const avoid = kind === 'yoga' ? avoidedInYoga(s.index, s) : undefined;
        const good = kind === 'yoga' ? !avoid : goodKarana(s.index);
        return (
          <div key={s.start.getTime()} className={good ? 'good' : 'bad'}>
            {(kind === 'yoga' ? YOGAS : KARANAS)[s.index][lang]}: {range(s)}
            {avoid && <><br /><small>{lang === 'te' ? 'వర్జించవలసినది' : 'Avoid'}: {range(avoid)}</small></>}
          </div>
        );
      })}
    </>
  );
}
