import { useEffect, useId, useRef, useState, type HTMLAttributes, type ReactNode } from 'react';
import { Button } from '../atoms/Button';
import { cx } from '../foundations/utils';

export interface CopyFieldProps extends HTMLAttributes<HTMLDivElement> {
  label: ReactNode;
  value: string;
  /** Masked until the person chooses to show it. Use for API keys. */
  secret?: boolean;
  hint?: ReactNode;
}

export function CopyField({ label, value, secret, hint, className, ...rest }: CopyFieldProps) {
  const id = useId();
  const input = useRef<HTMLInputElement>(null);
  const [visible, setVisible] = useState(!secret);
  const [status, setStatus] = useState('');
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setStatus('Copied');
    } catch {
      setVisible(true);
      setTimeout(() => input.current?.select(), 0);
      setStatus('Could not copy. The text is selected so you can copy it yourself.');
    }
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setStatus(''), 4000);
  };

  return (
    <div {...rest} className={cx('cui-copy', className)}>
      <label className="cui-copy__label" htmlFor={id}>{label}</label>
      <div className="cui-copy__row">
        <input ref={input} id={id} className="cui-copy__input" dir="ltr" readOnly type={visible ? 'text' : 'password'} value={value} aria-describedby={hint ? `${id}-hint` : undefined} />
        {secret && (
          <Button size="sm" variant="tertiary" aria-pressed={visible} onClick={() => setVisible((v) => !v)}>
            {visible ? 'Hide' : 'Show'}
          </Button>
        )}
        <Button size="sm" variant="secondary" onClick={copy}>Copy</Button>
      </div>
      {hint && <p className="cui-copy__hint" id={`${id}-hint`}>{hint}</p>}
      <p className="cui-copy__status" role="status">{status}</p>
    </div>
  );
}
