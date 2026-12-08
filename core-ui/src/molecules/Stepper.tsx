import type { HTMLAttributes, ReactNode } from 'react';
import { Icon } from '../foundations/Icon';
import { cx } from '../foundations/utils';

export interface Step {
  id: string;
  label: ReactNode;
  description?: ReactNode;
}

export interface StepperProps extends HTMLAttributes<HTMLOListElement> {
  steps: Step[];
  /** Index of the step being worked on. Use steps.length when all are done. */
  current: number;
}

export function Stepper({ steps, current, className, 'aria-label': label = 'Progress', ...rest }: StepperProps) {
  return (
    <ol {...rest} aria-label={label} className={cx('cui-stepper', className)}>
      {steps.map((step, i) => {
        const state = i < current ? 'done' : i === current ? 'current' : 'todo';
        return (
          <li key={step.id} className={cx('cui-stepper__step', `cui-stepper__step--${state}`)} aria-current={state === 'current' ? 'step' : undefined}>
            <span className="cui-stepper__marker" aria-hidden="true">{state === 'done' ? <Icon name="check" size={16} /> : i + 1}</span>
            <span className="cui-stepper__text">
              <span className="cui-stepper__label">{step.label}</span>
              {step.description && <span className="cui-stepper__description">{step.description}</span>}
              <span className="cui-visually-hidden">{state === 'done' ? 'Completed' : state === 'current' ? 'Current step' : 'Not started'}</span>
            </span>
          </li>
        );
      })}
    </ol>
  );
}
