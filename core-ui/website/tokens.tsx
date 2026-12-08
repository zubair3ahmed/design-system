import { useState } from 'react';
import { Page, SearchInput, Tab, Table, TableCell, TableHeaderCell, TableRow, TabList, TabPanel, Tabs } from '../src';
import tokens from '../tokens/tokens.json';

interface Token {
  $type: string;
  $value: string;
  $extensions: Record<string, string>;
}
type Tier = 'ref' | 'sys' | 'comp';
const ALL = tokens as unknown as Record<Tier, Record<string, Record<string, Token>>>;

const rows = (tier: Tier) =>
  Object.entries(ALL[tier]).flatMap(([category, list]) => Object.entries(list).map(([name, token]) => ({ category, name, token, css: token.$extensions['cui.css'] })));

const pretty = (value: string) => value.replace(/\{(ref|sys)\.([a-z0-9-]+)\.([a-z0-9-]+)\}/g, '--cui-$1-$2-$3');
const isColour = (value: string) => value.startsWith('#') || value.startsWith('rgb');

const CHAIN = [
  { tier: '3 · Component', name: '--cui-comp-button-primary-bg', use: 'One part of one component. Override to restyle only that.' },
  { tier: '2 · System', name: '--cui-sys-color-bg-action-brand', use: 'A job, with a light and a dark value. Override to rebrand.' },
  { tier: '1 · Reference', name: '--cui-ref-color-blue-600', use: 'The raw palette and scales. Components never read these.' },
];

const GROUPS: Array<{ tier: Tier; label: string; hint: string }> = [
  { tier: 'comp', label: 'Component', hint: '--cui-comp-{component}-{variant}-{part}-{property}-{state}' },
  { tier: 'sys', label: 'System', hint: '--cui-sys-{category}-{property}-{role}-{state}' },
  { tier: 'ref', label: 'Reference', hint: '--cui-ref-{category}-{scale}' },
];
const LIMIT = 60;

export function Tokens({ theme }: { theme: 'light' | 'dark' }) {
  const [query, setQuery] = useState('');
  const [tab, setTab] = useState('comp');

  return (
    <Page title="Tokens" description="Three tiers. Each one points only to the tier below it, so a change travels in one direction.">
      <ol className="chain">
        {CHAIN.map((c) => (
          <li key={c.tier}>
            <strong>{c.tier}</strong>
            <code dir="ltr">{c.name}</code>
            <span className="note">{c.use}</span>
          </li>
        ))}
      </ol>
      <SearchInput label="Filter tokens" value={query} onChange={(e) => setQuery(e.target.value)} />
      <Tabs value={tab} onChange={setTab}>
        <TabList aria-label="Token tier">
          {GROUPS.map((g) => (
            <Tab key={g.tier} value={g.tier} count={rows(g.tier).length}>{g.label}</Tab>
          ))}
        </TabList>
        {GROUPS.map((g) => {
          const found = rows(g.tier).filter((r) => r.css.includes(query.trim().toLowerCase()));
          return (
            <TabPanel key={g.tier} value={g.tier}>
              {tab === g.tier && (
                <div className="stack">
                  <p className="note"><code dir="ltr">{g.hint}</code></p>
                  <p className="note" role="status">
                    {found.length > LIMIT ? `Showing ${LIMIT} of ${found.length}. Filter to see the rest.` : `${found.length} tokens.`}
                  </p>
                  <Table aria-label={`${g.label} tokens`}>
                    <thead>
                      <tr>
                        <TableHeaderCell>Token</TableHeaderCell>
                        <TableHeaderCell>Points to</TableHeaderCell>
                        <TableHeaderCell>{theme === 'dark' ? 'Dark value' : 'Light value'}</TableHeaderCell>
                      </tr>
                    </thead>
                    <tbody>
                      {found.slice(0, LIMIT).map(({ css, token }) => {
                        const value = String(token.$extensions[`cui.${theme}`]);
                        return (
                          <TableRow key={css}>
                            <TableCell><code dir="ltr">{css}</code></TableCell>
                            <TableCell><code dir="ltr">{pretty(theme === 'dark' ? token.$extensions['cui.darkValue'] ?? token.$value : token.$value)}</code></TableCell>
                            <TableCell>
                              <span className="token-value">
                                {isColour(value) && <span className="swatch swatch--sm" style={{ background: value }} />}
                                <code dir="ltr">{value}</code>
                              </span>
                            </TableCell>
                          </TableRow>
                        );
                      })}
                    </tbody>
                  </Table>
                </div>
              )}
            </TabPanel>
          );
        })}
      </Tabs>
    </Page>
  );
}
