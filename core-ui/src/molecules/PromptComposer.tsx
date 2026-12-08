import type { FormEvent, KeyboardEvent } from 'react';
import { Button } from '../atoms/Button';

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
