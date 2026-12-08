import type { HTMLAttributes } from 'react';
import { cx } from '../foundations/utils';

export function Separator({ className, ...rest }: HTMLAttributes<HTMLHRElement>) {
  return <hr {...rest} className={cx('cui-separator', className)} />;
}
