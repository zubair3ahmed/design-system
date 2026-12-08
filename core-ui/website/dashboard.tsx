import { useState } from 'react';
import {
  Badge, Button, Checkbox, Drawer, EmptyState, Icon, Input, MenuButton, MenuDivider, MenuItem, Page, Pagination, SearchInput, Select,
  Stat, Tab, Table, TableCell, TableHeaderCell, TableRow, TableUserCell, TabList, TabPanel, Tabs, useConfirm, useToast,
} from '../src';

export interface Member {
  id: number;
  name: string;
  email: string;
  role: string;
  status: 'Active' | 'Invited';
  tasks: number;
}

// Invented sample data.
export const SEED: Member[] = [
  { id: 1, name: 'Amina Noor', email: 'amina@example.com', role: 'Admin', status: 'Active', tasks: 128 },
  { id: 2, name: 'Omar Ali', email: 'omar@example.com', role: 'Editor', status: 'Active', tasks: 74 },
  { id: 3, name: 'Sara Khan', email: 'sara@example.com', role: 'Viewer', status: 'Invited', tasks: 0 },
  { id: 4, name: 'Yusuf Rahman', email: 'yusuf@example.com', role: 'Editor', status: 'Active', tasks: 39 },
];

export function Dashboard() {
  const [members, setMembers] = useState(SEED);
  const [tab, setTab] = useState('all');
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState<number[]>([]);
  const [editing, setEditing] = useState<Member | null>(null);
  const [page, setPage] = useState(1);
  const confirm = useConfirm();
  const { toast } = useToast();

  const visible = members.filter(
    (m) => (tab === 'all' || m.status === 'Invited') && `${m.name} ${m.email}`.toLowerCase().includes(query.toLowerCase()),
  );
  const chosen = visible.filter((m) => selected.includes(m.id));

  async function remove(targets: Member[]) {
    const what = targets.length === 1 ? targets[0].name : `${targets.length} members`;
    const ok = await confirm({ tone: 'error', title: `Remove ${what}?`, description: 'They lose access immediately.', confirmLabel: 'Remove' });
    if (!ok) return;
    setMembers((list) => list.filter((m) => !targets.some((t) => t.id === m.id)));
    setSelected([]);
    toast({ variant: 'success', title: `${what} removed` });
    // The control that had focus is gone, so move focus somewhere sensible.
    setTimeout(() => document.querySelector<HTMLInputElement>('input[type="search"]')?.focus(), 50);
  }

  const table = (
    <Table aria-label="Team members">
      <thead>
        <tr>
          <TableHeaderCell>
            <Checkbox
              size="sm"
              aria-label="Select all members"
              checked={visible.length > 0 && chosen.length === visible.length}
              indeterminate={chosen.length > 0 && chosen.length < visible.length}
              onChange={(e) => setSelected(e.target.checked ? visible.map((m) => m.id) : [])}
            />
          </TableHeaderCell>
          <TableHeaderCell>Member</TableHeaderCell>
          <TableHeaderCell>Role</TableHeaderCell>
          <TableHeaderCell>Status</TableHeaderCell>
          <TableHeaderCell numeric>Tasks</TableHeaderCell>
          <TableHeaderCell align="end">
            <span className="cui-visually-hidden">Actions</span>
          </TableHeaderCell>
        </tr>
      </thead>
      <tbody>
        {visible.map((m) => (
          <TableRow key={m.id} selected={selected.includes(m.id)}>
            <TableCell>
              <Checkbox
                size="sm"
                aria-label={`Select ${m.name}`}
                checked={selected.includes(m.id)}
                onChange={(e) => setSelected((ids) => (e.target.checked ? [...ids, m.id] : ids.filter((id) => id !== m.id)))}
              />
            </TableCell>
            <TableUserCell name={m.name} supportingText={m.email} />
            <TableCell>{m.role}</TableCell>
            <TableCell>
              <Badge size="sm" dot color={m.status === 'Active' ? 'success' : 'warning'}>
                {m.status}
              </Badge>
            </TableCell>
            <TableCell numeric>{m.tasks}</TableCell>
            <TableCell align="end">
              <MenuButton align="end" trigger={<Button variant="tertiary" size="sm" aria-label={`Actions for ${m.name}`} leadingIcon={<Icon name="more-horizontal" />} />}>
                <MenuItem icon={<Icon name="settings" />} onClick={() => setEditing(m)}>
                  Edit member
                </MenuItem>
                <MenuDivider />
                <MenuItem destructive icon={<Icon name="trash" />} onClick={() => remove([m])}>
                  Remove
                </MenuItem>
              </MenuButton>
            </TableCell>
          </TableRow>
        ))}
      </tbody>
    </Table>
  );

  const results = visible.length ? (
    table
  ) : (
    <EmptyState
      variant="no-results"
      title="No members found"
      actions={
        <Button variant="secondary" onClick={() => { setQuery(''); setTab('all'); }}>
          Clear search
        </Button>
      }
    >
      Try a different name or email.
    </EmptyState>
  );

  return (
    <Page
      title="Team"
      description="A sample screen built only from Core UI. The data is invented."
      actions={
        <>
          <Button variant="secondary" leadingIcon={<Icon name="download" />} onClick={() => toast({ title: 'Export started' })}>
            Export
          </Button>
          <Button leadingIcon={<Icon name="plus" />} onClick={() => setEditing({ id: 0, name: '', email: '', role: 'Viewer', status: 'Invited', tasks: 0 })}>
            Invite member
          </Button>
        </>
      }
    >
      <div className="grid">
        <Stat label="Members" value={members.length} change={{ value: '1 this week', direction: 'up' }} />
        <Stat label="Pending invites" value={members.filter((m) => m.status === 'Invited').length} />
        <Stat label="Open tasks" value="241" change={{ value: '8%', direction: 'down', good: true }} />
      </div>

      <Tabs value={tab} onChange={(value) => { setTab(value); setSelected([]); }}>
        <div className="toolbar">
          <TabList aria-label="Filter members">
            <Tab value="all" count={members.length}>All</Tab>
            <Tab value="invited">Invited</Tab>
          </TabList>
          <div className="toolbar__end">
            {chosen.length > 0 && (
              <Button variant="destructive" size="sm" onClick={() => remove(chosen)}>
                Remove {chosen.length}
              </Button>
            )}
            <SearchInput placeholder="Search members" value={query} onChange={(e) => setQuery(e.target.value)} />
          </div>
        </div>
        <TabPanel value="all">{tab === 'all' && results}</TabPanel>
        <TabPanel value="invited">{tab === 'invited' && results}</TabPanel>
      </Tabs>
      <Pagination page={page} count={3} onChange={setPage} />

      <Drawer
        open={editing !== null}
        onClose={() => setEditing(null)}
        title={editing?.id ? 'Edit member' : 'Invite member'}
        footer={
          <>
            <Button variant="secondary" onClick={() => setEditing(null)}>Cancel</Button>
            <Button type="submit" form="member-form">{editing?.id ? 'Save changes' : 'Send invite'}</Button>
          </>
        }
      >
        {editing && (
          <form
            id="member-form"
            className="stack"
            onSubmit={(event) => {
              event.preventDefault();
              const data = new FormData(event.currentTarget);
              const next = { ...editing, name: String(data.get('name')), email: String(data.get('email')), role: String(data.get('role')) };
              setMembers((list) => (editing.id ? list.map((m) => (m.id === editing.id ? next : m)) : [...list, { ...next, id: Date.now() }]));
              setEditing(null);
              toast({ variant: 'success', title: editing.id ? 'Changes saved' : 'Invite added to the sample list' });
            }}
          >
            <Input name="name" label="Name" required defaultValue={editing.name} />
            <Input name="email" label="Email" type="email" required defaultValue={editing.email} />
            <Select name="role" label="Role" defaultValue={editing.role} options={['Admin', 'Editor', 'Viewer'].map((r) => ({ value: r, label: r }))} />
          </form>
        )}
      </Drawer>
    </Page>
  );
}
