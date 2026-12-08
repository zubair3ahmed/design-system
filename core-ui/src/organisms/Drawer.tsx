import { type MouseEventHandler, type ReactNode, useId } from 'react';
import { Icon } from '../foundations/Icon';
import { useDialog } from '../foundations/useDialog';
import { cx } from '../foundations/utils';

export interface DrawerProps {
  open: boolean;
  onClose: () => void;
  title: ReactNode;
  side?: 'start' | 'end';
  /** Usually Buttons. */
  footer?: ReactNode;
  closeLabel?: string;
  className?: string;
  children?: ReactNode;
  onClick?: MouseEventHandler;
}

/** A side panel for details and editing, built on <dialog>. */
export function Drawer({ open, onClose, title, side = 'end', footer, closeLabel = 'Close', className, children, onClick }: DrawerProps) {
  const dialog = useDialog(open, onClose);
  const id = useId();
  return (
    <dialog {...dialog} className={cx('cui-drawer', `cui-drawer--${side}`, className)} aria-labelledby={id} onClick={onClick}>
      <div className="cui-drawer__header">
        <h2 className="cui-drawer__title" id={id}>
          {title}
        </h2>
        <button type="button" className="cui-drawer__close" aria-label={closeLabel} onClick={onClose}>
          <Icon name="close" size={20} />
        </button>
      </div>
      <div className="cui-drawer__body">{children}</div>
      {footer && <div className="cui-drawer__footer">{footer}</div>}
    </dialog>
  );
}
