import type { HTMLAttributes, ReactNode } from 'react';
import { cx } from '../foundations/utils';

export interface ActivityEntry {
  id: string;
  /** Already formatted for the locale. */
  time: string;
  text: ReactNode;
}

export interface ActivityLogProps extends HTMLAttributes<HTMLOListElement> {
  entries: ActivityEntry[];
}

export function ActivityLog({ entries, className, 'aria-label': label = 'Activity log', ...rest }: ActivityLogProps) {
  return (
    <ol {...rest} aria-label={label} className={cx('cui-activity', className)}>
      {entries.map((entry) => (
        <li key={entry.id}>
          <span className="cui-activity__time">{entry.time}</span>
          <span>{entry.text}</span>
        </li>
      ))}
    </ol>
  );
}
