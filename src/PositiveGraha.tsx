import type { Chart } from './engine/chart';
import { PLANETS, type Lang } from './engine/names';
import { RASI_LORDS } from './engine/panchangaNames';
import { positivity, WEIGHT, type Point } from './engine/positivity';
import { BHAVAS } from './HouseLords';

type Graha = ReturnType<typeof positivity>[number]['planet'];

// What each graha stands for, and everyday conduct that tradition links with it.
const NATURE: Record<Lang, Record<Graha, [gives: string, suggestion: string]>> = {
  en: {
    sun: ['confidence, authority, father, health', 'Rise early, offer water to the Sun, respect your father.'],
    moon: ['peace of mind, mother, popularity', 'Keep regular sleep, respect your mother, spend quiet time.'],
    mars: ['courage, energy, land, siblings', 'Exercise regularly, be patient, help your siblings.'],
    mercury: ['intellect, speech, trade, learning', 'Read and write daily, speak truthfully, learn a new skill.'],
    jupiter: ['wisdom, children, wealth, dharma', 'Respect teachers and elders, give in charity, study good books.'],
    venus: ['marriage, comfort, art, vehicles', 'Respect your spouse and women, keep surroundings clean, enjoy an art.'],
    saturn: ['discipline, longevity, work, service', 'Work steadily, be punctual, help workers and the elderly.'],
  },
  te: {
    sun: ['ఆత్మవిశ్వాసం, అధికారం, తండ్రి, ఆరోగ్యం', 'పెందలకడే లేవండి, సూర్యుడికి అర్ఘ్యం ఇవ్వండి, తండ్రిని గౌరవించండి.'],
    moon: ['మనశ్శాంతి, తల్లి, ప్రజాదరణ', 'సమయానికి నిద్ర, తల్లిని గౌరవించడం, ధ్యానం.'],
    mars: ['ధైర్యం, శక్తి, భూమి, సోదరులు', 'వ్యాయామం చేయండి, ఓర్పు పాటించండి, సోదరులకు సహాయం చేయండి.'],
    mercury: ['తెలివి, వాక్కు, వ్యాపారం, విద్య', 'రోజూ చదవండి, రాయండి, నిజం మాట్లాడండి, కొత్త నైపుణ్యం నేర్చుకోండి.'],
    jupiter: ['జ్ఞానం, సంతానం, ధనం, ధర్మం', 'గురువులను, పెద్దలను గౌరవించండి, దానం చేయండి, సద్గ్రంథాలు చదవండి.'],
    venus: ['వివాహం, సుఖం, కళలు, వాహనం', 'జీవిత భాగస్వామిని, స్త్రీలను గౌరవించండి, పరిశుభ్రత పాటించండి.'],
    saturn: ['క్రమశిక్షణ, ఆయుష్షు, వృత్తి, సేవ', 'నిలకడగా పని చేయండి, సమయపాలన, శ్రామికులకు, వృద్ధులకు సహాయం.'],
  },
};
import { LABELS, Rule } from './Finding';
import { Fold } from './Fold';

const TEXT = {
  en: {
    title: 'Most positive graha', strengths: 'Strengths', weak: 'Weaknesses', sits: (h: number) => `In house ${h}`, rules: (h: string) => `Rules house ${h}`,
    stands: 'stands for', suggest: 'Suggestion', total: 'Total points', first: 'Each graha gets points for the conditions below. The highest total is the most positive.', last: 'The graha with the lowest total by the same points.', houses: 'Acts on these houses',
    weakest: 'Needs care', ranking: 'All grahas, most positive first',
    note: 'A simple score from placement, dignity, lordship and company, to compare the grahas of this chart. It is not Shadbala and not from a single book. Rahu and Ketu are left out.',
    points: {
      exalted: 'exalted', own: 'own rasi', debilitated: 'debilitated', bhanga: 'neecha bhanga', combust: 'combust', digbala: 'digbalam', noDigbala: 'no digbalam',
      goodHouse: 'kendra or trikona', dusthana: 'in 6, 8 or 12', yogakaraka: 'yogakaraka', trikonaLord: 'lord of 1, 5 or 9', dusthanaLord: 'lord of 6, 8 or 12',
      navamsaStrong: 'strong in Navamsa', navamsaWeak: 'debilitated in Navamsa', withBenefic: 'with Guru or Shukra', withMalefic: 'with a harsh graha',
    } satisfies Record<Point, string>,
  },
  te: {
    title: 'అత్యంత అనుకూల గ్రహం', strengths: 'బలాలు', weak: 'లోపాలు', sits: (h: number) => `${h}వ భావంలో ఉన్నాడు`, rules: (h: string) => `${h} భావాల అధిపతి`,
    stands: 'సూచించేవి', suggest: 'సూచన', total: 'మొత్తం బిందువులు', first: 'కింది అంశాలకు ప్రతి గ్రహానికి బిందువులు ఇస్తాం. ఎక్కువ మొత్తం వచ్చిన గ్రహం అత్యంత అనుకూలం.', last: 'అవే బిందువులలో అతి తక్కువ మొత్తం వచ్చిన గ్రహం.', houses: 'ప్రభావం చూపే భావాలు',
    weakest: 'శ్రద్ధ అవసరమైన గ్రహం', ranking: 'అన్ని గ్రహాలు, అనుకూలత క్రమంలో',
    note: 'స్థానం, బలం, ఆధిపత్యం, యుతి ఆధారంగా ఈ జాతకంలో గ్రహాలను పోల్చే సాధారణ లెక్క. ఇది షడ్బలం కాదు, ఒకే గ్రంథం నుండి తీసుకున్నది కాదు. రాహు కేతువులు లెక్కించలేదు.',
    points: {
      exalted: 'ఉచ్ఛ', own: 'స్వక్షేత్రం', debilitated: 'నీచ', bhanga: 'నీచభంగం', combust: 'అస్తంగతం', digbala: 'దిగ్బలం', noDigbala: 'దిగ్బలం లేదు',
      goodHouse: 'కేంద్రం లేదా కోణం', dusthana: '6, 8, 12లో', yogakaraka: 'యోగకారకుడు', trikonaLord: '1, 5, 9 అధిపతి', dusthanaLord: '6, 8, 12 అధిపతి',
      navamsaStrong: 'నవాంశలో బలం', navamsaWeak: 'నవాంశలో నీచ', withBenefic: 'గురు/శుక్ర యుతి', withMalefic: 'పాప గ్రహ యుతి',
    } satisfies Record<Point, string>,
  },
};

