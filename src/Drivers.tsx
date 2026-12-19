import { useState, type FormEvent } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { UserPlus } from 'lucide-react'
import { useApp } from './store'
import { Avatar, Back, Facts, Field, Status, SwitchPage, Table, Tag } from './ui'
import { Missing, Shell, Trail } from './Layout'
import { demoEmail, landing, roles, type Driver } from './fixtures'

export function Drivers() {
  const { space, edit, say } = useApp()
  const [query, filter] = useState('')
  const [page, setPage] = useState(1)
  const [pending, setPending] = useState<Driver>()
  const list = space.drivers.filter((d) =>
    (d.name + ' ' + d.id).toLowerCase().includes(query.toLowerCase().trim()),
  )
  function toggle(d: Driver) {
    edit({
      drivers: space.drivers.map((item) => (item.id === d.id ? { ...d, active: !d.active } : item)),
    })
    setPending(undefined)
    say(d.name + (d.active ? ' deactivated. History preserved.' : ' activated.'))
  }
  return (
    <Shell
      title="Driver Management"
      tag="Company IT Admin"
      action={
        <Link className="btn" to="/drivers/new">
          <UserPlus size={18} />
          Add Driver
        </Link>
      }
    >
      <div className="panel filters between">
        <input
          type="search"
          placeholder="Search drivers by name or ID..."
          aria-label="Search drivers"
          value={query}
          onChange={(e) => {
            filter(e.target.value)
            setPage(1)
          }}
        />
        <small>Historical records are preserved when a driver is deactivated.</small>
      </div>
      {pending && (
        <section className="panel between" role="alert">
          <div>
            <h2 className="heading">Deactivate {pending.name}?</h2>
            <p>The account can be reactivated. All past records will stay available.</p>
          </div>
          <div className="row">
            <button className="outline" onClick={() => setPending(undefined)}>
              Cancel
            </button>
            <button className="btn" onClick={() => toggle(pending)}>
              Confirm Deactivation
            </button>
          </div>
        </section>
      )}
      <div className="panel flush">
        {list.length ? (
          <Table columns={['Driver ID', 'Full Name', 'Account Status', 'Actions']}>
            {list.slice((page - 1) * 3, page * 3).map((d) => (
              <tr key={d.id}>
                <td>
                  <Link className="mono" to={'/drivers/' + d.id}>
                    {d.id}
                  </Link>
                </td>
                <td>
                  <Link to={'/drivers/' + d.id}>{d.name}</Link>
                </td>
                <td>
                  <Tag tone={d.active ? 'green' : 'gray'}>
                    {d.active ? 'Active' : 'Inactive (History Preserved)'}
                  </Tag>
                </td>
                <td>
                  <div className="tableActions">
                    <Link className="label" to={'/drivers/' + d.id + '/edit'}>
                      Edit
                    </Link>
                    <button
                      className={'label ' + (d.active ? 'negative' : 'positive')}
                      onClick={() => (d.active ? setPending(d) : toggle(d))}
                    >
                      {d.active ? 'Deactivate' : 'Activate'}
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </Table>
        ) : (
          <p className="empty">
            {query ? 'No matching drivers.' : 'No drivers yet. Add a driver to get started.'}
          </p>
        )}
      </div>
      <SwitchPage page={page} set={setPage} count={Math.ceil(list.length / 3)} />
    </Shell>
  )
}
export function DriverForm() {
  const { id } = useParams()
  const { driver, edit, space, say, account } = useApp()
  const current = id ? driver(id) : undefined
  const [error, setError] = useState('')
  const go = useNavigate()
  if (id && !current) return <Missing />
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    const name = String(form.get('name')).trim()
    const code = String(form.get('code')).trim().toUpperCase()
    const phone = String(form.get('phone') || '').trim()
    if (name.length < 2 || !/[\p{L}]/u.test(name)) return setError('Enter the driver’s full name.')
    if (!/^[A-Z0-9][A-Z0-9_-]{2,29}$/.test(code))
      return setError(
        'Use 3–30 letters, numbers, hyphens or underscores for the driver identifier.',
      )
    if (code === 'NEW') return setError('Choose a different identifier. NEW is reserved.')
    if (!current && driver(code))
      return setError('A driver with this identifier already exists. Check the ID and try again.')
    if (phone && (!/^[+\d\s()-]+$/.test(phone) || phone.replace(/\D/g, '').length < 7))
      return setError('Enter a valid phone number.')
    const next = { name, id: code, active: current ? form.get('active') === 'yes' : true, phone }
    edit({
      drivers: current
        ? space.drivers.map((d) => (d.id === code ? next : d))
        : [next, ...space.drivers],
    })
    say(current ? 'Driver changes saved.' : 'Driver record created.')
    go('/drivers')
  }
  const nameField = (
    <Field
      label="Full Name *"
      name="name"
      required
      defaultValue={current?.name}
      placeholder="Enter driver full name"
      maxLength={70}
    />
  )
  return (
    <Shell
      plain
      title={<Back to="/drivers">Back to Driver Management</Back>}
      action={<span className="muted label">{id || roles.it}</span>}
      css="dialogPage"
    >
      <section className="panel round pad32 stack driverForm">
        <div>
          <h1 className="medium">{id ? 'Edit' : 'Add'} Driver Record</h1>
          <p>
            {id
              ? 'Update driver details while keeping historical incident records intact.'
              : "Create a new driver record within your company's isolated workspace."}
          </p>
        </div>
        <form onSubmit={submit} className="stack g16">
          {!id && nameField}
          <Field
            label={id ? 'Driver Identifier' : 'Driver Identifier / Employee Code *'}
            name="code"
            defaultValue={id}
            readOnly={!!id}
            placeholder="e.g., DRV-1055"
            required
            hint={
              !id && !account
                ? 'Tip: Enter DRV-1042 to preview duplicate record validation.'
                : undefined
            }
          />
          {id ? (
            <>
              {nameField}
              <div className="field">
                <label htmlFor="active">Account Status</label>
                <select name="active" id="active" defaultValue={current?.active ? 'yes' : 'no'}>
                  <option value="yes">Active</option>
                  <option value="no">Inactive</option>
                </select>
              </div>
            </>
          ) : null}
          {id ? (
            <details>
              <summary className="link">Contact Number</summary>
              <Field
                label="Contact Number (Configurable)"
                name="phone"
                type="tel"
                defaultValue={current?.phone}
              />
            </details>
          ) : (
            <Field
              label="Contact Number (Configurable)"
              name="phone"
              type="tel"
              placeholder="[Driver Phone Placeholder]"
            />
          )}
          <Status error>{error}</Status>
          <div className="row g16 formEnd">
            <Link className="outline wide" to="/drivers">
              Cancel
            </Link>
            <button className="btn wide">{id ? 'Save Changes' : 'Save Driver'}</button>
          </div>
        </form>
      </section>
    </Shell>
  )
}
export function DriverProfile() {
  const { id = '' } = useParams()
  const { driver, role, incidents, trips, account, isDemo } = useApp()
  const d = driver(id)
  if (!d) return <Missing />
  const events = incidents.filter((e) => e.driver === id)
  const records = trips.filter((t) => t.driver === id)
  const back = role === 'it' ? '/drivers' : '/incidents'
  return (
    <Shell
      title={
        <Trail>
          <Back to={back}>{role === 'it' ? 'Drivers' : 'Incidents'}</Back>
          <span>/</span>
          <h1 className="heading">Driver Profile</h1>
        </Trail>
      }
      action={
        role === 'it' ? (
          <Link to={'/drivers/' + id + '/edit'} className="outline">
            Edit Driver
          </Link>
        ) : null
      }
    >
      <section className="panel pad32 between">
        <Link className="row g24 personal" to={'/driver-account/' + id} title="View driver account">
          <Avatar name={d.name} photo={id === 'DRV-1042' && isDemo} />
          <div>
            <h2 className="sub">{d.name}</h2>
            <span className="mono muted">
              {id} · {account?.company || 'Horizon Transport (Demo)'}
            </span>
          </div>
        </Link>
        <Tag tone={d.active ? 'green' : 'gray'}>
          {d.active ? 'Account Active' : 'Account Inactive'}
        </Tag>
      </section>
      <div className="grid c2">
        {[true, false].map((eventsList) => {
          const rows = eventsList
            ? events.map((e) => [
                e.id + ' · ' + e.type,
                e.date + ' ' + e.time.slice(0, 5) + ' · ' + e.bus,
                '/incidents/' + e.id,
              ])
            : records.map((t) => {
                const n = events.filter((e) => e.trip === t.id).length
                return [
                  t.id + ' · ' + t.bus,
                  t.date + ' · ' + n + ' associated incident' + (n === 1 ? '' : 's'),
                  '/trips/' + t.id,
                ]
              })
          const row = ([title, detail, to]: string[]) => (
            <div key={to} className="record between">
              <div>
                <div className="mono">{title}</div>
                <small>{detail}</small>
              </div>
              <Link className="link" to={to}>
                {eventsList ? 'View' : 'View Trip'}
              </Link>
            </div>
          )
          const limit = eventsList ? 2 : 1
          return (
            <section className="panel" key={String(eventsList)}>
              <h2 className="heading">
                {eventsList ? 'Associated Incidents' : 'Available Trip-Related Records'}
                {isDemo && ' (Demo)'}
              </h2>
              {!rows.length && <p>No associated records.</p>}
              {rows.slice(0, limit).map(row)}
              {rows.length > limit && (
                <details>
                  <summary className="link">More records ({rows.length - limit})</summary>
                  {rows.slice(limit).map(row)}
                </details>
              )}
            </section>
          )
        })}
      </div>
    </Shell>
  )
}
export function Profile({ driverView = false }: { driverView?: boolean }) {
  const { id = '' } = useParams()
  const { role, account, driver, trips, name, isDemo } = useApp()
  const d = driver(id)
  if (driverView && !d) return <Missing />
  const karim = id === 'DRV-1042' && isDemo
  const records = trips.filter((t) => t.driver === id)
  const company = account?.company || 'Horizon Passenger Transport'
  return (
    <Shell
      plain
      mist={driverView}
      title={
        <>
          <Back to={d ? '/drivers/' + id : landing(role)}>
            {d ? 'Back to Driver Records' : 'Back to Dashboard'}
          </Back>
          {d && isDemo && <Tag />}
        </>
      }
      action={
        <div className="row g16">
          {records.length > 0 && (
            <Link className="label" to={'/report/' + records[0].id}>
              Trip Report
            </Link>
          )}
          <Link className="link" to="/settings">
            Account Settings
          </Link>
        </div>
      }
    >
      <section className="panel pad32 round stack narrow">
        <div className="between profileTop">
          <div className="row g16">
            <Avatar name={d?.name || name} photo={karim} />
            <div>
              <h1 className="sub">{d?.name || (account ? name : name + ' (Demo User)')}</h1>
              <p>
                {d ? 'Bus Driver' : roles[role]} ·{' '}
                {d ? company : account?.company || 'Horizon Transport'}
              </p>
            </div>
          </div>
          {d && (
            <Tag tone={d.active ? 'green' : 'gray'}>Account {d.active ? 'Active' : 'Inactive'}</Tag>
          )}
        </div>
        <Facts
          items={
            d
              ? [
                  ['Driver ID', <code>{id}</code>],
                  ['Assigned Role', 'Bus Driver'],
                  ['Email Address', karim ? 'k.mansour@company-placeholder.com' : '—'],
                  ['Phone Number', <code>{d.phone || '—'}</code>],
                  ['Company Isolation', company],
                  ['Driver License Number', <code>{karim ? 'DL-EG-884120 (Class A)' : '—'}</code>],
                  ['License Expiry Date', <code>{karim ? '2028-06-30' : '—'}</code>],
                  ['Assigned Bus Unit', <code>{records[0]?.bus || '—'}</code>],
                  [
                    'Primary Route',
                    records.length ? 'Cairo Central Terminal – Alexandria Station' : '—',
                  ],
                  [
                    isDemo ? 'Completed Trips (Demo)' : 'Completed Trips',
                    <code>{records.length} Trips</code>,
                  ],
                  ['Emergency Contact', <code>{karim ? '+20 122 390 1145' : '—'}</code>],
                  ['Post-Trip Report Delivery', isDemo ? 'Automatic After Every Trip' : '—'],
                ]
              : [
                  ['Email Address', account?.email || demoEmail(role)],
                  ['Assigned Role', roles[role]],
                  ['Company Isolation', company],
                ]
          }
        />
      </section>
    </Shell>
  )
}
export function Settings() {
  const { role, changePassword } = useApp()
  const [message, set] = useState('')
  const [busy, wait] = useState(false)
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = e.currentTarget
    const fields = new FormData(form)
    const oldValue = String(fields.get('current')),
      value = String(fields.get('next'))
    if (value === oldValue) return set('Choose a different password.')
    wait(true)
    try {
      if (!(await changePassword(oldValue, value)))
        return set('Your current password is incorrect.')
      form.reset()
      set('Password updated in this browser.')
    } catch {
      set('Password change failed. Open this demo on localhost or HTTPS.')
    } finally {
      wait(false)
    }
  }
  return (
    <Shell
      plain
      title={<Back to={landing(role)}>Back to Dashboard</Back>}
      action={
        <Link to="/profile" className="link">
          User Profile
        </Link>
      }
    >
      <section className="panel pad32 round stack narrow">
        <div>
          <h1 className="sub">Account Settings</h1>
          <p>Manage your password and basic portal preferences.</p>
        </div>
        <form className="stack g16" onSubmit={submit}>
          <Field
            type="password"
            autoComplete="current-password"
            label="Current Password"
            name="current"
            placeholder="••••••••"
            required
          />
          <Field
            type="password"
            autoComplete="new-password"
            label="New Password"
            name="next"
            required
            placeholder="Minimum 8 characters"
            minLength={8}
          />
          <Status error={!message.startsWith('Password updated')}>{message}</Status>
          <div className="center">
            <button className="btn wide light" disabled={busy}>
              Save Settings
            </button>
          </div>
        </form>
      </section>
    </Shell>
  )
}
