import type { HTMLAttributes } from 'react';
import { cx } from '../foundations/utils';

/** A key or shortcut, such as ⌘K. */
export function Kbd({ className, ...rest }: HTMLAttributes<HTMLElement>) {
  return <kbd dir="ltr" {...rest} className={cx('cui-kbd', className)} />;
}
