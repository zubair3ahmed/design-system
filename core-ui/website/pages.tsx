import { useState, type ReactNode } from 'react';
import {
  Alert, Avatar, Badge, BreadcrumbItem, Breadcrumbs, Button, ButtonGroup, ButtonGroupItem, Card, Checkbox, Drawer, EmptyState, Icon,
  iconData, Input, Menu, MenuButton, MenuDivider, MenuItem, Modal, Nav, NavItem, Page, Pagination, PasswordInput, Persona, ProgressBar,
  Radio, RadioGroup, SearchInput, Select, Skeleton, Spinner, Stat, Tab, Table, TableCell, TableHeaderCell, TableRow, TableUserCell,
  TabList, TabPanel, Tabs, Tag, Textarea, Toggle, Tooltip, useConfirm, useToast, type IconName,
} from '../src';
import tokens from '../tokens/tokens.json';
import { guidelines, type Status } from './guidelines';

const noop = () => {};

function Code({ children }: { children: string }) {
  const { toast } = useToast();
  return (
    <div className="code">
      <pre tabIndex={0}>
        <code dir="ltr">{children}</code>
      </pre>
      <Button
        variant="secondary"
        size="sm"
        onClick={() =>
          navigator.clipboard.writeText(children).then(
            () => toast({ variant: 'success', title: 'Code copied' }),
            () => toast({ variant: 'error', title: 'Could not copy', description: 'Select the code and copy it by hand.' }),
          )
        }
      >
        Copy
      </Button>
    </div>
  );
}

export function Demo({ title, note, code, children }: { title: string; note?: string; code: string; children: ReactNode }) {
  return (
    <section className="demo">
      <h2 className="cui-text-lg-semibold">{title}</h2>
      {note && <p className="note">{note}</p>}
      <div className="demo__stage">{children}</div>
      <Code>{code}</Code>
    </section>
  );
}

export function Overview() {
  return (
    <Page title="Core UI" description="React components and design tokens built from the Core UI Figma file, following Saas UI conventions where they apply.">
      <div className="grid">
        <Card title="Sample product screen" description="Stats, filters, a selectable table, a drawer and confirmations." footer={<a href="#/dashboard">Open the sample</a>} />
        <Card title="Components" description="Actions, forms, feedback, overlays, navigation and data." footer={<a href="#/actions">Browse components</a>} />
        <Card title="Guidelines" description="What is met, what is opt-in and what is left to your app." footer={<a href="#/guidelines">Read the checklist</a>} />
      </div>
      <section className="demo">
        <h2 className="cui-text-lg-semibold">Install</h2>
        <p className="note">The package is private. Build it with npm pack, then install the file in your app.</p>
        <Code>{`npm install /path/to/core-ui/core-ui-react-0.3.0.tgz`}</Code>
        <Code>{`import '@core-ui/react/styles.css';
import { Button, Input } from '@core-ui/react';`}</Code>
      </section>
      <section className="demo">
        <h2 className="cui-text-lg-semibold">Settings on any element</h2>
        <Code>{`<html data-theme="system" data-density="compact" dir="rtl">`}</Code>
        <p className="note">Try all three with the switches at the top of this page.</p>
      </section>
    </Page>
  );
}

export function Colors({ theme }: { theme: 'light' | 'dark' }) {
  const names = Object.keys(tokens) as Array<keyof typeof tokens>;
  return (
    <Page title="Colour" description="Semantic tokens. Use these in product screens, not the raw palette.">
      {['surface', 'text', 'border', 'icon'].map((group) => (
        <section key={group} className="demo">
          <h2 className="cui-text-lg-semibold">{group[0].toUpperCase() + group.slice(1)}</h2>
          <ul className="swatches">
            {names
              .filter((n) => n.startsWith(`${group}/`))
              .map((n) => (
                <li key={n}>
                  <span className="swatch" style={{ background: `var(--${n.replaceAll('/', '-')})` }} />
                  <code>--{n.replaceAll('/', '-')}</code>
                  <span className="note">{tokens[n][theme]}</span>
                </li>
              ))}
          </ul>
        </section>
      ))}
    </Page>
  );
}

