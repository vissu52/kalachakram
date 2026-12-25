import type { Chart, Position } from './engine/chart';
import { PLANET_IDS, PLANET_SHORT, RASIS, type Lang } from './engine/names';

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

export function SouthChart({ chart, lang, title, pick, marked }: { chart: { lagna?: Position; planets: Chart['planets'] }; lang: Lang; title: string; pick: (p: Position) => number; marked?: Marks }) {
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
            {chart.lagna && pick(chart.lagna) === rasi && <b>{lang === 'te' ? 'లగ్నం' : 'Asc'} </b>}
            {PLANET_IDS.filter((id) => pick(chart.planets[id]) === rasi).map((id) => (
              <span key={id}>{PLANET_SHORT[id][lang]}{chart.planets[id].retrograde ? '(R)' : ''} </span>
            ))}
          </div>
        </div>
      ))}
      <div className="centre">{title}</div>
    </div>
  );
}
