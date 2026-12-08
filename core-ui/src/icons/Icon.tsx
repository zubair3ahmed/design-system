import type { SVGAttributes } from 'react';
import { cx } from '../components/utils';
import { iconData, type IconName } from './icon-data';

export interface IconProps extends Omit<SVGAttributes<SVGSVGElement>, 'name'> {
  name: IconName;
  size?: number;
  /** Accessible name. Leave empty for decorative icons. */
  label?: string;
}

const MIRRORED = new Set<IconName>(['arrow-left', 'arrow-right', 'chevron-left', 'chevron-right']);

export function Icon({ name, size = 16, label, className, ...rest }: IconProps) {
  const { viewBox, paths } = iconData[name];
  return (
    <svg
      {...rest}
      className={cx('cui-icon', MIRRORED.has(name) && 'cui-flip', className)}
      width={size}
      height={size}
      viewBox={viewBox}
      fill="currentColor"
      focusable="false"
      {...(label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true })}
    >
      {paths.map((path, i) => (
        <path key={i} {...path} />
      ))}
    </svg>
  );
}