const TYPE = ['display-md-semibold', 'display-sm-semibold', 'display-xs-semibold', 'text-xl-semibold', 'text-lg-medium', 'text-md-regular', 'text-sm-regular', 'text-xs-medium'];
const SPACE = ['xxs', 'xs', 'sm', 'md', 'lg', 'xl', '2xl', '3xl', '4xl', '5xl', '6xl'];
const RADIUS = ['xs', 'sm', 'md', 'lg', 'xl', '2xl', '3xl', 'full'];
const SHADOW = ['xs', 'sm', 'md', 'lg', 'xl', '2xl', '3xl'];

export function Foundations() {
  return (
    <Page title="Type, spacing and shape" description="Scales from the Figma file.">
      <section className="demo">
        <h2 className="cui-text-lg-semibold">Type styles</h2>
        {TYPE.map((t) => (
          <div key={t}>
            <p className={`cui-${t}`}>The quick brown fox jumps over the lazy dog</p>
            <code className="note">cui-{t}</code>
          </div>
        ))}
      </section>
      <section className="demo">
        <h2 className="cui-text-lg-semibold">Spacing</h2>
        {SPACE.map((s) => (
          <div key={s} className="measure">
            <code>--spacing-{s}</code>
            <span style={{ width: `var(--spacing-${s})` }} />
          </div>
        ))}
      </section>
      <section className="demo">
        <h2 className="cui-text-lg-semibold">Radius</h2>
        <div className="row">
          {RADIUS.map((r) => (
            <div key={r} className="box" style={{ borderRadius: `var(--radius-${r})` }}>{r}</div>
          ))}
        </div>
      </section>
      <section className="demo">
        <h2 className="cui-text-lg-semibold">Shadows</h2>
        <div className="row">
          {SHADOW.map((s) => (
            <div key={s} className="box" style={{ boxShadow: `var(--shadow-${s})` }}>{s}</div>
          ))}
        </div>
      </section>
      <section className="demo">
        <h2 className="cui-text-lg-semibold">Icons</h2>
        <div className="row">
          {(Object.keys(iconData) as IconName[]).map((name) => (
            <div key={name} className="icon">
              <Icon name={name} size={20} />
              <code>{name}</code>
            </div>
          ))}
        </div>
      </section>
    </Page>
  );
}

export function Actions() {
  return (
    <Page title="Actions" description="Buttons, button groups and menus.">
      <Demo title="Button" note="One primary action per view. Name the action with a verb." code={`<Button leadingIcon={<Icon name="plus" />}>New project</Button>
<Button variant="secondary">Cancel</Button>
<Button loading>Saving</Button>
<Button variant="tertiary" aria-label="Settings" leadingIcon={<Icon name="settings" />} />`}>
        <Button leadingIcon={<Icon name="plus" />}>New project</Button>
        <Button variant="secondary">Secondary</Button>
        <Button variant="tertiary">Tertiary</Button>
        <Button variant="destructive">Delete</Button>
        <Button disabled>Disabled</Button>
        <Button loading>Saving</Button>
        <Button size="sm">Small</Button>
        <Button size="lg">Large</Button>
        <Button variant="secondary" aria-label="Settings" leadingIcon={<Icon name="settings" />} />
      </Demo>
      <Demo title="Button group" code={`<ButtonGroup aria-label="Range">
  <ButtonGroupItem selected>Day</ButtonGroupItem>
  <ButtonGroupItem selected={false}>Week</ButtonGroupItem>
</ButtonGroup>`}>
        <ButtonGroup aria-label="Range">
          <ButtonGroupItem selected>Day</ButtonGroupItem>
          <ButtonGroupItem selected={false}>Week</ButtonGroupItem>
          <ButtonGroupItem selected={false} disabled>Month</ButtonGroupItem>
        </ButtonGroup>
      </Demo>
      <Demo title="Menu" code={`<MenuButton trigger={<Button variant="secondary">Actions</Button>}>
  <MenuItem>Duplicate</MenuItem>
  <MenuDivider />
  <MenuItem destructive>Delete</MenuItem>
</MenuButton>`}>
        <MenuButton trigger={<Button variant="secondary" trailingIcon={<Icon name="chevron-down" />}>Actions</Button>}>
          <MenuItem icon={<Icon name="settings" />}>Rename</MenuItem>
          <MenuItem icon={<Icon name="download" />}>Export</MenuItem>
          <MenuDivider />
          <MenuItem destructive icon={<Icon name="trash" />}>Delete</MenuItem>
        </MenuButton>
        <Menu aria-label="Example menu">
          <MenuItem icon={<Icon name="user" />} shortcut="⌘P">Profile</MenuItem>
          <MenuItem selected>Compact view</MenuItem>
          <MenuItem disabled>Export</MenuItem>
        </Menu>
      </Demo>
    </Page>
  );
}

