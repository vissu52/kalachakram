import type { Chart } from './engine/chart';
import { chartHighlights, doshaYoga, gandantaGrahas, neechaBhanga } from './engine/highlights';
import { PLANETS, type Lang, RASIS, type PlanetId } from './engine/names';

const TEXT = {
  en: {
    title: 'Chart highlights', lagnaLord: 'Lagna lord', yogakaraka: 'Yogakaraka', trikona: 'Trikona lords (1, 5, 9)',
    dusthana: 'Dusthana lords (6, 8, 12)', maraka: 'Maraka lords (2, 7)', badhaka: 'Badhaka lord', house: (n: number) => `house ${n}`,
    atmakaraka: 'Atmakaraka', exalted: 'Exalted', debilitated: 'Debilitated', own: 'In own Rasi', combust: 'Combust',
    retrograde: 'Retrograde', vargottama: 'Vargottama', lagna: 'Lagna', none: 'None',
    doshas: 'Dosha and yoga', kuja: 'Kuja dosha', from: { lagna: 'From Lagna', moon: 'From Moon', venus: 'From Venus' },
    yes: 'Present', no: 'Not present', marsIn: (n: number) => `Mars in house ${n}`, gajakesari: 'Gajakesari yoga', weak: 'Present, but Jupiter is weak',
    gandanta: 'Gandanta', noGandanta: 'No graha or Lagna is in Gandanta.', sandhi: 'from the junction',
    gandantaNote: 'Within one padam (3°20′) either side of the junctions Karka–Simha, Vrischika–Dhanu and Meena–Mesha. The closer to the junction, the stronger it is held to be.',
    bhanga: 'Neecha Bhanga Raja Yoga', noNeecha: 'No graha is debilitated.',
    rules: {
      signLord: (g: string) => `${g}, lord of the debilitation Rasi, is in a kendra from Lagna or Moon`,
      exaltLord: (g: string) => `${g}, lord of the exaltation Rasi, is in a kendra from Lagna or Moon`,
      exaltedThere: (g: string) => `${g}, exalted in that Rasi, is in a kendra from Lagna or Moon`,
      aspect: (g: string) => `${g}, lord of the Rasi, joins or aspects it`,
      navamsa: (g: string) => `${g} is exalted in Navamsa`,
    },
    bhangaNote: 'Shown as present when at least one condition is met. Many astrologers look for two or more, and judge the strength of the grahas too.',
    kujaNote: 'Kuja dosha is checked for houses 1, 2, 4, 7, 8 and 12. Cancellation rules are not applied, so “Present” alone does not settle the matter.',
    note: 'Houses are counted by whole signs from the Lagna. Atmakaraka uses the seven-graha scheme. Traditions differ on some of these rules.',
  },
  te: {
    title: 'జాతక విశేషాలు', lagnaLord: 'లగ్నాధిపతి', yogakaraka: 'యోగకారకుడు', trikona: 'కోణాధిపతులు (1, 5, 9)',
    dusthana: 'దుస్థానాధిపతులు (6, 8, 12)', maraka: 'మారకాధిపతులు (2, 7)', badhaka: 'బాధకాధిపతి', house: (n: number) => `${n}వ భావం`,
    atmakaraka: 'ఆత్మకారకుడు', exalted: 'ఉచ్ఛ', debilitated: 'నీచ', own: 'స్వక్షేత్రం', combust: 'అస్తంగతం',
    retrograde: 'వక్రం', vargottama: 'వర్గోత్తమం', lagna: 'లగ్నం', none: 'లేదు',
    doshas: 'దోషం, యోగం', kuja: 'కుజ దోషం', from: { lagna: 'లగ్నం నుండి', moon: 'చంద్రుడి నుండి', venus: 'శుక్రుడి నుండి' },
    yes: 'ఉంది', no: 'లేదు', marsIn: (n: number) => `${n}వ భావంలో కుజుడు`, gajakesari: 'గజకేసరి యోగం', weak: 'ఉంది, కానీ గురుడు బలహీనుడు',
    gandanta: 'గండాంతం', noGandanta: 'ఏ గ్రహమూ, లగ్నమూ గండాంతంలో లేవు.', sandhi: 'సంధి నుండి',
    gandantaNote: 'కర్కాటకం–సింహం, వృశ్చికం–ధనుస్సు, మీనం–మేషం సంధులకు రెండు వైపులా ఒక పాదం (3°20′) లోపు. సంధికి ఎంత దగ్గరైతే అంత బలంగా భావిస్తారు.',
    bhanga: 'నీచభంగ రాజయోగం', noNeecha: 'ఏ గ్రహమూ నీచలో లేదు.',
    rules: {
      signLord: (g: string) => `నీచ రాశ్యాధిపతి ${g} లగ్నం లేదా చంద్రుడి నుండి కేంద్రంలో ఉన్నాడు`,
      exaltLord: (g: string) => `ఉచ్ఛ రాశ్యాధిపతి ${g} లగ్నం లేదా చంద్రుడి నుండి కేంద్రంలో ఉన్నాడు`,
      exaltedThere: (g: string) => `ఆ రాశిలో ఉచ్ఛ పొందే ${g} లగ్నం లేదా చంద్రుడి నుండి కేంద్రంలో ఉన్నాడు`,
      aspect: (g: string) => `రాశ్యాధిపతి ${g} యొక్క యుతి లేదా దృష్టి ఉంది`,
      navamsa: (g: string) => `${g} నవాంశలో ఉచ్ఛలో ఉన్నాడు`,
    },
    bhangaNote: 'కనీసం ఒక నియమం సరిపోతే “ఉంది” అని చూపబడుతుంది. చాలామంది జ్యోతిష్యులు రెండు లేదా అంతకంటే ఎక్కువ నియమాలు, గ్రహ బలం కూడా చూస్తారు.',
    kujaNote: '1, 2, 4, 7, 8, 12 భావాలలో కుజ దోషం చూడబడింది. పరిహార (భంగ) నియమాలు వర్తింపజేయలేదు, కాబట్టి “ఉంది” అన్నంత మాత్రాన తుది నిర్ణయం కాదు.',
    note: 'భావాలు లగ్నం నుండి రాశి ప్రకారం లెక్కించబడ్డాయి. ఆత్మకారకుడు సప్త గ్రహ పద్ధతిలో. కొన్ని నియమాలలో సంప్రదాయ భేదాలు ఉన్నాయి.',
  },
};

