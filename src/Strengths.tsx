import type { Chart } from './engine/chart';
import { PLANETS, RASIS, type Lang } from './engine/names';
import { SEVEN, type Graha, type Shadbala } from './engine/shadbala';
import { bhinna, sarva } from './engine/strength';
import { Rule } from './Finding';
import { Fold } from './Fold';

const TEXT = {
  en: {
    shad: 'Shadbala', graha: 'Graha', parts: ['Sthana', 'Dig', 'Kala', 'Cheshta', 'Naisargika', 'Drik'], total: 'Rupas', need: 'Needed',
    shadRule: 'Six strengths added, after Parashara. A graha with at least the needed rupas is strong. Cheshta bala and the year and month lords are simplified, and planetary war is not applied.',
    ashta: 'Ashtakavarga', rasi: 'Rasi', house: 'House', all: 'Total',
    ashtaRule: 'Points each graha collects in each rasi. Total 30 or more is strong, 25 or less weak; a graha’s own 5 or more is good, 3 or less weak.',
  },
  te: {
    shad: 'షడ్బలం', graha: 'గ్రహం', parts: ['స్థాన', 'దిక్', 'కాల', 'చేష్టా', 'నైసర్గిక', 'దృక్'], total: 'రూపాలు', need: 'కావలసినవి',
    shadRule: 'పరాశర పద్ధతిలో ఆరు బలాల మొత్తం. కావలసిన రూపాలు ఉన్న గ్రహం బలవంతుడు. చేష్టా బలం, వర్ష, మాస అధిపతులు సరళంగా లెక్కించబడ్డాయి; గ్రహ యుద్ధం వర్తింపజేయలేదు.',
    ashta: 'అష్టకవర్గం', rasi: 'రాశి', house: 'భావం', all: 'సర్వ',
    ashtaRule: 'ప్రతి రాశిలో గ్రహాలకు వచ్చే బిందువులు. సర్వాష్టకం 30 లేదా ఎక్కువ బలం, 25 లేదా తక్కువ బలహీనం; గ్రహ స్వంత బిందువులు 5 లేదా ఎక్కువ శుభం, 3 లేదా తక్కువ బలహీనం.',
  },
};

export function Strengths({ chart, lang, shad }: { chart: Chart; lang: Lang; shad: Record<Graha, Shadbala> }) {
  const t = TEXT[lang];
  const totals = sarva(chart.lagna, chart.planets);
  const own = SEVEN.map((id) => bhinna(id, chart.lagna, chart.planets));
  const short = (id: Graha) => PLANETS[id][lang].slice(0, lang === 'te' ? 2 : 3);

  return (
    <>
      <Fold title={t.shad}>
        <div className="scroll">
          <table>
            <thead><tr><th>{t.graha}</th><th>{t.total}</th><th>{t.need}</th>{t.parts.map((p) => <th key={p}>{p}</th>)}</tr></thead>
            <tbody>
              {SEVEN.map((id) => {
                const s = shad[id];
                return (
                  <tr key={id}>
                    <td>{PLANETS[id][lang]}</td>
                    <td className={s.ratio >= 1 ? 'good' : 'bad'}><b>{s.total.toFixed(2)}</b></td>
                    <td>{s.required}</td>
                    {[s.sthana, s.dig, s.kala, s.cheshta, s.naisargika, s.drik].map((v, i) => <td key={i}>{Math.round(v)}</td>)}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <Rule lang={lang}>{t.shadRule}</Rule>
      </Fold>
      <Fold title={t.ashta}>
        <div className="scroll">
          <table>
            <thead><tr><th>{t.rasi}</th><th>{t.house}</th><th>{t.all}</th>{SEVEN.map((id) => <th key={id}>{short(id)}</th>)}</tr></thead>
            <tbody>
              {totals.map((total, rasi) => (
                <tr key={rasi}>
                  <td>{RASIS[rasi][lang].split(' ')[0]}</td>
                  <td>{((rasi - chart.lagna.rasi + 12) % 12) + 1}</td>
                  <td className={total >= 30 ? 'good' : total <= 25 ? 'bad' : ''}><b>{total}</b></td>
                  {own.map((points, i) => <td key={i}>{points[rasi]}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Rule lang={lang}>{t.ashtaRule}</Rule>
      </Fold>
    </>
  );
}
