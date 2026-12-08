import type { ReactNode } from 'react';

export interface SourcesProps {
  summary?: string;
  /** Plain-language reason for the answer. */
  why?: ReactNode;
  sources: Array<{ label: string; href?: string }>;
}

/** Evidence on demand. Show reasons and sources, not the model's raw reasoning. */
export function Sources({ summary = 'Why this answer', why, sources }: SourcesProps) {
  return (
    <details className="cui-sources">
      <summary className="cui-sources__summary">{summary}</summary>
      <div className="cui-sources__body">
        {why && <div>{why}</div>}
        <ul className="cui-sources__list">
          {sources.map((source) => (
            <li key={source.label}>{source.href ? <a href={source.href}>{source.label}</a> : source.label}</li>
          ))}
        </ul>
      </div>
    </details>
  );
}
