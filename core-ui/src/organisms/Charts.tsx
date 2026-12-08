import { useId, useState, type HTMLAttributes } from 'react';
import { cx } from '../foundations/utils';
import { Table, TableCell, TableHeaderCell, TableRow } from './Table';

export interface Datum {
  label: string;
  value: number;
}

export interface BarChartProps extends HTMLAttributes<HTMLElement> {
  /** Says what is plotted; one series needs no legend. */
  title: string;
  data: Datum[];
  formatValue?: (value: number) => string;
  /** Plot height in pixels. */
  height?: number;
  /** Column headings in the table view. */
  categoryHeader?: string;
  valueHeader?: string;
}

/** A round upper bound for the axis: 1, 2, 2.5 or 5 times a power of ten. */
export function niceMax(max: number) {
  if (max <= 0) return 1;
  const power = 10 ** Math.floor(Math.log10(max));
  return [1, 2, 2.5, 5, 10].map((n) => n * power).find((n) => n >= max)!;
}

/** One series of positive values. Every value is also available as a table. */
export function BarChart({ title, data, formatValue = (v) => v.toLocaleString(), height = 200, categoryHeader = 'Label', valueHeader = 'Value', className, ...rest }: BarChartProps) {
  const id = useId();
  const [asTable, setAsTable] = useState(false);
  const [active, setActive] = useState<number | null>(null);
  const top = niceMax(Math.max(0, ...data.map((d) => d.value)));

  return (
    <figure {...rest} className={cx('cui-chart', className)} aria-labelledby={id}>
      <figcaption className="cui-chart__header">
        <span className="cui-chart__title" id={id}>{title}</span>
        <button type="button" className="cui-chart__toggle" aria-pressed={asTable} onClick={() => setAsTable((v) => !v)}>
          {asTable ? 'Show chart' : 'Show table'}
        </button>
      </figcaption>
      {asTable ? (
        <Table aria-label={title} maxHeight={height + 32}>
          <thead>
            <tr>
              <TableHeaderCell>{categoryHeader}</TableHeaderCell>
              <TableHeaderCell numeric>{valueHeader}</TableHeaderCell>
            </tr>
          </thead>
          <tbody>
            {data.map((d) => (
              <TableRow key={d.label}>
                <TableCell>{d.label}</TableCell>
                <TableCell numeric>{formatValue(d.value)}</TableCell>
              </TableRow>
            ))}
          </tbody>
        </Table>
      ) : (
        <div className="cui-chart__plot">
          <div className="cui-chart__axis" style={{ height }} aria-hidden="true">
            <span>{formatValue(top)}</span>
            <span>{formatValue(top / 2)}</span>
            <span>{formatValue(0)}</span>
          </div>
          <ul className="cui-chart__bars" aria-labelledby={id}>
            {data.map((d, i) => (
              <li key={d.label} className="cui-chart__column">
                {/* The whole column is the hover and focus target, not only the bar. */}
                <div
                  className="cui-chart__hit"
                  style={{ height }}
                  tabIndex={0}
                  role="img"
                  aria-label={`${d.label}: ${formatValue(d.value)}`}
                  onMouseEnter={() => setActive(i)}
                  onMouseLeave={() => setActive(null)}
                  onFocus={() => setActive(i)}
                  onBlur={() => setActive(null)}
                >
                  <span className="cui-chart__bar" style={{ height: `${(Math.max(0, d.value) / top) * 100}%` }}>
                    {active === i && (
                      <span className="cui-chart__tip" aria-hidden="true">
                        <strong>{formatValue(d.value)}</strong> {d.label}
                      </span>
                    )}
                  </span>
                </div>
                <span className="cui-chart__label" aria-hidden="true">{d.label}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </figure>
  );
}

export interface SparklineProps extends HTMLAttributes<HTMLSpanElement> {
  values: number[];
  /** Describes the trend for screen readers, e.g. "Signups over 12 weeks". */
  label: string;
  width?: number;
  height?: number;
}

/** A small trend line for a stat tile. The number beside it carries the value. */
export function Sparkline({ values, label, width = 96, height = 32, className, ...rest }: SparklineProps) {
  const min = Math.min(...values);
  const range = Math.max(...values) - min || 1;
  const point = (v: number, i: number) => [4 + (i * (width - 8)) / Math.max(1, values.length - 1), height - 4 - ((v - min) / range) * (height - 8)];
  const points = values.map((v, i) => point(v, i).join(',')).join(' ');
  const [x, y] = point(values.at(-1) ?? 0, values.length - 1);
  return (
    <span {...rest} className={cx('cui-sparkline', className)} role="img" aria-label={`${label}: from ${values[0]} to ${values.at(-1)}`} dir="ltr">
      <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} aria-hidden="true">
        <polyline className="cui-sparkline__line" points={points} fill="none" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        <circle className="cui-sparkline__dot" cx={x} cy={y} r="4" strokeWidth="2" />
      </svg>
    </span>
  );
}
