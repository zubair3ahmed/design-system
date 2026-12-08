import { useEffect, useId, useRef, useState, type FormEvent, type HTMLAttributes, type KeyboardEvent, type ReactNode } from 'react';
import { Badge } from '../components/Badge';
import { Button } from '../components/Button';
import { Tag } from '../components/Tag';
import { cx } from '../components/utils';
import { Icon } from '../icons/Icon';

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

export interface ChatMessageProps extends HTMLAttributes<HTMLElement> {
  from: 'user' | 'assistant';
  streaming?: boolean;
  /** Screen reader prefix. */
  authorLabel?: string;
}

/** AI-generated messages carry a visible "AI" label. */
export function ChatMessage({ from, streaming, authorLabel, className, children, ...rest }: ChatMessageProps) {
  return (
    <article {...rest} className={cx('cui-message', `cui-message--${from}`, className)} aria-busy={streaming || undefined}>
      <span className="cui-visually-hidden">{authorLabel ?? (from === 'user' ? 'You' : 'Assistant')}: </span>
      {from === 'assistant' && (
        <Badge size="sm" color="brand" aria-hidden="true">
          AI
        </Badge>
      )}
      <div className="cui-message__content">
        {children}
        {streaming && <span className="cui-message__cursor" aria-hidden="true" />}
      </div>
    </article>
  );
}

export interface PromptComposerProps {
  value: string;
  onChange: (value: string) => void;
  onSubmit: (value: string) => void;
  /** Generating or acting: the send button becomes Stop, and Escape stops too. */
  busy?: boolean;
  onStop?: () => void;
  label?: string;
  placeholder?: string;
  sendLabel?: string;
  stopLabel?: string;
}

export function PromptComposer({ value, onChange, onSubmit, busy, onStop, label = 'Message the assistant', placeholder = 'Describe what you want to get done', sendLabel = 'Send', stopLabel = 'Stop' }: PromptComposerProps) {
  function submit(event?: FormEvent) {
    event?.preventDefault();
    const text = value.trim();
    if (text && !busy) onSubmit(text);
  }
  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    // isComposing: Enter confirms an input-method candidate and must not send.
    if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault();
      submit();
    } else if (event.key === 'Escape' && busy) {
      event.preventDefault();
      onStop?.();
    }
  }
  return (
    <form className="cui-composer" onSubmit={submit}>
      <textarea className="cui-composer__input" aria-label={label} placeholder={placeholder} rows={2} value={value} onChange={(e) => onChange(e.target.value)} onKeyDown={handleKeyDown} />
      {busy && onStop ? (
        <Button variant="secondary" size="sm" onClick={onStop}>
          {stopLabel}
        </Button>
      ) : (
        <Button type="submit" size="sm">
          {sendLabel}
        </Button>
      )}
    </form>
  );
}

export interface SuggestionChipsProps {
  /** What the chips are, such as "Try asking" or "Which office?". */
  label: string;
  items: Array<{ label: string; onSelect: () => void }>;
}

/** Starter prompts and answer options. Offer ones that fit the current view. */
export function SuggestionChips({ label, items }: SuggestionChipsProps) {
  const id = useId();
  return (
    <div className="cui-chips" role="group" aria-labelledby={id}>
      <span className="cui-chips__label" id={id}>
        {label}
      </span>
      <div className="cui-chips__list">
        {items.map((item) => (
          <button key={item.label} type="button" className="cui-chip" onClick={item.onSelect}>
            {item.label}
          </button>
        ))}
      </div>
    </div>
  );
}

export interface ContextBarProps {
  items: Array<{ id: string; label: string }>;
  /** Lets people take information away from the assistant. */
  onRemove?: (id: string) => void;
  label?: string;
}

export function ContextBar({ items, onRemove, label = 'Using' }: ContextBarProps) {
  const id = useId();
  return (
    <div className="cui-context" role="group" aria-labelledby={id}>
      <span className="cui-context__label" id={id}>
        {label}
      </span>
      {items.length === 0 && <span className="cui-context__label">nothing from this screen</span>}
      {items.map((item) => (
        <Tag key={item.id} size="sm" onRemove={onRemove && (() => onRemove(item.id))} removeLabel={`Stop using ${item.label}`}>
          {item.label}
        </Tag>
      ))}
    </div>
  );
}

export interface Feedback {
  rating: 'up' | 'down';
  reason?: string;
}

export interface FeedbackBarProps {
  onFeedback: (feedback: Feedback) => void;
  onRegenerate?: () => void;
  reasons?: string[];
}

export function FeedbackBar({ onFeedback, onRegenerate, reasons = ['Incorrect', 'Too long', 'Wrong tone', 'Needs sources'] }: FeedbackBarProps) {
  const [rating, setRating] = useState<Feedback['rating']>();
  const [reason, setReason] = useState<string>();
  function rate(next: Feedback['rating']) {
    setRating(next);
    setReason(undefined);
    onFeedback({ rating: next });
  }
  return (
    <div className="cui-feedback">
      <div className="cui-feedback__row" role="group" aria-label="Rate this answer">
        <button type="button" className="cui-chip" aria-pressed={rating === 'up'} onClick={() => rate('up')}>
          Helpful
        </button>
        <button type="button" className="cui-chip" aria-pressed={rating === 'down'} onClick={() => rate('down')}>
          Not helpful
        </button>
        {onRegenerate && (
          <button type="button" className="cui-chip" onClick={onRegenerate}>
            Try again
          </button>
        )}
      </div>
      {rating === 'down' && (
        <div className="cui-feedback__row" role="group" aria-label="What was wrong?">
          {reasons.map((item) => (
            <button
              key={item}
              type="button"
              className="cui-chip"
              aria-pressed={reason === item}
              onClick={() => {
                setReason(item);
                onFeedback({ rating: 'down', reason: item });
              }}
            >
              {item}
            </button>
          ))}
        </div>
      )}
      <span className="cui-visually-hidden" role="status">
        {rating ? 'Feedback recorded' : ''}
      </span>
    </div>
  );
}
