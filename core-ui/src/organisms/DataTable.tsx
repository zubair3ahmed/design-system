import { useState, type ReactNode } from 'react';
import { Checkbox } from '../atoms/Choice';
import { Skeleton } from '../atoms/Loading';
import { cx } from '../foundations/utils';
import { EmptyState } from '../molecules/EmptyState';
import { SearchInput } from '../molecules/InputVariants';
import { Pagination } from '../molecules/Pagination';
import { Table, TableCell, TableHeaderCell, TableRow } from './Table';

export interface DataColumn<T> {
  id: string;
  header: string;
  cell: (row: T) => ReactNode;
  /** Makes the column sortable. */
  sortValue?: (row: T) => string | number;
  numeric?: boolean;
}

export interface Sort {
  column: string;
  direction: 'ascending' | 'descending';
}

export interface DataTableProps<T> {
  'aria-label': string;
  columns: Array<DataColumn<T>>;
  rows: T[];
  getRowId: (row: T) => string;
  /** Names a row in its checkbox, e.g. the person's name. */
  rowLabel?: (row: T) => string;
  /** Text a row is searched by. Shows the search box. */
  searchText?: (row: T) => string;
  searchLabel?: string;
  /** Extra controls next to the search box. */
  toolbar?: ReactNode;
  selectable?: boolean;
  bulkActions?: (selected: T[], clear: () => void) => ReactNode;
  pageSize?: number;
  loading?: boolean;
  /** Shown when there are no rows at all (not when a search finds nothing). */
  empty?: ReactNode;
  defaultSort?: Sort;
}

export function sortRows<T>(rows: T[], columns: Array<DataColumn<T>>, sort?: Sort): T[] {
  const value = columns.find((c) => c.id === sort?.column)?.sortValue;
  if (!sort || !value) return rows;
  const factor = sort.direction === 'ascending' ? 1 : -1;
  return [...rows].sort((a, b) => {
    const [x, y] = [value(a), value(b)];
    return factor * (typeof x === 'number' && typeof y === 'number' ? x - y : String(x).localeCompare(String(y), undefined, { numeric: true }));
  });
}

/**
 * Search, sort, selection and paging for rows already in the browser.
 * For server-side data, use Table with your own state.
 */
export function DataTable<T>({
  'aria-label': label, columns, rows, getRowId, rowLabel, searchText, searchLabel = 'Search', toolbar, selectable, bulkActions,
  pageSize = 10, loading, empty, defaultSort,
}: DataTableProps<T>) {
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState(defaultSort);
  const [page, setPage] = useState(1);
  const [picked, setPicked] = useState<Set<string>>(new Set());

  const needle = query.trim().toLowerCase();
  const found = searchText && needle ? rows.filter((r) => searchText(r).toLowerCase().includes(needle)) : rows;
  const sorted = sortRows(found, columns, sort);
  const pages = Math.max(1, Math.ceil(sorted.length / pageSize));
  const current = Math.min(page, pages);
  const visible = sorted.slice((current - 1) * pageSize, current * pageSize);

  const selected = rows.filter((r) => picked.has(getRowId(r)));
  const onPage = visible.filter((r) => picked.has(getRowId(r))).length;
  const span = columns.length + (selectable ? 1 : 0);

  const toggle = (ids: string[], on: boolean) =>
    setPicked((old) => {
      const next = new Set(old);
      ids.forEach((id) => (on ? next.add(id) : next.delete(id)));
      return next;
    });
  const clear = () => setPicked(new Set());

  if (!loading && rows.length === 0 && empty) return <div className="cui-datatable">{empty}</div>;

  return (
    <div className="cui-datatable">
      {(searchText || toolbar) && (
        <div className="cui-datatable__toolbar">
          {searchText && (
            <SearchInput
              aria-label={searchLabel}
              placeholder={searchLabel}
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setPage(1);
              }}
            />
          )}
          {toolbar}
        </div>
      )}
      {selectable && selected.length > 0 && (
        <div className="cui-datatable__bulk" role="group" aria-label="Actions for selected rows">
          <span>{selected.length} selected</span>
          {bulkActions?.(selected, clear)}
          <button type="button" className="cui-datatable__clear" onClick={clear}>Clear selection</button>
        </div>
      )}
      <p className="cui-visually-hidden" role="status">
        {loading ? 'Loading' : needle ? `${sorted.length} ${sorted.length === 1 ? 'result' : 'results'}` : ''}
      </p>
      <Table aria-label={label} aria-busy={loading || undefined}>
        <thead>
          <tr>
            {selectable && (
              <TableHeaderCell className="cui-datatable__check">
                <Checkbox
                  size="sm"
                  aria-label="Select all rows on this page"
                  checked={visible.length > 0 && onPage === visible.length}
                  indeterminate={onPage > 0 && onPage < visible.length}
                  disabled={loading || visible.length === 0}
                  onChange={(e) => toggle(visible.map(getRowId), e.target.checked)}
                />
              </TableHeaderCell>
            )}
            {columns.map((c) => (
              <TableHeaderCell
                key={c.id}
                numeric={c.numeric}
                {...(c.sortValue && {
                  sort: sort?.column === c.id ? sort.direction : 'none',
                  onSort: () => setSort({ column: c.id, direction: sort?.column === c.id && sort.direction === 'ascending' ? 'descending' : 'ascending' }),
                })}
              >
                {c.header}
              </TableHeaderCell>
            ))}
          </tr>
        </thead>
        <tbody>
          {loading &&
            Array.from({ length: Math.min(pageSize, 5) }, (_, i) => (
              <TableRow key={i}>
                {Array.from({ length: span }, (_, j) => (
                  <TableCell key={j}><Skeleton width={j === 0 && selectable ? 16 : '70%'} /></TableCell>
                ))}
              </TableRow>
            ))}
          {!loading &&
            visible.map((row) => {
              const id = getRowId(row);
              return (
                <TableRow key={id} selected={picked.has(id)}>
                  {selectable && (
                    <TableCell className="cui-datatable__check">
                      <Checkbox size="sm" aria-label={`Select ${rowLabel?.(row) ?? id}`} checked={picked.has(id)} onChange={(e) => toggle([id], e.target.checked)} />
                    </TableCell>
                  )}
                  {columns.map((c) => (
                    <TableCell key={c.id} numeric={c.numeric}>{c.cell(row)}</TableCell>
                  ))}
                </TableRow>
              );
            })}
          {!loading && visible.length === 0 && (
            <TableRow>
              <TableCell colSpan={span}>
                <EmptyState variant="no-results" title={needle ? `No results for “${query.trim()}”` : 'Nothing to show'} />
              </TableCell>
            </TableRow>
          )}
        </tbody>
      </Table>
      {pages > 1 && <Pagination className={cx('cui-datatable__pages')} page={current} count={pages} onChange={setPage} />}
    </div>
  );
}
