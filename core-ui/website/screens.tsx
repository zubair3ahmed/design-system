// Full-screen example pages. Everything is local demo data; nothing is sent anywhere.
import { useRef, useState, type FormEvent } from 'react';
import {
  Alert, AuthLayout, Button, Checkbox, Combobox, FileUpload, Input, Link, PasswordInput, RadioGroup, Radio, StatusPage, Stepper, type UploadItem,
} from '../src';

const isEmail = (v: string) => /^\S+@\S+\.\S+$/.test(v);
const brand = <span>Acme</span>;

/** Validates on submit, then on each change, and focuses the first problem. */
function useForm<T extends Record<string, string>>(initial: T, validate: (v: T) => Partial<Record<keyof T, string>>) {
  const [values, setValues] = useState(initial);
  const [errors, setErrors] = useState<Partial<Record<keyof T, string>>>({});
  const [done, setDone] = useState(false);
  const form = useRef<HTMLFormElement>(null);
  const set = (key: keyof T) => (e: { target: { value: string } }) => {
    const next = { ...values, [key]: e.target.value };
    setValues(next);
    if (errors[key]) setErrors({ ...errors, [key]: validate(next)[key] });
  };
  const submit = (e: FormEvent) => {
    e.preventDefault();
    const found = validate(values);
    setErrors(found);
    if (Object.values(found).some(Boolean)) {
      setTimeout(() => form.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus(), 0);
    } else setDone(true);
  };
  return { values, errors, done, form, set, submit };
}

export function Login() {
  const f = useForm({ email: '', password: '' }, (v) => ({
    email: isEmail(v.email) ? undefined : 'Enter a full email address.',
    password: v.password ? undefined : 'Enter your password.',
  }));
  return (
    <AuthLayout brand={brand} title="Sign in" description="Demo screen: nothing is sent." footer={<>New here? <Link href="#/screen/signup">Create an account</Link></>}>
      {f.done && <Alert variant="success" title="Signed in (demo)" />}
      <form ref={f.form} className="stack" noValidate onSubmit={f.submit}>
        <Input label="Email" type="email" autoComplete="email" value={f.values.email} onChange={f.set('email')} error={f.errors.email} />
        <PasswordInput label="Password" value={f.values.password} onChange={f.set('password')} error={f.errors.password} />
        <div className="toolbar">
          <Checkbox size="sm" label="Keep me signed in" />
          <Link href="#/screen/forgot">Forgot password?</Link>
        </div>
        <Button type="submit" fullWidth>Sign in</Button>
      </form>
      <Button variant="secondary" fullWidth>Continue with single sign-on</Button>
    </AuthLayout>
  );
}

export function SignUp() {
  const f = useForm({ name: '', email: '', password: '' }, (v) => ({
    name: v.name.trim() ? undefined : 'Enter your name.',
    email: isEmail(v.email) ? undefined : 'Enter a full email address.',
    password: v.password.length >= 8 ? undefined : 'Use at least 8 characters.',
  }));
  return (
    <AuthLayout brand={brand} title="Create your account" description="Demo screen: nothing is sent." footer={<>Have an account? <Link href="#/screen/login">Sign in</Link></>}>
      {f.done ? (
        <Alert variant="success" title="Check your email (demo)">We would send a link to {f.values.email}.</Alert>
      ) : (
        <form ref={f.form} className="stack" noValidate onSubmit={f.submit}>
          <Input label="Full name" autoComplete="name" required value={f.values.name} onChange={f.set('name')} error={f.errors.name} />
          <Input label="Work email" type="email" autoComplete="email" required value={f.values.email} onChange={f.set('email')} error={f.errors.email} />
          <PasswordInput label="Password" autoComplete="new-password" required hint="At least 8 characters." value={f.values.password} onChange={f.set('password')} error={f.errors.password} />
          <Button type="submit" fullWidth>Create account</Button>
        </form>
      )}
    </AuthLayout>
  );
}

