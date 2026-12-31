import type { Chart } from './engine/chart';
import { DASA_ORDER } from './engine/dasa';
import { aspectsOf } from './engine/drishti';
import { NAKSHATRAS, PLANETS, PLANET_IDS, RASIS, type Lang, type PlanetId } from './engine/names';
import { RASI_LORDS } from './engine/panchangaNames';
import { dignities } from './engine/strength';
import { dms } from './GrahaTable';
import { BHAVAS } from './HouseLords';

const TEXT = {
  en: {
    house: 'House', rasi: 'Rasi', degree: 'Degree', star: 'Nakshatra - Pada', starLord: 'Nakshatra lord', navamsa: 'Navamsa',
    owns: 'Owns houses', with: 'Together with', sees: 'Looks at houses', seenBy: 'Looked at by', strength: 'Strength', plain: 'ordinary',
    dignity: { exalted: 'exalted', debilitated: 'debilitated', own: 'own rasi', combust: 'combust', retrograde: 'retrograde' },
  },
  te: {
    house: 'భావం', rasi: 'రాశి', degree: 'డిగ్రీలు', star: 'నక్షత్రం - పాదం', starLord: 'నక్షత్రాధిపతి', navamsa: 'నవాంశ',
    owns: 'అధిపత్యం (భావాలు)', with: 'కలిసి ఉన్న గ్రహాలు', sees: 'చూసే భావాలు', seenBy: 'చూస్తున్న గ్రహాలు', strength: 'బలం', plain: 'సాధారణం',
    dignity: { exalted: 'ఉచ్ఛ', debilitated: 'నీచ', own: 'స్వక్షేత్రం', combust: 'అస్తంగతం', retrograde: 'వక్రం' },
  },
};

/** Everything about one graha in the birth chart. */
export function GrahaCard({ chart, lang, planet }: { chart: Chart; lang: Lang; planet: PlanetId }) {
  const t = TEXT[lang];
  const p = chart.planets[planet];
  const houseOf = (rasi: number) => ((rasi - chart.lagna.rasi + 12) % 12) + 1;
  const rasiName = (rasi: number) => RASIS[rasi][lang].split(' ')[0];
  const others = PLANET_IDS.filter((id) => id !== planet);
  const names = (ids: PlanetId[]) => ids.map((id) => PLANETS[id][lang]).join(', ') || '–';
  const sees = (id: PlanetId, rasi: number) => aspectsOf(id).some((n) => (chart.planets[id].rasi + n - 1) % 12 === rasi);

  const items: [string, string][] = [
    [t.house, `${houseOf(p.rasi)} · ${BHAVAS[houseOf(p.rasi) - 1][lang][0]}`],
    [t.rasi, rasiName(p.rasi)],
    [t.degree, dms(p.degree)],
    [t.star, `${NAKSHATRAS[p.nakshatra][lang]} - ${p.pada}`],
    [t.starLord, PLANETS[DASA_ORDER[p.nakshatra % 9][0]][lang]],
    [t.navamsa, rasiName(p.navamsa)],
    [t.owns, RASI_LORDS.flatMap((lord, r) => (lord === planet ? [houseOf(r)] : [])).sort((a, b) => a - b).join(', ') || '–'],
    [t.with, names(others.filter((id) => chart.planets[id].rasi === p.rasi))],
    [t.sees, aspectsOf(planet).map((n) => houseOf((p.rasi + n - 1) % 12)).join(', ')],
    [t.seenBy, names(others.filter((id) => sees(id, p.rasi)))],
    [t.strength, dignities(planet, chart.lagna, chart.planets).map((d) => t.dignity[d]).join(', ') || t.plain],
  ];

  return (
    <section className="effect graha-card" aria-live="polite">
      <h3>{PLANETS[planet][lang]}</h3>
      <dl className="details">
        {items.map(([label, value]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
