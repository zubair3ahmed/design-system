import { type ReactNode, useId } from 'react';
import { Button } from '../atoms/Button';
import { Icon } from '../foundations/Icon';
import type { IconName } from '../foundations/icon-data';
import { useDialog } from '../foundations/useDialog';
import { cx } from '../foundations/utils';

export interface ModalAction {
  label: string;
  onClick: () => void;
  loading?: boolean;
  /** id of a <form> in the dialog: the button submits it, and Enter works in its fields. */
  form?: string;
}

export interface ModalProps {
  open: boolean;
  /** Called for the close button and Escape. Set `open` to false in response. */
  onClose: () => void;
  tone?: 'brand' | 'warning' | 'error';
  title: ReactNode;
  children?: ReactNode;
  /** Destructive styling when tone is "error". */
  primaryAction?: ModalAction;
  secondaryAction?: ModalAction;
  closeLabel?: string;
  className?: string;
}

const ICONS: Record<NonNullable<ModalProps['tone']>, IconName> = { brand: 'info', warning: 'alert-triangle', error: 'trash' };

/** Built on <dialog>.showModal(): the browser traps focus, handles Escape and restores focus on close. */
export function Modal({ open, onClose, tone = 'brand', title, children, primaryAction, secondaryAction, closeLabel = 'Close', className }: ModalProps) {
  const dialog = useDialog(open, onClose);
  const id = useId();

  return (
    <dialog
      {...dialog}
      className={cx('cui-modal', `cui-modal--${tone}`, className)}
      aria-labelledby={`${id}-title`}
      aria-describedby={children ? `${id}-body` : undefined}
    >
      <div className="cui-modal__header">
        <span className="cui-modal__badge" aria-hidden="true">
          <Icon name={ICONS[tone]} />
        </span>
        <div className="cui-modal__text">
          <h2 className="cui-modal__title" id={`${id}-title`}>
            {title}
          </h2>
          {children && (
            <div className="cui-modal__body" id={`${id}-body`}>
              {children}
            </div>
          )}
        </div>
        <button type="button" className="cui-modal__close" aria-label={closeLabel} onClick={onClose}>
          <Icon name="close" size={20} />
        </button>
      </div>
      {(primaryAction || secondaryAction) && (
        <div className="cui-modal__footer">
          {secondaryAction && (
            <Button variant="secondary" loading={secondaryAction.loading} onClick={secondaryAction.onClick}>
              {secondaryAction.label}
            </Button>
          )}
          {primaryAction && (
            <Button
              variant={tone === 'error' ? 'destructive' : 'primary'}
              loading={primaryAction.loading}
              type={primaryAction.form ? 'submit' : 'button'}
              form={primaryAction.form}
              onClick={primaryAction.onClick}
            >
              {primaryAction.label}
            </Button>
          )}
        </div>
      )}
    </dialog>
  );
}
