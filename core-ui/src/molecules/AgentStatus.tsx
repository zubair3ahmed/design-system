import type { HTMLAttributes, ReactNode } from 'react';
import { cx } from '../foundations/utils';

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
