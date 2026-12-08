// Example app pages inside the shell. Demo data only.
import { useState } from 'react';
import {
  Accordion, ActivityLog, AvatarGroup, BarChart, Badge, BreadcrumbItem, Breadcrumbs, Button, Card, Checkbox, Combobox, CopyField, DashboardGrid,
  DashboardPanel, DataTable, DescriptionList, EmptyState, FileUpload, Input, Kbd, Link, Modal, Nav, NavItem, NotificationList, Page, PasswordInput,
  PricingPlans, ProgressBar, Select, SettingsLayout, SettingsSection, Slider, Sparkline, Stat, Stepper, Tab, TabList, TabPanel, Tabs, Textarea,
  Toggle, useConfirm, useToast, type Notification, type Plan, type UploadItem,
} from '../src';

const money = (n: number) => `$${n.toLocaleString('en-US')}`;

// ---------- Analytics ----------
const REVENUE = [['Jan', 8200], ['Feb', 9100], ['Mar', 8800], ['Apr', 10400], ['May', 11800], ['Jun', 12600], ['Jul', 12100], ['Aug', 13900], ['Sep', 15200], ['Oct', 16100], ['Nov', 17400], ['Dec', 18250]].map(([label, value]) => ({ label: String(label), value: Number(value) }));
const CUSTOMERS = [
  { id: 'c1', name: 'Northwind Traders', plan: 'Business', mrr: 1200, status: 'Active' },
  { id: 'c2', name: 'Blue Harbor Labs', plan: 'Team', mrr: 480, status: 'Active' },
  { id: 'c3', name: 'Kestrel Studio', plan: 'Team', mrr: 360, status: 'Past due' },
  { id: 'c4', name: 'Meridian Health', plan: 'Business', mrr: 2100, status: 'Active' },
  { id: 'c5', name: 'Juniper Freight', plan: 'Starter', mrr: 60, status: 'Trial' },
  { id: 'c6', name: 'Orchard Foods', plan: 'Team', mrr: 540, status: 'Active' },
  { id: 'c7', name: 'Pine & Co', plan: 'Starter', mrr: 48, status: 'Past due' },
];
const STATUS_COLOR = { Active: 'success', 'Past due': 'error', Trial: 'brand' } as const;

export function Analytics() {
  const tiles = [
    { label: 'Monthly revenue', value: money(18250), change: '4.9%', up: true, trend: REVENUE.map((d) => d.value) },
    { label: 'Active accounts', value: '312', change: '2.1%', up: true, trend: [280, 284, 290, 288, 296, 301, 299, 305, 307, 309, 310, 312] },
    { label: 'Churn', value: '1.8%', change: '0.3 pts', up: false, trend: [2.6, 2.5, 2.7, 2.4, 2.3, 2.4, 2.2, 2.1, 2.2, 2.0, 1.9, 1.8] },
    { label: 'Open trials', value: '24', change: '4', up: true, trend: [12, 14, 13, 15, 18, 17, 19, 18, 20, 22, 23, 24] },
  ];
  return (
    <Page title="Dashboard" description="Last 12 months. Demo data." actions={<Button variant="secondary">Export</Button>}>
      <DashboardGrid>
        {tiles.map((t) => (
          <DashboardPanel key={t.label} aria-label={t.label}>
            <Stat label={t.label} value={t.value} change={{ value: t.change, direction: t.up ? 'up' : 'down', good: t.up || t.label === 'Churn' }} />
            <Sparkline label={`${t.label} trend`} values={t.trend} />
          </DashboardPanel>
        ))}
        <DashboardPanel span="full" aria-label="Revenue by month">
          <BarChart title="Revenue by month (USD)" data={REVENUE} formatValue={money} categoryHeader="Month" valueHeader="Revenue" />
        </DashboardPanel>
        <DashboardPanel span="full" aria-label="Accounts">
          <h2 className="cui-text-md-semibold">Accounts</h2>
          <DataTable
            aria-label="Accounts"
            rows={CUSTOMERS}
            getRowId={(r) => r.id}
            searchText={(r) => `${r.name} ${r.plan} ${r.status}`}
            searchLabel="Search accounts"
            pageSize={5}
            defaultSort={{ column: 'mrr', direction: 'descending' }}
            columns={[
              { id: 'name', header: 'Account', cell: (r) => <Link href="#/account">{r.name}</Link>, sortValue: (r) => r.name },
              { id: 'plan', header: 'Plan', cell: (r) => r.plan, sortValue: (r) => r.plan },
              { id: 'status', header: 'Status', cell: (r) => <Badge size="sm" dot color={STATUS_COLOR[r.status as keyof typeof STATUS_COLOR]}>{r.status}</Badge>, sortValue: (r) => r.status },
              { id: 'mrr', header: 'Revenue', numeric: true, cell: (r) => money(r.mrr), sortValue: (r) => r.mrr },
            ]}
          />
        </DashboardPanel>
      </DashboardGrid>
    </Page>
  );
}

