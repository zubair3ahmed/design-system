import type { HTMLAttributes } from 'react';
import { Avatar, type AvatarProps } from '../atoms/Avatar';
import { cx } from '../foundations/utils';

export interface AvatarGroupProps extends HTMLAttributes<HTMLUListElement> {
  people: Array<{ name: string; src?: string }>;
  max?: number;
  size?: AvatarProps['size'];
}

export function AvatarGroup({ people, max = 4, size = 'sm', className, 'aria-label': label = 'People', ...rest }: AvatarGroupProps) {
  const shown = people.slice(0, max);
  const hidden = people.slice(max);
  return (
    <ul {...rest} aria-label={label} className={cx('cui-avatar-group', `cui-avatar-group--${size}`, className)}>
      {shown.map((p) => (
        <li key={p.name} title={p.name}>
          <Avatar name={p.name} src={p.src} size={size} />
        </li>
      ))}
      {hidden.length > 0 && (
        <li className="cui-avatar-group__more" title={hidden.map((p) => p.name).join(', ')}>
          <span aria-hidden="true">+{hidden.length}</span>
          <span className="cui-visually-hidden">and {hidden.length} more: {hidden.map((p) => p.name).join(', ')}</span>
        </li>
      )}
    </ul>
  );
}
