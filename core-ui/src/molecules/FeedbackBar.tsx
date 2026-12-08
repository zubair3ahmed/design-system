import { useState } from 'react';

export interface Feedback {
  rating: 'up' | 'down';
  reason?: string;
}

export interface FeedbackBarProps {
  onFeedback: (feedback: Feedback) => void;
  onRegenerate?: () => void;
  reasons?: string[];
}

export function FeedbackBar({ onFeedback, onRegenerate, reasons = ['Incorrect', 'Too long', 'Wrong tone', 'Needs sources'] }: FeedbackBarProps) {
  const [rating, setRating] = useState<Feedback['rating']>();
  const [reason, setReason] = useState<string>();
  function rate(next: Feedback['rating']) {
    setRating(next);
    setReason(undefined);
    onFeedback({ rating: next });
  }
  return (
    <div className="cui-feedback">
      <div className="cui-feedback__row" role="group" aria-label="Rate this answer">
        <button type="button" className="cui-chip" aria-pressed={rating === 'up'} onClick={() => rate('up')}>
          Helpful
        </button>
        <button type="button" className="cui-chip" aria-pressed={rating === 'down'} onClick={() => rate('down')}>
          Not helpful
        </button>
        {onRegenerate && (
          <button type="button" className="cui-chip" onClick={onRegenerate}>
            Try again
          </button>
        )}
      </div>
      {rating === 'down' && (
        <div className="cui-feedback__row" role="group" aria-label="What was wrong?">
          {reasons.map((item) => (
            <button
              key={item}
              type="button"
              className="cui-chip"
              aria-pressed={reason === item}
              onClick={() => {
                setReason(item);
                onFeedback({ rating: 'down', reason: item });
              }}
            >
              {item}
            </button>
          ))}
        </div>
      )}
      <span className="cui-visually-hidden" role="status">
        {rating ? 'Feedback recorded' : ''}
      </span>
    </div>
  );
}
