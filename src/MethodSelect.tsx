import type { Method } from './engine/daily';
import type { Lang } from './engine/names';

const TEXT = {
  en: { label: 'Calculation', surya: 'Surya Siddhanta', drik: 'Drik' },
  te: { label: 'గణితం', surya: 'సూర్య సిద్ధాంతం', drik: 'దృక్ సిద్ధాంతం' },
};

export function MethodSelect({ lang, value, onChange }: { lang: Lang; value: Method; onChange: (method: Method) => void }) {
  const t = TEXT[lang];
  return (
    <label>{t.label}
      <select value={value} onChange={(e) => onChange(e.target.value as Method)}>
        <option value="surya">{t.surya}</option>
        <option value="drik">{t.drik}</option>
      </select>
    </label>
  );
}
