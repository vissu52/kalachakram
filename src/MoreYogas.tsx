import type { Chart } from './engine/chart';
import { dhanaYogas, moonYoga, parivartanas, rajaYogas, sunYoga, vipareetaYogas, type Link } from './engine/moreYogas';
import { PLANETS, type Lang, type PlanetId } from './engine/names';
import { RASI_LORDS } from './engine/panchangaNames';
import { Finding, LABELS, type Tone } from './Finding';
import { Fold } from './Fold';

const TEXT = {
  en: {
    title: 'Other yogas', house: (n: number) => `house ${n}`,
    how: { together: 'in one rasi', aspect: 'aspecting each other', exchange: 'exchanging rasis' } satisfies Record<Link, string>,
    lords: (houses: string, names: string) => `Lords of ${houses}: ${names}`,
    notJoined: 'No pair of them shares a rasi, aspects each other or exchanges rasis.',
    lordIn: (house: number, name: string, at: number) => `Lord of ${house}, ${name}, is in house ${at}`,
    exchanged: (names: string, houses: string) => `${names} are in each other’s rasi (${houses})`,
    noExchange: 'No two grahas are in each other’s rasi.',
    beside: (from: string, step: number, names: string) => `${step === 2 ? '2nd' : '12th'} from ${from}: ${names}`,
    empty: (from: string, step: number) => `${step === 2 ? '2nd' : '12th'} from ${from}: no graha`,
    moon: 'Moon', sun: 'Sun', cancelled: 'Cancelled', cancel: 'A graha is in a kendra from the Moon or Lagna, so it is cancelled.',
    raja: ['Raja yoga', 'Lords of a kendra (1, 4, 7, 10) and a trikona (1, 5, 9) joined.', 'Position and success.'],
    dhana: ['Dhana yoga', 'Lords of the 2nd or 11th joined with each other or with lords of 1, 5, 9.', 'Wealth.'],
    vipareeta: ['Vipareeta Raja yoga', 'A lord of 6, 8 or 12 placed in 6, 8 or 12.', 'Gain after difficulty.'],
    exchange: ['Parivartana yoga', 'Two grahas in each other’s rasis.', 'It strengthens their link.'],
    kinds: { maha: 'Maha, good', khala: 'Khala, mixed', dainya: 'Dainya, difficult' },
    sunapha: ['Sunapha yoga', 'A graha in the 2nd from the Moon.', 'Self-earned wealth and good name.'],
    anapha: ['Anapha yoga', 'A graha in the 12th from the Moon.', 'Health, good conduct, comfort.'],
    durudhura: ['Durudhura yoga', 'Grahas on both sides of the Moon.', 'Wealth, vehicles, generosity.'],
    kemadruma: ['Kemadruma yoga', 'No graha on either side of the Moon. Cancelled by a graha in a kendra from the Moon or Lagna.', 'Ups and downs, loneliness.'],
    noSun: ['Vesi, Vasi, Ubhayachari yogas', 'A graha in the 2nd (Vesi), the 12th (Vasi) or both sides (Ubhayachari) of the Sun.', 'Steadiness, skill, standing.'],
    vesi: ['Vesi yoga', 'A graha in the 2nd from the Sun.', 'Steadiness and truthfulness.'],
    vasi: ['Vasi yoga', 'A graha in the 12th from the Sun.', 'Skill and generosity.'],
    ubhayachari: ['Ubhayachari yoga', 'Grahas on both sides of the Sun.', 'Eloquence and standing.'],
  },
  te: {
    title: 'ఇతర యోగాలు', house: (n: number) => `${n}వ భావం`,
    how: { together: 'ఒకే రాశిలో', aspect: 'పరస్పర దృష్టి', exchange: 'పరివర్తన' } satisfies Record<Link, string>,
    lords: (houses: string, names: string) => `${houses} భావాల అధిపతులు: ${names}`,
    notJoined: 'వీరిలో ఏ ఇద్దరికీ యుతి, పరస్పర దృష్టి, పరివర్తన లేదు.',
    lordIn: (house: number, name: string, at: number) => `${house}వ అధిపతి ${name} ${at}వ భావంలో ఉన్నాడు`,
    exchanged: (names: string, houses: string) => `${names} ఒకరి రాశిలో మరొకరు ఉన్నారు (${houses})`,
    noExchange: 'ఏ రెండు గ్రహాలూ రాశులు మార్చుకోలేదు.',
    beside: (from: string, step: number, names: string) => `${from} నుండి ${step}వ స్థానంలో: ${names}`,
    empty: (from: string, step: number) => `${from} నుండి ${step}వ స్థానంలో గ్రహం లేదు`,
    moon: 'చంద్రుడి', sun: 'సూర్యుడి', cancelled: 'భంగం', cancel: 'చంద్రుడు లేదా లగ్నం నుండి కేంద్రంలో గ్రహం ఉంది, కాబట్టి దోషం భంగమైంది.',
    raja: ['రాజ యోగం', 'కేంద్ర (1, 4, 7, 10), కోణ (1, 5, 9) అధిపతులకు సంబంధం ఉంటే ఏర్పడుతుంది.', 'పదవి, విజయం.'],
    dhana: ['ధన యోగం', '2, 11 అధిపతులకు పరస్పరం లేదా 1, 5, 9 అధిపతులతో సంబంధం ఉంటే ఏర్పడుతుంది.', 'ధన లాభం.'],
    vipareeta: ['విపరీత రాజయోగం', '6, 8, 12 అధిపతి 6, 8, 12లో ఉంటే ఏర్పడుతుంది.', 'కష్టం తర్వాత లాభం.'],
    exchange: ['పరివర్తన యోగం', 'రెండు గ్రహాలు ఒకరి రాశిలో మరొకరు ఉంటే ఏర్పడుతుంది.', 'వాటి బంధం బలపడుతుంది.'],
    kinds: { maha: 'మహా, శుభం', khala: 'ఖల, మధ్యమం', dainya: 'దైన్య, కష్టం' },
    sunapha: ['సునఫా యోగం', 'చంద్రుడి నుండి 2లో గ్రహం.', 'స్వయం సంపాదన, కీర్తి.'],
    anapha: ['అనఫా యోగం', 'చంద్రుడి నుండి 12లో గ్రహం.', 'ఆరోగ్యం, సదాచారం, సుఖం.'],
    durudhura: ['దురుధరా యోగం', 'చంద్రుడికి రెండు వైపులా గ్రహాలు.', 'ధనం, వాహనం, దాన గుణం.'],
    kemadruma: ['కేమద్రుమ యోగం', 'చంద్రుడికి రెండు వైపులా గ్రహం లేకపోవడం. చంద్రుడు లేదా లగ్నం నుండి కేంద్రంలో గ్రహం ఉంటే భంగం.', 'ఒడిదుడుకులు, ఒంటరితనం.'],
    noSun: ['వేశి, వాశి, ఉభయచరి యోగాలు', 'సూర్యుడి నుండి 2లో (వేశి), 12లో (వాశి), రెండు వైపులా (ఉభయచరి) గ్రహం.', 'స్థిరత్వం, నైపుణ్యం, గౌరవం.'],
    vesi: ['వేశి యోగం', 'సూర్యుడి నుండి 2లో గ్రహం.', 'స్థిరత్వం, సత్యం.'],
    vasi: ['వాశి యోగం', 'సూర్యుడి నుండి 12లో గ్రహం.', 'నైపుణ్యం, ఉదారత.'],
    ubhayachari: ['ఉభయచరి యోగం', 'సూర్యుడికి రెండు వైపులా గ్రహాలు.', 'వాక్చాతుర్యం, గౌరవం.'],
  },
};

