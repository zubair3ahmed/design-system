import { type HTMLAttributes, useState } from 'react';
import { Icon } from '../foundations/Icon';
import { cx } from '../foundations/utils';

export interface AvatarProps extends HTMLAttributes<HTMLSpanElement> {
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  /** Person's name: the accessible name and the source of the initials. Omit if decorative. */
  name?: string;
  src?: string;
  online?: boolean;
  onlineLabel?: string;
}

function initials(name: string) {
  const words = name.trim().split(/\s+/);
  const picked = words.length > 1 ? [words[0], words[words.length - 1]] : words;
  return picked.map((word) => Array.from(word)[0] ?? '').join('\u200C').toUpperCase();
}

export function Avatar({ size = 'md', name, src, online, onlineLabel = 'online', className, ...rest }: AvatarProps) {
  const [failedSrc, setFailedSrc] = useState<string>();
  const label = [name, online ? onlineLabel : null].filter(Boolean).join(', ');
  return (
    <span
      {...rest}
      className={cx('cui-avatar', `cui-avatar--${size}`, className)}
      {...(label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true })}
    >
      <span className="cui-avatar__face">
        {src && failedSrc !== src ? <img src={src} alt="" onError={() => setFailedSrc(src)} /> : name ? initials(name) : <Icon name="user" />}
      </span>
      {online && <span className="cui-avatar__status" />}
    </span>
  );
}
