import type { HTMLAttributes, ReactNode } from 'react';
import { cx } from '../foundations/utils';

export interface StatusPageProps extends Omit<HTMLAttributes<HTMLElement>, 'title'> {
  /** e.g. "404". */
  code?: ReactNode;
  title: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
}

/** Not found, server error, no access and maintenance screens. */
export function StatusPage({ code, title, description, actions, className, children, ...rest }: StatusPageProps) {
  return (
    <main {...rest} className={cx('cui-status', className)}>
      {code && <p className="cui-status__code">{code}</p>}
      <h1 className="cui-status__title">{title}</h1>
      {description && <p className="cui-status__description">{description}</p>}
      {children}
      {actions && <div className="cui-status__actions">{actions}</div>}
    </main>
  );
}