export function MoreYogas({ chart, lang }: { chart: Chart; lang: Lang }) {
  const t = TEXT[lang];
  const l = LABELS[lang];
  const name = (id: PlanetId) => PLANETS[id][lang];
  const names = (ids: PlanetId[]) => ids.map(name).join(', ');
  const houseOf = (rasi: number) => ((rasi - chart.lagna.rasi + 12) % 12) + 1;
  const lordOf = (house: number) => RASI_LORDS[(chart.lagna.rasi + house - 1) % 12];
  const lords = (houses: number[]) => t.lords(houses.join(', '), names([...new Set(houses.map(lordOf))]));
  /** The houses among `houses` that a graha rules, to show why a pair counts. */
  const rules = (id: PlanetId, houses: number[]) => houses.filter((h) => lordOf(h) === id).join(', ');

  const joined = (title: string[], found: ReturnType<typeof rajaYogas>, first: number[], second: number[]) => {
    const all = [...new Set([...first, ...second])].sort((a, b) => a - b);
    const who = (id: PlanetId) => `${name(id)} (${rules(id, all)})`;
    return {
      title,
      there: found.map((y) => `${who(y.pair[0])} + ${who(y.pair[1])}: ${t.how[y.how]}, ${t.house(houseOf(chart.planets[y.pair[0]].rasi))}`),
      missing: found.length ? [] : [lords(first), lords(second), t.notJoined],
      present: found.length > 0,
    };
  };

  const vipareeta = vipareetaYogas(chart);
  const exchanged = parivartanas(chart);
  const moon = moonYoga(chart);
  const sun = sunYoga(chart);
  const beside = (from: 'moon' | 'sun', grahas: PlanetId[]) => {
    const at = (step: number) => grahas.filter((id) => (chart.planets[id].rasi - chart.planets[from].rasi + 12) % 12 === step - 1);
    const lines = [2, 12].map((step) => (at(step).length ? { has: t.beside(t[from], step, names(at(step))) } : { lacks: t.empty(t[from], step) }));
    return { there: lines.flatMap((x) => (x.has ? [x.has] : [])), missing: lines.flatMap((x) => (x.lacks ? [x.lacks] : [])) };
  };
  const kemadruma = moon.kind === 'kemadruma';

  const all: { title: string[]; there: string[]; missing: string[]; present: boolean; status?: string; tone?: Tone }[] = [
    joined(t.raja, rajaYogas(chart), [1, 4, 7, 10], [1, 5, 9]),
    joined(t.dhana, dhanaYogas(chart), [2, 11], [1, 2, 5, 9, 11]),
    {
      title: t.vipareeta, present: vipareeta.length > 0,
      there: vipareeta.map((v) => t.lordIn(v.from, name(v.lord), v.house)),
      missing: ([6, 8, 12] as const).filter((h) => !vipareeta.some((v) => v.from === h)).map((h) => t.lordIn(h, name(lordOf(h)), houseOf(chart.planets[lordOf(h)].rasi))),
    },
    {
      title: t.exchange, present: exchanged.length > 0,
      there: exchanged.map((p) => `${t.exchanged(p.pair.map(name).join(', '), p.houses.map(t.house).join(', '))}: ${t.kinds[p.kind]}`),
      missing: exchanged.length ? [] : [t.noExchange],
    },
    {
      title: t[moon.kind], present: true, ...beside('moon', moon.grahas),
      // Kemadruma is an unwelcome yoga, so it is coloured the other way.
      ...(kemadruma ? (moon.cancelled ? { status: t.cancelled, tone: 'mixed' as Tone, there: [t.cancel] } : { tone: 'bad' as Tone }) : {}),
    },
    { title: sun ? t[sun.kind] : t.noSun, present: !!sun, ...beside('sun', sun?.grahas ?? []) },
  ];
  // Those that are there come first.
  const sorted = [...all].sort((a, b) => Number(b.present) - Number(a.present));

  return (
    <Fold title={t.title} result={String(all.filter((y) => y.present).length)}>
      {sorted.map((y) => (
        <Finding
          key={y.title[0]} lang={lang} name={y.title[0]} status={y.status ?? (y.present ? l.yes : l.no)} tone={y.tone ?? (y.present ? 'good' : 'off')}
          there={y.there} missing={y.missing} rule={y.title[1]} result={y.present ? y.title[2] : undefined}
        />
      ))}
    </Fold>
  );
}
