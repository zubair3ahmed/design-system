import type { ReactNode } from 'react';
import { cx } from '../foundations/utils';

/** Visual marker only: the control's `required` attribute is what assistive technology reads. */
export function RequiredMark() {
  return (
    <span className="cui-required" aria-hidden="true">
      *
    </span>
  );
}

/** Always rendered, so that an error appearing later is announced. */
export function ErrorMessage({ id, children }: { id: string; children: ReactNode }) {
  return (
    <span id={id} className={cx(children ? 'cui-field__error' : 'cui-visually-hidden')} aria-live="polite">
      {children}
    </span>
  );
}
