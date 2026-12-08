import type { HTMLAttributes, ReactNode } from 'react';
import { Badge } from '../atoms/Badge';
import { Icon } from '../foundations/Icon';
import { cx } from '../foundations/utils';

export interface PlanStep {
  id: string;
  label: ReactNode;
  status: 'pending' | 'active' | 'done' | 'waiting' | 'failed';
  /** Whether the step only reads, or changes something. */
  access?: 'read' | 'write';
  detail?: ReactNode;
}

const STEP_LABELS: Record<PlanStep['status'], string> = {
  pending: 'Not started',
  active: 'In progress',
  done: 'Done',
  waiting: 'Waiting for you',
  failed: 'Failed',
};

export interface AgentPlanProps extends HTMLAttributes<HTMLOListElement> {
  steps: PlanStep[];
}

export function AgentPlan({ steps, className, 'aria-label': label = 'Plan', ...rest }: AgentPlanProps) {
  return (
    <ol {...rest} aria-label={label} className={cx('cui-plan', className)}>
      {steps.map((step) => (
        <li key={step.id} className={cx('cui-plan__step', `cui-plan__step--${step.status}`)} aria-current={step.status === 'active' ? 'step' : undefined}>
          <span className="cui-plan__marker" aria-hidden="true">
            {step.status === 'done' && <Icon name="check" />}
            {step.status === 'failed' && <Icon name="alert-triangle" />}
            {step.status === 'waiting' && <Icon name="user" />}
            {step.status === 'active' && <span className="cui-spinner" />}
          </span>
          <span className="cui-plan__text">
            <span className="cui-plan__label">{step.label}</span>
            <span className="cui-plan__meta">
              {STEP_LABELS[step.status]}
              {step.detail && <> · {step.detail}</>}
            </span>
          </span>
          {step.access && (
            <Badge size="sm" color={step.access === 'write' ? 'warning' : 'gray'}>
              {step.access === 'write' ? 'Changes data' : 'Reads only'}
            </Badge>
          )}
        </li>
      ))}
    </ol>
  );
}
