import type { HTMLAttributes } from 'react';
import { cx } from '../foundations/utils';

export interface BadgeProps extends Omit<HTMLAttributes<HTMLSpanElement>, 'color'> {
  color?: 'gray' | 'brand' | 'success' | 'warning' | 'error';
  variant?: 'subtle' | 'solid';
  size?: 'sm' | 'md' | 'lg';
  dot?: boolean;
}

export function Badge({ color = 'gray', variant = 'subtle', size = 'md', dot, className, children, ...rest }: BadgeProps) {
  return (
    <span {...rest} className={cx('cui-badge', `cui-badge--${color}`, `cui-badge--${variant}`, `cui-badge--${size}`, className)}>
      {dot && <span className="cui-badge__dot" aria-hidden="true" />}
      {children}
    </span>
  );
}
