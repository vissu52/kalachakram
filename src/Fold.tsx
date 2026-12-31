import type { ReactNode } from 'react';

/** A section that opens on tap. `result` is read beside the heading while it is closed. */
export function Fold({ title, result, children }: { title: string; result?: string; children: ReactNode }) {
  return (
    <details className="fold">
      <summary>
        <span>{title}</span>
        {result && <small>{result}</small>}
      </summary>
      {children}
    </details>
  );
}
