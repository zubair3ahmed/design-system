import { cloneElement, type ReactElement, type ReactNode, useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { cx } from '../foundations/utils';

export interface TooltipProps {
  /** One focusable element, such as a button or link. */
  children: ReactElement<{ 'aria-describedby'?: string }>;
  content: ReactNode;
  title?: ReactNode;
  placement?: 'top' | 'bottom' | 'left' | 'right';
  theme?: 'dark' | 'light';
}

export function Tooltip({ children, content, title, placement = 'top', theme = 'dark' }: TooltipProps) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const bubble = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      event.preventDefault(); // dismisses the tooltip, not a surrounding dialog
      setOpen(false);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);

  // Nudge top and bottom tooltips back inside the viewport.
  useLayoutEffect(() => {
    const el = bubble.current;
    if (!open || !el || placement === 'left' || placement === 'right') return;
    el.style.removeProperty('--_shift');
    const { left, right } = el.getBoundingClientRect();
    const max = document.documentElement.clientWidth - 8;
    const shift = left < 8 ? 8 - left : right > max ? max - right : 0;
    if (shift) el.style.setProperty('--_shift', `${shift}px`);
  }, [open, placement]);

  return (
    <span
      className="cui-tooltip-anchor"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
      onFocus={() => setOpen(true)}
      onBlur={() => setOpen(false)}
    >
      {cloneElement(children, { 'aria-describedby': cx(children.props['aria-describedby'], id) })}
      <span ref={bubble} role="tooltip" id={id} className={cx('cui-tooltip', `cui-tooltip--${theme}`, `cui-tooltip--${placement}`, open && 'cui-tooltip--open')}>
        {title && <span className="cui-tooltip__title">{title}</span>}
        <span>{content}</span>
      </span>
    </span>
  );
}
