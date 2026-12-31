import type { Chart } from './engine/chart';
import { chartHighlights } from './engine/highlights';
import { PLANETS, type Lang, type PlanetId } from './engine/names';

const TEXT = {
  en: {
    title: 'Chart highlights', lagnaLord: 'Lagna lord', yogakaraka: 'Yogakaraka', trikona: 'Trikona lords (1, 5, 9)',
    dusthana: 'Dusthana lords (6, 8, 12)', maraka: 'Maraka lords (2, 7)', badhaka: 'Badhaka lord', house: (n: number) => `house ${n}`,
    atmakaraka: 'Atmakaraka', exalted: 'Exalted', debilitated: 'Debilitated', own: 'In own Rasi', combust: 'Combust',
    retrograde: 'Retrograde', vargottama: 'Vargottama', lagna: 'Lagna', none: 'None',
    note: 'Houses are counted by whole signs from the Lagna. Atmakaraka uses the seven-graha scheme. Traditions differ on some of these rules.',
  },
  te: {
    title: 'జాతక విశేషాలు', lagnaLord: 'లగ్నాధిపతి', yogakaraka: 'యోగకారకుడు', trikona: 'కోణాధిపతులు (1, 5, 9)',
    dusthana: 'దుస్థానాధిపతులు (6, 8, 12)', maraka: 'మారకాధిపతులు (2, 7)', badhaka: 'బాధకాధిపతి', house: (n: number) => `${n}వ భావం`,
    atmakaraka: 'ఆత్మకారకుడు', exalted: 'ఉచ్ఛ', debilitated: 'నీచ', own: 'స్వక్షేత్రం', combust: 'అస్తంగతం',
    retrograde: 'వక్రం', vargottama: 'వర్గోత్తమం', lagna: 'లగ్నం', none: 'లేదు',
    note: 'భావాలు లగ్నం నుండి రాశి ప్రకారం లెక్కించబడ్డాయి. ఆత్మకారకుడు సప్త గ్రహ పద్ధతిలో. కొన్ని నియమాలలో సంప్రదాయ భేదాలు ఉన్నాయి.',
  },
};

export function Highlights({ chart, lang }: { chart: Chart; lang: Lang }) {
  const t = TEXT[lang];
  const h = chartHighlights(chart);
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
    </>
  );
}
