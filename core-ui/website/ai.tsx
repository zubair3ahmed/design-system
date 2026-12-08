import { useState } from 'react';
import {
  ActivityLog, AgentPlan, AgentStatus, agentStateLabels, ApprovalCard, Button, ChatMessage, ConfidenceBadge, ContextBar, decideAutonomy,
  FailureCard, FeedbackBar, OutcomeCard, Page, PromptComposer, Sources, SuggestionCard, SuggestionChips, Table, TableCell,
  TableHeaderCell, TableRow, useToast, type AgentState, type Confidence, type Risk,
} from '../src';
import { Demo } from './pages';

const noop = () => {};

const LADDER = [
  ['0 Suggest', 'Recommends; the person does it', 'Ambiguous or subjective decisions'],
  ['1 Ask permission', 'Prepares, then waits', 'Sending messages, creating records'],
  ['2 Confirm', 'Confirms the details, then acts', 'Money, access, irreversible changes'],
  ['3 Act and notify', 'Acts, says so, offers undo', 'Routine, reversible work'],
  ['4 Autonomous', 'Acts inside written limits', 'Low-risk, frequent, well understood'],
  ['Escalate', 'Hands to a person with the context', 'Out of bounds or low confidence'],
];

export function AIPatterns() {
  const [draft, setDraft] = useState('');
  const { toast } = useToast();
  return (
    <Page title="AI patterns" description="For assistants and agents. Show the plan, keep people in control, and match autonomy to risk." actions={<a href="#/copilot">Try the copilot sample</a>}>
      <section className="demo">
        <h2 className="cui-text-lg-semibold">When may it act on its own?</h2>
        <p className="note">Decide for each action, not once for the product. This table is decideAutonomy(confidence, risk).</p>
        <Table aria-label="Autonomy by confidence and risk">
          <thead>
            <tr>
              <TableHeaderCell>Confidence</TableHeaderCell>
              <TableHeaderCell>Low risk</TableHeaderCell>
              <TableHeaderCell>Medium risk</TableHeaderCell>
              <TableHeaderCell>High risk</TableHeaderCell>
            </tr>
          </thead>
          <tbody>
            {(['high', 'medium', 'low'] as Confidence[]).map((confidence) => (
              <TableRow key={confidence}>
                <TableHeaderCell scope="row">{confidence}</TableHeaderCell>
                {(['low', 'medium', 'high'] as Risk[]).map((risk) => (
                  <TableCell key={risk}>{decideAutonomy(confidence, risk)}</TableCell>
                ))}
              </TableRow>
            ))}
          </tbody>
        </Table>
        <Table aria-label="Autonomy ladder">
          <thead>
            <tr>
              <TableHeaderCell>Level</TableHeaderCell>
              <TableHeaderCell>Behaviour</TableHeaderCell>
              <TableHeaderCell>Use for</TableHeaderCell>
            </tr>
          </thead>
          <tbody>
            {LADDER.map(([level, behaviour, use]) => (
              <TableRow key={level}>
                <TableCell>{level}</TableCell>
                <TableCell>{behaviour}</TableCell>
                <TableCell>{use}</TableCell>
              </TableRow>
            ))}
          </tbody>
        </Table>
      </section>

      <Demo title="Set expectations" note="Say what it can and cannot do, offer starters that fit the screen, and show what it is using." code={`<SuggestionChips label="Try asking" items={starters} />
<ContextBar items={[{ id: 'view', label: 'Invited (1 row)' }]} onRemove={forget} />
<PromptComposer value={text} onChange={setText} onSubmit={send} busy={busy} onStop={stop} />`}>
        <div className="stack ai-column">
          <ChatMessage from="assistant">I can summarize this view and draft reminders. I can’t see billing.</ChatMessage>
          <SuggestionChips label="Try asking" items={[{ label: 'Summarize this view', onSelect: () => setDraft('Summarize this view') }, { label: 'Remind pending invites', onSelect: () => setDraft('Remind pending invites') }]} />
          <ContextBar items={[{ id: 'view', label: 'All members (4 rows)' }]} onRemove={noop} />
          <PromptComposer value={draft} onChange={setDraft} onSubmit={() => { setDraft(''); toast({ title: 'Demo only: nothing was sent to a model' }); }} />
        </div>
      </Demo>

      <Demo title="Every state has a name" note="A bare spinner is not a state." code={`<AgentStatus state="waiting" detail="Manager approval" />`}>
        <div className="stack">
          {(Object.keys(agentStateLabels) as AgentState[]).map((state) => <AgentStatus key={state} state={state} />)}
        </div>
      </Demo>

      <Demo title="Plan and activity" note="Show steps and which ones change things. Keep a timestamped record." code={`<AgentPlan steps={[{ id: 'find', label: 'Find invoices', status: 'done', access: 'read' }]} />
<ActivityLog entries={entries} />`}>
        <div className="stack ai-column">
          <AgentPlan steps={[
            { id: '1', label: 'Check warranty', status: 'done', access: 'read' },
            { id: '2', label: 'Compare replacements', status: 'active', access: 'read' },
            { id: '3', label: 'Order the laptop', status: 'waiting', access: 'write', detail: 'Needs approval' },
            { id: '4', label: 'Book delivery', status: 'pending', access: 'write' },
          ]} />
          <ActivityLog entries={[{ id: 'a', time: '12:05', text: 'Checked warranty' }, { id: 'b', time: '12:07', text: 'Asked for approval' }]} />
        </div>
      </Demo>

      <Demo title="Confidence and evidence" note="Use words, give the reason and name the sources." code={`<ConfidenceBadge level="medium" />
<Sources why="Based on the last 30 days." sources={[{ label: 'Usage report' }]} />`}>
        <div className="stack ai-column">
          <ConfidenceBadge level="high" />
          <ConfidenceBadge level="medium" />
          <ConfidenceBadge level="low" />
          <Sources why="Based on the last 30 days. A longer range could change it." sources={[{ label: 'Usage report, 30 days' }, { label: 'Team table' }]} />
          <FeedbackBar onFeedback={noop} onRegenerate={noop} />
        </div>
      </Demo>

      <Demo title="Approval" note="Medium risk: review and edit. High risk: state the consequence, name the action and add friction." code={`<ApprovalCard risk="high" title="Transfer funds?" consequence="This moves ₹2,00,000 to Acme Ltd."
  approveLabel="Confirm transfer" acknowledge="I have checked the account" onApprove={transfer} onReject={cancel} />`}>
        <div className="stack ai-column">
          <ApprovalCard risk="medium" title="Send this reply?" consequence="It goes to the customer on ticket 1042." approveLabel="Send reply" onApprove={() => toast({ title: 'Demo only' })} onReject={noop} />
          <ApprovalCard risk="high" title="Transfer funds?" consequence="This moves ₹2,00,000 to Acme Ltd. It cannot be reversed." approveLabel="Confirm transfer" acknowledge="I have checked the account" onApprove={() => toast({ title: 'Demo only' })} onReject={noop} />
        </div>
      </Demo>

      <Demo title="Outcome, failure and suggestion" note="End on a result card. On failure, say why and offer ways forward." code={`<OutcomeCard title="Ticket created" facts={facts} actions={<Button>Undo</Button>} />
<FailureCard title="…" reason="…" preserved="…" actions={…} />
<SuggestionCard title="…" why="…" acceptLabel="Draft it" onAccept={a} onDismiss={d} />`}>
        <div className="stack ai-column">
          <OutcomeCard title="Ticket created" facts={[{ label: 'Ticket', value: '#1042' }, { label: 'Assigned to', value: 'IT support' }]} actions={<><Button size="sm" variant="secondary">View</Button><Button size="sm" variant="tertiary">Undo</Button></>} />
          <FailureCard title="I couldn’t request the replacement." reason="It needs manager approval, and I can’t ask for it." preserved="Your device details are saved." actions={<><Button size="sm">Request approval</Button><Button size="sm" variant="secondary">Talk to a person</Button></>} />
          <SuggestionCard title="3 invoices are overdue" why="You are seeing this because they passed their due date this week." acceptLabel="Draft reminders" onAccept={noop} onDismiss={noop} onMute={noop} />
        </div>
      </Demo>
    </Page>
  );
}
