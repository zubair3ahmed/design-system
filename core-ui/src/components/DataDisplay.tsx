import type { HTMLAttributes, ReactNode } from 'react';
import { Avatar, type AvatarProps } from './Avatar';
import { cx } from './utils';

export interface StatProps extends HTMLAttributes<HTMLDivElement> {
  label: ReactNode;
  value: ReactNode;
  /** `good` colours the change; direction is also shown as an arrow and read aloud. */
  change?: { value: string; direction: 'up' | 'down'; good?: boolean; label?: string };
}

export function Stat({ label, value, change, className, ...rest }: StatProps) {
  const good = change ? (change.good ?? change.direction === 'up') : false;
  return (
    <div {...rest} className={cx('cui-stat', className)}>
      <span className="cui-stat__label">{label}</span>
      <span className="cui-stat__value">{value}</span>
      {change && (
        <span className={cx('cui-stat__change', good ? 'cui-stat__change--good' : 'cui-stat__change--bad')}>
          <span aria-hidden="true">{change.direction === 'up' ? '↑' : '↓'}</span>
          <span className="cui-visually-hidden">{change.label ?? (change.direction === 'up' ? 'Up' : 'Down')} </span>
          {change.value}
        </span>
      )}
    </div>
  );
}

export interface PersonaProps extends HTMLAttributes<HTMLDivElement> {
  name: string;
  secondary?: ReactNode;
  src?: string;
  size?: AvatarProps['size'];
  online?: boolean;
  onlineLabel?: string;
}

export function Persona({ name, secondary, src, size = 'md', online, onlineLabel = 'online', className, ...rest }: PersonaProps) {
  return (
    <div {...rest} className={cx('cui-persona', className)}>
      <Avatar name={name} src={src} size={size} online={online} aria-hidden="true" />
      <div className="cui-persona__text">
        <span className="cui-persona__name">
          {name}
          {online && <span className="cui-visually-hidden">, {onlineLabel}</span>}
        </span>
        {secondary && <span className="cui-persona__secondary">{secondary}</span>}
      </div>
    </div>
  );
}

export function Separator({ className, ...rest }: HTMLAttributes<HTMLHRElement>) {
  return <hr {...rest} className={cx('cui-separator', className)} />;
}
