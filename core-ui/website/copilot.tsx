import { useEffect, useRef, useState } from 'react';
import {
  ActivityLog, AgentPlan, AgentStatus, ApprovalCard, Badge, Button, ChatMessage, ConfidenceBadge, ContextBar, CopilotPanel, decideAutonomy,
  FailureCard, FeedbackBar, OutcomeCard, Page, PromptComposer, Sources, SuggestionCard, SuggestionChips, Table, TableCell, TableHeaderCell,
  TableRow, TableUserCell, Textarea, Tab, TabList, TabPanel, Tabs, type ActivityEntry, type AgentState, type PlanStep,
} from '../src';
import { SEED, type Member } from './dashboard';

// A SCRIPTED demo. No model is called: every answer is computed from the table with plain code,
// so it can show each state and control without pretending to be intelligent.

type Intent = 'summary' | 'remind' | 'remove' | 'billing';
type Card =
  | { type: 'summary'; rows: number }
  | { type: 'remind'; targets: Member[]; draft: string }
  | { type: 'queued'; targets: Member[] }
  | { type: 'remove'; targets: Member[] }
  | { type: 'removed'; targets: Member[] }
  | { type: 'failure' }
  | { type: 'escalated' }
  | { type: 'clarify' }
  | null;

interface Message {
  id: number;
  from: 'user' | 'assistant';
  text: string;
  streaming?: boolean;
}

const PROMPTS: Record<Intent, string> = {
  summary: 'Summarize this view',
  remind: 'Remind pending invites',
  remove: 'Remove people with no tasks',
  billing: 'Add these people to billing',
};

const PLANS: Record<Intent, Array<Pick<PlanStep, 'id' | 'label' | 'access'>>> = {
  summary: [{ id: 'read', label: 'Read the rows on screen', access: 'read' }, { id: 'count', label: 'Count by status and role', access: 'read' }],
  remind: [{ id: 'find', label: 'Find pending invites', access: 'read' }, { id: 'draft', label: 'Draft a reminder', access: 'read' }, { id: 'send', label: 'Send after you approve', access: 'write' }],
  remove: [{ id: 'find', label: 'Find people with no tasks', access: 'read' }, { id: 'check', label: 'Check whether they have joined', access: 'read' }, { id: 'remove', label: 'Remove access after you confirm', access: 'write' }],
  billing: [{ id: 'read', label: 'Read the rows on screen', access: 'read' }, { id: 'billing', label: 'Add seats in billing', access: 'write' }],
};

