import type { HTMLAttributes, ReactNode } from 'react';
import { cx } from '../foundations/utils';

export interface StatProps extends HTMLAttributes<HTMLDivElement> {
  label: ReactNode;
  value: ReactNode;
  /** `good` colours the change; direction is also shown as an arrow and read aloud. */
  change?: { value: string; direction: 'up' | 'down'; good?: boolean; label?: string };
}

export function Stat({ label, value, change, className, ...rest }: StatProps) {
  const good = change ? (change.good ?? change.direction === 'up') : false;
  return (
    <div {...rest} className={cx('cui-stat', className)}>
      <span className="cui-stat__label">{label}</span>
      <span className="cui-stat__value">{value}</span>
      {change && (
        <span className={cx('cui-stat__change', good ? 'cui-stat__change--good' : 'cui-stat__change--bad')}>
          <span aria-hidden="true">{change.direction === 'up' ? '↑' : '↓'}</span>
          <span className="cui-visually-hidden">{change.label ?? (change.direction === 'up' ? 'Up' : 'Down')} </span>
          {change.value}
        </span>
      )}
    </div>
  );
}
