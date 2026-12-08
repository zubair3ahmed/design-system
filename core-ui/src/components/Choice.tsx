import {
  createContext,
  forwardRef,
  useContext,
  useEffect,
  useId,
  useImperativeHandle,
  useRef,
  type FieldsetHTMLAttributes,
  type InputHTMLAttributes,
  type ReactNode,
} from 'react';
import { ErrorMessage, RequiredMark } from './FieldParts';
import { cx } from './utils';

export interface ChoiceProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'size' | 'type'> {
  size?: 'sm' | 'md';
  /** Visible label. If you omit it, pass aria-label. */
  label?: ReactNode;
  supportingText?: ReactNode;
  error?: ReactNode;
}

interface BaseProps extends ChoiceProps {
  type: 'checkbox' | 'radio';
  kind?: 'toggle';
  adornment: ReactNode;
}

const ChoiceBase = forwardRef<HTMLInputElement, BaseProps>(function ChoiceBase(
  { size = 'md', label, supportingText, error, kind, adornment, className, disabled, id, ...rest },
  ref,
) {
  const generated = useId();
  const inputId = id ?? generated;
  const labelId = label ? `${inputId}-label` : undefined;
  const supportingId = supportingText ? `${inputId}-supporting` : undefined;
  const errorId = `${inputId}-error`;
  // Wrapping in <label> makes the whole row the hit target.
  return (
    <label className={cx('cui-choice', `cui-choice--${size}`, kind && `cui-choice--${kind}`, !!error && 'cui-choice--error', disabled && 'cui-choice--disabled', className)}>
      <span className="cui-choice__control">
        <input
          aria-labelledby={labelId}
          aria-describedby={cx(!!error && errorId, supportingId) || undefined}
          aria-invalid={error ? true : undefined}
          {...rest}
          ref={ref}
          id={inputId}
          disabled={disabled}
          className="cui-choice__input"
        />
        {adornment}
      </span>
      <span className="cui-choice__text">
        {label && (
          <span className="cui-choice__label" id={labelId}>
            {label}
            {rest.required && <RequiredMark />}
          </span>
        )}
        {supportingText && (
          <span className="cui-choice__supporting" id={supportingId}>
            {supportingText}
          </span>
        )}
        <ErrorMessage id={errorId}>{error}</ErrorMessage>
      </span>
    </label>
  );
});

export interface CheckboxProps extends ChoiceProps {
  indeterminate?: boolean;
}

export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(function Checkbox({ indeterminate, ...rest }, ref) {
  const inner = useRef<HTMLInputElement>(null);
  useImperativeHandle(ref, () => inner.current as HTMLInputElement);
  // No dependency array: a click clears `indeterminate` in the DOM, so re-apply after every render.
  useEffect(() => {
    if (inner.current) inner.current.indeterminate = !!indeterminate;
  });
  return (
    <ChoiceBase
      {...rest}
      ref={inner}
      type="checkbox"
      adornment={
        <>
          <svg className="cui-choice__mark cui-choice__mark--check" viewBox="0 0 12 12" aria-hidden="true">
            <path d="M2 6.5 4.8 9 10 3.5" />
          </svg>
          <svg className="cui-choice__mark cui-choice__mark--dash" viewBox="0 0 12 12" aria-hidden="true">
            <path d="M2.5 6h7" />
          </svg>
        </>
      }
    />
  );
});

const RadioGroupContext = createContext<{ name: string; required?: boolean } | null>(null);

export const Radio = forwardRef<HTMLInputElement, ChoiceProps>(function Radio({ name, ...rest }, ref) {
  const group = useContext(RadioGroupContext);
  return (
    <ChoiceBase
      {...rest}
      name={name ?? group?.name}
      // The group's legend carries the asterisk, so the attribute goes straight to the input.
      aria-required={group?.required || undefined}
      ref={ref}
      type="radio"
      adornment={<span className="cui-choice__dot" />}
    />
  );
});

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

export const Toggle = forwardRef<HTMLInputElement, ChoiceProps>(function Toggle(props, ref) {
  return <ChoiceBase {...props} ref={ref} type="checkbox" role="switch" kind="toggle" adornment={<span className="cui-choice__knob" />} />;
});
