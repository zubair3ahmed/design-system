import type { HTMLAttributes, ReactNode } from 'react';
import { Avatar, type AvatarProps } from '../atoms/Avatar';
import { cx } from '../foundations/utils';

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
