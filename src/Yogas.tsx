import type { Chart } from './engine/chart';
import { combustion, doshaYoga, neechaBhanga, type BhangaRule } from './engine/highlights';
import { PLANETS, RASIS, type Lang, type PlanetId } from './engine/names';
import { exaltation } from './engine/strength';
import { RASI_LORDS } from './engine/panchangaNames';
import { digbala, mahapurusha, yutis } from './engine/yogas';
import { Finding, LABELS, Rule } from './Finding';
import { Fold } from './Fold';
import { MoreYogas } from './MoreYogas';
import { PositiveGraha } from './PositiveGraha';
import { YUTI } from './yutiTexts';

const TEXT = {
  en: {
    dig: 'Digbalam (directional strength)', graha: 'Graha', best: 'Needed (rule)', sits: 'In your chart', house: (n: number) => `house ${n}`,
    strength: { full: 'Present', none: 'Opposite', partial: 'Not present' },
    digRule: 'Guru and Budha are strong in house 1, Chandra and Shukra in 4, Shani in 7, Surya and Kuja in 10.',
    maha: 'Pancha Mahapurusha yogas',
    mahaRule: 'Kuja, Budha, Guru, Shukra or Shani in its own or exaltation Rasi, in a kendra (1, 4, 7, 10) from the Lagna or Moon.',
    yogas: {
      ruchaka: ['Ruchaka (Kuja)', 'Courage, command, physical strength.'],
      bhadra: ['Bhadra (Budha)', 'Intelligence, speech, skill in trade.'],
      hamsa: ['Hamsa (Guru)', 'Wisdom, good conduct, respect.'],
      malavya: ['Malavya (Shukra)', 'Comfort, charm, art and vehicles.'],
      sasa: ['Sasa (Shani)', 'Authority over people, endurance, position.'],
    },
    at: (g: string, r: string, h: number) => `${g} is in ${r}, house ${h}`,
    strong: (r: string) => `${r} is its own or exaltation Rasi`, notStrong: (r: string) => `${r} is neither its own nor exaltation Rasi`,
    kendra: 'In a kendra from the Lagna or Moon', notKendra: 'Not in a kendra from the Lagna or Moon', weak: 'It is combust, so the yoga is weaker',
    gaja: 'Gajakesari yoga', gajaRule: 'Jupiter in a kendra (1, 4, 7, 10) from the Moon.', gajaGives: 'Good sense and respect.',
    fromMoon: (h: number) => `Guru is in the ${h}th place from the Moon`, weakGuru: 'Guru is debilitated or combust, so the yoga is weak', gajaWeak: 'Present, weak',
    bhanga: 'Neecha Bhanga Raja Yoga', bhangaRule: 'A debilitated graha whose debilitation is cancelled by any condition below. Two or more make it stronger.', bhangaGives: 'Rise after early difficulty.',
    noNeecha: 'No graha is debilitated', neecha: (g: string) => `${g} is debilitated`,
    rules: {
      signLord: 'Lord of the debilitation Rasi in a kendra', exaltLord: 'Lord of the exaltation Rasi in a kendra',
      exaltedThere: 'Graha exalted in that Rasi in a kendra', aspect: 'Lord of the Rasi joins or aspects it', navamsa: 'Exalted in Navamsa',
    } satisfies Record<BhangaRule, string>,
    yuti: 'Graha Yuti (grahas together)', noYuti: 'No two grahas are in the same Rasi.', reading: 'General reading',
    yutiRule: 'Readings are general for each pair. House, Rasi, strength and dasa change the result.',
    asta: 'Asthangatva (combust) grahas', noAsta: 'No graha is combust.', apart: 'From Sun', limit: 'Limit (rule)',
    budha: 'A graha too near the Sun is combust. Budha is never more than about 28° from the Sun, so it is often combust; many astrologers do not treat this as a dosha.',
  },
  te: {
    dig: 'దిగ్బలం ఉన్న గ్రహాలు', graha: 'గ్రహం', best: 'కావలసినది (నియమం)', sits: 'మీ జాతకంలో', house: (n: number) => `${n}వ భావం`,
    strength: { full: 'ఉంది', none: 'వ్యతిరేకం', partial: 'లేదు' },
    digRule: 'గురు, బుధులకు 1వ భావం; చంద్ర, శుక్రులకు 4; శనికి 7; సూర్య, కుజులకు 10వ భావంలో దిగ్బలం.',
    maha: 'పంచ మహాపురుష యోగాలు',
    mahaRule: 'కుజ, బుధ, గురు, శుక్ర, శనులు స్వక్షేత్రం లేదా ఉచ్ఛలో ఉండి, లగ్నం లేదా చంద్రుడి నుండి కేంద్రంలో (1, 4, 7, 10) ఉంటే ఏర్పడుతుంది.',
    yogas: {
      ruchaka: ['రుచక యోగం (కుజుడు)', 'ధైర్యం, నాయకత్వం, శరీర బలం.'],
      bhadra: ['భద్ర యోగం (బుధుడు)', 'తెలివి, వాక్చాతుర్యం, వ్యాపార నేర్పు.'],
      hamsa: ['హంస యోగం (గురుడు)', 'జ్ఞానం, సదాచారం, గౌరవం.'],
      malavya: ['మాలవ్య యోగం (శుక్రుడు)', 'సుఖం, ఆకర్షణ, కళలు, వాహన యోగం.'],
      sasa: ['శశ యోగం (శని)', 'జనాలపై అధికారం, సహనం, పదవి.'],
    },
    at: (g: string, r: string, h: number) => `${g} ${r} రాశిలో, ${h}వ భావంలో ఉన్నాడు`,
    strong: (r: string) => `${r} స్వక్షేత్రం లేదా ఉచ్ఛ రాశి`, notStrong: (r: string) => `${r} స్వక్షేత్రం, ఉచ్ఛ రెండూ కాదు`,
    kendra: 'లగ్నం లేదా చంద్రుడి నుండి కేంద్రంలో ఉన్నాడు', notKendra: 'లగ్నం, చంద్రుడి నుండి కేంద్రంలో లేడు', weak: 'అస్తంగతుడు, కాబట్టి యోగం బలహీనం',
    gaja: 'గజకేసరి యోగం', gajaRule: 'చంద్రుడి నుండి కేంద్రంలో (1, 4, 7, 10) గురుడు ఉంటే ఏర్పడుతుంది.', gajaGives: 'మంచి బుద్ధి, గౌరవం.',
    fromMoon: (h: number) => `గురుడు చంద్రుడి నుండి ${h}వ స్థానంలో ఉన్నాడు`, weakGuru: 'గురుడు నీచ లేదా అస్తంగతం, కాబట్టి యోగం బలహీనం', gajaWeak: 'ఉంది, బలహీనం',
    bhanga: 'నీచభంగ రాజయోగం', bhangaRule: 'నీచలో ఉన్న గ్రహానికి కింది నియమాలలో ఏదైనా సరిపోతే నీచ భంగం. రెండు లేదా ఎక్కువ సరిపోతే బలం.', bhangaGives: 'మొదట కష్టం, తర్వాత ఉన్నతి.',
    noNeecha: 'ఏ గ్రహమూ నీచలో లేదు', neecha: (g: string) => `${g} నీచలో ఉన్నాడు`,
    rules: {
      signLord: 'నీచ రాశ్యాధిపతి కేంద్రంలో ఉండటం', exaltLord: 'ఉచ్ఛ రాశ్యాధిపతి కేంద్రంలో ఉండటం',
      exaltedThere: 'ఆ రాశిలో ఉచ్ఛ పొందే గ్రహం కేంద్రంలో ఉండటం', aspect: 'రాశ్యాధిపతి యుతి లేదా దృష్టి', navamsa: 'నవాంశలో ఉచ్ఛ',
    } satisfies Record<BhangaRule, string>,
    yuti: 'గ్రహ యుతి (కలిసి ఉన్న గ్రహాలు)', noYuti: 'ఏ రెండు గ్రహాలూ ఒకే రాశిలో లేవు.', reading: 'సాధారణ ఫలితం',
    yutiRule: 'ఫలితాలు ప్రతి జంటకు సాధారణంగా చెప్పేవి. భావం, రాశి, గ్రహ బలం, దశ బట్టి మారుతాయి.',
    asta: 'అస్తంగత్వ గ్రహాలు', noAsta: 'ఏ గ్రహమూ అస్తంగతం కాలేదు.', apart: 'సూర్యుడి నుండి', limit: 'పరిమితి (నియమం)',
    budha: 'సూర్యుడికి చాలా దగ్గరగా ఉన్న గ్రహం అస్తంగతం. బుధుడు సూర్యుడికి సుమారు 28° లోపే ఉంటాడు కాబట్టి తరచూ అస్తంగతుడవుతాడు; చాలామంది దీనిని దోషంగా పరిగణించరు.',
  },
};

