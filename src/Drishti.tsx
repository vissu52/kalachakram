import type { ReactNode } from 'react';
import type { Chart } from './engine/chart';
import { drishti, type Reason } from './engine/drishti';
import { PLANETS, PLANET_IDS, RASIS, type Lang, type PlanetId } from './engine/names';
import { BHAVAS } from './HouseLords';

export const COLOURS: Record<PlanetId, string> = {
  sun: '#e65100', moon: '#0288d1', mars: '#c62828', mercury: '#2e7d32', jupiter: '#f9a825',
  venus: '#ad1457', saturn: '#283593', rahu: '#5d4037', ketu: '#546e7a',
};

const TEXT = {
  en: {
    title: 'Graha Drishti', pick: 'Choose a graha to see the houses it looks at.', in: (g: string, h: number) => `${g} is in house ${h} and looks at:`,
    house: 'House', there: 'Grahas there', effect: 'Effect', good: 'Helpful', bad: 'Take care', mixed: 'Mixed', nth: (n: number) => `${n}th aspect`,
    reasons: { benefic: 'gentle graha', malefic: 'harsh graha', own: 'its own house', trikona: 'lord of 1, 5 or 9', dusthana: 'lord of 6, 8 or 12' },
    note: 'A general guide from the graha’s nature and what it rules. Its strength, the other grahas and the dasa can change the result.',
  },
  te: {
    title: 'గ్రహ దృష్టి', pick: 'ఏ గ్రహం ఏ భావాలను చూస్తుందో తెలుసుకోవడానికి గ్రహాన్ని ఎంచుకోండి.', in: (g: string, h: number) => `${g} ${h}వ భావంలో ఉన్నాడు; చూసే భావాలు:`,
    house: 'భావం', there: 'అక్కడి గ్రహాలు', effect: 'ఫలితం', good: 'అనుకూలం', bad: 'జాగ్రత్త', mixed: 'మధ్యమం', nth: (n: number) => `${n}వ దృష్టి`,
    reasons: { benefic: 'శుభ గ్రహం', malefic: 'పాప గ్రహం', own: 'స్వక్షేత్ర దృష్టి', trikona: '1, 5, 9 అధిపతి', dusthana: '6, 8, 12 అధిపతి' },
    note: 'గ్రహ స్వభావం, ఆధిపత్యం బట్టి సాధారణ సూచన మాత్రమే. గ్రహ బలం, ఇతర గ్రహాలు, దశ బట్టి ఫలితం మారవచ్చు.',
  },
};

interface Props {
  chart: Chart;
  lang: Lang;
  planet: PlanetId | undefined;
  onPlanet: (planet: PlanetId | undefined) => void;
  children: ReactNode; // the chart being highlighted
}

export function Drishti({ chart, lang, planet, onPlanet, children }: Props) {
  const t = TEXT[lang];
  const houseOf = (rasi: number) => ((rasi - chart.lagna.rasi + 12) % 12) + 1;

  return (
    <>
      <h2>{t.title}</h2>
      <div className="chips three">
        {PLANET_IDS.map((id) => (
          <button
            type="button" key={id} aria-pressed={id === planet}
            style={{ borderColor: COLOURS[id], borderWidth: 2, ...(id === planet ? { background: COLOURS[id], color: '#fff' } : {}) }}
            onClick={() => onPlanet(id === planet ? undefined : id)}
          >
            {PLANETS[id][lang]}
          </button>
        ))}
      </div>
      {children}
      {!planet ? <p className="hint">{t.pick}</p> : (
        <>
          <p>{t.in(PLANETS[planet][lang], houseOf(chart.planets[planet].rasi))}</p>
          <table>
            <thead><tr><th>{t.house}</th><th>{t.there}</th><th>{t.effect}</th></tr></thead>
            <tbody>
              {drishti(planet, chart.planets[planet].rasi, chart.lagna.rasi).map((d) => {
                const there = PLANET_IDS.filter((id) => chart.planets[id].rasi === d.rasi).map((id) => PLANETS[id][lang]);
                const [name, matters] = BHAVAS[d.house - 1][lang];
                return (
                  <tr key={d.count}>
                    <td style={{ borderLeft: `5px solid ${COLOURS[planet]}` }}>
                      <b>{d.house}. {name}</b><br />{RASIS[d.rasi][lang].split(' ')[0]} · {t.nth(d.count)}<br /><small>{matters}</small>
                    </td>
                    <td>{there.join(', ') || '–'}</td>
                    <td className={d.nature === 'mixed' ? '' : d.nature}>
                      {t[d.nature]}<br /><small>{d.reasons.map((r: Reason) => t.reasons[r]).join(', ')}</small>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          <p className="hint">{t.note}</p>
        </>
      )}
    </>
  );
}
