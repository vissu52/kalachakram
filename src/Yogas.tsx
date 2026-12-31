import type { Chart } from './engine/chart';
import { combustion, doshaYoga, neechaBhanga } from './engine/highlights';
import { PLANETS, RASIS, type Lang } from './engine/names';
import { digbala, mahapurusha, yutis } from './engine/yogas';
import { YUTI } from './yutiTexts';
import { PositiveGraha } from './PositiveGraha';

const TEXT = {
  en: {
    dig: 'Digbalam (directional strength)', graha: 'Graha', best: 'Strong in', sits: 'Is in', result: 'Result', house: (n: number) => `house ${n}`,
    viaMoon: 'from the Moon', weak: 'combust, so weaker', mahaNone: 'None of the five applies to this chart.',
    strength: { full: 'Has Digbalam', none: 'No Digbalam (opposite house)', partial: 'Partial' },
    digNone: 'No graha has full Digbalam.',
    maha: 'Pancha Mahapurusha yogas',
    gaja: 'Gajakesari yoga', gajaNote: 'Jupiter in a kendra (1, 4, 7, 10) from the Moon.', yes: 'Present', no: 'Not present', gajaWeak: 'Present, but Jupiter is weak',
    bhanga: 'Neecha Bhanga Raja Yoga', bhangaNote: 'A debilitated graha whose debilitation is cancelled. Two or more conditions make it stronger.',
    bhangaNone: 'Not present.', met: (n: number) => `${n} condition${n > 1 ? 's' : ''} met`,
    yogas: {
      ruchaka: ['Ruchaka (Mars)', 'Courage, command, physical strength.'],
      bhadra: ['Bhadra (Mercury)', 'Intelligence, speech, skill in trade.'],
      hamsa: ['Hamsa (Jupiter)', 'Wisdom, good conduct, respect.'],
      malavya: ['Malavya (Venus)', 'Comfort, charm, art and vehicles.'],
      sasa: ['Sasa (Saturn)', 'Authority over people, endurance, position.'],
    },
    mahaNote: 'Kuja, Budha, Guru, Shukra or Shani in its own or exaltation Rasi, in a kendra (1, 4, 7, 10), gives a great-person yoga.',
    yuti: 'Graha Yuti (grahas together)', noYuti: 'No two grahas are in the same Rasi.', suggestion: 'General readings by pair. The house, Rasi, strength and dasa change the result; they are not predictions.',
    asta: 'Asthangatva (combust) grahas', noAsta: 'No graha is combust.', apart: 'From Sun', limit: 'Limit',
    budha: 'About Budha: Mercury is never more than about 28° from the Sun, so it is often combust. Many astrologers do not treat this as a dosha, and Sun with Mercury is read as Budhaditya yoga. Judge it with the rest of the chart.',
  },
  te: {
    dig: 'దిగ్బలం ఉన్న గ్రహాలు', graha: 'గ్రహం', best: 'దిగ్బల స్థానం', sits: 'ఉన్న స్థానం', result: 'ఫలితం', house: (n: number) => `${n}వ భావం`,
    viaMoon: 'చంద్రుడి నుండి', weak: 'అస్తంగతం, కాబట్టి బలహీనం', mahaNone: 'ఈ జాతకంలో ఐదింటిలో ఏదీ లేదు.',
    strength: { full: 'దిగ్బలం ఉంది', none: 'దిగ్బలం లేదు (సప్తమ స్థానం)', partial: 'పాక్షికం' },
    digNone: 'ఏ గ్రహానికీ పూర్తి దిగ్బలం లేదు.',
    maha: 'పంచ మహాపురుష యోగాలు',
    gaja: 'గజకేసరి యోగం', gajaNote: 'చంద్రుడి నుండి కేంద్రంలో (1, 4, 7, 10) గురుడు ఉండటం.', yes: 'ఉంది', no: 'లేదు', gajaWeak: 'ఉంది, కానీ గురుడు బలహీనుడు',
    bhanga: 'నీచభంగ రాజయోగం', bhangaNote: 'నీచలో ఉన్న గ్రహానికి నీచ దోషం రద్దు కావడం. రెండు లేదా ఎక్కువ నియమాలు సరిపోతే బలం.',
    bhangaNone: 'లేదు.', met: (n: number) => `${n} నియమాలు సరిపోయాయి`,
    yogas: {
      ruchaka: ['రుచక యోగం (కుజుడు)', 'ధైర్యం, నాయకత్వం, శరీర బలం.'],
      bhadra: ['భద్ర యోగం (బుధుడు)', 'తెలివి, వాక్చాతుర్యం, వ్యాపార నేర్పు.'],
      hamsa: ['హంస యోగం (గురుడు)', 'జ్ఞానం, సదాచారం, గౌరవం.'],
      malavya: ['మాలవ్య యోగం (శుక్రుడు)', 'సుఖం, ఆకర్షణ, కళలు, వాహన యోగం.'],
      sasa: ['శశ యోగం (శని)', 'జనాలపై అధికారం, సహనం, పదవి.'],
    },
    mahaNote: 'కుజ, బుధ, గురు, శుక్ర, శనులలో ఎవరైనా స్వక్షేత్రం లేదా ఉచ్ఛలో ఉండి కేంద్రంలో (1, 4, 7, 10) ఉంటే ఏర్పడే యోగం.',
    yuti: 'గ్రహ యుతి (కలిసి ఉన్న గ్రహాలు)', noYuti: 'ఏ రెండు గ్రహాలూ ఒకే రాశిలో లేవు.', suggestion: 'జంటల వారీగా సాధారణ సూచనలు. భావం, రాశి, గ్రహ బలం, దశ బట్టి ఫలితం మారుతుంది; ఇవి కచ్చితమైన జోస్యం కాదు.',
    asta: 'అస్తంగత్వ గ్రహాలు', noAsta: 'ఏ గ్రహమూ అస్తంగతం కాలేదు.', apart: 'సూర్యుడి నుండి', limit: 'పరిమితి',
    budha: 'బుధుడి గురించి గమనిక: బుధుడు సూర్యుడికి సుమారు 28° లోపే ఉంటాడు, కాబట్టి తరచూ అస్తంగతుడవుతాడు. చాలామంది దీనిని దోషంగా పరిగణించరు; రవి బుధ కలయికను బుధాదిత్య యోగంగా చూస్తారు. మొత్తం జాతకంతో కలిపి చూడండి.',
  },
};

