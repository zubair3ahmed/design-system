import { type HTMLAttributes, type ReactNode, useEffect, useId, useRef } from 'react';
import { Icon } from '../foundations/Icon';
import { cx } from '../foundations/utils';

export interface CopilotPanelProps extends Omit<HTMLAttributes<HTMLElement>, 'title'> {
  title: ReactNode;
  /** Usually <AgentStatus>. */
  status?: ReactNode;
  onClose?: () => void;
  closeLabel?: string;
  /** Usually <ContextBar> and <PromptComposer>. */
  footer?: ReactNode;
}

export function CopilotPanel({ title, status, onClose, closeLabel = 'Close assistant', footer, className, children, ...rest }: CopilotPanelProps) {
  const id = useId();
  const panel = useRef<HTMLElement>(null);
  const body = useRef<HTMLDivElement>(null);

  // Cards close and context chips disappear when used. If the control that had focus is removed,
  // keep keyboard users in the conversation instead of dropping them at the top of the page.
  useEffect(() => {
    const root = panel.current!;
    let last: Element | null = null;
    const remember = (event: Event) => {
      last = root.contains(event.target as Node) ? (event.target as Element) : null;
    };
    const observer = new MutationObserver(() => {
      if (!last || last.isConnected) return;
      last = null;
      if (document.activeElement === document.body) body.current?.focus({ preventScroll: true });
    });
    observer.observe(root, { childList: true, subtree: true });
    document.addEventListener('focusin', remember);
    document.addEventListener('pointerdown', remember);
    return () => {
      observer.disconnect();
      document.removeEventListener('focusin', remember);
      document.removeEventListener('pointerdown', remember);
    };
  }, []);

  return (
    <section {...rest} ref={panel} aria-labelledby={id} className={cx('cui-copilot', className)}>
      <div className="cui-copilot__header">
        <div className="cui-copilot__titles">
          <h2 className="cui-copilot__title" id={id}>
            {title}
          </h2>
          {status}
        </div>
        {onClose && (
          <button type="button" className="cui-copilot__close" aria-label={closeLabel} onClick={onClose}>
            <Icon name="close" size={20} />
          </button>
        )}
      </div>
      {/* Focusable so that keyboard users can scroll it. */}
      <div ref={body} className="cui-copilot__body" tabIndex={0} role="group" aria-label="Conversation">
        {children}
      </div>
      {footer && <div className="cui-copilot__footer">{footer}</div>}
    </section>
  );
}
