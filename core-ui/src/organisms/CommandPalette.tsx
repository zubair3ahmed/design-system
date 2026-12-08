import { type KeyboardEvent, type ReactNode, useEffect, useId, useState } from 'react';
import { Icon } from '../foundations/Icon';
import { useDialog } from '../foundations/useDialog';
import { cx } from '../foundations/utils';

export interface Command {
  id: string;
  label: string;
  group?: string;
  /** Extra words to match against. */
  keywords?: string;
  shortcut?: string;
  icon?: ReactNode;
  onSelect: () => void;
}

export interface CommandPaletteProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  commands: Command[];
  /** Opens with Cmd or Ctrl plus this key. Pass null to disable. */
  hotkey?: string | null;
  label?: string;
  placeholder?: string;
  emptyText?: string;
}

export function filterCommands(commands: Command[], query: string): Command[] {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  return commands.filter((c) => {
    const text = `${c.label} ${c.group ?? ''} ${c.keywords ?? ''}`.toLowerCase();
    return words.every((word) => text.includes(word));
  });
}

export function CommandPalette({ open, onOpenChange, commands, hotkey = 'k', label = 'Command palette', placeholder = 'Search or run a command', emptyText = 'No results' }: CommandPaletteProps) {
  const id = useId();
  const dialog = useDialog(open, () => onOpenChange(false));
  const [query, setQuery] = useState('');
  const [index, setIndex] = useState(0);

  // Grouped order is also keyboard order.
  const matches = filterCommands(commands, query);
  const groups = [...new Set(matches.map((c) => c.group ?? ''))];
  const ordered = groups.flatMap((group) => matches.filter((c) => (c.group ?? '') === group));
  const active = ordered[Math.min(index, ordered.length - 1)];

  useEffect(() => {
    if (!hotkey) return;
    const onKey = (event: globalThis.KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === hotkey) {
        event.preventDefault();
        onOpenChange(!open);
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [hotkey, open, onOpenChange]);

  useEffect(() => {
    if (!open) return;
    setQuery('');
    setIndex(0);
  }, [open]);

  useEffect(() => {
    if (open && active) document.getElementById(`${id}-${active.id}`)?.scrollIntoView({ block: 'nearest' });
  }, [open, active, id]);

  function run(command: Command) {
    dialog.ref.current?.close(); // restore focus before the command opens anything else
    onOpenChange(false);
    command.onSelect();
  }

  function handleKeyDown(event: KeyboardEvent) {
    const count = ordered.length;
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      if (count) setIndex((i) => (Math.min(i, count - 1) + (event.key === 'ArrowDown' ? 1 : count - 1)) % count);
    } else if (event.key === 'Enter' && active) {
      event.preventDefault();
      run(active);
    }
  }

  return (
    <dialog {...dialog} className="cui-command" aria-label={label}>
      <div className="cui-command__search">
        <Icon name="search" size={20} />
        <input
          className="cui-command__input"
          role="combobox"
          aria-label={label}
          aria-expanded="true"
          aria-controls={`${id}-list`}
          aria-autocomplete="list"
          aria-activedescendant={active ? `${id}-${active.id}` : undefined}
          placeholder={placeholder}
          autoComplete="off"
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setIndex(0);
          }}
          onKeyDown={handleKeyDown}
        />
      </div>
      <div className="cui-command__list" role="listbox" id={`${id}-list`} aria-label={label}>
        {groups.map((group) => (
          <div key={group} role="group" aria-label={group || undefined}>
            {group && (
              <div className="cui-command__group" aria-hidden="true">
                {group}
              </div>
            )}
            {ordered
              .filter((c) => (c.group ?? '') === group)
              .map((command) => (
                <div
                  key={command.id}
                  id={`${id}-${command.id}`}
                  role="option"
                  aria-selected={command === active}
                  className={cx('cui-command__item')}
                  onMouseMove={() => setIndex(ordered.indexOf(command))}
                  onClick={() => run(command)}
                >
                  {command.icon}
                  <span className="cui-command__label">{command.label}</span>
                  {command.shortcut && <kbd className="cui-menu__shortcut">{command.shortcut}</kbd>}
                </div>
              ))}
          </div>
        ))}
      </div>
      <div className={cx(ordered.length ? 'cui-visually-hidden' : 'cui-command__empty')} role="status">
        {ordered.length ? `${ordered.length} results` : emptyText}
      </div>
    </dialog>
  );
}