export function Yogas({ chart, lang }: { chart: Chart; lang: Lang }) {
  const t = TEXT[lang];
  const dig = digbala(chart);
  const full = dig.filter((d) => d.strength === 'full').map((d) => PLANETS[d.planet][lang]);
  const applicable = mahapurusha(chart).filter((m) => m.fromLagna || m.fromMoon);
  const gaja = doshaYoga(chart).gajakesari;
  const bhanga = neechaBhanga(chart).filter((b) => b.met.length > 0);
  const together = yutis(chart);
  const combust = combustion(chart);
  const rasiName = (rasi: number) => RASIS[rasi][lang].split(' ')[0];

  return (
    <>
      <PositiveGraha chart={chart} lang={lang} />

      <h2>{t.dig}</h2>
      <p className="current">{full.length ? <b>{full.join(', ')}</b> : t.digNone}</p>
      <table>
        <thead><tr><th>{t.graha}</th><th>{t.best}</th><th>{t.sits}</th><th>{t.result}</th></tr></thead>
        <tbody>
          {dig.map((d) => (
            <tr key={d.planet}>
              <td>{PLANETS[d.planet][lang]}</td>
              <td>{t.house(d.best)}</td>
              <td>{t.house(d.house)}</td>
              <td className={d.strength === 'full' ? 'good' : d.strength === 'none' ? 'bad' : ''}>{t.strength[d.strength]}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <h2>{t.maha}</h2>
      <p>{t.mahaNote}</p>
      {applicable.length === 0 && <p className="current">{t.mahaNone}</p>}
      {applicable.map((m) => {
        const [name, gives] = t.yogas[m.yoga];
        return (
          <section key={m.yoga} className="effect">
            <h3>{name}</h3>
            <p>{PLANETS[m.planet][lang]} · {rasiName(m.rasi)} · {m.fromLagna ? t.house(m.house) : t.viaMoon}{combust.some((c) => c.planet === m.planet) && ` · ${t.weak}`}</p>
            <p>{gives}</p>
          </section>
        );
      })}

      <h2>{t.gaja}</h2>
      <p>{t.gajaNote}</p>
      <p className="current"><b>{gaja.weak ? t.gajaWeak : gaja.present ? t.yes : t.no}</b></p>

      <h2>{t.bhanga}</h2>
      <p>{t.bhangaNote}</p>
      <p className="current">{bhanga.length ? bhanga.map((b) => <b key={b.planet}>{PLANETS[b.planet][lang]} · {t.met(b.met.length)}<br /></b>) : t.bhangaNone}</p>

      <h2>{t.yuti}</h2>
      {together.length === 0 && <p>{t.noYuti}</p>}
      {together.map((y) => (
        <section key={y.rasi} className="effect">
          <h3>{t.house(y.house)} · {RASIS[y.rasi][lang].split(' ')[0]}: {y.grahas.map((id) => PLANETS[id][lang]).join(', ')}</h3>
          {y.pairs.map(([a, b]) => (
            <p key={`${a}-${b}`}><b>{PLANETS[a][lang]} + {PLANETS[b][lang]}</b>: {YUTI[`${a}-${b}`]?.[lang]}</p>
          ))}
        </section>
      ))}
      {together.length > 0 && <p className="hint">{t.suggestion}</p>}

      <h2>{t.asta}</h2>
      {combust.length === 0 ? <p>{t.noAsta}</p> : (
        <table>
          <thead><tr><th>{t.graha}</th><th>{t.apart}</th><th>{t.limit}</th></tr></thead>
          <tbody>
            {combust.map((c) => (
              <tr key={c.planet}>
                <td className="bad">{PLANETS[c.planet][lang]}{c.planet === 'mercury' ? ' *' : ''}</td>
                <td>{c.apart.toFixed(1)}°</td>
                <td>{c.limit}°</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      <p className="hint">* {t.budha}</p>
    </>
  );
}