// ---------- Detail ----------
export function Account() {
  const [tab, setTab] = useState('overview');
  return (
    <Page
      title="Northwind Traders"
      description="Business plan since March 2025. Demo data."
      breadcrumbs={
        <Breadcrumbs>
          <BreadcrumbItem href="#/analytics">Dashboard</BreadcrumbItem>
          <BreadcrumbItem current>Northwind Traders</BreadcrumbItem>
        </Breadcrumbs>
      }
      actions={<Button variant="secondary">Send invoice</Button>}
    >
      <Tabs value={tab} onChange={setTab}>
        <TabList aria-label="Account sections">
          <Tab value="overview">Overview</Tab>
          <Tab value="activity">Activity</Tab>
        </TabList>
        <TabPanel value="overview">
          <DescriptionList
            items={[
              { label: 'Status', value: <Badge size="sm" dot color="success">Active</Badge> },
              { label: 'Monthly revenue', value: money(1200) },
              { label: 'Owner', value: 'Amina Noor' },
              { label: 'People', value: <AvatarGroup max={3} people={['Amina Noor', 'Omar Ali', 'Sara Khan', 'Yusuf Rahman', 'Lina Haddad'].map((name) => ({ name }))} /> },
              { label: 'Billing email', value: 'accounts@northwind.example' },
            ]}
          />
        </TabPanel>
        <TabPanel value="activity">
          <ActivityLog
            entries={[
              { id: '1', time: '09:14', text: 'Invoice 1042 paid' },
              { id: '2', time: '11:02', text: 'Omar Ali added 2 seats' },
              { id: '3', time: '16:40', text: 'Support ticket closed' },
            ]}
          />
        </TabPanel>
      </Tabs>
    </Page>
  );
}

// ---------- Projects (first run and create) ----------
interface Project { id: string; name: string; owner: string }

