import type { HTMLAttributes } from 'react';
import { cx } from '../foundations/utils';

export interface SpinnerProps extends HTMLAttributes<HTMLSpanElement> {
  /** Announced to screen readers. */
  label?: string;
}

export function Spinner({ label = 'Loading', className, ...rest }: SpinnerProps) {
  return (
    <span {...rest} role="status" className={cx('cui-loading', className)}>
      <span className="cui-spinner" aria-hidden="true" />
      <span className="cui-visually-hidden">{label}</span>
    </span>
  );
}

export interface SkeletonProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: 'text' | 'circle' | 'block';
  width?: number | string;
  height?: number | string;
}

/** Decorative placeholder. Put aria-busy="true" on the region that is loading. */
export function Skeleton({ variant = 'text', width, height, className, style, ...rest }: SkeletonProps) {
  return <span {...rest} aria-hidden="true" className={cx('cui-skeleton', `cui-skeleton--${variant}`, className)} style={{ width, height, ...style }} />;
}
