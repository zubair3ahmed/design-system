import type { HTMLAttributes, MouseEventHandler, ReactNode } from 'react';
import { Icon } from '../foundations/Icon';
import { cx } from '../foundations/utils';

export function Breadcrumbs({ className, children, 'aria-label': label = 'Breadcrumb', ...rest }: HTMLAttributes<HTMLElement>) {
  return (
    <nav {...rest} aria-label={label} className={cx('cui-breadcrumbs', className)}>
      <ol className="cui-breadcrumbs__list">{children}</ol>
    </nav>
  );
}

export interface BreadcrumbItemProps {
  href?: string;
  onClick?: MouseEventHandler;
  /** The page the user is on. */
  current?: boolean;
  children: ReactNode;
}

export function BreadcrumbItem({ href, onClick, current, children }: BreadcrumbItemProps) {
  return (
    <li className="cui-breadcrumbs__item">
      {current ? (
        <span className="cui-breadcrumbs__crumb" aria-current="page">
          {children}
        </span>
      ) : href ? (
        <a className="cui-breadcrumbs__crumb" href={href} onClick={onClick}>
          {children}
        </a>
      ) : (
        <button type="button" className="cui-breadcrumbs__crumb" onClick={onClick}>
          {children}
        </button>
      )}
      <Icon name="chevron-right" />
    </li>
  );
}
