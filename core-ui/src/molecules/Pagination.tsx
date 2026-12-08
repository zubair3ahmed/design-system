import type { ButtonHTMLAttributes, HTMLAttributes } from 'react';
import { Icon } from '../foundations/Icon';
import { cx } from '../foundations/utils';

export interface PaginationItemProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  current?: boolean;
}

export function PaginationItem({ current, className, type = 'button', ...rest }: PaginationItemProps) {
  return <button {...rest} type={type} aria-current={current ? 'page' : undefined} className={cx('cui-pagination__item', className)} />;
}

/** Page numbers to show; null marks an ellipsis. First and last pages are always included. */
export function pageRange(page: number, count: number, siblings = 1): Array<number | null> {
  const slots = siblings * 2 + 5;
  const span = (from: number, to: number) => Array.from({ length: to - from + 1 }, (_, i) => from + i);
  if (count <= slots) return span(1, count);
  if (page <= siblings + 3) return [...span(1, slots - 2), null, count];
  if (page >= count - siblings - 2) return [1, null, ...span(count - slots + 3, count)];
  return [1, null, ...span(page - siblings, page + siblings), null, count];
}

export interface PaginationProps extends Omit<HTMLAttributes<HTMLElement>, 'onChange'> {
  /** Current page, starting at 1. */
  page: number;
  count: number;
  onChange: (page: number) => void;
  siblings?: number;
  /** Translate the screen reader labels. */
  labels?: { previous: string; next: string; page: (n: number) => string };
}

const LABELS = { previous: 'Previous page', next: 'Next page', page: (n: number) => `Page ${n}` };

export function Pagination({ page, count, onChange, siblings, labels = LABELS, className, 'aria-label': label = 'Pagination', ...rest }: PaginationProps) {
  return (
    <nav {...rest} aria-label={label} className={cx('cui-pagination', className)}>
      <ul className="cui-pagination__list">
        <li>
          <PaginationItem aria-label={labels.previous} disabled={page <= 1} onClick={() => onChange(page - 1)}>
            <Icon name="chevron-left" />
          </PaginationItem>
        </li>
        {pageRange(page, count, siblings).map((n, i) => (
          <li key={n ?? `gap-${i}`}>
            {n === null ? (
              <span className="cui-pagination__item" aria-hidden="true">
                …
              </span>
            ) : (
              <PaginationItem current={n === page} aria-label={labels.page(n)} onClick={() => onChange(n)}>
                {n}
              </PaginationItem>
            )}
          </li>
        ))}
        <li>
          <PaginationItem aria-label={labels.next} disabled={page >= count} onClick={() => onChange(page + 1)}>
            <Icon name="chevron-right" />
          </PaginationItem>
        </li>
      </ul>
    </nav>
  );
}
