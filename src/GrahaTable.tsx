import type { Chart, Position } from './engine/chart';
import { NAKSHATRAS, PLANETS, PLANET_IDS, RASIS, type Lang } from './engine/names';

export const dms = (deg: number) => {
  const total = Math.floor(deg * 60);
  return `${Math.floor(total / 60)}° ${String(total % 60).padStart(2, '0')}′`;
};

const HEADS = {
  en: ['Graha', 'Rasi', 'Degree', 'Nakshatra - Pada', 'Lagna'],
  te: ['గ్రహం', 'రాశి', 'డిగ్రీలు', 'నక్షత్రం - పాదం', 'లగ్నం'],
};

export function GrahaTable({ chart, lang }: { chart: Chart; lang: Lang }) {
  const [graha, rasi, degree, star, lagna] = HEADS[lang];
  const row = (label: string, p: Position) => (
    <tr key={label}>
      <td>{label}{p.retrograde ? ' (R)' : ''}</td>
      <td>{RASIS[p.rasi][lang]}</td>
      <td>{dms(p.degree)}</td>
      <td>{NAKSHATRAS[p.nakshatra][lang]} - {p.pada}</td>
    </tr>
  );
  return (
    <table>
      <thead><tr><th>{graha}</th><th>{rasi}</th><th>{degree}</th><th>{star}</th></tr></thead>
      <tbody>
        {row(lagna, chart.lagna)}
        {PLANET_IDS.map((id) => row(PLANETS[id][lang], chart.planets[id]))}
      </tbody>
    </table>
  );
}
