import { type FieldsetHTMLAttributes, type ReactNode, useId } from 'react';
import { RadioGroupContext } from '../atoms/Choice';
import { ErrorMessage, RequiredMark } from '../atoms/FieldParts';
import { cx } from '../foundations/utils';

export interface RadioGroupProps extends FieldsetHTMLAttributes<HTMLFieldSetElement> {
  legend: ReactNode;
  /** Shared by the radios inside. Generated if omitted. */
  name?: string;
  required?: boolean;
  hint?: ReactNode;
  error?: ReactNode;
}

export function RadioGroup({ legend, name, required, hint, error, className, children, ...rest }: RadioGroupProps) {
  const generated = useId();
  const hintId = hint ? `${generated}-hint` : undefined;
  const errorId = `${generated}-error`;
  return (
    <fieldset {...rest} className={cx('cui-radio-group', className)} aria-describedby={cx(!!error && errorId, hintId) || undefined}>
      <legend className="cui-radio-group__legend">
        {legend}
        {required && <RequiredMark />}
      </legend>
      <RadioGroupContext.Provider value={{ name: name ?? generated, required }}>{children}</RadioGroupContext.Provider>
      <ErrorMessage id={errorId}>{error}</ErrorMessage>
      {hint && (
        <span className="cui-field__hint" id={hintId}>
          {hint}
        </span>
      )}
    </fieldset>
  );
}
