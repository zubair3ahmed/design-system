import { forwardRef, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes, useId } from 'react';
import { ErrorMessage, RequiredMark } from '../atoms/FieldParts';
import { Icon } from '../foundations/Icon';
import { cx } from '../foundations/utils';

interface FieldCommonProps {
  /** Visible label. If you omit it, pass aria-label. */
  label?: ReactNode;
  /** Stays visible when there is an error. */
  hint?: ReactNode;
  /** Error message. Marks the control invalid. */
  error?: ReactNode;
}

interface ShellProps extends FieldCommonProps {
  id: string | undefined;
  required?: boolean;
  disabled?: boolean;
  readOnly?: boolean;
  describedBy: string | undefined;
  className?: string;
  boxClassName?: string;
  size?: 'sm' | 'md';
  children: (control: { id: string; className: string; 'aria-invalid': true | undefined; 'aria-describedby': string | undefined }) => ReactNode;
}

function FieldShell({ id, label, hint, error, required, disabled, readOnly, describedBy, className, boxClassName, size = 'md', children }: ShellProps) {
  const generated = useId();
  const controlId = id ?? generated;
  const hintId = hint ? `${controlId}-hint` : undefined;
  const errorId = `${controlId}-error`;
  return (
    <div className={cx('cui-field', `cui-field--${size}`, !!error && 'cui-field--error', disabled && 'cui-field--disabled', readOnly && 'cui-field--readonly', className)}>
      {label && (
        <label className="cui-field__label" htmlFor={controlId}>
          {label}
          {required && <RequiredMark />}
        </label>
      )}
      <div className={cx('cui-field__box', boxClassName)}>
        {children({
          id: controlId,
          className: 'cui-field__control',
          'aria-invalid': error ? true : undefined,
          'aria-describedby': cx(describedBy, !!error && errorId, hintId) || undefined,
        })}
      </div>
      <ErrorMessage id={errorId}>{error}</ErrorMessage>
      {hint && (
        <span className="cui-field__hint" id={hintId}>
          {hint}
        </span>
      )}
    </div>
  );
}

export interface InputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'size'>, FieldCommonProps {
  size?: 'sm' | 'md';
  leadingIcon?: ReactNode;
  trailingIcon?: ReactNode;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { label, hint, error, size, leadingIcon, trailingIcon, id, className, 'aria-describedby': describedBy, ...rest },
  ref,
) {
  const shell = { id, label, hint, error, size, className, describedBy, required: rest.required, disabled: rest.disabled, readOnly: rest.readOnly };
  return (
    <FieldShell {...shell}>
      {(control) => (
        <>
          {leadingIcon}
          <input {...rest} {...control} ref={ref} />
          {!!error && <Icon name="alert-triangle" className="cui-field__error-icon" />}
          {trailingIcon}
        </>
      )}
    </FieldShell>
  );
});

export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement>, FieldCommonProps {}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(function Textarea(
  { label, hint, error, id, className, rows = 4, 'aria-describedby': describedBy, ...rest },
  ref,
) {
  const shell = { id, label, hint, error, className, describedBy, required: rest.required, disabled: rest.disabled, readOnly: rest.readOnly };
  return (
    <FieldShell {...shell} boxClassName="cui-field__box--textarea">
      {(control) => <textarea {...rest} {...control} rows={rows} ref={ref} />}
    </FieldShell>
  );
});

export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface SelectProps extends Omit<SelectHTMLAttributes<HTMLSelectElement>, 'size'>, FieldCommonProps {
  options?: SelectOption[];
  /** Shown until a value is chosen. */
  placeholder?: string;
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(function Select(
  { label, hint, error, options, placeholder, id, className, children, value, defaultValue, 'aria-describedby': describedBy, ...rest },
  ref,
) {
  const shell = { id, label, hint, error, className, describedBy, required: rest.required, disabled: rest.disabled };
  return (
    <FieldShell {...shell} boxClassName="cui-field__box--select">
      {(control) => (
        <>
          <select
            {...rest}
            {...control}
            ref={ref}
            value={value}
            defaultValue={value === undefined ? (defaultValue ?? (placeholder ? '' : undefined)) : undefined}
          >
            {placeholder && (
              <option value="" disabled>
                {placeholder}
              </option>
            )}
            {options?.map((option) => (
              <option key={option.value} value={option.value} disabled={option.disabled}>
                {option.label}
              </option>
            ))}
            {children}
          </select>
          {!!error && <Icon name="alert-triangle" className="cui-field__error-icon" />}
          <Icon name="chevron-down" />
        </>
      )}
    </FieldShell>
  );
});
