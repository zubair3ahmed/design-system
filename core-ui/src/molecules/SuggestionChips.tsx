import { useId } from 'react';

export interface SuggestionChipsProps {
  /** What the chips are, such as "Try asking" or "Which office?". */
  label: string;
  items: Array<{ label: string; onSelect: () => void }>;
}

/** Starter prompts and answer options. Offer ones that fit the current view. */
export function SuggestionChips({ label, items }: SuggestionChipsProps) {
  const id = useId();
  return (
    <div className="cui-chips" role="group" aria-labelledby={id}>
      <span className="cui-chips__label" id={id}>
        {label}
      </span>
      <div className="cui-chips__list">
        {items.map((item) => (
          <button key={item.label} type="button" className="cui-chip" onClick={item.onSelect}>
            {item.label}
          </button>
        ))}
      </div>
    </div>
  );
}
