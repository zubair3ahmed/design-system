import { useId, type HTMLAttributes, type ReactNode } from 'react';
import { Badge } from '../atoms/Badge';
import { Button } from '../atoms/Button';
import { Icon } from '../foundations/Icon';
import { cx } from '../foundations/utils';

export interface Plan {
  id: string;
  name: string;
  /** Already formatted for the locale, e.g. "$24". */
  price: string;
  period?: string;
  description?: ReactNode;
  features: string[];
  actionLabel: string;
  highlighted?: boolean;
  /** The plan the account is on. */
  current?: boolean;
}

export interface PricingPlansProps extends Omit<HTMLAttributes<HTMLUListElement>, 'onSelect'> {
  plans: Plan[];
  onSelect: (id: string) => void;
  headingLevel?: 2 | 3;
}

export function PricingPlans({ plans, onSelect, headingLevel = 2, className, ...rest }: PricingPlansProps) {
  const id = useId();
  const Heading = `h${headingLevel}` as const;
  return (
    <ul {...rest} className={cx('cui-pricing', className)}>
      {plans.map((plan) => (
        <li key={plan.id} className={cx('cui-pricing__plan', plan.highlighted && 'cui-pricing__plan--highlighted')} aria-labelledby={`${id}-${plan.id}`}>
          <div className="cui-pricing__header">
            <Heading className="cui-pricing__name" id={`${id}-${plan.id}`}>{plan.name}</Heading>
            {plan.current ? <Badge size="sm" color="success">Current plan</Badge> : plan.highlighted && <Badge size="sm" color="brand">Recommended</Badge>}
          </div>
          <p className="cui-pricing__price">
            <strong>{plan.price}</strong>
            {plan.period && <span> {plan.period}</span>}
          </p>
          {plan.description && <p className="cui-pricing__description">{plan.description}</p>}
          <ul className="cui-pricing__features">
            {plan.features.map((f) => (
              <li key={f}>
                <Icon name="check" size={16} />
                {f}
              </li>
            ))}
          </ul>
          <Button fullWidth variant={plan.highlighted && !plan.current ? 'primary' : 'secondary'} disabled={plan.current} aria-describedby={`${id}-${plan.id}`} onClick={() => onSelect(plan.id)}>
            {plan.current ? 'Your plan' : plan.actionLabel}
          </Button>
        </li>
      ))}
    </ul>
  );
}
