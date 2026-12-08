import { cloneElement, useEffect, useId, useLayoutEffect, useRef, useState, type KeyboardEvent, type MouseEvent, type ReactElement, type ReactNode } from 'react';
import { Menu } from './Menu';

export interface MenuButtonProps {
  /** A button, such as <Button>. */
  trigger: ReactElement<Record<string, unknown>>;
  /** MenuItem and MenuDivider elements. */
  children: ReactNode;
  /** Which edge of the trigger the menu lines up with. */
  align?: 'start' | 'end';
}

const ITEMS = '[role^="menuitem"]:not(:disabled)';

/** ARIA menu button: opens with click, Enter, Space or arrows; Escape returns focus to the trigger. */
export function MenuButton({ trigger, children, align = 'start' }: MenuButtonProps) {
  const id = useId();
  const triggerId = (trigger.props.id as string | undefined) ?? `${id}-trigger`;
  const [open, setOpen] = useState<false | 'first' | 'last'>(false);
  const root = useRef<HTMLSpanElement>(null);

  const triggerElement = () => root.current?.firstElementChild as HTMLElement | null;
  function close(returnFocus: boolean) {
    setOpen(false);
    if (returnFocus) triggerElement()?.focus();
  }

  // Fixed positioning, so a scrolling table or card cannot clip the menu.
  useLayoutEffect(() => {
    if (!open) return;
    const anchor = triggerElement();
    const menu = root.current?.querySelector<HTMLElement>('[role="menu"]');
    if (!anchor || !menu) return;
    const a = anchor.getBoundingClientRect();
    const { offsetWidth: width, offsetHeight: height } = menu;
    const rtl = getComputedStyle(anchor).direction === 'rtl';
    const left = (align === 'start') !== rtl ? a.left : a.right - width;
    const below = a.bottom + 4 + height <= window.innerHeight || a.top - 4 - height < 0;
    menu.style.left = `${Math.max(8, Math.min(left, document.documentElement.clientWidth - width - 8))}px`;
    menu.style.top = `${below ? a.bottom + 4 : a.top - 4 - height}px`;
    const items = menu.querySelectorAll<HTMLElement>(ITEMS);
    items[open === 'last' ? items.length - 1 : 0]?.focus({ preventScroll: true });
  }, [open, align]);

  useEffect(() => {
    if (!open) return;
    const outside = (event: Event) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    };
    const dismiss = () => setOpen(false);
    document.addEventListener('pointerdown', outside);
    window.addEventListener('scroll', outside, true);
    window.addEventListener('resize', dismiss);
    return () => {
      document.removeEventListener('pointerdown', outside);
      window.removeEventListener('scroll', outside, true);
      window.removeEventListener('resize', dismiss);
    };
  }, [open]);

  function handleKeyDown(event: KeyboardEvent) {
    if (!open) {
      if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        event.preventDefault();
        setOpen(event.key === 'ArrowUp' ? 'last' : 'first');
      }
    } else if (event.key === 'Escape') {
      event.preventDefault(); // keeps a surrounding dialog open
      close(true);
    } else if (event.key === 'Tab') {
      close(true);
    }
  }

  return (
    <span ref={root} className="cui-menu-button" onKeyDown={handleKeyDown}>
      {cloneElement(trigger, {
        id: triggerId,
        'aria-haspopup': 'menu',
        'aria-expanded': !!open,
        'aria-controls': open ? `${id}-menu` : undefined,
        onClick: (event: MouseEvent) => {
          (trigger.props.onClick as ((e: MouseEvent) => void) | undefined)?.(event);
          setOpen(open ? false : 'first');
        },
      })}
      {open && (
        <Menu
          id={`${id}-menu`}
          aria-labelledby={triggerId}
          className="cui-menu--floating"
          onClick={(event) => {
            if ((event.target as HTMLElement).closest(ITEMS)) close(true);
          }}
        >
          {children}
        </Menu>
      )}
    </span>
  );
}
