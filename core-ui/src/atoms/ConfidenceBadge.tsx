import type { Confidence } from '../foundations/policy';
import { Badge } from './Badge';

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
