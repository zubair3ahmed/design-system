import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { ErrorMessage, RequiredMark } from '../atoms/FieldParts';
import { Tag } from '../atoms/Tag';
import { Icon } from '../foundations/Icon';
import { cx } from '../foundations/utils';

export interface ComboboxOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface ComboboxProps {
  label: ReactNode;
  options: ComboboxOption[];
  /** Selected values. With `multiple` off, the array holds one value or none. */
  value: string[];
  onChange: (value: string[]) => void;
  multiple?: boolean;
  placeholder?: string;
  emptyText?: string;
  hint?: ReactNode;
  error?: ReactNode;
  required?: boolean;
  disabled?: boolean;
  className?: string;
}

/** A text field that filters a list. Follows the ARIA combobox pattern. */
export function Combobox({ label, options, value, onChange, multiple, placeholder = 'Type to search', emptyText = 'No matches', hint, error, required, disabled, className }: ComboboxProps) {
  const id = useId();
  const list = useRef<HTMLUListElement>(null);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState<string | null>(null); // null = not typing
  const [active, setActive] = useState(0);

  const selected = options.filter((o) => value.includes(o.value));
  const text = query ?? (multiple ? '' : selected[0]?.label ?? '');
  const found = options.filter((o) => o.label.toLowerCase().includes((query ?? '').trim().toLowerCase()));
  const activeOption = open ? found[active] : undefined;

  useEffect(() => {
    list.current?.querySelector('[data-active]')?.scrollIntoView({ block: 'nearest' });
  }, [active, open]);

  const close = () => {
    setOpen(false);
    setQuery(null);
  };
  const choose = (option: ComboboxOption) => {
    if (option.disabled) return;
    if (multiple) {
      onChange(value.includes(option.value) ? value.filter((v) => v !== option.value) : [...value, option.value]);
      setQuery(null);
    } else {
      onChange([option.value]);
      close();
    }
  };

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.nativeEvent.isComposing) return;
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      if (!open) return setOpen(true);
      const step = event.key === 'ArrowDown' ? 1 : -1;
      setActive((i) => (found.length ? (i + step + found.length) % found.length : 0));
    } else if (event.key === 'Enter' && activeOption) {
      event.preventDefault();
      choose(activeOption);
    } else if (event.key === 'Escape' && open) {
      event.preventDefault();
      event.stopPropagation(); // do not also close a surrounding dialog
      close();
    } else if (event.key === 'Backspace' && multiple && !text && value.length) {
      onChange(value.slice(0, -1));
    }
  };

  return (
    <div className={cx('cui-combobox', !!error && 'cui-combobox--invalid', className)}>
      <label className="cui-combobox__label" htmlFor={id}>
        {label}
        {required && <RequiredMark />}
      </label>
      {multiple && selected.length > 0 && (
        <ul className="cui-combobox__tags" aria-label="Selected">
          {selected.map((o) => (
            <li key={o.value}>
              <Tag size="sm" disabled={disabled} onRemove={() => onChange(value.filter((v) => v !== o.value))}>{o.label}</Tag>
            </li>
          ))}
        </ul>
      )}
      <div className="cui-combobox__box">
        <input
          id={id}
          className="cui-combobox__input"
          role="combobox"
          aria-expanded={open}
          aria-controls={`${id}-list`}
          aria-autocomplete="list"
          aria-activedescendant={activeOption ? `${id}-${activeOption.value}` : undefined}
          aria-invalid={error ? true : undefined}
          aria-describedby={cx(!!error && `${id}-error`, !!hint && `${id}-hint`) || undefined}
          aria-required={required || undefined}
          autoComplete="off"
          disabled={disabled}
          placeholder={placeholder}
          value={text}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
            setActive(0);
            if (!multiple && !e.target.value) onChange([]);
          }}
          onClick={() => setOpen(true)}
          onKeyDown={onKeyDown}
          onBlur={close}
        />
        <Icon name="chevron-down" size={16} />
      </div>
      <ul
        ref={list}
        id={`${id}-list`}
        className="cui-combobox__list"
        role="listbox"
        aria-label={typeof label === 'string' ? label : 'Options'}
        aria-multiselectable={multiple || undefined}
        hidden={!open}
        // Keep focus in the input while clicking an option.
        onMouseDown={(e) => e.preventDefault()}
      >
        {found.map((o, i) => (
          <li
            key={o.value}
            id={`${id}-${o.value}`}
            role="option"
            className="cui-combobox__option"
            aria-selected={value.includes(o.value)}
            aria-disabled={o.disabled || undefined}
            data-active={i === active || undefined}
            onMouseMove={() => setActive(i)}
            onClick={() => choose(o)}
          >
            {o.label}
            {value.includes(o.value) && <Icon name="check" size={16} />}
          </li>
        ))}
      </ul>
      <p className="cui-combobox__empty" role="status">{open && found.length === 0 ? emptyText : ''}</p>
      <ErrorMessage id={`${id}-error`}>{error}</ErrorMessage>
      {hint && <p className="cui-combobox__hint" id={`${id}-hint`}>{hint}</p>}
    </div>
  );
}
