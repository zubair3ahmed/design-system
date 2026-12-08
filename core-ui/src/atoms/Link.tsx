import { forwardRef, type AnchorHTMLAttributes } from 'react';
import { cx } from '../foundations/utils';

export interface LinkProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  variant?: 'default' | 'muted';
  /** Opens in a new tab, and says so to screen readers. */
  external?: boolean;
}

export const Link = forwardRef<HTMLAnchorElement, LinkProps>(function Link({ variant = 'default', external, className, children, ...rest }, ref) {
  return (
    <a {...(external && { target: '_blank', rel: 'noreferrer' })} {...rest} ref={ref} className={cx('cui-link', variant === 'muted' && 'cui-link--muted', className)}>
      {children}
      {external && <span className="cui-visually-hidden"> (opens in a new tab)</span>}
    </a>
  );
});
