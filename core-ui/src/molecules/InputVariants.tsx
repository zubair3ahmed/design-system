import { forwardRef, useState } from 'react';
import { Icon } from '../foundations/Icon';
import { Input, type InputProps } from './Field';

export interface PasswordInputProps extends Omit<InputProps, 'type' | 'trailingIcon'> {
  showLabel?: string;
  hideLabel?: string;
}

export const PasswordInput = forwardRef<HTMLInputElement, PasswordInputProps>(function PasswordInput(
  { showLabel = 'Show', hideLabel = 'Hide', autoComplete = 'current-password', ...rest },
  ref,
) {
  const [visible, setVisible] = useState(false);
  return (
    <Input
      {...rest}
      ref={ref}
      type={visible ? 'text' : 'password'}
      autoComplete={autoComplete}
      trailingIcon={
        <button type="button" className="cui-field__reveal" disabled={rest.disabled} onClick={() => setVisible((v) => !v)}>
          {visible ? hideLabel : showLabel}
          <span className="cui-visually-hidden"> password</span>
        </button>
      }
    />
  );
});

export const SearchInput = forwardRef<HTMLInputElement, Omit<InputProps, 'type' | 'leadingIcon'>>(function SearchInput(
  { size = 'sm', placeholder = 'Search', ...rest },
  ref,
) {
  return (
    <Input
      aria-label={rest.label ? undefined : placeholder}
      {...rest}
      ref={ref}
      size={size}
      type="search"
      placeholder={placeholder}
      leadingIcon={<Icon name="search" />}
    />
  );
});
