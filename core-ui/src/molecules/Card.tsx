import type { HTMLAttributes, ReactNode } from 'react';
import { Icon } from '../foundations/Icon';
import { cx } from '../foundations/utils';

export interface CardProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  elevation?: 'flat' | 'raised';
  /** An <img> or other element for the 160px media area. */
  media?: ReactNode;
  title?: ReactNode;
  /** Heading level for the title. */
  headingLevel?: 2 | 3 | 4;
  description?: ReactNode;
  onMore?: () => void;
  moreLabel?: string;
  footer?: ReactNode;
}

export function Card({ elevation = 'flat', media, title, headingLevel = 3, description, onMore, moreLabel = 'More options', footer, className, children, ...rest }: CardProps) {
  const Heading = `h${headingLevel}` as const;
  return (
    <div {...rest} className={cx('cui-card', elevation === 'raised' && 'cui-card--raised', className)}>
      {media && <div className="cui-card__media">{media}</div>}
      <div className="cui-card__body">
        {(title || onMore) && (
          <div className="cui-card__header">
            {title && <Heading className="cui-card__title">{title}</Heading>}
            {onMore && (
              <button type="button" className="cui-card__more" aria-label={moreLabel} onClick={onMore}>
                <Icon name="more-horizontal" size={20} />
              </button>
            )}
          </div>
        )}
        {description && <p className="cui-card__description">{description}</p>}
        {children}
        {footer && <div className="cui-card__footer">{footer}</div>}
      </div>
    </div>
  );
}
