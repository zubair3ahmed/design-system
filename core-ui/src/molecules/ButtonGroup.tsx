import { type ButtonHTMLAttributes, forwardRef, type HTMLAttributes } from 'react';
import { cx } from '../foundations/utils';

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