export function Forms() {
  return (
    <Page title="Forms" description="Visible labels, hints that stay, errors that are announced.">
      <Demo title="Text fields" code={`<Input label="Email" type="email" required hint="We never share it." />
<PasswordInput label="Password" />
<SearchInput placeholder="Search members" />
<Textarea label="Notes" />`}>
        <Input label="Email" type="email" required placeholder="you@company.com" hint="We never share it." />
        <Input label="Email" defaultValue="amina@" error="Enter a full email address." />
        <PasswordInput label="Password" hint="At least 12 characters." />
        <SearchInput label="Search" />
        <Input label="Workspace ID" readOnly defaultValue="wsp_demo" />
        <Input label="Disabled" disabled placeholder="Unavailable" />
        <Textarea label="Notes" placeholder="Add a note" />
      </Demo>
      <Demo title="Select" code={`<Select label="Plan" placeholder="Choose a plan" options={plans} />`}>
        <Select label="Plan" placeholder="Choose a plan" options={[{ value: 'a', label: 'Starter' }, { value: 'b', label: 'Team' }]} />
        <Select label="Plan" required error="Choose a plan to continue." placeholder="Choose a plan" />
      </Demo>
      <Demo title="Checkbox, radio and switch" note="A switch applies at once. A checkbox applies when the form is saved." code={`<Checkbox label="Email me a summary" supportingText="Every Monday" />
<RadioGroup legend="Billing"><Radio label="Monthly" defaultChecked /><Radio label="Yearly" /></RadioGroup>
<Toggle label="Notifications" />`}>
        <Checkbox label="Email me a summary" supportingText="Every Monday" defaultChecked />
        <Checkbox label="I accept the terms" required error="Accept the terms to continue." />
        <Checkbox label="Mixed" indeterminate />
        <RadioGroup legend="Billing">
          <Radio label="Monthly" defaultChecked />
          <Radio label="Yearly" />
        </RadioGroup>
        <Toggle label="Notifications" defaultChecked />
        <Toggle size="sm" label="Small" />
        <Toggle label="Disabled" disabled />
      </Demo>
    </Page>
  );
}

export function Feedback() {
  const { toast } = useToast();
  return (
    <Page title="Feedback" description="Tell people what happened and what to do next.">
      <Demo title="Alert" code={`<Alert variant="error" title="Payment failed">Check your card details.</Alert>`}>
        <Alert title="New version available" action={{ label: 'View changes', onClick: noop }} onDismiss={noop}>Update when you are ready.</Alert>
        <Alert variant="success" title="Saved">Your changes are live.</Alert>
        <Alert variant="warning" appearance="outline" title="Storage almost full">Delete files to free space.</Alert>
        <Alert variant="error" title="Payment failed" role="group">Check your card details.</Alert>
      </Demo>
      <Demo title="Toast" note="Success closes after 6 seconds. Errors and toasts with an action stay." code={`const { toast } = useToast();
toast({ variant: 'success', title: 'Project saved' });`}>
        <Button variant="secondary" onClick={() => toast({ variant: 'success', title: 'Project saved' })}>Show success</Button>
        <Button variant="secondary" onClick={() => toast({ variant: 'error', title: 'Could not save', description: 'Check your connection.', action: { label: 'Retry', onClick: noop } })}>Show error</Button>
      </Demo>
      <Demo title="Progress and loading" code={`<ProgressBar label="Upload" value={64} showValue />
<Spinner />
<Skeleton />`}>
        <ProgressBar label="Upload" value={64} showValue />
        <ProgressBar label="Storage" value={90} color="error" showValue />
        <Spinner />
        <div className="stack" aria-busy="true">
          <Skeleton variant="circle" />
          <Skeleton width={220} />
          <Skeleton width={140} />
        </div>
      </Demo>
      <Demo title="Empty state" note="Say why it is empty and offer the next step." code={`<EmptyState title="No projects yet" actions={<Button>New project</Button>}>
  Projects you create appear here.
</EmptyState>`}>
        <EmptyState title="No projects yet" actions={<Button>New project</Button>}>Projects you create appear here.</EmptyState>
        <EmptyState variant="error" title="Could not load" actions={<Button variant="secondary">Try again</Button>}>The server did not respond.</EmptyState>
      </Demo>
    </Page>
  );
}

