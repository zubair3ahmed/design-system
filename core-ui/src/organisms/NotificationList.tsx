import type { HTMLAttributes, ReactNode } from 'react';
import { Button } from '../atoms/Button';
import { cx } from '../foundations/utils';
import { EmptyState } from '../molecules/EmptyState';

export interface Notification {
  id: string;
  title: ReactNode;
  body?: ReactNode;
  /** Already formatted, e.g. "2 hours ago". */
  time: string;
  unread?: boolean;
}

export interface NotificationListProps extends HTMLAttributes<HTMLDivElement> {
  items: Notification[];
  onMarkRead: (id: string) => void;
  onMarkAllRead?: () => void;
}

export function NotificationList({ items, onMarkRead, onMarkAllRead, className, ...rest }: NotificationListProps) {
  const unread = items.filter((n) => n.unread).length;
  if (items.length === 0) return <EmptyState title="You’re all caught up">New activity will appear here.</EmptyState>;
  return (
    <div {...rest} className={cx('cui-notifications', className)}>
      <div className="cui-notifications__header">
        <span role="status">{unread ? `${unread} unread` : 'All read'}</span>
        {onMarkAllRead && unread > 0 && <Button size="sm" variant="tertiary" onClick={onMarkAllRead}>Mark all as read</Button>}
      </div>
      <ul className="cui-notifications__list">
        {items.map((n) => (
          <li key={n.id} className={cx('cui-notifications__item', n.unread && 'cui-notifications__item--unread')}>
            <span className="cui-notifications__dot" aria-hidden="true" />
            <div className="cui-notifications__text">
              <span className="cui-notifications__title">
                {n.unread && <span className="cui-visually-hidden">Unread: </span>}
                {n.title}
              </span>
              {n.body && <span className="cui-notifications__body">{n.body}</span>}
              <span className="cui-notifications__time">{n.time}</span>
            </div>
            {n.unread && <Button size="sm" variant="tertiary" onClick={() => onMarkRead(n.id)}>Mark as read</Button>}
          </li>
        ))}
      </ul>
    </div>
  );
}
