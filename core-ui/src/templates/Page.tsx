import type { HTMLAttributes, ReactNode } from 'react';
import { Spinner } from '../atoms/Loading';
import { cx } from '../foundations/utils';

export interface PageProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  title: ReactNode;
  description?: ReactNode;
  /** Page-level buttons, primary last. */
  actions?: ReactNode;
  /** Usually <Breadcrumbs>. */
  breadcrumbs?: ReactNode;
  loading?: boolean;
}

export function Page({ title, description, actions, breadcrumbs, loading, className, children, ...rest }: PageProps) {
  return (
    <div {...rest} className={cx('cui-page', className)}>
      <div className="cui-page__header">
        {breadcrumbs}
        <div className="cui-page__heading">
          <div className="cui-page__titles">
            <h1 className="cui-page__title">{title}</h1>
            {description && <p className="cui-page__description">{description}</p>}
          </div>
          {actions && <div className="cui-page__actions">{actions}</div>}
        </div>
      </div>
      <div className="cui-page__body" aria-busy={loading || undefined}>
        {loading ? <Spinner className="cui-page__spinner" /> : children}
      </div>
    </div>
  );
}