export function Overlays() {
  const [modal, setModal] = useState(false);
  const [drawer, setDrawer] = useState(false);
  const confirm = useConfirm();
  const { toast } = useToast();
  return (
    <Page title="Overlays" description="Use a modal for a short decision and a drawer to work on details.">
      <Demo title="Modal and confirm" code={`const confirm = useConfirm();
if (await confirm({ tone: 'error', title: 'Delete project?', confirmLabel: 'Delete project' })) remove();`}>
        <Button variant="secondary" onClick={() => setModal(true)}>Open modal</Button>
        <Button variant="destructive" onClick={async () => {
          if (await confirm({ tone: 'error', title: 'Delete project?', description: 'This cannot be undone.', confirmLabel: 'Delete project' })) toast({ variant: 'success', title: 'Project deleted' });
        }}>Delete project</Button>
        <Modal open={modal} onClose={() => setModal(false)} title="Publish changes?" secondaryAction={{ label: 'Cancel', onClick: () => setModal(false) }} primaryAction={{ label: 'Publish', onClick: () => setModal(false) }}>
          Everyone in the workspace will see them.
        </Modal>
      </Demo>
      <Demo title="Drawer" code={`<Drawer open={open} onClose={close} title="Details">…</Drawer>`}>
        <Button variant="secondary" onClick={() => setDrawer(true)}>Open drawer</Button>
        <Drawer open={drawer} onClose={() => setDrawer(false)} title="Details" footer={<Button onClick={() => setDrawer(false)}>Done</Button>}>
          <Input label="Project name" defaultValue="Website refresh" />
        </Drawer>
      </Demo>
      <Demo title="Tooltip" note="For extra detail only. Never put essential information in a tooltip." code={`<Tooltip content="Copies the link"><Button>Share</Button></Tooltip>`}>
        <Tooltip title="Share" content="Copies a link to this project."><Button variant="secondary">Top</Button></Tooltip>
        <Tooltip theme="light" placement="bottom" content="A light tooltip."><Button variant="secondary">Bottom, light</Button></Tooltip>
      </Demo>
      <Demo title="Command palette" note="Press Cmd or Ctrl + K anywhere on this site." code={`<CommandPalette open={open} onOpenChange={setOpen} commands={commands} />`}>
        <p className="note">The palette on this page jumps between sections and changes the theme.</p>
      </Demo>
    </Page>
  );
}

export function Navigation() {
  const [page, setPage] = useState(5);
  return (
    <Page title="Navigation" description="Always show where the person is." breadcrumbs={<Breadcrumbs><BreadcrumbItem href="#/overview">Home</BreadcrumbItem><BreadcrumbItem current>Navigation</BreadcrumbItem></Breadcrumbs>}>
      <Demo title="Sidebar items" code={`<AppShell header={<SidebarTrigger />} sidebar={<Nav aria-label="Main">…</Nav>}>
  <Page title="Customers">…</Page>
</AppShell>`}>
        <Nav aria-label="Example navigation">
          <NavItem icon={<Icon name="user" />} active count={4}>Customers</NavItem>
          <NavItem icon={<Icon name="settings" />}>Settings</NavItem>
          <NavItem icon={<Icon name="download" />} disabled>Exports</NavItem>
        </Nav>
      </Demo>
      <Demo title="Tabs" code={`<Tabs defaultValue="all">
  <TabList aria-label="Filter"><Tab value="all">All</Tab><Tab value="open">Open</Tab></TabList>
  <TabPanel value="all">…</TabPanel>
  <TabPanel value="open">…</TabPanel>
</Tabs>`}>
        {(['underline', 'pill', 'segmented'] as const).map((variant) => (
          <Tabs key={variant} variant={variant} defaultValue="all">
            <TabList aria-label={`${variant} tabs`}>
              <Tab value="all" count={12}>All</Tab>
              <Tab value="open">Open</Tab>
            </TabList>
            <TabPanel value="all">All items</TabPanel>
            <TabPanel value="open">Open items</TabPanel>
          </Tabs>
        ))}
      </Demo>
      <Demo title="Pagination" code={`<Pagination page={page} count={10} onChange={setPage} />`}>
        <Pagination page={page} count={10} onChange={setPage} />
      </Demo>
    </Page>
  );
}

