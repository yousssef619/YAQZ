import { useState, type FormEvent } from 'react'
import { Link, Navigate, useNavigate, useLocation } from 'react-router-dom'
import { Check } from 'lucide-react'
import { SiteHeader } from './Public'
import { Field, Icon, Status, Tag } from './ui'
import { demoEmail, demoPassword, landing, roleKeys, roles } from './fixtures'
import { useApp } from './store'
import './auth.css'

const states = ['Valid', 'Invalid', 'Expired', 'Used', 'Revoked', 'Server Error']
const errors = [
  '',
  'This code is invalid. Check the code and try again.',
  'This code has expired. Contact support for a new code.',
  'This code has already been used. Sign in to your company account.',
  'This access code was revoked. Contact support.',
  'Unable to verify the code. Please try again.',
]
function Activation() {
  const [code, change] = useState('')
  const [error, setError] = useState('')
  const go = useNavigate()
  function verify(text: string) {
    const index = states.findIndex(
      (s) => 'YQZ-2026-' + s.replace(' ', '-').toUpperCase() === text.trim().toUpperCase(),
    )
    if (index === 0) {
      sessionStorage.setItem('yaqz.verified', 'yes')
      go('/register')
    } else setError(errors[index] || errors[1])
  }
  return (
    <section className="panel authCard stack">
      <div className="between stepLine">
        <span className="label brown">Step 1 of 3 · Account Activation</span>
        <span>Proposed Onboarding</span>
      </div>
      <div className="stack g4">
        <h1 className="medium">Welcome to YAQZ</h1>
        <p>
          Enter the access code provided by the YAQZ administration team to activate your company
          account.
        </p>
      </div>
      <form
        className="stack g16"
        onSubmit={(e) => {
          e.preventDefault()
          verify(code)
        }}
      >
        <Field
          name="code"
          label="Company Access Code *"
          placeholder="E.G., YQZ-2026-VALID"
          autoComplete="off"
          required
          value={code}
          onChange={(e) => {
            change(e.target.value.toUpperCase())
            setError('')
          }}
        />
        <Status error>{error}</Status>
        <button className="btn big">Verify Code</button>
      </form>
      <div className="divider stack g4">
        <div className="caption">Demo Validation States:</div>
        <div className="row g4 wrap">
          {states.map((s, i) => (
            <button
              key={s}
              className={'stateButton ' + ['green', 'red', 'yellow', 'gray', 'red', 'gray'][i]}
              onClick={() => {
                const v = 'YQZ-2026-' + s.replace(' ', '-').toUpperCase()
                change(v)
                setError(errors[i])
              }}
            >
              {s}
            </button>
          ))}
        </div>
      </div>
      <div className="divider center">
        <Link className="link muted" to="/login">
          Already activated? Sign in to Company Portal
        </Link>
      </div>
    </section>
  )
}
function Register() {
  const { register } = useApp()
  const go = useNavigate()
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const strength =
    password.length < 8
      ? 'Enter 8+ characters'
      : password.length > 11 && /\d/.test(password) && /[a-z]/i.test(password)
        ? 'Strong'
        : 'Fair'
  const [verified] = useState(() => !!sessionStorage.getItem('yaqz.verified'))
  if (!verified) return <Navigate replace to="/activate" />
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    const get = (k: string) => String(form.get(k) || '').trim()
    if (!get('company') || !get('name') || get('phone').replace(/\D/g, '').length < 7)
      return setError('Enter a company, administrator name and valid phone number.')
    if (form.get('confirm') !== password) return setError('Passwords do not match.')
    setBusy(true)
    try {
      const created = await register(
        {
          company: get('company'),
          companyEmail: get('companyEmail'),
          address: get('address'),
          phone: get('phone'),
          name: get('name'),
          email: get('email').toLowerCase(),
        },
        password,
      )
      if (!created)
        return setError('This administrator email already exists. Use a different email or log in.')
      sessionStorage.removeItem('yaqz.verified')
      sessionStorage.setItem('yaqz.newEmail', get('email'))
      go('/success', { replace: true })
    } catch {
      setError(
        'Unable to save this demo account. Check browser storage and use localhost or HTTPS.',
      )
    } finally {
      setBusy(false)
    }
  }
  return (
    <section className="panel authCard register stack">
      <div className="between stepLine">
        <span className="label brown">Step 2 of 3 · Company Registration</span>
        <Tag tone="green">Code Verified</Tag>
      </div>
      <div className="stack g4">
        <h1 className="medium">Complete Company Setup</h1>
        <p>
          Register your transportation company and create the primary Company Administrator account.
        </p>
      </div>
      <form className="stack g32" onSubmit={submit}>
        <fieldset>
          <legend className="minor">Company Information</legend>
          <div className="grid c2 g16">
            <Field
              label="Company Name *"
              name="company"
              required
              placeholder="e.g., Horizon Passenger Transport"
            />
            <Field
              label="Company Email *"
              name="companyEmail"
              type="email"
              required
              placeholder="operations@company-placeholder.com"
            />
            <Field
              label="Contact Number *"
              name="phone"
              type="tel"
              required
              pattern="[0-9+\(\) \-]{7,22}"
              placeholder="[Company Phone Placeholder]"
            />
            <Field
              label="Company Address (Optional)"
              name="address"
              placeholder="City, Governorate"
            />
          </div>
        </fieldset>
        <fieldset className="divider">
          <legend className="minor">Company Administrator Information</legend>
          <div className="grid c2 g16">
            <Field label="Full Name *" name="name" required placeholder="Administrator full name" />
            <Field
              label="Email Address *"
              name="email"
              type="email"
              required
              placeholder="admin@company-placeholder.com"
            />
            <Field
              label="Password *"
              name="password"
              type="password"
              autoComplete="new-password"
              required
              minLength={8}
              placeholder="Minimum 8 characters"
              onChange={(e) => setPassword(e.target.value)}
              hint={'Password strength: ' + strength}
            />
            <Field
              label="Confirm Password *"
              name="confirm"
              type="password"
              autoComplete="new-password"
              required
              minLength={8}
              placeholder="Re-enter password"
            />
          </div>
        </fieldset>
        <label className="check">
          <input type="checkbox" required />
          <span>
            I agree to the YAQZ{' '}
            <Link target="_blank" to="/terms">
              Terms and Conditions
            </Link>{' '}
            and{' '}
            <Link target="_blank" to="/privacy">
              Privacy Policy
            </Link>
            .
          </span>
        </label>
        <Status error>{error}</Status>
        <button className="btn big" disabled={busy}>
          {busy ? 'Creating account…' : 'Create Company Account'}
        </button>
      </form>
    </section>
  )
}
function Success() {
  return (
    <section className="panel authCard stack success center">
      <span className="green">
        <Check size={34} />
      </span>
      <div className="stack g4">
        <span className="label">Step 3 of 3 · Activation Complete</span>
        <h1 className="medium">Your Company Account Is Ready!</h1>
        <p>
          Your company registration has been completed successfully. You can now sign in to access
          your YAQZ company portal.
        </p>
      </div>
      <Link className="btn big" to="/login">
        Go to Login <Icon name="arrow" />
      </Link>
    </section>
  )
}
function Login() {
  const { login, switchUser, canPrefillDemo } = useApp()
  const [error, setError] = useState('')
  const [help, setHelp] = useState(false)
  const [remember, toggle] = useState(true)
  const [busy, setBusy] = useState(false)
  const go = useNavigate()
  const recent = sessionStorage.getItem('yaqz.newEmail')
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const fields = new FormData(e.currentTarget)
    setBusy(true)
    try {
      const role = await login(
        String(fields.get('email')).toLowerCase().trim(),
        String(fields.get('password')),
        remember,
      )
      if (!role)
        return setError('Incorrect email or password. You can also select a demo role below.')
      sessionStorage.removeItem('yaqz.newEmail')
      go(landing(role), { replace: true })
    } catch {
      setError('Unable to access this browser’s local demo. Check storage permissions.')
    } finally {
      setBusy(false)
    }
  }
  return (
    <section className="panel authCard login stack">
      <div className="stack g4">
        <span className="label brown">Authorized Portal Access</span>
        <h1 className="medium">Sign in to YAQZ</h1>
        <p>Your role determines which workspace and safety records are available.</p>
      </div>
      <form className="stack g16" onSubmit={submit}>
        <Field
          type="email"
          name="email"
          label="Email Address"
          required
          autoComplete="username"
          defaultValue={recent || (canPrefillDemo ? demoEmail('manager') : '')}
        />
        <Field
          type="password"
          name="password"
          label="Password"
          required
          autoComplete="current-password"
          defaultValue={!recent && canPrefillDemo ? demoPassword : ''}
        />
        <div className="between">
          <label className="check">
            <input type="checkbox" checked={remember} onChange={(e) => toggle(e.target.checked)} />
            Remember me
          </label>
          <button
            type="button"
            className="link"
            aria-expanded={help}
            onClick={() => setHelp(!help)}
          >
            Forgot password?
          </button>
        </div>
        {help && (
          <p className="small">
            For a staff account, ask your company IT administrator to reset your password. Accounts
            are stored only in this browser. Email recovery requires a connected account service.{' '}
            <Link className="link" to="/contact">
              Contact support
            </Link>
          </p>
        )}
        <Status error>{error}</Status>
        <button className="btn big" disabled={busy}>
          {busy ? 'Signing in…' : 'Login'}
        </button>
      </form>
      <div className="divider stack g4 roleList">
        <div className="caption">Demo Role Sign-In (Select Authorized Interface):</div>
        {roleKeys.map((r) => (
          <button
            className="between label"
            key={r}
            onClick={() => {
              switchUser({ role: r }, remember)
              go(landing(r), { replace: true })
            }}
          >
            {roles[r]}
            <Icon name="arrow" size={16} css="accent" />
          </button>
        ))}
      </div>
    </section>
  )
}
export function Auth() {
  const path = useLocation().pathname
  return (
    <>
      <SiteHeader>
        <div className="row g16 label muted">
          {path === '/login' ? (
            <Link className="link" to="/activate">
              Activate New Company
            </Link>
          ) : path === '/register' ? (
            <Link to="/activate">Change Access Code</Link>
          ) : (
            <Link to="/">Return to Website</Link>
          )}
          {path === '/activate' && (
            <Link className="link" to="/contact">
              Contact Support
            </Link>
          )}
        </div>
      </SiteHeader>
      <main className="auth sky">
        {path === '/login' ? (
          <Login />
        ) : path === '/activate' ? (
          <Activation />
        ) : path === '/register' ? (
          <Register />
        ) : (
          <Success />
        )}
      </main>
    </>
  )
}