export function PositiveGraha({ chart, lang }: { chart: Chart; lang: Lang }) {
  const t = TEXT[lang];
  const ranked = positivity(chart);
  const l = LABELS[lang];
  const why = (points: Point[]) => points.map((p) => t.points[p]).join(', ') || '–';
  const ruled = (planet: Graha) => RASI_LORDS.flatMap((lord, r) => (lord === planet ? [((r - chart.lagna.rasi + 12) % 12) + 1] : [])).sort((a, b) => a - b);

  const signed = (n: number) => (n > 0 ? `+${n}` : String(n));
  /** The points table as words, so that the rule can be checked against the chart. */
  const scale = (Object.keys(WEIGHT) as Point[]).sort((a, b) => WEIGHT[b] - WEIGHT[a]).map((p) => `${t.points[p]} ${signed(WEIGHT[p])}`).join(', ');
  const card = (title: string, r: (typeof ranked)[number], tone: 'good' | 'mixed') => {
    const [gives, suggestion] = NATURE[lang][r.planet];
    const side = (good: boolean) => r.points.filter((p) => WEIGHT[p] > 0 === good).map((p) => `${t.points[p]} (${signed(WEIGHT[p])})`);
    return (
      <section className="finding">
        <h3><span>{title}</span><b className={`badge ${tone}`}>{PLANETS[r.planet][lang]}</b></h3>
        <h4>{l.yours}</h4>
        <ul>
          <li className="has">{t.sits(r.house)}; {t.rules(ruled(r.planet).join(', '))}</li>
        </ul>
        {side(true).length > 0 && <><p><b>{t.strengths}</b></p><ul>{side(true).map((x) => <li key={x} className="has">{x}</li>)}</ul></>}
        {side(false).length > 0 && <><p><b>{t.weak}</b></p><ul>{side(false).map((x) => <li key={x} className="lacks">{x}</li>)}</ul></>}
        <p><b>{t.houses}</b></p>
        <ul>{[...new Set([r.house, ...ruled(r.planet)])].map((h) => <li key={h}>{h}. {BHAVAS[h - 1][lang][1]}</li>)}</ul>
        <p><b>{t.total}: {signed(r.score)}</b></p>
        <Rule lang={lang}>{tone === 'good' ? `${t.first} ${scale}.` : t.last}</Rule>
        <Rule lang={lang} label={l.result}>{`${PLANETS[r.planet][lang]} ${t.stands}: ${gives}. ${t.suggest}: ${suggestion}`}</Rule>
      </section>
    );
  };

  return (
    <Fold title={t.title} result={PLANETS[ranked[0].planet][lang]}>
      {card(t.title, ranked[0], 'good')}
      {card(t.weakest, ranked[ranked.length - 1], 'mixed')}
      <details>
        <summary>{t.ranking}</summary>
        <table>
          <tbody>
            {ranked.map((r) => (
              <tr key={r.planet}>
                <td><b>{PLANETS[r.planet][lang]}</b></td>
                <td>{why(r.points)}</td>
                <td className={r.score > 0 ? 'good' : r.score < 0 ? 'bad' : ''}>{r.score > 0 ? `+${r.score}` : r.score}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
      <p className="hint">{t.note}</p>
    </Fold>
  );
}
