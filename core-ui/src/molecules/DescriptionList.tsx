import type { HTMLAttributes, ReactNode } from 'react';
import { cx } from '../foundations/utils';

export interface DescriptionListProps extends HTMLAttributes<HTMLDListElement> {
  items: Array<{ label: ReactNode; value: ReactNode }>;
}

/** Label and value pairs for detail pages. */
export function DescriptionList({ items, className, ...rest }: DescriptionListProps) {
  return (
    <dl {...rest} className={cx('cui-dl', className)}>
      {items.map((item, i) => (
        <div key={i} className="cui-dl__row">
          <dt className="cui-dl__label">{item.label}</dt>
          <dd className="cui-dl__value">{item.value}</dd>
        </div>
      ))}
    </dl>
  );
}
