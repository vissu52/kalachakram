import { useEffect, useState } from 'react';
import type { Lang } from './engine/names';
import { makePdf, type PageImage } from './pdf';

const TEXT = {
  en: { make: 'Make PDF', making: 'Preparing…', open: 'Share / Print PDF', failed: 'The PDF could not be made.' },
  te: { make: 'PDF తయారు చేయి', making: 'తయారవుతోంది…', open: 'PDF పంపు / ప్రింట్', failed: 'PDF తయారు కాలేదు.' },
};

/** Draws each printed page as a picture, so that Telugu is shaped by the browser itself. */
async function render(): Promise<Uint8Array<ArrayBuffer>> {
  const { default: html2canvas } = await import('html2canvas');
  const jathakam = document.querySelector<HTMLElement>('.jathakam')!;
  jathakam.classList.add('capturing');
  try {
    const pages: PageImage[] = [];
    for (const section of jathakam.querySelectorAll<HTMLElement>(':scope > section')) {
      const canvas = await html2canvas(section, { scale: 2.5, backgroundColor: '#fff' });
      const data = atob(canvas.toDataURL('image/jpeg', 0.92).split(',')[1]);
      pages.push({ jpeg: Uint8Array.from(data, (c) => c.charCodeAt(0)), width: canvas.width, height: canvas.height });
    }
    return makePdf(pages);
  } finally {
    jathakam.classList.remove('capturing');
  }
}

/**
 * Two taps: the first makes the file and the second shares it. An iPhone opens the share
 * sheet only straight after a tap, and making the file takes too long for that.
 */
export function PdfButton({ lang, name, source }: { lang: Lang; name: string; source: unknown }) {
  const [file, setFile] = useState<File>();
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const t = TEXT[lang];

  // A file made earlier is out of date once the chart or the language changes.
  useEffect(() => {
    setFile(undefined);
    setFailed(false);
  }, [source, lang]);

  async function make() {
    setBusy(true);
    setFailed(false);
    try {
      setFile(new File([await render()], `jathakam-${name.trim() || 'chart'}.pdf`, { type: 'application/pdf' }));
    } catch {
      setFailed(true);
    }
    setBusy(false);
  }

  async function share(made: File) {
    if (navigator.canShare?.({ files: [made] })) {
      try {
        await navigator.share({ files: [made] });
      } catch (err) {
        // Closing the share sheet is not a failure.
        if ((err as Error).name !== 'AbortError') setFailed(true);
      }
      return;
    }
    const link = document.createElement('a');
    link.href = URL.createObjectURL(made);
    link.download = made.name;
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 10000);
  }

  return (
    <>
      <button type="button" disabled={busy} className={file ? 'active' : ''} onClick={() => (file ? share(file) : make())}>
        {busy ? t.making : file ? t.open : t.make}
      </button>
      {failed && <span role="alert">{t.failed}</span>}
    </>
  );
}
