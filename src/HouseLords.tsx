import type { Chart } from './engine/chart';
import { PLANETS, PLANET_IDS, RASIS, type Lang } from './engine/names';
import { RASI_LORDS } from './engine/panchangaNames';

const TEXT = {
  en: { rasi: 'Rasi', lord: 'Adhipati', sits: 'Adhipati is in', occupants: 'Grahas here', house: 'house' },
  te: { rasi: 'రాశి', lord: 'స్థానాధిపతి', sits: 'అధిపతి ఉన్న స్థానం', occupants: 'ఇక్కడ ఉన్న గ్రహాలు', house: 'వ భావం' },
};

/** Traditional name of each of the twelve houses and the main matters it stands for. */
export const BHAVAS: Record<Lang, [name: string, matters: string]>[] = [
  { en: ['Tanu Sthanam', 'Self, body, personality'], te: ['తను స్థానం', 'శరీరం, స్వభావం, వ్యక్తిత్వం'] },
  { en: ['Dhana / Kutumba Sthanam', 'Wealth, family, speech'], te: ['ధన / కుటుంబ స్థానం', 'ధనం, కుటుంబం, వాక్కు'] },
  { en: ['Bhratru (Sodara) Sthanam', 'Siblings, courage, effort'], te: ['భ్రాతృ (సోదర) స్థానం', 'సోదరులు, ధైర్యం, ప్రయత్నం'] },
  { en: ['Matru / Sukha Sthanam', 'Mother, home, vehicles, comfort'], te: ['మాతృ / సుఖ స్థానం', 'తల్లి, గృహం, వాహనం, సుఖం'] },
  { en: ['Putra (Santana) Sthanam', 'Children, intellect, past merit'], te: ['పుత్ర (సంతాన) స్థానం', 'సంతానం, బుద్ధి, పూర్వ పుణ్యం'] },
  { en: ['Shatru / Roga / Runa Sthanam', 'Enemies, illness, debts'], te: ['శత్రు / రోగ / ఋణ స్థానం', 'శత్రువులు, రోగం, అప్పులు'] },
  { en: ['Kalatra Sthanam', 'Spouse, marriage, partnership'], te: ['కళత్ర స్థానం', 'జీవిత భాగస్వామి, వివాహం, భాగస్వామ్యం'] },
  { en: ['Ayur Sthanam', 'Longevity, sudden events, obstacles'], te: ['ఆయుర్ స్థానం', 'ఆయుష్షు, ఆకస్మిక ఘటనలు, ఆటంకాలు'] },
  { en: ['Bhagya / Pitru Sthanam', 'Fortune, father, dharma'], te: ['భాగ్య / పితృ స్థానం', 'అదృష్టం, తండ్రి, ధర్మం'] },
  { en: ['Rajya / Karma Sthanam', 'Profession, status, deeds'], te: ['రాజ్య / కర్మ స్థానం', 'వృత్తి, పదవి, కీర్తి'] },
  { en: ['Labha Sthanam', 'Gains, income, elder siblings'], te: ['లాభ స్థానం', 'లాభం, ఆదాయం, పెద్ద సోదరులు'] },
  { en: ['Vyaya Sthanam', 'Expenses, losses, foreign lands, moksha'], te: ['వ్యయ స్థానం', 'ఖర్చులు, నష్టం, విదేశీ ప్రయాణం, మోక్షం'] },
];

/** Whole-sign houses counted from the Lagna. */
export function HouseLords({ chart, lang }: { chart: Chart; lang: Lang }) {
  const t = TEXT[lang];
  const houseOf = (rasi: number) => (rasi - chart.lagna.rasi + 12) % 12;
  const rasiName = (rasi: number) => RASIS[rasi][lang].split(' ')[0];

  return (
    <div className="bhavas">
      {BHAVAS.map((bhava, i) => {
        const rasi = (chart.lagna.rasi + i) % 12;
        const lord = RASI_LORDS[rasi];
        const at = chart.planets[lord].rasi;
        const [name, matters] = bhava[lang];
        const occupants = PLANET_IDS.filter((id) => chart.planets[id].rasi === rasi).map((id) => PLANETS[id][lang]);
        return (
          <section key={i}>
            <h3>{i + 1}. {name}</h3>
            <p>{matters}</p>
            <dl>
              <dt>{t.rasi}</dt><dd>{rasiName(rasi)}</dd>
              <dt>{t.lord}</dt><dd>{PLANETS[lord][lang]}</dd>
              <dt>{t.sits}</dt><dd>{lang === 'te' ? `${houseOf(at) + 1}${t.house}` : houseOf(at) + 1} · {BHAVAS[houseOf(at)][lang][0]} ({rasiName(at)})</dd>
              <dt>{t.occupants}</dt><dd>{occupants.join(', ') || '–'}</dd>
            </dl>
          </section>
        );
      })}
    </div>
  );
}
