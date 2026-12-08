import { useEffect, useState, useSyncExternalStore } from 'react';
import { createRoot } from 'react-dom/client';
import { AppShell, Button, CommandPalette, ConfirmProvider, Icon, Nav, NavItem, SidebarTrigger, Toggle, ToastProvider, type Command } from '../src';
import { AIPatterns } from './ai';
import { Copilot } from './copilot';
import { Dashboard } from './dashboard';
import { Tokens } from './tokens';
import { Account, Analytics, AuditLog, Billing, Help, Notifications, Projects, Settings } from './app-pages';
import { Atomic } from './atomic';
import { SCREENS } from './screens';
import { Actions, Data, Feedback, Forms, Foundations, Guidelines, Navigation, Overlays, Overview } from './pages';

const SECTIONS = [
  { title: 'Start', pages: [['overview', 'Overview'], ['atomic', 'Atomic design'], ['guidelines', 'Guidelines']] },
  { title: 'Pages', pages: [['analytics', 'Dashboard'], ['dashboard', 'Team'], ['account', 'Account detail'], ['projects', 'Projects'], ['billing', 'Billing'], ['settings', 'Settings'], ['notifications', 'Notifications'], ['audit', 'Audit log'], ['help', 'Help']] },
  { title: 'AI', pages: [['ai', 'AI patterns'], ['copilot', 'Copilot sample']] },
  { title: 'Foundations', pages: [['colors', 'Tokens'], ['foundations', 'Type and shape']] },
  { title: 'Components', pages: [['actions', 'Actions'], ['forms', 'Forms'], ['feedback', 'Feedback'], ['overlays', 'Overlays'], ['navigation', 'Navigation'], ['data', 'Data display']] },
  { title: 'Full screens', pages: SCREENS.map(([id, label]) => [`screen/${id}`, label] as const) },
] as const;

const ALL = SECTIONS.flatMap((s) => s.pages.map(([id, label]) => ({ id: id as string, label: label as string, group: s.title as string })));

const subscribe = (onChange: () => void) => {
  window.addEventListener('hashchange', onChange);
  return () => window.removeEventListener('hashchange', onChange);
};

const query = new URLSearchParams(location.search);

function App() {
  const hash = useSyncExternalStore(subscribe, () => location.hash);
  const route = ALL.find((p) => `#/${p.id}` === hash)?.id ?? 'overview';
  const [theme, setTheme] = useState<'light' | 'dark'>(
    query.get('theme') === 'dark' || (!query.get('theme') && matchMedia('(prefers-color-scheme: dark)').matches) ? 'dark' : 'light',
  );
  const [compact, setCompact] = useState(query.get('density') === 'compact');
  const [rtl, setRtl] = useState(query.get('dir') === 'rtl');
  const [palette, setPalette] = useState(false);

  useEffect(() => {
    const root = document.documentElement;
    root.dataset.theme = theme;
    root.dataset.density = compact ? 'compact' : 'comfortable';
    root.dir = rtl ? 'rtl' : 'ltr';
  }, [theme, compact, rtl]);

  useEffect(() => {
    document.title = `${ALL.find((p) => p.id === route)?.label} · Core UI`;
    document.querySelector('.cui-shell__main')?.scrollTo(0, 0);
  }, [route]);

  const commands: Command[] = [
    ...ALL.map((p) => ({ id: p.id, label: p.label, group: p.group, onSelect: () => { location.hash = `/${p.id}`; } })),
    { id: 'theme', label: 'Switch theme', group: 'Settings', keywords: 'dark light', onSelect: () => setTheme((t) => (t === 'dark' ? 'light' : 'dark')) },
    { id: 'density', label: 'Switch density', group: 'Settings', keywords: 'compact comfortable', onSelect: () => setCompact((v) => !v) },
  ];

  const pages: Record<string, () => React.ReactNode> = {
    overview: () => <Overview />,
    atomic: () => <Atomic />,
    analytics: () => <Analytics />,
    account: () => <Account />,
    projects: () => <Projects />,
    billing: () => <Billing />,
    settings: () => <Settings />,
    notifications: () => <Notifications />,
    audit: () => <AuditLog />,
    help: () => <Help />,
    dashboard: () => <Dashboard />,
    ai: () => <AIPatterns />,
    copilot: () => <Copilot />,
    guidelines: () => <Guidelines />,
    colors: () => <Tokens theme={theme} />,
    foundations: () => <Foundations />,
    actions: () => <Actions />,
    forms: () => <Forms />,
    feedback: () => <Feedback />,
    overlays: () => <Overlays />,
    navigation: () => <Navigation />,
    data: () => <Data />,
  };

  // Full screens own the whole window, with one link back.
  const screen = SCREENS.find(([id]) => route === `screen/${id}`);
  if (screen) {
    return (
      <>
        <a className="back-to-docs" href="#/atomic">Back to docs</a>
        <div key={route}>{screen[2]()}</div>
      </>
    );
  }

  return (
    <AppShell
      header={
        <>
          <SidebarTrigger />
          <a className="brand" href="#/overview">Core UI</a>
          <Button variant="secondary" size="sm" className="search" leadingIcon={<Icon name="search" />} aria-keyshortcuts="Meta+K Control+K" onClick={() => setPalette(true)}>
            Search
          </Button>
          <div className="settings" role="group" aria-label="Display settings">
            <Toggle size="sm" label="Dark" checked={theme === 'dark'} onChange={(e) => setTheme(e.target.checked ? 'dark' : 'light')} />
            <Toggle size="sm" label="Compact" checked={compact} onChange={(e) => setCompact(e.target.checked)} />
            <Toggle size="sm" label="RTL" checked={rtl} onChange={(e) => setRtl(e.target.checked)} />
          </div>
        </>
      }
      sidebar={
        <div className="sidebar">
          {SECTIONS.map((section) => (
            <div key={section.title}>
              <p className="sidebar__title" aria-hidden="true">{section.title}</p>
              <Nav aria-label={section.title}>
                {section.pages.map(([id, label]) => (
                  <NavItem key={id} href={`#/${id}`} active={route === id}>{label}</NavItem>
                ))}
              </Nav>
            </div>
          ))}
        </div>
      }
    >
      <div className="content">{pages[route]()}</div>
      <CommandPalette open={palette} onOpenChange={setPalette} commands={commands} />
    </AppShell>
  );
}

createRoot(document.getElementById('root')!).render(
  <ToastProvider>
    <ConfirmProvider>
      <App />
    </ConfirmProvider>
  </ToastProvider>,
);
