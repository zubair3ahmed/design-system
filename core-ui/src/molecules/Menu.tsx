import { type ButtonHTMLAttributes, forwardRef, type HTMLAttributes, type KeyboardEvent, type ReactNode, useEffect, useRef } from 'react';
import { Icon } from '../foundations/Icon';
import { cx } from '../foundations/utils';

export interface MenuProps extends HTMLAttributes<HTMLDivElement> {
  /** Name the menu with aria-label or aria-labelledby. */
  children: ReactNode;
}

const ITEMS = '[role^="menuitem"]:not(:disabled)';

/** The menu surface and its keyboard behaviour. Opening and positioning belong to the trigger. */
export function Menu({ className, onKeyDown, ...rest }: MenuProps) {
  const ref = useRef<HTMLDivElement>(null);

  // Roving tabindex: exactly one item is in the tab order.
  useEffect(() => {
    const items = Array.from(ref.current?.querySelectorAll<HTMLButtonElement>(ITEMS) ?? []);
    const current = items.find((item) => item.tabIndex === 0) ?? items[0];
    for (const item of items) item.tabIndex = item === current ? 0 : -1;
  });

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    onKeyDown?.(event);
    const items = Array.from(ref.current?.querySelectorAll<HTMLButtonElement>(ITEMS) ?? []);
    if (!items.length) return;
    const index = items.indexOf(document.activeElement as HTMLButtonElement);
    const next = {
      ArrowDown: (index + 1) % items.length,
      ArrowUp: (index <= 0 ? items.length : index) - 1,
      Home: 0,
      End: items.length - 1,
    }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    for (const item of items) item.tabIndex = -1;
    items[next].tabIndex = 0;
    items[next].focus();
  }

  return <div {...rest} ref={ref} role="menu" className={cx('cui-menu', className)} onKeyDown={handleKeyDown} />;
}

export interface MenuItemProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  icon?: ReactNode;
  shortcut?: string;
  /** Pass a boolean for a checkable item. */
  selected?: boolean;
  destructive?: boolean;
}

export const MenuItem = forwardRef<HTMLButtonElement, MenuItemProps>(function MenuItem(
  { icon, shortcut, selected, destructive, className, children, type = 'button', ...rest },
  ref,
) {
  return (
    <button
      {...rest}
      ref={ref}
      type={type}
      role={selected === undefined ? 'menuitem' : 'menuitemcheckbox'}
      aria-checked={selected}
      className={cx('cui-menu__item', destructive && 'cui-menu__item--destructive', className)}
    >
      {icon}
      <span className="cui-menu__label">{children}</span>
      {shortcut && <kbd className="cui-menu__shortcut">{shortcut}</kbd>}
      {selected && <Icon name="check" />}
    </button>
  );
});

export function MenuDivider() {
  return <div role="separator" className="cui-menu__divider" />;
}
