import type { HTMLAttributes, ReactNode } from 'react';
import { Icon } from '../foundations/Icon';
import type { IconName } from '../foundations/icon-data';
import { cx } from '../foundations/utils';

export interface AlertProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  variant?: 'info' | 'success' | 'warning' | 'error';
  appearance?: 'filled' | 'outline';
  title: ReactNode;
  action?: { label: string; onClick: () => void };
  /** Adds a close button, and a "Dismiss" link next to the action. */
  onDismiss?: () => void;
  dismissLabel?: string;
  closeLabel?: string;
}

const ICONS: Record<NonNullable<AlertProps['variant']>, IconName> = {
  info: 'info',
  success: 'check',
  warning: 'alert-triangle',
  error: 'alert-triangle',
};

export function Alert({ variant = 'info', appearance = 'filled', title, action, onDismiss, dismissLabel = 'Dismiss', closeLabel = 'Close', role, className, children, ...rest }: AlertProps) {
  return (
    <div
      {...rest}
      role={role ?? (variant === 'error' ? 'alert' : 'status')}
      className={cx('cui-alert', `cui-alert--${variant}`, appearance === 'outline' && 'cui-alert--outline', className)}
    >
      <Icon name={ICONS[variant]} className="cui-alert__icon" />
      <div className="cui-alert__content">
        <span className="cui-alert__title">{title}</span>
        {children && <div className="cui-alert__body">{children}</div>}
        {action && (
          <div className="cui-alert__actions">
            {onDismiss && (
              <button type="button" className="cui-alert__link cui-alert__link--muted" onClick={onDismiss}>
                {dismissLabel}
              </button>
            )}
            <button type="button" className="cui-alert__link" onClick={action.onClick}>
              {action.label}
            </button>
          </div>
        )}
      </div>
      {onDismiss && (
        <button type="button" className="cui-alert__close" aria-label={action ? closeLabel : dismissLabel} onClick={onDismiss}>
          <Icon name="close" />
        </button>
      )}
    </div>
  );
}