export function Highlights({ chart, lang }: { chart: Chart; lang: Lang }) {
  const t = TEXT[lang];
  const h = chartHighlights(chart);
  const d = doshaYoga(chart);
  const bhanga = neechaBhanga(chart);
  const gandanta = gandantaGrahas(chart);
  const degrees = (x: number) => `${Math.floor(x)}° ${String(Math.floor((x % 1) * 60)).padStart(2, '0')}′`;
  const names = (ids: (PlanetId | 'lagna')[]) => ids.map((id) => (id === 'lagna' ? t.lagna : PLANETS[id][lang])).join(', ') || t.none;

  const items: [string, string][] = [
    [t.lagnaLord, names([h.lagnaLord])],
    [t.yogakaraka, names(h.yogakaraka)],
    [t.trikona, names(h.trikonaLords)],
    [t.dusthana, names(h.dusthanaLords)],
    [t.maraka, names(h.marakaLords)],
    [t.badhaka, `${names([h.badhakaLord])} (${t.house(h.badhakaHouse)})`],
    [t.atmakaraka, names([h.atmakaraka])],
    [t.exalted, names(h.exalted)],
    [t.debilitated, names(h.debilitated)],
    [t.own, names(h.ownSign)],
    [t.combust, names(h.combust)],
    [t.retrograde, names(h.retrograde)],
    [t.vargottama, names(h.vargottama)],
  ];

  return (
    <>
      <h2>{t.title}</h2>
      <dl className="details">
        {items.map(([label, value]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      <p className="hint">{t.note}</p>

      <h2>{t.doshas}</h2>
      <dl className="details">
        {(['lagna', 'moon', 'venus'] as const).map((from) => (
          <div key={from}>
            <dt>{t.kuja} · {t.from[from]}</dt>
            <dd>{d.kuja[from].dosha ? t.yes : t.no}<br /><small>{t.marsIn(d.kuja[from].house)}</small></dd>
          </div>
        ))}
        <div>
          <dt>{t.gajakesari}</dt>
          <dd>{d.gajakesari.weak ? t.weak : d.gajakesari.present ? t.yes : t.no}</dd>
        </div>
      </dl>
      <p className="hint">{t.kujaNote}</p>

      <h2>{t.gandanta}</h2>
      {gandanta.length === 0 && <p>{t.noGandanta}</p>}
      {gandanta.map((g) => (
        <p key={g.id} className="current">
          <b className="bad">{g.id === 'lagna' ? t.lagna : PLANETS[g.id][lang]}</b> · {RASIS[g.rasi][lang].split(' ')[0]} · {degrees(g.apart)} {t.sandhi}
        </p>
      ))}
      <p className="hint">{t.gandantaNote}</p>

      <h2>{t.bhanga}</h2>
      {bhanga.length === 0 && <p>{t.noNeecha}</p>}
      {bhanga.map(({ planet, met }) => (
        <div key={planet} className="current">
          <b>{PLANETS[planet][lang]} ({t.debilitated}): {met.length ? t.yes : t.no}</b>
          {met.length > 0 && <ul>{met.map((m) => <li key={m.rule}>{t.rules[m.rule](PLANETS[m.by][lang])}</li>)}</ul>}
        </div>
      ))}
      {bhanga.length > 0 && <p className="hint">{t.bhangaNote}</p>}
    </>
  );
}
