import { useId } from 'react';
import { Tag } from '../atoms/Tag';

export interface ContextBarProps {
  items: Array<{ id: string; label: string }>;
  /** Lets people take information away from the assistant. */
  onRemove?: (id: string) => void;
  label?: string;
}

export function ContextBar({ items, onRemove, label = 'Using' }: ContextBarProps) {
  const id = useId();
  return (
    <div className="cui-context" role="group" aria-labelledby={id}>
      <span className="cui-context__label" id={id}>
        {label}
      </span>
      {items.length === 0 && <span className="cui-context__label">nothing from this screen</span>}
      {items.map((item) => (
        <Tag key={item.id} size="sm" onRemove={onRemove && (() => onRemove(item.id))} removeLabel={`Stop using ${item.label}`}>
          {item.label}
        </Tag>
      ))}
    </div>
  );
}
