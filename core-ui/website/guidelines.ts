export type Status = 'Done' | 'Opt-in' | 'Your app' | 'Not included';

export interface Rule {
  rule: string;
  status: Status;
  how: string;
}

export const guidelines: Array<{ title: string; source: string; rules: Rule[] }> = [
  {
    title: 'Saas UI theming conventions',
    source: 'saas-ui.dev theming docs. Saas UI publishes no separate design-guidelines page.',
    rules: [
      { rule: 'Use semantic tokens that name a job, not a swatch', status: 'Done', how: 'Three tiers: --cui-ref-*, --cui-sys-*, --cui-comp-*.' },
      { rule: 'Role radii for controls, panels and indicators', status: 'Done', how: '--cui-sys-radius-control, --cui-sys-radius-panel, --cui-sys-radius-indicator.' },
      { rule: 'Shared control sizes', status: 'Done', how: '--cui-sys-size-control-sm, md, lg and --cui-sys-size-field.' },
      { rule: 'Saas UI sizing: 32px controls, 6px radius, 14px text', status: 'Opt-in', how: 'data-density="compact". The default stays at the Figma sizes.' },
      { rule: 'Motion bands rather than ad-hoc timings', status: 'Done', how: '--cui-sys-motion-duration-fast, --cui-sys-motion-duration-medium, --cui-sys-motion-easing-standard.' },
      { rule: 'Numbered z-index layers', status: 'Done', how: '--cui-sys-layer-raised to --cui-sys-layer-toast.' },
      { rule: 'Light, dark and system colour modes', status: 'Done', how: 'data-theme="light", "dark" or "system".' },
      { rule: 'Inter as the interface font', status: 'Your app', how: 'The stack asks for Inter. Load the font file in your app.' },
      { rule: 'A single accent seed to rebrand', status: 'Not included', how: 'Rebrand by overriding the --cui-ref-color-blue-* ramp and --cui-sys-focus-ring-brand.' },
      { rule: 'A scale factor that resizes everything', status: 'Not included', how: 'Only the two density settings.' },
    ],
  },
  {
    title: 'Saas UI component set',
    source: 'The parts of their list that a typical SaaS product needs.',
    rules: [
      { rule: 'App shell, sidebar, page header, skip link', status: 'Done', how: 'AppShell, SidebarTrigger, Page, Nav.' },
      { rule: 'Command palette with a keyboard shortcut', status: 'Done', how: 'CommandPalette, Cmd or Ctrl + K.' },
      { rule: 'Drawer and a confirm helper', status: 'Done', how: 'Drawer, ConfirmProvider and useConfirm.' },
      { rule: 'Toast, spinner, skeleton, empty state', status: 'Done', how: 'ToastProvider, Spinner, Skeleton, EmptyState.' },
      { rule: 'Persona, stat, search and password inputs', status: 'Done', how: 'Persona, Stat, SearchInput, PasswordInput.' },
      { rule: 'Data table with search, sort, selection and paging', status: 'Done', how: 'DataTable, for rows already in the browser.' },
      { rule: 'Server-side data and virtual rows', status: 'Your app', how: 'Table is presentational. Pair it with TanStack Table for the logic.' },
      { rule: 'Combobox, file upload, slider, steps, accordion', status: 'Done', how: 'Combobox, FileUpload, Slider, Stepper, Accordion.' },
      { rule: 'Basic charts', status: 'Done', how: 'BarChart and Sparkline, one series each. Use a chart library for more.' },
      { rule: 'Date picker, popover, kanban, rich text editor', status: 'Not included', how: 'Use the native date input, or a dedicated library.' },
    ],
  },
  {
    title: 'Accessibility (WCAG 2.2 AA)',
    source: 'Checked in code and in the browser. No screen reader testing yet.',
    rules: [
      { rule: 'Text contrast 4.5:1, control contrast 3:1', status: 'Done', how: 'Tested in light and dark for the pairs the components use.' },
      { rule: 'Keyboard use and visible focus', status: 'Done', how: 'Native elements; arrow keys in tabs, menus and the command palette.' },
      { rule: 'Targets at least 24px, 44px on touch screens', status: 'Done', how: 'Applied under pointer: coarse.' },
      { rule: 'Text follows the browser text-size setting', status: 'Done', how: 'Font sizes are in rem.' },
      { rule: 'Reduced motion and Windows high contrast', status: 'Done', how: 'Media queries for both.' },
      { rule: 'Labels, required marks and announced errors', status: 'Done', how: 'Input, Select, Textarea, Checkbox, RadioGroup.' },
      { rule: 'Screen reader testing', status: 'Not included', how: 'Test with VoiceOver and NVDA before release.' },
    ],
  },
  {
    title: 'AI experiences',
    source: 'For assistants and agents. See AI-PATTERNS.md. The sample copilot is scripted; no model is connected.',
    rules: [
      { rule: 'State capabilities and limits, offer starters, show context', status: 'Done', how: 'ChatMessage, SuggestionChips, ContextBar.' },
      { rule: 'Visible plan and named states, with Stop', status: 'Done', how: 'AgentPlan, AgentStatus, PromptComposer.' },
      { rule: 'Confirmation that matches the risk', status: 'Done', how: 'ApprovalCard and decideAutonomy.' },
      { rule: 'Confidence in words, reasons and sources', status: 'Done', how: 'ConfidenceBadge, Sources.' },
      { rule: 'Outcome and failure cards with a way back', status: 'Done', how: 'OutcomeCard, FailureCard.' },
      { rule: 'Label AI content; suggestions can be dismissed', status: 'Done', how: 'ChatMessage, SuggestionCard.' },
      { rule: 'Permissions, audit storage, privacy and fairness testing', status: 'Your app', how: 'The server enforces these, never the interface.' },
      { rule: 'Canvas editing, inline ghost text, prompt branching', status: 'Not included', how: 'Add when a product needs them.' },
    ],
  },
  {
    title: 'Product behaviour',
    source: 'Rules the components cannot enforce on their own.',
    rules: [
      { rule: 'Validate a field when the user leaves it, not on each keystroke', status: 'Your app', how: 'Set error from your blur or submit handler.' },
      { rule: 'Confirm destructive actions and name the action', status: 'Your app', how: 'useConfirm with confirmLabel="Delete project".' },
      { rule: 'Say why a button is disabled', status: 'Your app', how: 'Add a hint or keep it enabled and explain on click.' },
      { rule: 'Format dates, numbers and money for the locale', status: 'Your app', how: 'Use Intl.' },
      { rule: 'Right-to-left layouts', status: 'Done', how: 'Logical CSS properties and mirrored arrows.' },
    ],
  },
];
