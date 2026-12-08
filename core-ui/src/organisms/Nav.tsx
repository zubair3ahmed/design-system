import type { HTMLAttributes, MouseEventHandler, ReactNode } from 'react';
import { cx } from '../foundations/utils';

export interface NavProps extends HTMLAttributes<HTMLElement> {
  'aria-label': string;
}

export function Nav({ className, children, ...rest }: NavProps) {
  return (
    <nav {...rest} className={cx('cui-nav', className)}>
      <ul className="cui-nav__list">{children}</ul>
    </nav>
  );
}

export interface NavItemProps {
  href?: string;
  onClick?: MouseEventHandler;
  icon?: ReactNode;
  count?: ReactNode;
  active?: boolean;
  disabled?: boolean;
  children: ReactNode;
}

export function NavItem({ href, onClick, icon, count, active, disabled, children }: NavItemProps) {
  const content = (
    <>
      {icon}
      <span className="cui-nav__label">{children}</span>
      {count !== undefined && <span className="cui-nav__count">{count}</span>}
    </>
  );
  const shared = { className: 'cui-nav__item', 'aria-current': active ? ('page' as const) : undefined };
  return (
    <li>
      {href !== undefined ? (
        // A link without href is not focusable or clickable, which is what disabled means for a link.
        <a {...shared} href={disabled ? undefined : href} role={disabled ? 'link' : undefined} aria-disabled={disabled || undefined} onClick={disabled ? undefined : onClick}>
          {content}
        </a>
      ) : (
        <button {...shared} type="button" disabled={disabled} aria-disabled={disabled || undefined} onClick={onClick}>
          {content}
        </button>
      )}
    </li>
  );
}
