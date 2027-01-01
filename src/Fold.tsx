import type { ReactNode } from 'react';

/** A section that opens on tap. `result` is read beside the heading while it is closed. */
export function Fold({ title, result, open, children }: { title: string; result?: string; open?: boolean; children: ReactNode }) {
  return (
    <details className="fold" open={open}>
      <summary>
        <span>{title}</span>
        {result && <small>{result}</small>}
      </summary>
      {children}
    </details>
  );
}
