import { type HTMLAttributes, type ReactNode, type TableHTMLAttributes, type TdHTMLAttributes, type ThHTMLAttributes, useEffect, useRef, useState } from 'react';
import { Avatar } from '../atoms/Avatar';
import { Icon } from '../foundations/Icon';
import { cx } from '../foundations/utils';

export interface TableProps extends TableHTMLAttributes<HTMLTableElement> {
  caption?: ReactNode;
  /** Limits the height and keeps the header row in view. */
  maxHeight?: number | string;
}

export function Table({ caption, maxHeight, className, children, ...rest }: TableProps) {
  const wrap = useRef<HTMLDivElement>(null);
  const [scrollable, setScrollable] = useState(false);

  // A scrolling area must be reachable by keyboard, but only when it actually scrolls.
  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const measure = () => setScrollable(el.scrollWidth > el.clientWidth || el.scrollHeight > el.clientHeight);
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    if (el.firstElementChild) observer.observe(el.firstElementChild);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={wrap}
      className={cx('cui-table-wrap', maxHeight !== undefined && 'cui-table-wrap--sticky')}
      style={{ maxHeight }}
      {...(scrollable && { tabIndex: 0, role: 'region', 'aria-label': rest['aria-label'] ?? (typeof caption === 'string' ? caption : 'Table') })}
    >
      <table {...rest} className={cx('cui-table', className)}>
        {caption && <caption className="cui-table__caption">{caption}</caption>}
        {children}
      </table>
    </div>
  );
}

export interface TableRowProps extends HTMLAttributes<HTMLTableRowElement> {
  /** Highlight only. Pair it with a Checkbox so the state is announced. */
  selected?: boolean;
}

export function TableRow({ selected, className, ...rest }: TableRowProps) {
  return <tr {...rest} className={cx('cui-table__row', selected && 'cui-table__row--selected', className)} />;
}

export interface TableHeaderCellProps extends Omit<ThHTMLAttributes<HTMLTableCellElement>, 'align'> {
  align?: 'start' | 'end';
  /** Right-aligns a number column. */
  numeric?: boolean;
  /** Current sort of this column. Used with onSort. */
  sort?: 'ascending' | 'descending' | 'none';
  onSort?: () => void;
}

export function TableHeaderCell({ align, numeric, sort = 'none', onSort, className, children, scope = 'col', ...rest }: TableHeaderCellProps) {
  const end = (align ?? (numeric ? 'end' : 'start')) === 'end';
  return (
    <th {...rest} scope={scope} aria-sort={onSort ? sort : undefined} className={cx('cui-table__th', end && 'cui-table__th--end', className)}>
      {onSort ? (
        <button type="button" className="cui-table__sort" onClick={onSort}>
          {children}
          <Icon name="chevron-down" />
        </button>
      ) : (
        children
      )}
    </th>
  );
}

export interface TableCellProps extends Omit<TdHTMLAttributes<HTMLTableCellElement>, 'align'> {
  align?: 'start' | 'end';
  /** Right-aligns and uses fixed-width digits so values line up. */
  numeric?: boolean;
}

export function TableCell({ align, numeric, className, ...rest }: TableCellProps) {
  const end = (align ?? (numeric ? 'end' : 'start')) === 'end';
  return <td {...rest} className={cx('cui-table__td', end && 'cui-table__td--end', numeric && 'cui-table__td--numeric', className)} />;
}

export interface TableUserCellProps extends TableCellProps {
  name: string;
  supportingText?: ReactNode;
  avatarSrc?: string;
}

export function TableUserCell({ name, supportingText, avatarSrc, ...rest }: TableUserCellProps) {
  return (
    <TableCell {...rest}>
      <div className="cui-table__user">
        {/* Decorative: the name is already in the cell. */}
        <Avatar name={name} src={avatarSrc} aria-hidden="true" />
        <div className="cui-table__user-text">
          <span>{name}</span>
          {supportingText && <span className="cui-table__supporting">{supportingText}</span>}
        </div>
      </div>
    </TableCell>
  );
}
