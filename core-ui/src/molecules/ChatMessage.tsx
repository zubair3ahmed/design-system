import type { HTMLAttributes } from 'react';
import { Badge } from '../atoms/Badge';
import { cx } from '../foundations/utils';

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
