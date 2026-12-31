import type { BirthDetails } from './engine/chart';
import type { Lang } from './engine/names';

const FIELDS = {
  gender: { en: 'Gender', te: 'లింగం', options: [['male', 'Male', 'పురుషుడు'], ['female', 'Female', 'స్త్రీ']] },
  marital: { en: 'Marriage', te: 'వివాహం', options: [['unmarried', 'Not married', 'అవివాహితులు'], ['married', 'Married', 'వివాహితులు']] },
  children: { en: 'Children', te: 'సంతానం', options: [['none', 'None yet', 'ఇంకా లేరు'], ['have', 'Have children', 'ఉన్నారు']] },
  work: {
    en: 'Occupation', te: 'ప్రస్తుత వృత్తి',
    options: [['student', 'Student', 'విద్యార్థి'], ['job', 'In a job', 'ఉద్యోగం'], ['business', 'Business', 'వ్యాపారం'], ['home', 'Home maker', 'గృహ నిర్వహణ'], ['retired', 'Retired', 'విశ్రాంత']],
  },
  timeKnown: { en: 'Birth time is', te: 'పుట్టిన సమయం', options: [['exact', 'Accurate', 'కచ్చితం'], ['approx', 'Approximate', 'సుమారు']] },
} as const;

/** Details that change how a chart is read. Only gender is asked for; the rest may be left empty. */
export function PersonFields({ lang, value, onChange }: { lang: Lang; value: BirthDetails; onChange: (patch: Partial<BirthDetails>) => void }) {
  return (
    <>
      {(Object.keys(FIELDS) as (keyof typeof FIELDS)[]).map((key) => (
        <label key={key}>
          {FIELDS[key][lang]}
          <select required={key === 'gender'} value={value[key] ?? ''} onChange={(e) => onChange({ [key]: e.target.value || undefined })}>
            <option value="">–</option>
            {FIELDS[key].options.map(([id, en, te]) => <option key={id} value={id}>{lang === 'te' ? te : en}</option>)}
          </select>
        </label>
      ))}
    </>
  );
}
