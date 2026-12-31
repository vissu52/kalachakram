import type { Chart } from './engine/chart';
import { PLANETS, type Lang } from './engine/names';
import { RASI_LORDS } from './engine/panchangaNames';
import { positivity, type Point } from './engine/positivity';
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

const TEXT = {
  en: {
    title: 'Most positive graha', score: 'Score', why: 'Why', gives: 'Supports', houses: 'Acts through', suggest: 'Suggestion',
    weakest: 'Needs care', care: 'May need more effort in', ranking: 'All grahas, most positive first',
    note: 'A simple score from placement, dignity, lordship and company, to compare the grahas of this chart. It is not Shadbala and not from a single book. Rahu and Ketu are left out.',
    points: {
      exalted: 'exalted', own: 'own rasi', debilitated: 'debilitated', bhanga: 'neecha bhanga', combust: 'combust', digbala: 'digbalam', noDigbala: 'no digbalam',
      goodHouse: 'kendra or trikona', dusthana: 'in 6, 8 or 12', yogakaraka: 'yogakaraka', trikonaLord: 'lord of 1, 5 or 9', dusthanaLord: 'lord of 6, 8 or 12',
      navamsaStrong: 'strong in Navamsa', navamsaWeak: 'debilitated in Navamsa', withBenefic: 'with Guru or Shukra', withMalefic: 'with a harsh graha',
    } satisfies Record<Point, string>,
  },
  te: {
    title: 'అత్యంత అనుకూల గ్రహం', score: 'బిందువులు', why: 'కారణాలు', gives: 'అనుకూలించే విషయాలు', houses: 'ఫలితం ఇచ్చే భావాలు', suggest: 'సూచన',
    weakest: 'శ్రద్ధ అవసరమైన గ్రహం', care: 'ఎక్కువ ప్రయత్నం అవసరమయ్యే విషయాలు', ranking: 'అన్ని గ్రహాలు, అనుకూలత క్రమంలో',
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
  const why = (points: Point[]) => points.map((p) => t.points[p]).join(', ') || '–';
  /** The house a graha sits in and those it rules. */
  const houses = (planet: Graha, sits: number) => {
    const ruled = RASI_LORDS.flatMap((lord, r) => (lord === planet ? [((r - chart.lagna.rasi + 12) % 12) + 1] : []));
    return [...new Set([sits, ...ruled])].map((h) => `${h}. ${BHAVAS[h - 1][lang][1]}`);
  };

  const card = (title: string, r: (typeof ranked)[number], supports: string) => {
    const [gives, suggestion] = NATURE[lang][r.planet];
    return (
      <section className="effect">
        <h3>{title}: {PLANETS[r.planet][lang]}</h3>
        <p><b>{t.why}</b>: {why(r.points)}</p>
        <p><b>{supports}</b>: {gives}</p>
        <p><b>{t.houses}</b>:</p>
        <ul>{houses(r.planet, r.house).map((line) => <li key={line}>{line}</li>)}</ul>
        <p><b>{t.suggest}</b>: {suggestion}</p>
      </section>
    );
  };

  return (
    <>
      <h2>{t.title}</h2>
      {card(t.title, ranked[0], t.gives)}
      {card(t.weakest, ranked[ranked.length - 1], t.care)}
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
    </>
  );
}
