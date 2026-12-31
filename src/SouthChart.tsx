import type { Chart, Position } from './engine/chart';
import { PLANET_IDS, PLANET_SHORT, PLANETS, RASIS, type Lang, type PlanetId } from './engine/names';
import { dignities, exaltation } from './engine/strength';

/** Cells to colour: the rasi a graha is in, and those it looks at. */
export interface Marks {
  colour: string;
  from: number;
  to: number[];
}

// South Indian layout: signs stay in fixed cells, Aries second in the top row, moving clockwise.
const CELLS: [row: number, col: number][] = [
  [1, 2], [1, 3], [1, 4], [2, 4], [3, 4], [4, 4],
  [4, 3], [4, 2], [4, 1], [3, 1], [2, 1], [1, 1],
];

const SIGNS = { exalted: '↑', debilitated: '↓', combust: '✸' };

export const LEGEND = {
  en: '↑ exalted · ↓ debilitated · ✸ combust · (R) retrograde',
  te: '↑ ఉచ్ఛ · ↓ నీచ · ✸ అస్తంగతం · (R) వక్రం',
};

interface Props {
  chart: { lagna?: Position; planets: Chart['planets'] };
  lang: Lang;
  title: string;
  pick: (p: Position) => number;
  marked?: Marks;
  /** 'marks' shows exalted and debilitated in this chart; 'degrees' adds the degree and combustion, for the Rasi chart. */
  detail?: 'marks' | 'degrees';
  onPick?: (planet: PlanetId) => void;
}

export function SouthChart({ chart, lang, title, pick, marked, detail, onPick }: Props) {
  const graha = (id: PlanetId) => {
    const p = chart.planets[id];
    const at = detail && exaltation(id, pick(p));
    const combust = detail === 'degrees' && chart.lagna && dignities(id, chart.lagna, chart.planets).includes('combust');
    const text = (
      <>
        {PLANET_SHORT[id][lang]}{p.retrograde ? '(R)' : ''}
        {detail === 'degrees' && degrees(p)}
        {at && <b className={at === 'exalted' ? 'good' : 'bad'}>{SIGNS[at]}</b>}
        {combust && <b className="bad">{SIGNS.combust}</b>}
      </>
    );
    return onPick
      ? <button type="button" key={id} className="graha" title={PLANETS[id][lang]} onClick={() => onPick(id)}>{text}</button>
      : <span key={id} className={detail ? 'graha' : undefined}>{text} </span>;
  };

  const degrees = (p: Position) => (
    <span className="deg"> {Math.floor(p.degree)}°{String(Math.floor((p.degree % 1) * 60)).padStart(2, '0')}′</span>
  );

  return (
    <div className="south">
      {CELLS.map(([row, col], rasi) => (
        <div
          key={rasi} className="cell"
          style={{
            gridRow: row, gridColumn: col,
            ...(marked?.to.includes(rasi) ? { background: `${marked.colour}40`, borderColor: marked.colour, borderWidth: 2 } : {}),
            ...(marked?.from === rasi ? { boxShadow: `inset 0 0 0 3px ${marked.colour}` } : {}),
          }}
        >
          <small>{RASIS[rasi][lang].split(' ')[0]}</small>
          <div>
            {chart.lagna && pick(chart.lagna) === rasi && <span className={detail ? 'graha' : undefined}><b>{lang === 'te' ? 'లగ్నం' : 'Asc'}</b>{detail === 'degrees' && degrees(chart.lagna)} </span>}
            {PLANET_IDS.filter((id) => pick(chart.planets[id]) === rasi).map(graha)}
          </div>
        </div>
      ))}
      <div className="centre">{title}</div>
    </div>
  );
}
