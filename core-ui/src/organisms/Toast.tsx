import { createContext, type ReactNode, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { Alert } from '../molecules/Alert';

export interface ToastOptions {
  title: ReactNode;
  description?: ReactNode;
  variant?: 'info' | 'success' | 'warning' | 'error';
  action?: { label: string; onClick: () => void };
  /**
   * Milliseconds before it closes; null keeps it open. Defaults to 6000, except that warnings,
   * errors and toasts with an action stay until dismissed.
   */
  duration?: number | null;
}

type ToastEntry = ToastOptions & { id: number };

interface ToastApi {
  toast: (options: ToastOptions) => number;
  dismiss: (id: number) => void;
}

const ToastContext = createContext<ToastApi | null>(null);

export function useToast(): ToastApi {
  const api = useContext(ToastContext);
  if (!api) throw new Error('useToast must be used inside <ToastProvider>.');
  return api;
}

function ToastItem({ entry, dismiss, dismissLabel }: { entry: ToastEntry; dismiss: (id: number) => void; dismissLabel: string }) {
  const { id, title, description, variant = 'info', action } = entry;
  const duration = entry.duration !== undefined ? entry.duration : action || variant === 'warning' || variant === 'error' ? null : 6000;
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);

  useEffect(() => {
    if (duration === null || hovered || focused) return;
    const timer = setTimeout(() => dismiss(id), duration);
    return () => clearTimeout(timer);
  }, [id, duration, hovered, focused, dismiss]);

  return (
    <Alert
      variant={variant}
      appearance="outline"
      className="cui-toast"
      // The surrounding live region announces it; errors interrupt.
      role={variant === 'error' ? 'alert' : 'group'}
      title={title}
      action={action}
      onDismiss={() => dismiss(id)}
      dismissLabel={dismissLabel}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
    >
      {description}
    </Alert>
  );
}

export interface ToastProviderProps {
  children: ReactNode;
  label?: string;
  dismissLabel?: string;
}

export function ToastProvider({ children, label = 'Notifications', dismissLabel = 'Dismiss' }: ToastProviderProps) {
  const [toasts, setToasts] = useState<ToastEntry[]>([]);
  const nextId = useRef(0);
  const toast = useCallback((options: ToastOptions) => {
    const id = ++nextId.current;
    setToasts((current) => [...current, { ...options, id }]);
    return id;
  }, []);
  const dismiss = useCallback((id: number) => setToasts((current) => current.filter((t) => t.id !== id)), []);

  return (
    <ToastContext.Provider value={{ toast, dismiss }}>
      {children}
      <section className="cui-toasts" aria-label={label} aria-live="polite" aria-relevant="additions">
        {toasts.map((entry) => (
          <ToastItem key={entry.id} entry={entry} dismiss={dismiss} dismissLabel={dismissLabel} />
        ))}
      </section>
    </ToastContext.Provider>
  );
}
