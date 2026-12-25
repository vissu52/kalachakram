import type { Chart } from './engine/chart';
import { NAKSHATRAS, PLANETS, RASIS, type Lang } from './engine/names';
import { DASA_ORDER } from './engine/dasa';
import * as N from './engine/panchangaNames';

const LABELS = {
  en: ['Samvatsaram', 'Ayanam', 'Ritu', 'Masam', 'Paksham', 'Tithi', 'Vaaram', 'Nakshatram', 'Padam', 'Raasi', 'Raasi lord', 'Lagnam', 'Nakshatra lord', 'Yogam', 'Karanam', 'Gana', 'Yoni', 'Nadi', 'Sunrise', 'Sunset'],
  te: ['సంవత్సరం', 'అయనం', 'ఋతువు', 'మాసం', 'పక్షం', 'తిథి', 'వారం', 'నక్షత్రం', 'పాదం', 'రాశి', 'రాశ్యాధిపతి', 'లగ్నం', 'నక్షత్రాధిపతి', 'యోగం', 'కరణం', 'గణం', 'యోని', 'నాడి', 'సూర్యోదయం', 'సూర్యాస్తమయం'],
};

export function BirthDetailsCard({ chart, lang, timezone }: { chart: Chart; lang: Lang; timezone: string }) {
  const p = chart.panchanga;
  const moon = chart.planets.moon;
  const clock = (d: Date) => d.toLocaleTimeString(lang === 'te' ? 'te-IN' : 'en-IN', { hour: '2-digit', minute: '2-digit', timeZone: timezone });

  const values = [
    N.SAMVATSARAS[p.samvatsara][lang],
    N.AYANAMS[p.ayanam][lang],
    N.RITUS[p.ritu][lang],
    `${p.adhika ? `${N.ADHIKA[lang]} ` : ''}${N.MASAMS[p.masam][lang]}`,
    N.PAKSHAS[p.paksha][lang],
    N.TITHIS[p.tithi][lang],
    N.VAARAMS[p.vaaram][lang],
    NAKSHATRAS[moon.nakshatra][lang],
    String(moon.pada),
    RASIS[moon.rasi][lang],
    PLANETS[N.RASI_LORDS[moon.rasi]][lang],
    RASIS[chart.lagna.rasi][lang],
    PLANETS[DASA_ORDER[moon.nakshatra % 9][0]][lang],
    N.YOGAS[p.yoga][lang],
    N.KARANAS[p.karana][lang],
    N.GANAS[N.NAKSHATRA_GANA[moon.nakshatra]][lang],
    N.YONIS[N.NAKSHATRA_YONI[moon.nakshatra]][lang],
    N.NADIS[N.nadiOf(moon.nakshatra)][lang],
    clock(p.sunrise),
    clock(p.sunset),
  ];

  return (
    <dl className="details">
      {LABELS[lang].map((label, i) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd>{values[i]}</dd>
        </div>
      ))}
    </dl>
  );
}