export function Projects() {
  const { toast } = useToast();
  const [rows, setRows] = useState<Project[]>([]);
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  const [owner, setOwner] = useState<string[]>([]);
  const [error, setError] = useState('');
  const confirm = useConfirm();
  const create = () => {
    if (!name.trim()) return setError('Name the project.');
    setRows((l) => [...l, { id: `${Date.now()}`, name: name.trim(), owner: owner[0] ?? 'Unassigned' }]);
    setOpen(false);
    setName('');
    setOwner([]);
    toast({ variant: 'success', title: 'Project created' });
  };
  const button = <Button onClick={() => setOpen(true)}>New project</Button>;
  return (
    <Page title="Projects" description="Starts empty, to show the first-run state." actions={rows.length ? button : undefined}>
      <DataTable
        aria-label="Projects"
        rows={rows}
        getRowId={(r) => r.id}
        rowLabel={(r) => r.name}
        selectable
        searchText={(r) => `${r.name} ${r.owner}`}
        empty={<EmptyState title="No projects yet" headingLevel={2} actions={button}>Projects group your team’s work.</EmptyState>}
        bulkActions={(selected, clear) => (
          <Button
            size="sm"
            variant="secondary"
            onClick={async () => {
              if (!(await confirm({ title: `Delete ${selected.length} ${selected.length === 1 ? 'project' : 'projects'}?`, description: 'This cannot be undone.', confirmLabel: 'Delete', tone: 'error' }))) return;
              setRows((l) => l.filter((r) => !selected.some((s) => s.id === r.id)));
              clear();
            }}
          >
            Delete
          </Button>
        )}
        columns={[
          { id: 'name', header: 'Project', cell: (r) => r.name, sortValue: (r) => r.name },
          { id: 'owner', header: 'Owner', cell: (r) => r.owner, sortValue: (r) => r.owner },
        ]}
      />
      <Modal open={open} onClose={() => setOpen(false)} title="New project" primaryAction={{ label: 'Create project', onClick: create }} secondaryAction={{ label: 'Cancel', onClick: () => setOpen(false) }}>
        <div className="stack">
          <Input label="Name" required value={name} onChange={(e) => { setName(e.target.value); setError(''); }} error={error || undefined} />
          <Combobox label="Owner" options={['Amina Noor', 'Omar Ali', 'Sara Khan'].map((n) => ({ value: n, label: n }))} value={owner} onChange={setOwner} />
        </div>
      </Modal>
    </Page>
  );
}

// ---------- Settings ----------
const AREAS = [['profile', 'Profile'], ['security', 'Security'], ['alerts', 'Notifications'], ['api', 'API and integrations']] as const;
type Area = (typeof AREAS)[number][0];

export function Settings() {
  const { toast } = useToast();
  const confirm = useConfirm();
  const [area, setArea] = useState<Area>('profile');
  const [photo, setPhoto] = useState<UploadItem[]>([]);
  const [connected, setConnected] = useState(['Calendar']);
  const saved = () => toast({ variant: 'success', title: 'Saved (demo)' });
  const footer = <Button type="submit">Save changes</Button>;

  return (
    <Page title="Settings" description="Each section saves on its own. Demo only.">
      <SettingsLayout
        nav={
          <Nav aria-label="Settings areas">
            {AREAS.map(([id, label]) => (
              <NavItem key={id} active={area === id} onClick={() => setArea(id)}>{label}</NavItem>
            ))}
          </Nav>
        }
      >
        {area === 'profile' && (
          <>
            <SettingsSection title="Profile" description="Shown to people in your workspace." onSubmit={saved} footer={footer}>
              <Input label="Full name" defaultValue="Amina Noor" autoComplete="name" />
              <Textarea label="About" rows={3} />
              <Select label="Time zone" defaultValue="riyadh" options={[{ value: 'riyadh', label: 'Riyadh (UTC+3)' }, { value: 'dubai', label: 'Dubai (UTC+4)' }, { value: 'london', label: 'London (UTC+0)' }]} />
            </SettingsSection>
            <SettingsSection title="Photo" description="A square image works best.">
              <FileUpload
                label="Profile photo"
                hint="PNG or JPG, up to 2 MB."
                accept="image/png,image/jpeg"
                maxSize={2 * 1024 * 1024}
                items={photo}
                onFiles={(files) => setPhoto(files.map((f) => ({ id: f.name, name: f.name, size: f.size })))}
                onRemove={() => setPhoto([])}
              />
            </SettingsSection>
          </>
        )}
        {area === 'security' && (
          <>
            <SettingsSection title="Password" description="Use one you don’t use elsewhere." onSubmit={saved} footer={footer}>
              <PasswordInput label="Current password" />
              <PasswordInput label="New password" autoComplete="new-password" hint="At least 8 characters." />
            </SettingsSection>
            <SettingsSection title="Sign-in" description="Extra protection for your account.">
              <Toggle label="Two-step verification" supportingText="Ask for a code from your phone." />
              <Slider label="Sign out after inactivity" min={15} max={240} step={15} defaultValue={60} formatValue={(v) => `${v} minutes`} />
            </SettingsSection>
            <SettingsSection title="Delete account" description="Removes your account and your personal data.">
              <div>
                <Button variant="destructive" onClick={async () => { if (await confirm({ title: 'Delete your account?', description: 'This cannot be undone.', confirmLabel: 'Delete account', tone: 'error' })) toast({ title: 'Nothing was deleted (demo)' }); }}>
                  Delete account
                </Button>
              </div>
            </SettingsSection>
          </>
        )}
        {area === 'alerts' && (
          <SettingsSection title="Email notifications" description="Security messages are always sent." onSubmit={saved} footer={footer}>
            <Checkbox label="Mentions" supportingText="When someone mentions you." defaultChecked />
            <Checkbox label="Weekly summary" supportingText="Every Sunday morning." />
            <Checkbox label="Product news" />
          </SettingsSection>
        )}
        {area === 'api' && (
          <>
            <SettingsSection title="API key" description="Treat it like a password.">
              <CopyField label="Secret key" secret value="demo_not_a_real_key_000000000000" hint="A made-up value for this demo." />
            </SettingsSection>
            <SettingsSection title="Integrations" description="Connect other tools.">
              {['Calendar', 'Chat', 'File storage'].map((name) => {
                const on = connected.includes(name);
                return (
                  <div key={name} className="toolbar">
                    <span>{name} {on && <Badge size="sm" color="success">Connected</Badge>}</span>
                    <Button size="sm" variant="secondary" aria-label={`${on ? 'Disconnect' : 'Connect'} ${name}`} onClick={() => setConnected((l) => (on ? l.filter((x) => x !== name) : [...l, name]))}>
                      {on ? 'Disconnect' : 'Connect'}
                    </Button>
                  </div>
                );
              })}
            </SettingsSection>
          </>
        )}
      </SettingsLayout>
    </Page>
  );
}

