import { type ButtonHTMLAttributes, createContext, type HTMLAttributes, type KeyboardEvent, type ReactNode, useContext, useId, useState } from 'react';
import { cx } from '../foundations/utils';

interface TabsState {
  value: string;
  select: (value: string) => void;
  baseId: string;
}

const TabsContext = createContext<TabsState | null>(null);

function useTabs() {
  const context = useContext(TabsContext);
  if (!context) throw new Error('Tab, TabList and TabPanel must be inside <Tabs>.');
  return context;
}

export interface TabsProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onChange' | 'defaultValue'> {
  variant?: 'underline' | 'pill' | 'segmented';
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
}

export function Tabs({ variant = 'underline', value, defaultValue = '', onChange, className, ...rest }: TabsProps) {
  const [internal, setInternal] = useState(defaultValue);
  const baseId = useId();
  const select = (next: string) => {
    setInternal(next);
    onChange?.(next);
  };
  return (
    <TabsContext.Provider value={{ value: value ?? internal, select, baseId }}>
      <div {...rest} className={cx('cui-tabs', `cui-tabs--${variant}`, className)} />
    </TabsContext.Provider>
  );
}

export interface TabListProps extends HTMLAttributes<HTMLDivElement> {
  'aria-label': string;
}

export function TabList({ className, onKeyDown, ...rest }: TabListProps) {
  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    onKeyDown?.(event);
    const tabs = Array.from(event.currentTarget.querySelectorAll<HTMLButtonElement>('[role="tab"]:not(:disabled)'));
    const index = tabs.indexOf(document.activeElement as HTMLButtonElement);
    if (index < 0) return;
    const forward = getComputedStyle(event.currentTarget).direction === 'rtl' ? -1 : 1;
    const wrap = (n: number) => (n + tabs.length) % tabs.length;
    const next = { ArrowRight: wrap(index + forward), ArrowLeft: wrap(index - forward), Home: 0, End: tabs.length - 1 }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    tabs[next].focus();
    tabs[next].click();
  }
  return <div {...rest} role="tablist" className={cx('cui-tabs__list', className)} onKeyDown={handleKeyDown} />;
}

const slug = (value: string) => value.replace(/\s+/g, '-');

export interface TabProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'value'> {
  value: string;
  count?: ReactNode;
}

export function Tab({ value, count, className, children, onClick, ...rest }: TabProps) {
  const tabs = useTabs();
  const selected = tabs.value === value;
  return (
    <button
      {...rest}
      type="button"
      role="tab"
      id={`${tabs.baseId}-tab-${slug(value)}`}
      aria-controls={`${tabs.baseId}-panel-${slug(value)}`}
      aria-selected={selected}
      tabIndex={selected ? 0 : -1}
      className={cx('cui-tab', className)}
      onClick={(event) => {
        onClick?.(event);
        tabs.select(value);
      }}
    >
      {children}
      {count !== undefined && <span className="cui-tab__count">{count}</span>}
    </button>
  );
}

export interface TabPanelProps extends HTMLAttributes<HTMLDivElement> {
  value: string;
}

export function TabPanel({ value, className, ...rest }: TabPanelProps) {
  const tabs = useTabs();
  return (
    <div
      {...rest}
      role="tabpanel"
      id={`${tabs.baseId}-panel-${slug(value)}`}
      aria-labelledby={`${tabs.baseId}-tab-${slug(value)}`}
      hidden={tabs.value !== value}
      tabIndex={0}
      className={cx('cui-tabs__panel', className)}
    />
  );
}