export function Yogas({ chart, lang }: { chart: Chart; lang: Lang }) {
  const t = TEXT[lang];
  const l = LABELS[lang];
  const dig = digbala(chart);
  const full = dig.filter((d) => d.strength === 'full').map((d) => PLANETS[d.planet][lang]);
  const maha = mahapurusha(chart);
  const formed = maha.filter((m) => m.fromLagna || m.fromMoon);
  const gaja = doshaYoga(chart).gajakesari;
  const neecha = neechaBhanga(chart);
  const cancelled = neecha.some((b) => b.met.length > 0);
  const together = yutis(chart);
  const combust = combustion(chart);
  const isCombust = (id: PlanetId) => combust.some((c) => c.planet === id);
  const rasiName = (rasi: number) => RASIS[rasi][lang].split(' ')[0];
  const houseFromMoon = ((chart.planets.jupiter.rasi - chart.planets.moon.rasi + 12) % 12) + 1;

  return (
    <>
      <PositiveGraha chart={chart} lang={lang} />

      <Fold title={t.dig} result={full.join(', ') || l.no}>
        <table>
          <thead><tr><th>{t.graha}</th><th>{t.best}</th><th>{t.sits}</th><th></th></tr></thead>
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
        <Rule lang={lang}>{t.digRule}</Rule>
      </Fold>

      <Fold title={t.maha} result={formed.map((m) => t.yogas[m.yoga][0]).join(', ') || l.no}>
        <Rule lang={lang}>{t.mahaRule}</Rule>
        {[...formed, ...maha.filter((m) => !formed.includes(m))].map((m) => {
          const [name, gives] = t.yogas[m.yoga];
          const present = m.fromLagna || m.fromMoon;
          const strong = RASI_LORDS[m.rasi] === m.planet || exaltation(m.planet, m.rasi) === 'exalted';
          const moonHouse = ((m.rasi - chart.planets.moon.rasi + 12) % 12) + 1;
          const kendra = [m.house, moonHouse].some((h) => [1, 4, 7, 10].includes(h));
          const facts: [boolean, string][] = [[strong, strong ? t.strong(rasiName(m.rasi)) : t.notStrong(rasiName(m.rasi))], [kendra, kendra ? t.kendra : t.notKendra]];
          return (
            <Finding
              key={m.yoga} lang={lang} name={name} status={present ? l.yes : l.no} tone={present ? 'good' : 'off'} result={present ? gives : undefined}
              there={[t.at(PLANETS[m.planet][lang], rasiName(m.rasi), m.house), ...facts.filter(([ok]) => ok).map(([, line]) => line)]}
              missing={[...facts.filter(([ok]) => !ok).map(([, line]) => line), ...(present && isCombust(m.planet) ? [t.weak] : [])]}
            />
          );
        })}
      </Fold>

      <Fold title={t.gaja} result={gaja.present ? l.yes : l.no}>
        <Finding
          lang={lang} name={t.gaja} status={gaja.weak ? t.gajaWeak : gaja.present ? l.yes : l.no} tone={gaja.weak ? 'mixed' : gaja.present ? 'good' : 'off'}
          there={gaja.present ? [t.fromMoon(houseFromMoon)] : []}
          missing={gaja.weak ? [t.weakGuru] : gaja.present ? [] : [t.fromMoon(houseFromMoon)]} rule={t.gajaRule} result={gaja.present ? t.gajaGives : undefined}
        />
      </Fold>

      <Fold title={t.bhanga} result={cancelled ? l.yes : l.no}>
        {neecha.length === 0 && <Finding lang={lang} name={t.bhanga} status={l.no} tone="off" missing={[t.noNeecha]} rule={t.bhangaRule} />}
        {neecha.map(({ planet, met }) => (
          <Finding
            key={planet} lang={lang} name={PLANETS[planet][lang]} status={met.length ? l.yes : l.no} tone={met.length ? 'good' : 'off'}
            there={[t.neecha(PLANETS[planet][lang]), ...met.map((m) => `${t.rules[m.rule]} (${PLANETS[m.by][lang]})`)]}
            missing={(Object.keys(t.rules) as BhangaRule[]).filter((r) => !met.some((m) => m.rule === r)).map((r) => t.rules[r])}
            rule={t.bhangaRule} result={met.length ? t.bhangaGives : undefined}
          />
        ))}
      </Fold>

      <MoreYogas chart={chart} lang={lang} />

      <Fold title={t.yuti} result={together.length ? String(together.length) : l.no}>
        {together.length === 0 && <p>{t.noYuti}</p>}
        {together.map((y) => (
          <section key={y.rasi} className="finding">
            <h3><span>{t.house(y.house)} · {rasiName(y.rasi)}</span></h3>
            <h4>{l.yours}</h4>
            <ul><li className="has">{y.grahas.map((id) => PLANETS[id][lang]).join(', ')}</li></ul>
            {y.pairs.map(([a, b]) => (
              <p key={`${a}-${b}`} className="rule">
                <b>{t.reading}: {PLANETS[a][lang]} + {PLANETS[b][lang]}</b>
                {YUTI[`${a}-${b}`]?.[lang]}
              </p>
            ))}
          </section>
        ))}
        {together.length > 0 && <p className="hint">{t.yutiRule}</p>}
      </Fold>

      <Fold title={t.asta} result={combust.map((c) => PLANETS[c.planet][lang]).join(', ') || l.no}>
        {combust.length === 0 ? <p>{t.noAsta}</p> : (
          <table>
            <thead><tr><th>{t.graha}</th><th>{t.sits}: {t.apart}</th><th>{t.limit}</th></tr></thead>
            <tbody>
              {combust.map((c) => (
                <tr key={c.planet}>
                  <td className="bad">{PLANETS[c.planet][lang]}</td>
                  <td>{c.apart.toFixed(1)}°</td>
                  <td>{c.limit}°</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        <Rule lang={lang}>{t.budha}</Rule>
      </Fold>
    </>
  );
}
