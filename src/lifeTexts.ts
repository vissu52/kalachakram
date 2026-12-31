import type { Lang, PlanetId } from './engine/names';

/** Nature by Lagna, and the mind by Moon rasi, Mesha first. */
export const LAGNA: Record<Lang, string[]> = {
  en: ['active, direct and quick to begin', 'steady, patient and fond of comfort', 'curious, talkative and adaptable', 'caring, sensitive and home-loving', 'dignified, confident and fond of leading', 'careful, analytical and service-minded', 'balanced, fair and sociable', 'intense, private and determined', 'principled, optimistic and fond of learning', 'practical, disciplined and persevering', 'thoughtful, independent and concerned for others', 'gentle, imaginative and devout'],
  te: ['చురుకు, సూటిదనం, పనులు వెంటనే మొదలుపెట్టే గుణం', 'స్థిరత్వం, ఓర్పు, సౌఖ్యాలపై ఇష్టం', 'జిజ్ఞాస, మాటకారితనం, సర్దుకుపోయే గుణం', 'ఆప్యాయత, సున్నితత్వం, ఇంటిపై మమకారం', 'హుందాతనం, ఆత్మవిశ్వాసం, నాయకత్వంపై ఆసక్తి', 'జాగ్రత్త, విశ్లేషణ, సేవాభావం', 'సమతుల్యం, న్యాయబుద్ధి, స్నేహశీలత', 'తీవ్రత, గోప్యత, పట్టుదల', 'ధర్మబుద్ధి, ఆశావాదం, విద్యాసక్తి', 'ఆచరణాత్మకత, క్రమశిక్షణ, కష్టపడే గుణం', 'ఆలోచనాపరత, స్వతంత్రత, పరుల శ్రేయస్సు', 'మృదుత్వం, ఊహాశక్తి, భక్తి'],
};

export const MOON: Record<Lang, string[]> = {
  en: ['eager and restless', 'calm and steady', 'lively and changeable', 'deeply feeling', 'proud and warm', 'careful and prone to worry', 'seeking harmony', 'intense and guarded', 'hopeful and frank', 'serious and patient', 'detached and idealistic', 'tender and dreamy'],
  te: ['ఉత్సాహంగా, తొందరగా', 'ప్రశాంతంగా, నిలకడగా', 'ఉల్లాసంగా, మార్పు కోరుతూ', 'లోతైన భావోద్వేగంతో', 'అభిమానంతో, ఆప్యాయంగా', 'జాగ్రత్తగా, కొంత ఆందోళనతో', 'సామరస్యం కోరుతూ', 'తీవ్రంగా, లోలోపలే దాచుకుంటూ', 'ఆశాభావంతో, నిర్మొహమాటంగా', 'గంభీరంగా, ఓర్పుతో', 'నిర్లిప్తంగా, ఆదర్శాలతో', 'సున్నితంగా, కలలు కంటూ'],
};

/** What the house holding an area's lord brings into it, 1st house first. */
export const THROUGH: Record<Lang, string[]> = {
  en: ['one’s own effort and personality', 'family, savings and speech', 'courage, communication, siblings and short journeys', 'home, mother, property and study', 'intelligence, creativity, children and past merit', 'service, competition and overcoming obstacles', 'partnership, spouse and dealings with the public', 'sudden changes, research and hidden matters', 'fortune, elders, higher learning and long journeys', 'profession, responsibility and public standing', 'gains, friends, networks and elder siblings', 'expenses, distant places, solitude and spiritual work'],
  te: ['స్వయంకృషి, వ్యక్తిత్వం', 'కుటుంబం, పొదుపు, వాక్కు', 'ధైర్యం, సమాచారం, సోదరులు, చిన్న ప్రయాణాలు', 'ఇల్లు, తల్లి, ఆస్తి, చదువు', 'బుద్ధి, సృజన, సంతానం, పూర్వ పుణ్యం', 'సేవ, పోటీ, అడ్డంకులను అధిగమించడం', 'భాగస్వామ్యం, జీవిత భాగస్వామి, ప్రజా సంబంధాలు', 'ఆకస్మిక మార్పులు, పరిశోధన, గూఢ విషయాలు', 'అదృష్టం, పెద్దలు, ఉన్నత విద్య, దూర ప్రయాణాలు', 'వృత్తి, బాధ్యత, సమాజంలో గుర్తింపు', 'లాభాలు, స్నేహితులు, పరిచయాలు, పెద్ద సోదరులు', 'ఖర్చులు, దూర ప్రాంతాలు, ఏకాంతం, ఆధ్యాత్మిక పని'],
};

/** Fields of study and work that each graha is traditionally linked with. */
export const FIELDS: Record<Lang, Record<PlanetId, string>> = {
  en: {
    sun: 'government, administration, medicine, leadership', moon: 'public service, food, liquids, nursing, travel', mars: 'engineering, land, defence, police, surgery, sport',
    mercury: 'accounts, commerce, writing, computing, teaching', jupiter: 'teaching, law, finance, counselling, religion', venus: 'arts, design, beauty, hospitality, vehicles',
    saturn: 'industry, labour, mining, agriculture, service, long projects', rahu: 'technology, foreign links, media, unusual fields', ketu: 'research, healing, spiritual and technical detail work',
  },
  te: {
    sun: 'ప్రభుత్వం, పరిపాలన, వైద్యం, నాయకత్వం', moon: 'ప్రజాసేవ, ఆహారం, ద్రవాలు, నర్సింగ్, ప్రయాణాలు', mars: 'ఇంజనీరింగ్, భూమి, రక్షణ, పోలీసు, శస్త్రచికిత్స, క్రీడలు',
    mercury: 'లెక్కలు, వాణిజ్యం, రచన, కంప్యూటర్, బోధన', jupiter: 'బోధన, న్యాయం, ఆర్థికం, సలహా, ధార్మికం', venus: 'కళలు, డిజైన్, అలంకరణ, ఆతిథ్యం, వాహనాలు',
    saturn: 'పరిశ్రమ, శ్రామిక రంగం, గనులు, వ్యవసాయం, సేవ, దీర్ఘకాల పనులు', rahu: 'సాంకేతికత, విదేశీ సంబంధాలు, మీడియా, కొత్త రంగాలు', ketu: 'పరిశోధన, వైద్యం, ఆధ్యాత్మిక, సూక్ష్మ సాంకేతిక పనులు',
  },
};
