import { useId, type FormHTMLAttributes, type ReactNode } from 'react';
import { cx } from '../foundations/utils';

export interface SettingsSectionProps extends Omit<FormHTMLAttributes<HTMLFormElement>, 'title'> {
  title: ReactNode;
  description?: ReactNode;
  /** Usually Cancel and Save buttons. Save should be type="submit". */
  footer?: ReactNode;
  headingLevel?: 2 | 3;
}

/** One group of settings that is saved on its own. Submitting never reloads the page. */
export function SettingsSection({ title, description, footer, headingLevel = 2, className, children, onSubmit, ...rest }: SettingsSectionProps) {
  const id = useId();
  const Heading = `h${headingLevel}` as const;
  return (
    <form
      noValidate
      {...rest}
      aria-labelledby={id}
      className={cx('cui-settings', className)}
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit?.(event);
      }}
    >
      <div className="cui-settings__intro">
        <Heading className="cui-settings__title" id={id}>{title}</Heading>
        {description && <p className="cui-settings__description">{description}</p>}
      </div>
      <div className="cui-settings__panel">
        <div className="cui-settings__fields">{children}</div>
        {footer && <div className="cui-settings__footer">{footer}</div>}
      </div>
    </form>
  );
}