export function Data() {
  return (
    <Page title="Data display" description="Tables, tags, badges, people and numbers.">
      <Demo title="Table" code={`<Table aria-label="Members">
  <thead><tr><TableHeaderCell>Name</TableHeaderCell><TableHeaderCell numeric>Tasks</TableHeaderCell></tr></thead>
  <tbody><TableRow><TableUserCell name="Amina Noor" /><TableCell numeric>128</TableCell></TableRow></tbody>
</Table>`}>
        <Table aria-label="Example members">
          <thead><tr><TableHeaderCell sort="ascending" onSort={noop}>Name</TableHeaderCell><TableHeaderCell numeric>Tasks</TableHeaderCell></tr></thead>
          <tbody>
            <TableRow><TableUserCell name="Amina Noor" supportingText="amina@example.com" /><TableCell numeric>128</TableCell></TableRow>
            <TableRow selected><TableUserCell name="Omar Ali" supportingText="omar@example.com" /><TableCell numeric>74</TableCell></TableRow>
          </tbody>
        </Table>
      </Demo>
      <Demo title="Badge and tag" code={`<Badge color="success" dot>Active</Badge>
<Tag onRemove={remove}>Design</Tag>`}>
        {(['gray', 'brand', 'success', 'warning', 'error'] as const).map((c) => <Badge key={c} color={c} dot>{c}</Badge>)}
        {(['gray', 'brand', 'success', 'warning', 'error'] as const).map((c) => <Badge key={c} color={c} variant="solid">{c}</Badge>)}
        <Tag onRemove={noop}>Design</Tag>
        <Tag onSelect={noop} selected>Selected</Tag>
      </Demo>
      <Demo title="Avatar, persona and stat" code={`<Persona name="Amina Noor" secondary="Admin" online />
<Stat label="Active users" value="1,204" change={{ value: '12%', direction: 'up' }} />`}>
        <Avatar size="xs" />
        <Avatar size="sm" name="Amina Noor" />
        <Avatar size="xl" name="Sara Khan" online />
        <Persona name="Amina Noor" secondary="Admin" online />
        <Stat label="Active users" value="1,204" change={{ value: '12%', direction: 'up' }} />
      </Demo>
      <Demo title="Card" code={`<Card elevation="raised" title="Card title" description="…" />`}>
        <Card elevation="raised" media={<div className="media" />} title="Card title" description="A short description of what the card contains." onMore={noop} />
      </Demo>
    </Page>
  );
}

const STATUS_COLOR: Record<Status, 'success' | 'brand' | 'warning' | 'gray'> = { Done: 'success', 'Opt-in': 'brand', 'Your app': 'warning', 'Not included': 'gray' };

export function Guidelines() {
  return (
    <Page title="Guidelines" description="An honest checklist. Done means the library handles it.">
      {guidelines.map((group) => (
        <section key={group.title} className="demo">
          <h2 className="cui-text-lg-semibold">{group.title}</h2>
          <p className="note">{group.source}</p>
          <Table aria-label={group.title} className="checklist">
            <thead>
              <tr>
                <TableHeaderCell>Guideline</TableHeaderCell>
                <TableHeaderCell>Status</TableHeaderCell>
                <TableHeaderCell>How</TableHeaderCell>
              </tr>
            </thead>
            <tbody>
              {group.rules.map((r) => (
                <TableRow key={r.rule}>
                  <TableCell>{r.rule}</TableCell>
                  <TableCell><Badge size="sm" color={STATUS_COLOR[r.status]}>{r.status}</Badge></TableCell>
                  <TableCell>{r.how}</TableCell>
                </TableRow>
              ))}
            </tbody>
          </Table>
        </section>
      ))}
    </Page>
  );
}
