import type { HTMLAttributes } from 'react';
import { cx } from '../foundations/utils';

export interface ProgressBarProps extends Omit<HTMLAttributes<HTMLDivElement>, 'color'> {
  /** 0 to 100. */
  value: number;
  /** Accessible name, e.g. "Upload progress". */
  label: string;
  color?: 'brand' | 'success' | 'warning' | 'error';
  showValue?: boolean;
}

export function ProgressBar({ value, label, color = 'brand', showValue, className, ...rest }: ProgressBarProps) {
  const percent = Math.round(Math.min(100, Math.max(0, value)));
  return (
    <div {...rest} className={cx('cui-progress', `cui-progress--${color}`, className)}>
      <div className="cui-progress__track" role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={percent}>
        <span className="cui-progress__fill" style={{ width: `${percent}%` }} />
      </div>
      {showValue && (
        <span className="cui-progress__value" aria-hidden="true">
          {percent}%
        </span>
      )}
    </div>
  );
}