// ---------- Billing ----------
const PLANS: Plan[] = [
  { id: 'starter', name: 'Starter', price: '$0', period: 'per month', features: ['Up to 3 people', '1 GB storage'], actionLabel: 'Switch to Starter' },
  { id: 'team', name: 'Team', price: '$12', period: 'per person, per month', features: ['Unlimited people', '100 GB storage', 'Roles'], actionLabel: 'Switch to Team', highlighted: true },
  { id: 'business', name: 'Business', price: '$24', period: 'per person, per month', features: ['Single sign-on', '1 TB storage', 'Audit log'], actionLabel: 'Switch to Business' },
];
const INVOICES = [['INV-1042', '1 Dec 2026'], ['INV-1021', '1 Nov 2026'], ['INV-1003', '1 Oct 2026']].map(([id, date]) => ({ id, date, amount: 144 }));

export function Billing() {
  const confirm = useConfirm();
  const [plan, setPlan] = useState('team');
  return (
    <Page title="Billing" description="Demo data. No payment is taken.">
      <DashboardGrid>
        <DashboardPanel aria-label="Seats">
          <Stat label="Seats used" value="12 of 15" />
          <ProgressBar value={80} label="Seats used" />
        </DashboardPanel>
        <DashboardPanel aria-label="Storage">
          <Stat label="Storage" value="92 of 100 GB" />
          <ProgressBar value={92} color="warning" label="Storage used" />
        </DashboardPanel>
      </DashboardGrid>
      <PricingPlans
        plans={PLANS.map((p) => ({ ...p, current: p.id === plan }))}
        onSelect={async (id) => {
          const next = PLANS.find((p) => p.id === id)!;
          if (await confirm({ title: `Switch to ${next.name}?`, description: `${next.price} ${next.period}, from your next invoice.`, confirmLabel: `Switch to ${next.name}` })) setPlan(id);
        }}
      />
      <h2 className="cui-text-lg-semibold">Invoices</h2>
      <DataTable
        aria-label="Invoices"
        rows={INVOICES}
        getRowId={(r) => r.id}
        columns={[
          { id: 'id', header: 'Invoice', cell: (r) => r.id },
          { id: 'date', header: 'Date', cell: (r) => r.date },
          { id: 'amount', header: 'Amount', numeric: true, cell: (r) => money(r.amount) },
        ]}
      />
    </Page>
  );
}

