import { createContext, type ReactNode, useCallback, useContext, useRef, useState } from 'react';
import { Modal } from './Modal';

export interface ConfirmOptions {
  title: ReactNode;
  description?: ReactNode;
  tone?: 'brand' | 'warning' | 'error';
  /** Name the action, such as "Delete project", rather than "OK". */
  confirmLabel?: string;
  cancelLabel?: string;
}

type Confirm = (options: ConfirmOptions) => Promise<boolean>;

const ConfirmContext = createContext<Confirm | null>(null);

/** `if (await confirm({ title: 'Delete project?', tone: 'error' })) …` */
export function useConfirm(): Confirm {
  const confirm = useContext(ConfirmContext);
  if (!confirm) throw new Error('useConfirm must be used inside <ConfirmProvider>.');
  return confirm;
}

export function ConfirmProvider({ children }: { children: ReactNode }) {
  const [options, setOptions] = useState<ConfirmOptions | null>(null);
  const [open, setOpen] = useState(false);
  const resolver = useRef<((answer: boolean) => void) | null>(null);

  const confirm = useCallback<Confirm>((next) => {
    resolver.current?.(false);
    setOptions(next);
    setOpen(true);
    return new Promise<boolean>((resolve) => {
      resolver.current = resolve;
    });
  }, []);

  function answer(value: boolean) {
    resolver.current?.(value);
    resolver.current = null;
    setOpen(false);
  }

  return (
    <ConfirmContext.Provider value={confirm}>
      {children}
      {options && (
        <Modal
          open={open}
          onClose={() => answer(false)}
          tone={options.tone}
          title={options.title}
          secondaryAction={{ label: options.cancelLabel ?? 'Cancel', onClick: () => answer(false) }}
          primaryAction={{ label: options.confirmLabel ?? 'Confirm', onClick: () => answer(true) }}
        >
          {options.description}
        </Modal>
      )}
    </ConfirmContext.Provider>
  );
}
