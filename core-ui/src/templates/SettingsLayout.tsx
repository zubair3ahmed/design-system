import type { HTMLAttributes, ReactNode } from 'react';
import { cx } from '../foundations/utils';

export interface SettingsLayoutProps extends HTMLAttributes<HTMLDivElement> {
  /** Usually a Nav listing the settings areas. */
  nav: ReactNode;
}

export function SettingsLayout({ nav, className, children, ...rest }: SettingsLayoutProps) {
  return (
    <div {...rest} className={cx('cui-settings-layout', className)}>
      <div className="cui-settings-layout__nav">{nav}</div>
      <div className="cui-settings-layout__content">{children}</div>
    </div>
  );
}
