import { DescriptionList, Link, Page, Tag } from '../src';
import levels from './levels.json';

export function Atomic() {
  return (
    <Page title="Atomic design" description="Five levels. Each one is built only from itself and the levels below, and a test enforces it.">
      {Object.entries(levels).map(([level, { means, items }]) => (
        <section key={level} className="demo">
          <h2 className="cui-text-lg-semibold">{level[0].toUpperCase() + level.slice(1)} ({items.length})</h2>
          <p className="note">{means} Folder: <code dir="ltr">src/{level}</code></p>
          <div className="chips">
            {items.map((name) => (
              <Tag key={name} size="sm">{name}</Tag>
            ))}
          </div>
        </section>
      ))}
      <section className="demo">
        <h2 className="cui-text-lg-semibold">Pages</h2>
        <p className="note">Templates filled with real content. They live in the documentation site, not in the package.</p>
        <DescriptionList
          items={[
            { label: 'App', value: <><Link href="#/analytics">Dashboard</Link>, <Link href="#/dashboard">Team</Link>, <Link href="#/account">Account detail</Link>, <Link href="#/projects">Projects</Link>, <Link href="#/billing">Billing</Link>, <Link href="#/settings">Settings</Link>, <Link href="#/notifications">Notifications</Link>, <Link href="#/audit">Audit log</Link>, <Link href="#/help">Help</Link></> },
            { label: 'Full screen', value: <><Link href="#/screen/login">Sign in</Link>, <Link href="#/screen/signup">Sign up</Link>, <Link href="#/screen/forgot">Reset password</Link>, <Link href="#/screen/onboarding">Onboarding</Link>, <Link href="#/screen/404">404</Link>, <Link href="#/screen/403">403</Link>, <Link href="#/screen/500">500</Link></> },
          ]}
        />
      </section>
    </Page>
  );
}