export function ForgotPassword() {
  const f = useForm({ email: '' }, (v) => ({ email: isEmail(v.email) ? undefined : 'Enter a full email address.' }));
  return (
    <AuthLayout brand={brand} title="Reset your password" description="We email you a link to choose a new one." footer={<Link href="#/screen/login">Back to sign in</Link>}>
      {f.done ? (
        // The same message whether or not the account exists, so the form cannot be used to find accounts.
        <Alert variant="success" title="Check your email (demo)">If an account uses {f.values.email}, a reset link is on its way.</Alert>
      ) : (
        <form ref={f.form} className="stack" noValidate onSubmit={f.submit}>
          <Input label="Email" type="email" autoComplete="email" value={f.values.email} onChange={f.set('email')} error={f.errors.email} />
          <Button type="submit" fullWidth>Send reset link</Button>
        </form>
      )}
    </AuthLayout>
  );
}

const STEPS = [{ id: 'workspace', label: 'Workspace' }, { id: 'team', label: 'Team' }, { id: 'import', label: 'Import' }];
const ROLES = ['Design', 'Engineering', 'Marketing', 'Operations', 'Sales', 'Support'].map((r) => ({ value: r.toLowerCase(), label: r }));

export function Onboarding() {
  const [step, setStep] = useState(0);
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [teams, setTeams] = useState<string[]>([]);
  const [files, setFiles] = useState<UploadItem[]>([]);
  const heading = useRef<HTMLDivElement>(null);
  const go = (next: number) => {
    setStep(next);
    setTimeout(() => heading.current?.focus(), 0);
  };
  const next = () => {
    if (step === 0 && !name.trim()) return setError('Name your workspace to continue.');
    go(step + 1);
  };

  return (
    <AuthLayout brand={brand} title="Set up your workspace" description="Three short steps. You can change everything later." className="onboarding">
      <Stepper steps={STEPS} current={step} />
      <div ref={heading} tabIndex={-1} className="stack">
        {step === 0 && (
          <>
            <Input label="Workspace name" required value={name} onChange={(e) => { setName(e.target.value); setError(''); }} error={error || undefined} />
            <RadioGroup legend="Who is it for?" name="size" defaultValue="team">
              <Radio value="solo" label="Just me" />
              <Radio value="team" label="My team" defaultChecked />
            </RadioGroup>
          </>
        )}
        {step === 1 && <Combobox label="Which teams will join?" multiple options={ROLES} value={teams} onChange={setTeams} hint="Optional." />}
        {step === 2 && (
          <FileUpload
            label="Import projects"
            hint="CSV, up to 1 MB. Optional."
            accept=".csv,text/csv"
            maxSize={1024 * 1024}
            items={files}
            onFiles={(list) => setFiles(list.map((f) => ({ id: `${f.name}-${f.size}`, name: f.name, size: f.size })))}
            onRemove={(id) => setFiles((l) => l.filter((f) => f.id !== id))}
          />
        )}
        {step === 3 && <Alert variant="success" title={`${name} is ready (demo)`}>{teams.length} teams, {files.length} files to import.</Alert>}
      </div>
      <div className="toolbar">
        {step > 0 && step < 3 ? <Button variant="tertiary" onClick={() => go(step - 1)}>Back</Button> : <span />}
        {step < 3 ? (
          <Button onClick={next}>{step === 2 ? 'Finish' : 'Continue'}</Button>
        ) : (
          <Button onClick={() => { location.hash = '/analytics'; }}>Go to dashboard</Button>
        )}
      </div>
    </AuthLayout>
  );
}

const home = <Button onClick={() => { location.hash = '/analytics'; }}>Go to dashboard</Button>;

export const NotFound = () => (
  <StatusPage code="404" title="Page not found" description="The link may be old, or the page may have moved." actions={home} />
);
export const ServerError = () => (
  <StatusPage code="500" title="Something went wrong on our side" description="Your work is saved. Try again in a minute." actions={<><Button onClick={() => location.reload()}>Try again</Button><Button variant="secondary">Contact support</Button></>} />
);
export const NoAccess = () => (
  <StatusPage code="403" title="You don’t have access to this" description="Ask a workspace admin to add you, then reload." actions={<><Button>Request access</Button>{home}</>} />
);

export const SCREENS: Array<[string, string, () => React.ReactNode]> = [
  ['login', 'Sign in', () => <Login />],
  ['signup', 'Sign up', () => <SignUp />],
  ['forgot', 'Reset password', () => <ForgotPassword />],
  ['onboarding', 'Onboarding', () => <Onboarding />],
  ['404', 'Not found', () => <NotFound />],
  ['403', 'No access', () => <NoAccess />],
  ['500', 'Server error', () => <ServerError />],
];
