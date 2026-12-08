export type Confidence = 'high' | 'medium' | 'low';

export type Risk = 'low' | 'medium' | 'high';

/**
 * act: do it and log it. notify: do it, say so, offer undo. ask: wait for permission or clarify.
 * confirm: explicit confirmation of the consequence. confirm-with-evidence: the same, showing why.
 * escalate: do not act; suggest only and hand to a person.
 */
export type Autonomy = 'act' | 'notify' | 'ask' | 'confirm' | 'confirm-with-evidence' | 'escalate';

const MAP: Record<Confidence, Record<Risk, Autonomy>> = {
  high: { low: 'act', medium: 'notify', high: 'confirm' },
  medium: { low: 'notify', medium: 'ask', high: 'confirm-with-evidence' },
  low: { low: 'ask', medium: 'ask', high: 'escalate' },
};

/** A default act/ask/escalate rule. Your server must enforce permissions regardless of what this returns. */
export function decideAutonomy(confidence: Confidence, risk: Risk): Autonomy {
  return MAP[confidence][risk];
}
