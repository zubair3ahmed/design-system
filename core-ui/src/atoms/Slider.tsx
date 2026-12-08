import { forwardRef, useId, useState, type InputHTMLAttributes, type ReactNode } from 'react';
import { cx } from '../foundations/utils';

export interface SliderProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label: ReactNode;
  hint?: ReactNode;
  /** Turns the number into the text shown and announced, for example "20 seats". */
  formatValue?: (value: number) => string;
}

/** Native range input, so arrows, Home, End and Page keys work. */
export const Slider = forwardRef<HTMLInputElement, SliderProps>(function Slider(
  { label, hint, formatValue = String, className, id, value, defaultValue, min = 0, max = 100, onChange, ...rest },
  ref,
) {
  const generated = useId();
  const inputId = id ?? generated;
  const [own, setOwn] = useState(Number(defaultValue ?? min));
  const current = value === undefined ? own : Number(value);
  return (
    <div className={cx('cui-slider', className)}>
      <div className="cui-slider__header">
        <label className="cui-slider__label" htmlFor={inputId}>{label}</label>
        <output className="cui-slider__value" htmlFor={inputId}>{formatValue(current)}</output>
      </div>
      <input
        {...rest}
        ref={ref}
        id={inputId}
        type="range"
        className="cui-slider__input"
        min={min}
        max={max}
        value={current}
        aria-valuetext={formatValue(current)}
        aria-describedby={hint ? `${inputId}-hint` : undefined}
        onChange={(event) => {
          setOwn(Number(event.target.value));
          onChange?.(event);
        }}
      />
      {hint && <p className="cui-slider__hint" id={`${inputId}-hint`}>{hint}</p>}
    </div>
  );
});
