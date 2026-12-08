import type { HTMLAttributes, ReactNode } from 'react';
import { Icon } from '../foundations/Icon';
import type { IconName } from '../foundations/icon-data';
import { cx } from '../foundations/utils';

export interface EmptyStateProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  variant?: 'no-data' | 'no-results' | 'error';
  title: ReactNode;
  headingLevel?: 2 | 3 | 4;
  /** Usually a secondary and a primary Button. */
  actions?: ReactNode;
}

const ICONS: Record<NonNullable<EmptyStateProps['variant']>, IconName> = {
  'no-data': 'download',
  'no-results': 'search',
  error: 'alert-triangle',
};

export function EmptyState({ variant = 'no-data', title, headingLevel = 3, actions, className, children, ...rest }: EmptyStateProps) {
  const Heading = `h${headingLevel}` as const;
  return (
    <div {...rest} className={cx('cui-empty', `cui-empty--${variant}`, className)}>
      <span className="cui-empty__badge" aria-hidden="true">
        <Icon name={ICONS[variant]} />
      </span>
      <Heading className="cui-empty__title">{title}</Heading>
      {children && <div className="cui-empty__body">{children}</div>}
      {actions && <div className="cui-empty__actions">{actions}</div>}
    </div>
  );
}
