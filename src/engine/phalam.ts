import type { Lang, PlanetId } from './names';

// Results of each graha in the twelve houses from the janma rasi, from the
// Relangi Tangirala panchangam. The English is a translation.
// Each cell starts with g (favourable), b (unfavourable) or m (mixed).
type Column = 'sun' | 'moon' | 'mars' | 'mercury' | 'jupiter' | 'venus' | 'saturn' | 'node';

const TABLE: Record<Column, [te: string, en: string]>[] = [
  { // 1
    sun: ['b ప్రయాణం, అనారోగ్యం', 'Travel, ill health'], moon: ['g లాభం, సంతోషం', 'Gain, happiness'],
    mars: ['b ఉష్ణం, గాయం', 'Heat ailments, injury'], mercury: ['b మాంద్యం, కలహం', 'Sluggishness, quarrels'],
    jupiter: ['b సర్వత్రా హాని, భయం', 'Harm on all sides, fear'], venus: ['g జయం, లాభం', 'Success, gain'],
    saturn: ['b కష్టనష్టాలు, ప్రాణహాని', 'Hardship and loss, danger to life'], node: ['b మాంద్యం, హాని', 'Sluggishness, harm'],
  },
  { // 2
    sun: ['b అనారోగ్యం, భయం', 'Ill health, fear'], moon: ['b వ్యయం, వ్యాధి', 'Expense, illness'],
    mars: ['b దైన్యం, దగా, భయం', 'Dejection, deceit, fear'], mercury: ['g సర్వ సౌఖ్యం', 'All comforts'],
    jupiter: ['g సుఖం, ధనం, కీర్తి', 'Comfort, wealth, fame'], venus: ['g సుఖం, కీర్తి, ఆరోగ్యం', 'Comfort, fame, health'],
    saturn: ['b వ్యాధి, వైరం', 'Illness, enmity'], node: ['b ఖర్చు, కలహం', 'Expense, quarrels'],
  },
  { // 3
    sun: ['g సుఖం, సంతోషం', 'Comfort, happiness'], moon: ['g ధనలాభం, స్త్రీ లాభం', 'Money, gain through women'],
    mars: ['g ఆరోగ్యం, ఆనందం', 'Health, joy'], mercury: ['g సుఖం, సౌఖ్యం', 'Comfort, well-being'],
    jupiter: ['b వ్యాధి, వైరం', 'Illness, enmity'], venus: ['b త్రిప్పట, వ్యయం', 'Running about, expense'],
    saturn: ['g సర్వస్య శుభం', 'Good in everything'], node: ['g సుఖం, సౌఖ్యం', 'Comfort, well-being'],
  },
  { // 4
    sun: ['b ఇంటిపోరు, మనోవ్యధ', 'Trouble at home, worry'], moon: ['b బుద్ధిచపలత, బద్ధకం', 'Restless mind, laziness'],
    mars: ['b శత్రు రోగ భయం', 'Fear of enemies and illness'], mercury: ['g సర్వవృద్ధి, శత్రునాశనం', 'All-round growth, enemies overcome'],
    jupiter: ['b మారకభయం, సర్వనాశనం', 'Fear for life, ruin'], venus: ['g గౌరవం, సుఖం', 'Respect, comfort'],
    saturn: ['b శరీరపీడ', 'Bodily suffering'], node: ['b రోగం, శరీర భయం', 'Illness, fear for health'],
  },
  { // 5
    sun: ['b ఖర్చు, కష్టం, భయం', 'Expense, difficulty, fear'], moon: ['b కుటుంబ కలహం', 'Family quarrels'],
    mars: ['b ఆకలి, కలహం', 'Hunger, quarrels'], mercury: ['b దరిద్రం, తగవు, తాపం', 'Want, disputes, distress'],
    jupiter: ['g లాభం, సుఖం, సంతోషం', 'Gain, comfort, happiness'], venus: ['g ఇష్టార్థలాభం, సుఖభోజనం', 'Wishes fulfilled, good food'],
    saturn: ['b జ్ఞాతికలహం, మనస్తాపం', 'Quarrels with relatives, grief'], node: ['b సర్వ నాశనం', 'Ruin'],
  },
  { // 6
    sun: ['g అభివృద్ధి, ఆనందం', 'Progress, joy'], moon: ['g ఆరోగ్యం, ఐశ్వర్యం', 'Health, prosperity'],
    mars: ['g అనుకూలం, అతిలాభం', 'Favourable, great gain'], mercury: ['g ధనలాభం, సర్వసుఖం', 'Money, every comfort'],
    jupiter: ['b కుటుంబహాని, చోరాగ్నిపీడ', 'Harm to family, trouble from theft and fire'], venus: ['b శత్రువృద్ధి, జాతివైరం', 'More enemies, hostility'],
    saturn: ['g సర్వత్రా శుభం, సుఖం', 'Good everywhere, comfort'], node: ['g ఆరోగ్యం, ఆనందం', 'Health, joy'],
  },
  { // 7
    sun: ['b సంసార కష్టం, నష్టం', 'Domestic hardship, loss'], moon: ['g సుఖం, సౌఖ్యం, ధనలాభం', 'Comfort, well-being, money'],
    mars: ['b చాలా కష్టం, కోపం, దుఃఖం', 'Great hardship, anger, sorrow'], mercury: ['b ధననష్టం, రాజభీతి', 'Loss of money, trouble with authority'],
    jupiter: ['g గౌరవం, కార్యసిద్ధి', 'Respect, success in work'], venus: ['b సర్వత్రా బాధ, వ్యాధి', 'Trouble on all sides, illness'],
    saturn: ['b రోగం, విరహం, రాజభీతి', 'Illness, separation, trouble with authority'], node: ['b ఋణ, శత్రు భయం', 'Fear of debts and enemies'],
  },
  { // 8
    sun: ['b అపనింద, వ్యసనం', 'Blame, bad habits'], moon: ['b అవమానం, మారకం', 'Insult, danger to life'],
    mars: ['b భయం, రోగం, పరగృహవాసం', 'Fear, illness, living away from home'], mercury: ['b రోగం, మేహం', 'Illness, urinary troubles'],
    jupiter: ['b రోగం, రోష్టు, భయం', 'Illness, vexation, fear'], venus: ['g ధనలాభం, బంధుసుఖం', 'Money, joy from relatives'],
    saturn: ['b మారకం, ధన నష్టం', 'Danger to life, loss of money'], node: ['b చోరభయం, మారకచింత', 'Fear of theft and for life'],
  },
  { // 9
    sun: ['b పితృహాని, సర్వహాని', 'Harm to father, loss'], moon: ['b సర్వత్రా కష్టం, దుఃఖం', 'Difficulty and sorrow'],
    mars: ['b అతి కష్టం, ఆయుఃచింత', 'Great hardship, worry for life'], mercury: ['m పైత్యం, పరోపకారం', 'Bilious trouble, helping others'],
    jupiter: ['g సర్వస్వలాభం, సర్వసౌఖ్యం', 'Every gain and comfort'], venus: ['g ఇష్టసిద్ధి, వస్త్రలాభం', 'Wishes fulfilled, new clothes'],
    saturn: ['b పుత్రారిష్టం, రోగబాధ', 'Trouble to children, illness'], node: ['b ఆకలి, దుర్వార్తా శ్రవణం', 'Hunger, bad news'],
  },
  { // 10
    sun: ['g సుఖం, లాభం', 'Comfort, gain'], moon: ['g ఆరోగ్యం, ఆనందం', 'Health, joy'],
    mars: ['m ఇష్టంలేని ఉద్యోగలబ్ధి', 'A job, though not a welcome one'], mercury: ['b దేహతాపం, అపనిందలు', 'Fever, blame'],
    jupiter: ['b ఖర్చు, కలహం, త్రిప్పట', 'Expense, quarrels, running about'], venus: ['m శత్రుహాని, ధననష్టం', 'Enemies weaken, but money is lost'],
    saturn: ['b ఉద్యోగభీతి, కార్యభంగం', 'Worry over job, work spoilt'], node: ['b శత్రువృద్ధి, అస్థిమితం', 'More enemies, unsettled mind'],
  },
  { // 11
    sun: ['g అమితలాభం, ఆనందం', 'Great gain, joy'], moon: ['g స్త్రీ లాభం, ధనలాభం', 'Gain through women, money'],
    mars: ['g లాభం, ఆనందం', 'Gain, joy'], mercury: ['g ధనం, సుఖం, కీర్తి, ఆరోగ్యం', 'Wealth, comfort, fame, health'],
    jupiter: ['g బలం, కీర్తి, శత్రునాశనం', 'Strength, fame, enemies overcome'], venus: ['g ఇష్టసిద్ధి, గౌరవం', 'Wishes fulfilled, respect'],
    saturn: ['g ఇష్టసిద్ధి, ధనలాభం', 'Wishes fulfilled, money'], node: ['g ధనలాభం, ధాన్యలాభం', 'Gain of money and grain'],
  },
  { // 12
    sun: ['b నష్టం, చలనం, ప్రమాదం', 'Loss, moving about, accidents'], moon: ['b ఖర్చులు, కష్టాలు', 'Expenses, difficulties'],
    mars: ['b ఖర్చు, కలత, ద్వేషం, రోగం', 'Expense, unrest, ill will, illness'], mercury: ['b దుఃఖం, దరిద్రం', 'Sorrow, want'],
    jupiter: ['b స్థానభ్రష్టత, ఖర్చు, కలత', 'Loss of position, expense, unrest'], venus: ['b చోరభీతి, ఆయుధభీతి', 'Fear of theft and weapons'],
    saturn: ['b కలహం, కార్యభంగం', 'Quarrels, work spoilt'], node: ['b కార్యనాశనం, స్థానభంగం', 'Work ruined, loss of position'],
  },
];

export interface Phalam {
  nature: 'good' | 'bad' | 'mixed';
  text: string;
}

/** What a graha gives in the given house (1-12) from the janma rasi. */
export function phalam(id: PlanetId, house: number, lang: Lang): Phalam {
  const [te, en] = TABLE[house - 1][id === 'rahu' || id === 'ketu' ? 'node' : id];
  return { nature: te[0] === 'g' ? 'good' : te[0] === 'b' ? 'bad' : 'mixed', text: lang === 'te' ? te.slice(2) : en };
}
