import type { HTMLAttributes, ReactNode } from 'react';
import { cx } from '../foundations/utils';

export interface AuthLayoutProps extends Omit<HTMLAttributes<HTMLElement>, 'title'> {
  brand?: ReactNode;
  title: ReactNode;
  description?: ReactNode;
  /** Under the card, e.g. a link to sign up. */
  footer?: ReactNode;
}

/** Sign in, sign up and password screens. */
export function AuthLayout({ brand, title, description, footer, className, children, ...rest }: AuthLayoutProps) {
  return (
    <main {...rest} className={cx('cui-auth', className)}>
      <div className="cui-auth__column">
        {brand && <div className="cui-auth__brand">{brand}</div>}
        <header className="cui-auth__header">
          <h1 className="cui-auth__title">{title}</h1>
          {description && <p className="cui-auth__description">{description}</p>}
        </header>
        <div className="cui-auth__card">{children}</div>
        {footer && <div className="cui-auth__footer">{footer}</div>}
      </div>
    </main>
  );
}
