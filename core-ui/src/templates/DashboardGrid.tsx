import type { HTMLAttributes } from 'react';
import { cx } from '../foundations/utils';

/** Cards that wrap to fit the width. */
export function DashboardGrid({ className, ...rest }: HTMLAttributes<HTMLDivElement>) {
  return <div {...rest} className={cx('cui-dashboard', className)} />;
}

export interface DashboardPanelProps extends HTMLAttributes<HTMLElement> {
  /** "full" takes the whole row; use it for charts and tables. */
  span?: 'one' | 'full';
}

export function DashboardPanel({ span = 'one', className, ...rest }: DashboardPanelProps) {
  return <section {...rest} className={cx('cui-dashboard__panel', span === 'full' && 'cui-dashboard__panel--full', className)} />;
}
