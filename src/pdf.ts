export interface PageImage {
  jpeg: Uint8Array;
  width: number;
  height: number;
}

// A4 in points, with a margin of about 12 mm.
const [WIDTH, HEIGHT, MARGIN] = [595, 842, 34];

/** A PDF with one A4 page for each picture, fitted inside the margins at the top. */
export function makePdf(pages: PageImage[]): Uint8Array<ArrayBuffer> {
  const text = (s: string) => new TextEncoder().encode(s);
  const parts: Uint8Array[] = [];
  const offsets: number[] = [];
  let length = 0;
  const add = (part: Uint8Array) => {
    parts.push(part);
    length += part.length;
  };
  const object = (id: number, dictionary: string, stream?: Uint8Array) => {
    offsets[id] = length;
    add(text(`${id} 0 obj\n${dictionary}\n`));
    if (stream) {
      add(text('stream\n'));
      add(stream);
      add(text('\nendstream\n'));
    }
    add(text('endobj\n'));
  };

  add(text('%PDF-1.4\n'));
  object(1, '<< /Type /Catalog /Pages 2 0 R >>');
  // Each page takes three objects: the page, its drawing command and its picture.
  object(2, `<< /Type /Pages /Count ${pages.length} /Kids [${pages.map((_, i) => `${3 + i * 3} 0 R`).join(' ')}] >>`);
  pages.forEach(({ jpeg, width, height }, i) => {
    const id = 3 + i * 3;
    const scale = Math.min((WIDTH - 2 * MARGIN) / width, (HEIGHT - 2 * MARGIN) / height);
    const [w, h] = [width * scale, height * scale];
    const draw = text(`q ${w.toFixed(2)} 0 0 ${h.toFixed(2)} ${((WIDTH - w) / 2).toFixed(2)} ${(HEIGHT - MARGIN - h).toFixed(2)} cm /Im Do Q`);
    object(id, `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${WIDTH} ${HEIGHT}] /Resources << /XObject << /Im ${id + 2} 0 R >> >> /Contents ${id + 1} 0 R >>`);
    object(id + 1, `<< /Length ${draw.length} >>`, draw);
    object(id + 2, `<< /Type /XObject /Subtype /Image /Width ${width} /Height ${height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpeg.length} >>`, jpeg);
  });

  const table = length;
  const entries = offsets.slice(1).map((at) => `${String(at).padStart(10, '0')} 00000 n \n`).join('');
  add(text(`xref\n0 ${offsets.length}\n0000000000 65535 f \n${entries}trailer\n<< /Size ${offsets.length} /Root 1 0 R >>\nstartxref\n${table}\n%%EOF\n`));

  const out = new Uint8Array(length);
  let at = 0;
  for (const part of parts) {
    out.set(part, at);
    at += part.length;
  }
  return out;
}
