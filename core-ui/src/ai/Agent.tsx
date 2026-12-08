import type { HTMLAttributes, ReactNode } from 'react';
import { Badge } from '../components/Badge';
import { cx } from '../components/utils';
import { Icon } from '../icons/Icon';

export type AgentState =
  | 'idle'
  | 'understanding'
  | 'planning'
  | 'acting'
  | 'waiting'
  | 'asking'
  | 'paused'
  | 'completed'
  | 'failed'
  | 'escalated';

export const agentStateLabels: Record<AgentState, string> = {
  idle: 'Ready',
  understanding: 'Reading your request',
  planning: 'Planning',
  acting: 'Working',
  waiting: 'Waiting for approval',
  asking: 'Needs an answer from you',
  paused: 'Stopped',
  completed: 'Done',
  failed: 'Could not finish',
  escalated: 'Handed to a person',
};

const BUSY: AgentState[] = ['understanding', 'planning', 'acting'];

export interface AgentStatusProps extends HTMLAttributes<HTMLDivElement> {
  state: AgentState;
  /** What exactly is happening, such as "Checking 4 members". */
  detail?: ReactNode;
  label?: string;
}

/** The one live region for the agent: screen readers hear state changes, not every streamed word. */
export function AgentStatus({ state, detail, label, className, ...rest }: AgentStatusProps) {
  return (
    <div {...rest} role="status" className={cx('cui-agent-status', `cui-agent-status--${state}`, className)}>
      {BUSY.includes(state) ? <span className="cui-spinner" aria-hidden="true" /> : <span className="cui-agent-status__dot" aria-hidden="true" />}
      <span className="cui-agent-status__label">{label ?? agentStateLabels[state]}</span>
      {detail && <span className="cui-agent-status__detail">{detail}</span>}
    </div>
  );
}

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

export interface ActivityEntry {
  id: string;
  /** Already formatted for the locale. */
  time: string;
  text: ReactNode;
}

export interface ActivityLogProps extends HTMLAttributes<HTMLOListElement> {
  entries: ActivityEntry[];
}

export function ActivityLog({ entries, className, 'aria-label': label = 'Activity log', ...rest }: ActivityLogProps) {
  return (
    <ol {...rest} aria-label={label} className={cx('cui-activity', className)}>
      {entries.map((entry) => (
        <li key={entry.id}>
          <span className="cui-activity__time">{entry.time}</span>
          <span>{entry.text}</span>
        </li>
      ))}
    </ol>
  );
}
