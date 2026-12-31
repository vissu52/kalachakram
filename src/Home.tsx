import type { Lang } from './engine/names';
import { Icon, type IconName } from './Icon';
import { Chakra } from './Chakra';

export type Screen = 'home' | 'today' | 'lagna' | 'gochara' | 'matching' | 'chart';

// New options are added here.
const OPTIONS: { screen: Exclude<Screen, 'home'>; icon: IconName; en: [string, string]; te: [string, string] }[] = [
  {
    screen: 'today', icon: 'panchangam',
    en: ['Panchangam', 'Panchangam, Gowri, personal auspicious time and Hora.'],
    te: ['పంచాంగం', 'మీ ఊరికి తిథి, నక్షత్రం, సూర్యోదయం, రాహు కాలం.'],
  },
  {
    screen: 'lagna', icon: 'lagna',
    en: ['Lagna End Times', 'When each Lagna ends during the day.'],
    te: ['లగ్నాంత్య కాలములు', 'రోజులో ప్రతి లగ్నం ఎప్పుడు ముగుస్తుంది.'],
  },
  {
    screen: 'gochara', icon: 'gochara',
    en: ['Gochara', 'Where the grahas are now and when they change Rasi.'],
    te: ['గోచారం', 'ఇప్పుడు గ్రహాలు ఎక్కడ ఉన్నాయి, రాశి ఎప్పుడు మారతాయి.'],
  },
  {
    screen: 'matching', icon: 'matching',
    en: ['Marriage Matching', 'Charts and points out of 36 for bride and groom.'],
    te: ['వివాహ పొంతన', 'వధూవరుల జాతకాలు, 36 గుణాల లెక్క.'],
  },
  {
    screen: 'chart', icon: 'charts',
    en: ['Chart Preparation', 'Prepare a birth chart from date, time and place.'],
    te: ['జాతక చక్రం', 'తేదీ, సమయం, ఊరుతో జాతకం తయారు చేయండి.'],
  },
];

export function Home({ lang, onOpen }: { lang: Lang; onOpen: (screen: Screen) => void }) {
  return (
    <>
      <div className="home">
        {OPTIONS.map((o) => (
          <button type="button" key={o.screen} title={o[lang][1]} onClick={() => onOpen(o.screen)}>
            <Icon name={o.icon} />
            <span>{o[lang][0]}</span>
          </button>
        ))}
      </div>
      <Chakra lang={lang} />
    </>
  );
}