// ---------- Notifications and audit log ----------
export function Notifications() {
  const [items, setItems] = useState<Notification[]>([
    { id: '1', title: 'Omar Ali mentioned you', body: '“Can you review the new pricing page?”', time: '10 minutes ago', unread: true },
    { id: '2', title: 'Invoice 1042 was paid', time: '2 hours ago', unread: true },
    { id: '3', title: 'Sara Khan joined the workspace', time: 'Yesterday' },
  ]);
  return (
    <Page title="Notifications">
      <NotificationList
        items={items}
        onMarkRead={(id) => setItems((l) => l.map((n) => (n.id === id ? { ...n, unread: false } : n)))}
        onMarkAllRead={() => setItems((l) => l.map((n) => ({ ...n, unread: false })))}
      />
    </Page>
  );
}

const EVENTS = Array.from({ length: 23 }, (_, i) => ({
  id: `e${i}`,
  who: ['Amina Noor', 'Omar Ali', 'Sara Khan'][i % 3],
  what: ['Signed in', 'Changed a role', 'Created a project', 'Exported data'][i % 4],
  when: `2026-12-${String(9 - Math.floor(i / 3)).padStart(2, '0')} ${String(17 - (i % 9)).padStart(2, '0')}:00`,
}));

export function AuditLog() {
  const [who, setWho] = useState('');
  return (
    <Page title="Audit log" description="Who did what, and when. Demo data.">
      <DataTable
        aria-label="Audit log"
        rows={EVENTS.filter((e) => !who || e.who === who)}
        getRowId={(e) => e.id}
        searchText={(e) => `${e.who} ${e.what} ${e.when}`}
        searchLabel="Search events"
        defaultSort={{ column: 'when', direction: 'descending' }}
        toolbar={<Select aria-label="Filter by person" value={who} onChange={(e) => setWho(e.target.value)} options={[{ value: '', label: 'Everyone' }, ...['Amina Noor', 'Omar Ali', 'Sara Khan'].map((n) => ({ value: n, label: n }))]} />}
        columns={[
          { id: 'when', header: 'When', cell: (e) => e.when, sortValue: (e) => e.when },
          { id: 'who', header: 'Person', cell: (e) => e.who, sortValue: (e) => e.who },
          { id: 'what', header: 'Action', cell: (e) => e.what, sortValue: (e) => e.what },
        ]}
      />
    </Page>
  );
}

// ---------- Help ----------
export function Help() {
  return (
    <Page title="Help" description="Answers and shortcuts.">
      <Accordion
        exclusive
        items={[
          { id: 'invite', title: 'How do I invite people?', content: 'Open the Team page and choose Invite member.', defaultOpen: true },
          { id: 'export', title: 'Can I export my data?', content: 'Yes. Use Export on the dashboard.' },
          { id: 'cancel', title: 'How do I cancel?', content: <>Switch to the Starter plan in <Link href="#/billing">Billing</Link>. No email or call is needed.</> },
        ]}
      />
      <DescriptionList items={[{ label: 'Search', value: <><Kbd>⌘</Kbd> <Kbd>K</Kbd></> }, { label: 'Close a dialog', value: <Kbd>Esc</Kbd> }]} />
      <Card title="Still stuck?" description="Our team replies within one working day." footer={<Link href="#/help">Contact support</Link>} />
      <Stepper aria-label="Support process" current={1} steps={[{ id: 'a', label: 'You write' }, { id: 'b', label: 'We reply' }, { id: 'c', label: 'Solved' }]} />
    </Page>
  );
}
