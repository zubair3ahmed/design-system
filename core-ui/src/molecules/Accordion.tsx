import { useId, type DetailsHTMLAttributes, type HTMLAttributes, type ReactNode } from 'react';
import { Icon } from '../foundations/Icon';
import { cx } from '../foundations/utils';

export interface AccordionItemData {
  id: string;
  title: ReactNode;
  content: ReactNode;
  defaultOpen?: boolean;
}

export interface AccordionProps extends HTMLAttributes<HTMLDivElement> {
  items: AccordionItemData[];
  /** Only one section open at a time. */
  exclusive?: boolean;
}

/** Native <details>, so it works from the keyboard and with in-page search. */
export function Accordion({ items, exclusive, className, ...rest }: AccordionProps) {
  const group = useId();
  return (
    <div {...rest} className={cx('cui-accordion', className)}>
      {items.map((item) => (
        <details
          key={item.id}
          className="cui-accordion__item"
          open={item.defaultOpen}
          {...(exclusive && ({ name: group } as DetailsHTMLAttributes<HTMLDetailsElement>))}
        >
          <summary className="cui-accordion__trigger">
            {item.title}
            <Icon name="chevron-down" size={16} className="cui-accordion__chevron" />
          </summary>
          <div className="cui-accordion__panel">{item.content}</div>
        </details>
      ))}
    </div>
  );
}
