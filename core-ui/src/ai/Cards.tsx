import { useId, useState, type HTMLAttributes, type ReactNode } from 'react';
import { Badge } from '../components/Badge';
import { Button } from '../components/Button';
import { Checkbox } from '../components/Choice';
import { cx } from '../components/utils';
import { Icon } from '../icons/Icon';
import type { Confidence } from './policy';

const CONFIDENCE = {
  high: { color: 'success', label: 'High confidence' },
  medium: { color: 'warning', label: 'Needs review' },
  low: { color: 'error', label: 'Low confidence' },
} as const;

export interface ConfidenceBadgeProps {
  level: Confidence;
  label?: string;
}

/** Words, not only colour. Say nearby what is missing or what would change the answer. */
export function ConfidenceBadge({ level, label }: ConfidenceBadgeProps) {
  return (
    <Badge size="sm" dot color={CONFIDENCE[level].color}>
      {label ?? CONFIDENCE[level].label}
    </Badge>
  );
}

export interface SourcesProps {
  summary?: string;
  /** Plain-language reason for the answer. */
  why?: ReactNode;
  sources: Array<{ label: string; href?: string }>;
}

/** Evidence on demand. Show reasons and sources, not the model's raw reasoning. */
export function Sources({ summary = 'Why this answer', why, sources }: SourcesProps) {
  return (
    <details className="cui-sources">
      <summary className="cui-sources__summary">{summary}</summary>
      <div className="cui-sources__body">
        {why && <div>{why}</div>}
        <ul className="cui-sources__list">
          {sources.map((source) => (
            <li key={source.label}>{source.href ? <a href={source.href}>{source.label}</a> : source.label}</li>
          ))}
        </ul>
      </div>
    </details>
  );
}

interface CardShellProps extends Omit<HTMLAttributes<HTMLElement>, 'title'> {
  title: ReactNode;
  tone: 'neutral' | 'warning' | 'danger' | 'success';
  icon?: ReactNode;
  badge?: ReactNode;
}

function CardShell({ title, tone, icon, badge, className, children, ...rest }: CardShellProps) {
  const id = useId();
  return (
    <section {...rest} aria-labelledby={id} className={cx('cui-ai-card', `cui-ai-card--${tone}`, className)}>
      <div className="cui-ai-card__header">
        {icon}
        <h3 className="cui-ai-card__title" id={id}>
          {title}
        </h3>
        {badge}
      </div>
      {children}
    </section>
  );
}

export interface ApprovalCardProps {
  title: ReactNode;
  /** The full consequence in plain words: what changes, for whom, how much. */
  consequence: ReactNode;
  risk: 'medium' | 'high';
  /** Name the action ("Remove 1 member"), never "OK". */
  approveLabel: string;
  onApprove: () => void;
  onReject: () => void;
  rejectLabel?: string;
  /** Deliberate friction for high risk: this box must be ticked first. */
  acknowledge?: string;
  loading?: boolean;
  /** Draft or details, editable where it makes sense. */
  children?: ReactNode;
}

export function ApprovalCard({ title, consequence, risk, approveLabel, onApprove, onReject, rejectLabel = 'Cancel', acknowledge, loading, children }: ApprovalCardProps) {
  const [ticked, setTicked] = useState(false);
  const [missing, setMissing] = useState(false);
  return (
    <CardShell
      title={title}
      tone={risk === 'high' ? 'danger' : 'warning'}
      badge={
        <Badge size="sm" color={risk === 'high' ? 'error' : 'warning'}>
          {risk === 'high' ? 'High risk' : 'Review first'}
        </Badge>
      }
    >
      <p className="cui-ai-card__text">{consequence}</p>
      {children}
      {acknowledge && (
        <Checkbox
          size="sm"
          label={acknowledge}
          checked={ticked}
          error={missing && !ticked ? 'Tick this box to continue.' : undefined}
          onChange={(e) => setTicked(e.target.checked)}
        />
      )}
      <div className="cui-ai-card__actions">
        <Button
          size="sm"
          variant={risk === 'high' ? 'destructive' : 'primary'}
          loading={loading}
          onClick={() => (acknowledge && !ticked ? setMissing(true) : onApprove())}
        >
          {approveLabel}
        </Button>
        <Button size="sm" variant="secondary" onClick={onReject}>
          {rejectLabel}
        </Button>
      </div>
    </CardShell>
  );
}

export interface OutcomeCardProps {
  title: ReactNode;
  status?: 'done' | 'pending';
  facts?: Array<{ label: string; value: ReactNode }>;
  /** View, Modify, Undo or Cancel. */
  actions?: ReactNode;
}

/** The result of the work, so nobody has to reread the conversation to find it. */
export function OutcomeCard({ title, status = 'done', facts, actions }: OutcomeCardProps) {
  return (
    <CardShell title={title} tone={status === 'done' ? 'success' : 'neutral'} icon={<Icon name={status === 'done' ? 'check' : 'info'} />}>
      {facts && (
        <dl className="cui-ai-card__facts">
          {facts.map((fact) => (
            <div key={fact.label}>
              <dt>{fact.label}</dt>
              <dd>{fact.value}</dd>
            </div>
          ))}
        </dl>
      )}
      {actions && <div className="cui-ai-card__actions">{actions}</div>}
    </CardShell>
  );
}

export interface FailureCardProps {
  /** What failed, in plain language. */
  title: ReactNode;
  reason: ReactNode;
  /** What was kept, so people know they have not lost work. */
  preserved?: ReactNode;
  /** Two to four ways forward. */
  actions: ReactNode;
}

export function FailureCard({ title, reason, preserved, actions }: FailureCardProps) {
  return (
    <CardShell title={title} tone="danger" icon={<Icon name="alert-triangle" />}>
      <p className="cui-ai-card__text">{reason}</p>
      {preserved && <p className="cui-ai-card__text cui-ai-card__text--muted">{preserved}</p>}
      <div className="cui-ai-card__actions">{actions}</div>
    </CardShell>
  );
}

export interface SuggestionCardProps {
  title: ReactNode;
  /** Why the person is seeing it. */
  why: ReactNode;
  acceptLabel: string;
  onAccept: () => void;
  onDismiss: () => void;
  onMute?: () => void;
}

/** A suggestion nobody asked for: always explained and always dismissible. */
export function SuggestionCard({ title, why, acceptLabel, onAccept, onDismiss, onMute }: SuggestionCardProps) {
  return (
    <CardShell
      title={title}
      tone="neutral"
      badge={
        <Badge size="sm" color="brand">
          AI suggestion
        </Badge>
      }
    >
      <p className="cui-ai-card__text cui-ai-card__text--muted">{why}</p>
      <div className="cui-ai-card__actions">
        <Button size="sm" variant="secondary" onClick={onAccept}>
          {acceptLabel}
        </Button>
        <Button size="sm" variant="tertiary" onClick={onDismiss}>
          Dismiss
        </Button>
        {onMute && (
          <Button size="sm" variant="tertiary" onClick={onMute}>
            Don’t suggest this
          </Button>
        )}
      </div>
    </CardShell>
  );
}
