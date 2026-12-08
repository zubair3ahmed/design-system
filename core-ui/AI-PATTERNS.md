# AI patterns

How to design assistants and agents with Core UI. The components give people visibility and control. They do not call a model, check permissions or store logs: your app and server do that.

**Success means the person's goal was reached**, not that the chat went well.

## Assumptions in the sample

The team copilot on the documentation site is **scripted**. It treats the screen as internal admin (medium risk overall):

| Action | Reads or changes | Risk | What happens | Way back |
|---|---|---|---|---|
| Summarize the view | Reads | Low | Answers at once, with sources | Try again, feedback |
| Draft an invite reminder | Changes (sends) | Medium | Editable draft, then "Send reminder" | Cancel before it sends |
| Remove members | Changes access | High | Consequence stated, box ticked, named button | Undo |
| Add billing seats | Changes money | High, no permission | Fails with a reason | Ask an admin, or do it yourself |

Recalibrate for your domain. Money, health, hiring, legal and security actions are high risk by default.

## Rules

1. Say what it can and cannot do before the first message. Offer starters that fit the current screen.
2. Show what it is using (filters, selection, records) and let people remove it.
3. Show a plan with steps, marking which ones change things. Never show raw model reasoning.
4. Stop is always available while it works. Say what was and was not done.
5. Confirm by risk, per action. The server enforces permissions whatever the model says.
6. Never contradict numbers on the screen without saying why they differ.
7. Give confidence in words, with sources and what would change the answer.
8. End on an outcome card with view, change or undo.
9. Label AI-generated content. Explain unprompted suggestions and let people turn them off.
10. Keep a timestamped log where actions matter.

## States

| State | Show | Component |
|---|---|---|
| Idle | Capabilities, limits, starters | `ChatMessage`, `SuggestionChips` |
| Understanding | The request, or one question | `AgentStatus` |
| Planning | Steps | `AgentPlan` |
| Acting | Current step, done and pending, Stop | `AgentPlan`, `PromptComposer busy` |
| Waiting | What it needs; the person can leave | `ApprovalCard` |
| Asking | One question with options and free text | `SuggestionChips` |
| Stopped | What is done, how to resume | `AgentStatus state="paused"` |
| Completed | The result | `OutcomeCard` |
| Failed | What, why, what is kept, ways forward | `FailureCard` |
| Escalated | Who has it, what was passed on, what next | `OutcomeCard status="pending"` |

## Failures to design for

| Failure | Say | Offer |
|---|---|---|
| Misunderstood request | What it can do | Options; accept a correction without restarting |
| Ambiguous reference | Which one? | The candidates as chips |
| Missing data | What is missing | Add it, or continue without |
| No permission | Which permission | Request it, ask an admin, do it manually |
| Tool or service error or timeout | Which step failed and what was saved | Retry, continue manually |
| Conflicting sources | Both values and where they came from | Let the person choose |
| Low confidence on a risky action | Why it is unsure | Suggest only; hand to a person |

## Before you ship

- **Privacy:** send only the data the task needs; support removal and retention limits.
- **Fairness:** test outcomes across groups; keep people in charge of decisions about people.
- **Accountability:** name who reviews, and give a way to appeal or reach a person.
- **Safety:** treat retrieved text as data, not instructions, so a document cannot trigger actions.
- **Accessibility:** announce state changes, not every streamed word (`AgentStatus` does this).

## What to measure

| Metric | Meaning |
|---|---|
| Goal completion rate | Requests that reached the real result |
| Turns and time to outcome | Compared with doing it without AI |
| Clarifications per success | Are the questions useful? |
| Edit, undo and override rate | Quality of drafts and actions |
| Blind approval of low-confidence results | Are people trusting it too much? |
| Escalations and reasons | Where its limits hurt |
| Recovery rate | Failures recovered without giving up |