function parseIntent(text: string): Intent | null {
  const t = text.toLowerCase();
  if (/bill|seat/.test(t)) return 'billing';
  if (/remind|nudge|follow up/.test(t)) return 'remind';
  if (/remove|delete|clean/.test(t)) return 'remove';
  if (/summar|overview|how many/.test(t)) return 'summary';
  return null;
}

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`;
const people = (n: number) => (n === 1 ? '1 person' : `${n} people`);
const names = (list: Member[]) => list.map((m) => m.name).join(', ');

export function Copilot() {
  const [members, setMembers] = useState(SEED);
  const [tab, setTab] = useState('all');
  const [useView, setUseView] = useState(true);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<Message[]>([]);
  const [state, setState] = useState<AgentState>('idle');
  const [plan, setPlan] = useState<PlanStep[]>([]);
  const [card, setCard] = useState<Card>(null);
  const [log, setLog] = useState<ActivityEntry[]>([]);
  const [nudge, setNudge] = useState(true);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const resume = useRef<(() => void) | null>(null);
  const nextId = useRef(0);
  const body = useRef<HTMLDivElement>(null);

  const visible = members.filter((m) => tab === 'all' || m.status === 'Invited');
  const invited = members.filter((m) => m.status === 'Invited');
  const busy = state === 'understanding' || state === 'planning' || state === 'acting';

  useEffect(() => () => clearTimeout(timer.current), []);
  useEffect(() => {
    const scroller = body.current?.closest('.cui-copilot__body');
    scroller?.scrollTo({ top: scroller.scrollHeight });
  }, [messages, card, plan, state]);

  const record = (text: string) =>
    setLog((list) => [...list, { id: String(++nextId.current), time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }), text }]);
  const say = (from: Message['from'], text: string) => setMessages((list) => [...list, { id: ++nextId.current, from, text }]);
  const later = (fn: () => void, ms: number) => {
    resume.current = () => later(fn, ms);
    timer.current = setTimeout(fn, ms);
  };

  function stream(text: string, done: () => void) {
    const id = ++nextId.current;
    const words = text.split(' ');
    setMessages((list) => [...list, { id, from: 'assistant', text: '', streaming: true }]);
    const step = (count: number) => {
      const finished = count >= words.length;
      setMessages((list) => list.map((m) => (m.id === id ? { ...m, text: words.slice(0, count).join(' '), streaming: !finished } : m)));
      if (finished) done();
      else later(() => step(count + 1), 45);
    };
    step(1);
  }

  /** Walks the read steps, then hands over to `then`. */
  function runPlan(intent: Intent, index: number, then: () => void) {
    const steps = PLANS[intent];
    const reads = steps.filter((s) => s.access === 'read').length;
    setState('acting');
    setPlan(steps.map((s, i) => ({ ...s, status: i < index ? 'done' : i === index && index < reads ? 'active' : 'pending' })));
    if (index >= reads) return then();
    later(() => {
      record(`${steps[index].label}`);
      runPlan(intent, index + 1, then);
    }, 700);
  }

  const markStep = (id: string, status: PlanStep['status']) => setPlan((list) => list.map((s) => (s.id === id ? { ...s, status } : s)));

  function finish(intent: Intent) {
    if (intent === 'summary') {
      const rows = useView ? visible : members;
      const active = rows.filter((m) => m.status === 'Active').length;
      const tasks = rows.reduce((sum, m) => sum + m.tasks, 0);
      stream(`${people(rows.length)} ${useView ? 'in this view' : 'in the whole team'}: ${active} active and ${rows.length - active} invited. They hold ${tasks} tasks between them.`, () => {
        setCard({ type: 'summary', rows: rows.length });
        setState('completed');
      });
    } else if (intent === 'remind') {
      if (!invited.length) {
        stream('Nobody has a pending invite, so there is nothing to send.', () => setState('completed'));
        return;
      }
      stream(`I drafted a reminder for ${names(invited)}. Nothing has been sent.`, () => {
        markStep('send', 'waiting');
        record(`Policy: ${decideAutonomy('medium', 'medium')} (medium confidence, medium risk)`);
        setCard({ type: 'remind', targets: invited, draft: 'Your invitation is still waiting. Join the workspace when you have a moment.' });
        setState('waiting');
      });
    } else if (intent === 'remove') {
      const targets = members.filter((m) => m.tasks === 0);
      if (!targets.length) {
        stream('Everyone has at least one task, so I have not changed anything.', () => setState('completed'));
        return;
      }
      stream(`${names(targets)} ${targets.length === 1 ? 'has' : 'have'} no tasks. That may only mean they have not joined yet, so please check before removing.`, () => {
        markStep('remove', 'waiting');
        record(`Policy: ${decideAutonomy('medium', 'high')} (medium confidence, high risk)`);
        setCard({ type: 'remove', targets });
        setState('waiting');
      });
    } else {
      markStep('billing', 'active');
      later(() => {
        markStep('billing', 'failed');
        record('Billing refused the request: no permission');
        setCard({ type: 'failure' });
        setState('failed');
      }, 900);
    }
  }

  function ask(text: string) {
    clearTimeout(timer.current);
    setInput('');
    setCard(null);
    setPlan([]);
    setMessages((list) => list.map((m) => ({ ...m, streaming: false })));
    say('user', text);
    record(`You asked: “${text}”`);
    const intent = parseIntent(text);
    setState('understanding');
    later(() => {
      if (!intent) {
        say('assistant', 'I’m not sure what you want to do. This demo can only handle the options below.');
        setCard({ type: 'clarify' });
        setState('asking');
        return;
      }
      runPlan(intent, 0, () => finish(intent));
    }, 500);
  }

  function stop() {
    clearTimeout(timer.current);
    setMessages((list) => list.map((m) => ({ ...m, streaming: false })));
    setPlan((list) => list.map((s) => (s.status === 'active' ? { ...s, status: 'pending' } : s)));
    setState('paused');
    record('You stopped the assistant');
  }

  function cancelPending(message: string) {
    setCard(null);
    setPlan((list) => list.map((s) => (s.status === 'waiting' ? { ...s, status: 'pending', detail: 'Cancelled' } : s)));
    say('assistant', message);
    record(message);
    setState('idle');
  }

  /** The suggestion card disappears when used, so say where focus goes. */
  const focusOn = (selector: string) => document.querySelector<HTMLElement>(selector)?.focus();

  const options = (Object.keys(PROMPTS) as Intent[]).map((i) => ({ label: PROMPTS[i], onSelect: () => ask(PROMPTS[i]) }));

  return (
    <Page title="Team copilot" description="Scripted demo: no AI model is connected. Answers are computed from the table so you can try every state and control.">
      <div className="copilot-layout">
        <div className="stack">
          {nudge && invited.length > 0 && (
            <SuggestionCard
              title={`${plural(invited.length, 'invite')} still pending`}
              why={`You are seeing this because ${names(invited)} ${invited.length === 1 ? 'has' : 'have'} not accepted.`}
              acceptLabel="Draft a reminder"
              onAccept={() => { setNudge(false); ask(PROMPTS.remind); focusOn('.cui-copilot__body'); }}
              onDismiss={() => { setNudge(false); focusOn('[role="tab"][aria-selected="true"]'); }}
              onMute={() => { setNudge(false); record('Invite suggestions turned off'); focusOn('[role="tab"][aria-selected="true"]'); }}
            />
          )}
          <Tabs value={tab} onChange={setTab}>
            <TabList aria-label="Filter members">
              <Tab value="all" count={members.length}>All</Tab>
              <Tab value="invited" count={invited.length}>Invited</Tab>
            </TabList>
            {['all', 'invited'].map((value) => (
              <TabPanel key={value} value={value}>
                {tab === value && (
                  <Table aria-label="Team members">
                    <thead>
                      <tr>
                        <TableHeaderCell>Member</TableHeaderCell>
                        <TableHeaderCell>Status</TableHeaderCell>
                        <TableHeaderCell numeric>Tasks</TableHeaderCell>
                      </tr>
                    </thead>
                    <tbody>
                      {visible.map((m) => (
                        <TableRow key={m.id}>
                          <TableUserCell name={m.name} supportingText={m.role} />
                          <TableCell><Badge size="sm" dot color={m.status === 'Active' ? 'success' : 'warning'}>{m.status}</Badge></TableCell>
                          <TableCell numeric>{m.tasks}</TableCell>
                        </TableRow>
                      ))}
                    </tbody>
                  </Table>
                )}
              </TabPanel>
            ))}
          </Tabs>
        </div>

        <CopilotPanel
          title="Team assistant"
          status={<AgentStatus state={state} detail={state === 'paused' ? 'Nothing was changed after you stopped.' : undefined} />}
          footer={
            <>
              <ContextBar
                items={useView ? [{ id: 'view', label: `${tab === 'all' ? 'All members' : 'Invited'} (${visible.length} rows)` }] : []}
                onRemove={() => { setUseView(false); record('You removed the current view from context'); }}
              />
              {!useView && <Button variant="tertiary" size="sm" onClick={() => setUseView(true)}>Use the current view again</Button>}
              <PromptComposer value={input} onChange={setInput} onSubmit={ask} busy={busy} onStop={stop} />
            </>
          }
        >
          <div ref={body} className="stack">
            {messages.length === 0 && (
              <>
                <ChatMessage from="assistant">I can summarize this team view, draft invite reminders and prepare removals. I can’t see billing, email inboxes or anything outside this screen, and I change nothing without your approval.</ChatMessage>
                <SuggestionChips label="Try asking" items={options} />
              </>
            )}
            {messages.map((m) => (
              <ChatMessage key={m.id} from={m.from} streaming={m.streaming}>{m.text}</ChatMessage>
            ))}
            {plan.length > 0 && <AgentPlan steps={plan} />}

            {state === 'paused' && (
              <div className="cui-ai-card__actions">
                <Button size="sm" onClick={() => { setState('acting'); record('You resumed'); resume.current?.(); }}>Resume</Button>
                <Button size="sm" variant="secondary" onClick={() => { setPlan([]); setState('idle'); }}>Cancel task</Button>
              </div>
            )}
            {card?.type === 'summary' && (
              <>
                <ConfidenceBadge level="high" />
                <Sources why="Counted directly from the rows, with no estimating." sources={[{ label: `Team table, ${plural(card.rows, 'row')}` }]} />
                <FeedbackBar onFeedback={(f) => record(`Feedback: ${f.rating}${f.reason ? `, ${f.reason}` : ''}`)} onRegenerate={() => ask(PROMPTS.summary)} />
              </>
            )}
            {card?.type === 'clarify' && <SuggestionChips label="What would you like?" items={options} />}
            {card?.type === 'remind' && (
              <ApprovalCard
                title={`Send a reminder to ${people(card.targets.length)}?`}
                consequence={`An email goes to ${names(card.targets)}. Edit the text first if you like.`}
                risk="medium"
                approveLabel="Send reminder"
                rejectLabel="Discard draft"
                onApprove={() => {
                  markStep('send', 'done');
                  record('You approved the reminder; queued to send');
                  setCard({ type: 'queued', targets: card.targets });
                  setState('completed');
                }}
                onReject={() => cancelPending('Draft discarded. Nothing was sent.')}
              >
                <Textarea aria-label="Reminder text" rows={3} value={card.draft} onChange={(e) => setCard({ ...card, draft: e.target.value })} />
              </ApprovalCard>
            )}
            {card?.type === 'queued' && (
              <OutcomeCard
                status="pending"
                title="Reminder queued (demo, nothing is sent)"
                facts={[{ label: 'To', value: names(card.targets) }, { label: 'Sends', value: 'In 1 minute' }]}
                actions={<Button size="sm" variant="secondary" onClick={() => cancelPending('Send cancelled.')}>Cancel send</Button>}
              />
            )}
            {card?.type === 'remove' && (
              <ApprovalCard
                title={`Remove ${plural(card.targets.length, 'member')}?`}
                consequence={`${names(card.targets)} will lose access to this workspace immediately.`}
                risk="high"
                approveLabel={`Remove ${plural(card.targets.length, 'member')}`}
                acknowledge="I have checked this list"
                onApprove={() => {
                  setMembers((list) => list.filter((m) => !card.targets.some((t) => t.id === m.id)));
                  markStep('remove', 'done');
                  record(`You confirmed; removed ${names(card.targets)}`);
                  setCard({ type: 'removed', targets: card.targets });
                  setState('completed');
                }}
                onReject={() => cancelPending('Cancelled. Nobody was removed.')}
              >
                <ConfidenceBadge level="medium" />
                <Sources why="Selected only because their task count is 0." sources={card.targets.map((m) => ({ label: `${m.name}: ${m.status}, ${plural(m.tasks, 'task')}` }))} />
              </ApprovalCard>
            )}
            {card?.type === 'removed' && (
              <OutcomeCard
                title="Access removed"
                facts={[{ label: 'Removed', value: names(card.targets) }, { label: 'Members now', value: members.length }]}
                actions={
                  <Button size="sm" variant="secondary" onClick={() => {
                    setMembers((list) => [...list, ...card.targets].sort((a, b) => a.id - b.id));
                    setCard(null);
                    say('assistant', `Restored ${names(card.targets)}.`);
                    record(`Undo: restored ${names(card.targets)}`);
                    setState('idle');
                  }}>
                    Undo
                  </Button>
                }
              />
            )}
            {card?.type === 'failure' && (
              <FailureCard
                title="I couldn’t add these people to billing."
                reason="Changing seats needs billing admin access, which I don’t have."
                preserved="Nothing was changed, and your team list is as it was."
                actions={
                  <>
                    <Button size="sm" onClick={() => { setCard({ type: 'escalated' }); setState('escalated'); record('Sent to a billing admin (demo)'); }}>Ask a billing admin</Button>
                    <Button size="sm" variant="secondary" onClick={() => cancelPending('Open Billing settings to add the seats yourself.')}>Do it myself</Button>
                  </>
                }
              />
            )}
            {card?.type === 'escalated' && (
              <OutcomeCard
                status="pending"
                title="Handed to a billing admin (demo)"
                facts={[{ label: 'Passed on', value: plural(members.length, 'name') }, { label: 'Next', value: 'They review and reply' }]}
                actions={<Button size="sm" variant="secondary" onClick={() => cancelPending('Request withdrawn.')}>Withdraw request</Button>}
              />
            )}
            {log.length > 0 && (
              <details className="cui-sources">
                <summary className="cui-sources__summary">Activity ({log.length})</summary>
                <ActivityLog entries={log} />
              </details>
            )}
          </div>
        </CopilotPanel>
      </div>
    </Page>
  );
}
