import { createContext, type ReactNode, useCallback, useContext, useId, useState, useSyncExternalStore } from 'react';
import { Button, type ButtonProps } from '../atoms/Button';
import { cx } from '../foundations/utils';
import { Drawer } from '../organisms/Drawer';

interface ShellState {
  expanded: boolean;
  toggle: () => void;
}

const ShellContext = createContext<ShellState | null>(null);

function useMediaQuery(query: string) {
  const subscribe = useCallback(
    (onChange: () => void) => {
      const list = window.matchMedia(query);
      list.addEventListener('change', onChange);
      return () => list.removeEventListener('change', onChange);
    },
    [query],
  );
  return useSyncExternalStore(subscribe, () => window.matchMedia(query).matches, () => false);
}

export interface AppShellProps {
  header?: ReactNode;
  /** Shown beside the content on wide screens, and in a drawer below 768px. */
  sidebar?: ReactNode;
  aside?: ReactNode;
  children: ReactNode;
  height?: string;
  sidebarLabel?: string;
  skipLabel?: string;
  className?: string;
}

export function AppShell({ header, sidebar, aside, children, height = '100dvh', sidebarLabel = 'Menu', skipLabel = 'Skip to content', className }: AppShellProps) {
  const mainId = useId();
  const narrow = useMediaQuery('(max-width: 767px)');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const state: ShellState = {
    expanded: narrow ? drawerOpen : !collapsed,
    toggle: () => (narrow ? setDrawerOpen((v) => !v) : setCollapsed((v) => !v)),
  };

  return (
    <ShellContext.Provider value={state}>
      <div className={cx('cui-shell', className)} style={{ height }}>
        <a
          className="cui-skip"
          href={`#${mainId}`}
          onClick={(event) => {
            event.preventDefault(); // leaves the URL alone, so hash routers keep working
            document.getElementById(mainId)?.focus();
          }}
        >
          {skipLabel}
        </a>
        {header && <header className="cui-shell__header">{header}</header>}
        <div className="cui-shell__body">
          {sidebar && !narrow && !collapsed && <div className="cui-shell__sidebar">{sidebar}</div>}
          <main className="cui-shell__main" id={mainId} tabIndex={-1}>
            {children}
          </main>
          {aside && <aside className="cui-shell__aside">{aside}</aside>}
        </div>
        {sidebar && narrow && (
          <Drawer
            side="start"
            open={drawerOpen}
            onClose={() => setDrawerOpen(false)}
            title={sidebarLabel}
            onClick={(event) => {
              if ((event.target as HTMLElement).closest('.cui-nav__item')) setDrawerOpen(false);
            }}
          >
            {sidebar}
          </Drawer>
        )}
      </div>
    </ShellContext.Provider>
  );
}

/** Collapses the sidebar, or opens it as a drawer on small screens. */
export function SidebarTrigger({ children = 'Menu', onClick, ...rest }: ButtonProps) {
  const shell = useContext(ShellContext);
  if (!shell) throw new Error('SidebarTrigger must be inside <AppShell>.');
  return (
    <Button
      variant="tertiary"
      size="sm"
      {...rest}
      aria-expanded={shell.expanded}
      onClick={(event) => {
        onClick?.(event);
        shell.toggle();
      }}
    >
      {children}
    </Button>
  );
}
