import { describe, expect, it } from 'vitest';
import { makePdf } from './pdf';

describe('PDF', () => {
  const page = { jpeg: new Uint8Array([255, 216, 255, 217]), width: 100, height: 200 };
  const out = new TextDecoder('latin1').decode(makePdf([page, page]));

  it('has one page for each picture', () => {
    expect(out).toContain('/Count 2');
    expect(out.match(/\/Type \/Page /g)).toHaveLength(2);
  });

  it('points to where each object starts', () => {
    const table = Number(out.match(/startxref\n(\d+)/)![1]);
    expect(out.indexOf('xref\n0 9')).toBe(table);
    const starts = [...out.matchAll(/(\d{10}) 00000 n/g)].map((m) => Number(m[1]));
    starts.forEach((at, i) => expect(out.startsWith(`${i + 1} 0 obj`, at)).toBe(true));
  });
});
