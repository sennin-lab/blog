import { useMemo, useState, type CSSProperties, type KeyboardEvent, type ReactNode } from 'react';

export type SortDir = 'asc' | 'desc';
export type CellValue = string | number | null | undefined;

export interface TableColumn<T> {
  /** Unique column key. Also the property name read from each row when no accessor is given. */
  key: string;
  header: ReactNode;
  /** Value used for sorting and for the default cell display. */
  accessor?: (row: T) => CellValue;
  /** Custom cell content. Receives the row and its index. */
  render?: (row: T, rowIndex: number) => ReactNode;
  sortable?: boolean;
  align?: 'left' | 'right' | 'center';
  /** CSS width for the column, e.g. "120px" or "20%". */
  width?: string;
}

export interface TableProps<T> {
  columns: TableColumn<T>[];
  rows: T[];
  /** Returns a stable unique key for each row. */
  rowKey: (row: T, index: number) => string;
  /** Makes rows clickable and keyboard-activatable (Enter). */
  onRowClick?: (row: T) => void;
  /** Initial sort. Click a sortable header to cycle asc → desc → unsorted. */
  defaultSort?: { key: string; dir: SortDir };
  caption?: ReactNode;
  /** Shown when there are no rows. */
  emptyText?: ReactNode;
  className?: string;
}

function compareCells(a: CellValue, b: CellValue): number {
  if (a == null && b == null) return 0;
  if (a == null) return 1; // empty values sort last
  if (b == null) return -1;
  if (typeof a === 'number' && typeof b === 'number') return a - b;
  return String(a).localeCompare(String(b), 'ja', { numeric: true });
}

/**
 * Data table with optional column sorting, custom cell renderers, and clickable rows.
 * Sorting is local to the rows given. For server-side sorting, pass pre-sorted rows
 * and leave the sortable flags off.
 */
export function Table<T>({
  columns,
  rows,
  rowKey,
  onRowClick,
  defaultSort,
  caption,
  emptyText = 'データがありません',
  className = '',
}: TableProps<T>) {
  const [sort, setSort] = useState<{ key: string; dir: SortDir } | null>(defaultSort ?? null);

  const sortedRows = useMemo(() => {
    if (!sort) return rows;
    const col = columns.find((c) => c.key === sort.key);
    if (!col) return rows;
    const get = col.accessor ?? ((r: T) => (r as unknown as Record<string, CellValue>)[col.key]);
    const factor = sort.dir === 'asc' ? 1 : -1;
    return [...rows].sort((a, b) => factor * compareCells(get(a), get(b)));
  }, [rows, columns, sort]);

  const cycleSort = (key: string) => {
    setSort((s) => {
      if (!s || s.key !== key) return { key, dir: 'asc' };
      if (s.dir === 'asc') return { key, dir: 'desc' };
      return null;
    });
  };

  const onRowKey = (e: KeyboardEvent<HTMLTableRowElement>, row: T) => {
    if (e.key === 'Enter' && onRowClick) {
      e.preventDefault();
      onRowClick(row);
    }
  };

  return (
    <div className={`ui-table-wrap ${className}`.trim()}>
      <table className="ui-table">
        {caption && <caption className="ui-table-caption">{caption}</caption>}
        <thead>
          <tr>
            {columns.map((col) => {
              const active = sort?.key === col.key;
              const ariaSort = !col.sortable || !active ? undefined : sort.dir === 'asc' ? 'ascending' : 'descending';
              return (
                <th
                  key={col.key}
                  scope="col"
                  aria-sort={ariaSort}
                  style={{ width: col.width, textAlign: col.align ?? 'left' }}
                  className={col.sortable ? 'is-sortable' : undefined}
                >
                  {col.sortable ? (
                    <button type="button" className="ui-table-sort" onClick={() => cycleSort(col.key)}>
                      <span>{col.header}</span>
                      <span className={`ui-table-arrow${active ? ` is-${sort.dir}` : ''}`} aria-hidden="true" />
                    </button>
                  ) : (
                    col.header
                  )}
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody>
          {sortedRows.length === 0 && (
            <tr>
              <td className="ui-table-empty" colSpan={columns.length}>
                {emptyText}
              </td>
            </tr>
          )}
          {sortedRows.map((row, i) => (
            <tr
              key={rowKey(row, i)}
              className={`ui-table-row${onRowClick ? ' is-clickable' : ''}`}
              style={{ '--i': Math.min(i, 12) } as CSSProperties}
              tabIndex={onRowClick ? 0 : undefined}
              onClick={onRowClick ? () => onRowClick(row) : undefined}
              onKeyDown={onRowClick ? (e) => onRowKey(e, row) : undefined}
            >
              {columns.map((col) => {
                const value = col.accessor ? col.accessor(row) : (row as unknown as Record<string, CellValue>)[col.key];
                return (
                  <td key={col.key} style={{ textAlign: col.align ?? 'left' }}>
                    {col.render ? col.render(row, i) : (value ?? '')}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
