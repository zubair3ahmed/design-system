import { forwardRef, type ButtonHTMLAttributes, type HTMLAttributes, type ReactNode } from 'react';
import { cx } from './utils';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'tertiary' | 'destructive';
  size?: 'sm' | 'md' | 'lg';
  leadingIcon?: ReactNode;
  trailingIcon?: ReactNode;
  /** Shows a spinner and ignores clicks. The button stays focusable. */
  loading?: boolean;
  fullWidth?: boolean;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant = 'primary', size = 'md', leadingIcon, trailingIcon, loading, fullWidth, className, children, type = 'button', onClick, ...rest },
  ref,
) {
  return (
    <button
      {...rest}
      ref={ref}
      type={type}
      className={cx('cui-btn', `cui-btn--${variant}`, `cui-btn--${size}`, fullWidth && 'cui-btn--block', !children && 'cui-btn--icon', className)}
      aria-busy={loading || undefined}
      aria-disabled={loading || undefined}
      onClick={(event) => {
        if (loading) event.preventDefault();
        else onClick?.(event);
      }}
    >
      {loading ? <span className="cui-spinner" aria-hidden="true" /> : leadingIcon}
      {children}
      {trailingIcon}
    </button>
  );
});

export interface ButtonGroupProps extends HTMLAttributes<HTMLDivElement> {
  'aria-label': string;
}

export function ButtonGroup({ className, ...rest }: ButtonGroupProps) {
  return <div {...rest} role="group" className={cx('cui-btn-group', className)} />;
}

export interface ButtonGroupItemProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** Pass a boolean for toggle behaviour; leave unset for a plain action. */
  selected?: boolean;
}

export const ButtonGroupItem = forwardRef<HTMLButtonElement, ButtonGroupItemProps>(function ButtonGroupItem(
  { selected, className, type = 'button', ...rest },
  ref,
) {
  return <button {...rest} ref={ref} type={type} aria-pressed={selected} className={cx('cui-btn-group__item', className)} />;
});
