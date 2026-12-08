import type { HTMLAttributes, ReactNode } from 'react';
import { Icon } from '../foundations/Icon';
import { cx } from '../foundations/utils';

export interface TagProps extends Omit<HTMLAttributes<HTMLSpanElement>, 'onClick'> {
  size?: 'sm' | 'md' | 'lg';
  /** Used with onSelect. */
  selected?: boolean;
  disabled?: boolean;
  media?: ReactNode;
  /** Makes the label a toggle button. */
  onSelect?: () => void;
  /** Adds a remove button. */
  onRemove?: () => void;
  removeLabel?: string;
}

export function Tag({ size = 'md', selected, disabled, media, onSelect, onRemove, removeLabel, className, children, ...rest }: TagProps) {
  const label = (
    <>
      {media && <span className="cui-tag__media">{media}</span>}
      {children}
    </>
  );
  return (
    <span
      {...rest}
      className={cx('cui-tag', `cui-tag--${size}`, onSelect && !disabled && 'cui-tag--interactive', selected && 'cui-tag--selected', disabled && 'cui-tag--disabled', className)}
    >
      {onSelect ? (
        <button type="button" className="cui-tag__label" aria-pressed={!!selected} disabled={disabled} onClick={onSelect} style={{ gap: 'var(--cui-sys-space-sm)' }}>
          {label}
        </button>
      ) : (
        <span className="cui-tag__label" style={{ gap: 'var(--cui-sys-space-sm)' }}>
          {label}
        </span>
      )}
      {onRemove && (
        <button
          type="button"
          className="cui-tag__remove"
          disabled={disabled}
          onClick={onRemove}
          aria-label={removeLabel ?? (typeof children === 'string' ? `Remove ${children}` : 'Remove')}
        >
          <Icon name="close" />
        </button>
      )}
    </span>
  );
}
