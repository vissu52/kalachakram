import type { Lang } from './engine/names';

// The variation selector keeps a phone from drawing the signs as coloured emoji.
const SIGNS = [...'♈♉♊♋♌♍♎♏♐♑♒♓'].map((s) => `${s}\uFE0E`);

const at = (angle: number, radius: number): [number, number] => {
  const a = ((angle - 90) * Math.PI) / 180;
  return [radius * Math.cos(a), radius * Math.sin(a)];
};

/** The wheel of time: the twelve rasis around the sun. Decoration only. */
export function Chakra({ lang }: { lang: Lang }) {
  return (
    <div className="chakra" aria-hidden="true">
      <svg viewBox="-110 -110 220 220">
        <g className="wheel">
          <circle r="106" />
          <circle r="101" className="dots" />
          <circle r="96" />
          <circle r="68" />
          {SIGNS.map((sign, i) => {
            const [x1, y1] = at(i * 30, 68);
            const [x2, y2] = at(i * 30, 96);
            const [x, y] = at(i * 30 + 15, 82);
            return (
              <g key={sign}>
                <line x1={x1} y1={y1} x2={x2} y2={y2} />
                <text x={x} y={y} transform={`rotate(${i * 30 + 15} ${x} ${y})`}>{sign}</text>
              </g>
            );
          })}
        </g>
        {/* Sixteen rays, long and short by turns, around the sun. */}
        {Array.from({ length: 16 }, (_, i) => {
          const tip = at(i * 22.5, i % 2 ? 46 : 60);
          return <path key={i} className="ray" d={`M${at(i * 22.5 - 6, 30)}L${tip}L${at(i * 22.5 + 6, 30)}Z`} />;
        })}
        <circle r="28" className="sun" />
        <text className="om">ॐ</text>
      </svg>
      <p>{lang === 'te' ? 'శుభమస్తు' : 'Shubhamastu'}</p>
    </div>
  );
}
