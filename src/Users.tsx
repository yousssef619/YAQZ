import { useRef, useState, type FormEvent } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { Search, ShieldCheck, UserPlus } from 'lucide-react'
import { roles } from './fixtures'
import { companyRoles, useApp, type CompanyRole } from './store'
import { Avatar, Back, Field, Status, SwitchPage, Table, Tag } from './ui'
import { Missing, Shell } from './Layout'
import './users.css'

const permissions: Record<CompanyRole, string> = {
  manager: 'Reviews incidents, trip records, escalations and safety reports.',
  fleet: 'Reviews trips and incidents, records follow-ups and escalates cases to the manager.',
  it: 'Manages company users and driver records, and can view incidents, reports and trips.',
  hardware: 'Checks onboard devices and records maintenance outcomes for this company.',
}

function RoleOptions() {
  return (
    <>
      {companyRoles.map((role) => (
        <option key={role} value={role}>
          {roles[role]}
        </option>
      ))}
    </>
  )
}

const pageSize = 8

export function Users() {
  const { users, setUserActive, say, isDemo } = useApp()
  const [query, search] = useState('')
  const [role, filterRole] = useState('')
  const [status, filterStatus] = useState('')
  const [page, setPage] = useState(1)
  const [pendingId, setPending] = useState('')
  const confirm = useRef<HTMLDialogElement>(null)
  const pending = users.find((user) => user.id === pendingId && user.active)
  const list = users.filter(
    (user) =>
      (!role || user.role === role) &&
      (!status || user.active === (status === 'active')) &&
      (user.name + ' ' + user.email).toLowerCase().includes(query.trim().toLowerCase()),
  )
  const pages = Math.ceil(list.length / pageSize)
  const visiblePage = Math.max(1, Math.min(page, pages))
  function toggle(id: string, active: boolean) {
    const ok = setUserActive(id, active)
    say(
      ok
        ? active
          ? 'User reactivated.'
          : 'User deactivated. Company records are preserved.'
        : 'This account is no longer available.',
    )
  }
  return (
    <Shell
      title="User Management"
      tag={isDemo ? 'Demo Data' : 'Company IT Admin'}
      action={
        <Link className="btn" to="/users/new">
          <UserPlus size={18} />
          Add User
        </Link>
      }
    >
      <div className="panel filters userFilters">
        <div className="search">
          <Search size={16} aria-hidden="true" />
          <input
            type="search"
            placeholder="Search by name or email"
            aria-label="Search users"
            value={query}
            onChange={(e) => {
              search(e.target.value)
              setPage(1)
            }}
          />
        </div>
        <select
          aria-label="Filter by role"
          value={role}
          onChange={(e) => {
            filterRole(e.target.value)
            setPage(1)
          }}
        >
          <option value="">All Roles</option>
          <RoleOptions />
        </select>
        <select
          aria-label="Filter by status"
          value={status}
          onChange={(e) => {
            filterStatus(e.target.value)
            setPage(1)
          }}
        >
          <option value="">All Statuses</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>
      </div>
      <section className="panel flush">
        <div className="between usersHeading">
          <h2 className="heading">
            Company Users <span className="muted">({list.length})</span>
          </h2>
          <small>Accounts work only in this browser on this site.</small>
        </div>
        {list.length ? (
          <Table columns={['User', 'Role', 'Status', 'Actions']} css="userTable">
            {list.slice((visiblePage - 1) * pageSize, visiblePage * pageSize).map((user) => (
              <tr key={user.id}>
                <td>
                  <div className="row userName">
                    <Avatar name={user.name} />
                    <div>
                      <strong dir="auto">{user.name}</strong>
                      {user.self && <span className="muted"> (You)</span>}
                      <small>{user.email}</small>
                    </div>
                  </div>
                </td>
                <td>{roles[user.role]}</td>
                <td>
                  <Tag tone={user.active ? 'green' : 'gray'}>
                    {user.active ? 'Active' : 'Inactive'}
                  </Tag>
                </td>
                <td>
                  {user.primary ? (
                    <span className="tableActions muted label">
                      <ShieldCheck size={16} />
                      Primary admin
                    </span>
                  ) : user.self ? (
                    <Link className="link" to="/settings">
                      Account Settings
                    </Link>
                  ) : (
                    <div className="tableActions">
                      <Link className="label" to={'/users/' + user.id + '/edit'}>
                        Edit
                      </Link>
                      <button
                        className={'label ' + (user.active ? 'negative' : 'positive')}
                        onClick={() => {
                          if (!user.active) return toggle(user.id, true)
                          setPending(user.id)
                          confirm.current?.showModal()
                        }}
                      >
                        {user.active ? 'Deactivate' : 'Reactivate'}
                      </button>
                    </div>
                  )}
                </td>
              </tr>
            ))}
          </Table>
        ) : (
          <div className="empty">
            No users match these filters.{' '}
            <button
              className="link"
              onClick={() => {
                search('')
                filterRole('')
                filterStatus('')
                setPage(1)
              }}
            >
              Clear filters
            </button>
          </div>
        )}
      </section>
      <SwitchPage page={visiblePage} count={pages} set={setPage} />
      <dialog
        className="panel userDialog"
        ref={confirm}
        aria-labelledby="deactivate-title"
        onClose={() => setPending('')}
      >
        <form method="dialog" className="stack">
          <div>
            <h2 className="heading" id="deactivate-title">
              {pending ? 'Deactivate ' + pending.name + '?' : 'Account unavailable'}
            </h2>
            {pending && (
              <p>
                This user will be signed out and won’t be able to log in until you reactivate the
                account. All company records will stay available.
              </p>
            )}
          </div>
          <div className="row formEnd">
            <button className="outline">Cancel</button>
            {pending && (
              <button
                className="btn"
                type="button"
                onClick={() => {
                  confirm.current?.close()
                  toggle(pending.id, false)
                }}
              >
                Confirm Deactivation
              </button>
            )}
          </div>
        </form>
      </dialog>
    </Shell>
  )
}

export function UserForm() {
  const { id } = useParams()
  const { users, company, saveUser, say } = useApp()
  const current = users.find((user) => user.id === id)
  const [role, setRole] = useState<CompanyRole>(current?.role || 'manager')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const go = useNavigate()
  if (id && (!current || current.primary || current.self)) return <Missing />
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (busy) return
    const values = new FormData(e.currentTarget)
    const name = String(values.get('name')),
      email = String(values.get('email'))
    const password = String(values.get('password'))
    if (password !== values.get('confirm')) return setError('Passwords do not match.')
    setBusy(true)
    setError('')
    try {
      const message = await saveUser({ name, email, role }, password, id)
      if (message) return setError(message)
      say(id ? 'User changes saved.' : 'User created. Sign out to try the new login.')
      go('/users', { replace: true })
    } catch {
      setError('Unable to save this user. Check browser storage and use localhost or HTTPS.')
    } finally {
      setBusy(false)
    }
  }
  return (
    <Shell
      plain
      title={<Back to="/users">Back to User Management</Back>}
      action={<span className="muted label">{roles.it}</span>}
      css="dialogPage"
    >
      <section className="panel round pad32 stack driverForm">
        <div className="stack g4">
          <h1 className="medium">{id ? 'Edit User' : 'Add User'}</h1>
          <p>
            {id ? 'Update access for' : 'Create a login for'} <strong dir="auto">{company}</strong>.
          </p>
        </div>
        <form onSubmit={submit} className="stack g16">
          <Field
            label="Full Name *"
            name="name"
            defaultValue={current?.name}
            required
            maxLength={80}
            autoComplete="off"
            placeholder="Enter employee name"
          />
          <Field
            label="Email Address *"
            type="email"
            name="email"
            defaultValue={current?.email}
            required
            autoComplete="off"
            maxLength={254}
            placeholder="name@company.com"
          />
          <div className="field">
            <label htmlFor="role">Role *</label>
            <select
              id="role"
              name="role"
              value={role}
              onChange={(e) => setRole(e.target.value as CompanyRole)}
              aria-describedby="roleNote"
              required
            >
              <RoleOptions />
            </select>
            <small id="roleNote" aria-live="polite">
              {permissions[role]}
            </small>
          </div>
          <div className="stack g8">
            <div className="grid c2 g16">
              <Field
                label={id ? 'New Password' : 'Password *'}
                name="password"
                type="password"
                required={!id}
                minLength={8}
                autoComplete="new-password"
                placeholder="At least 8 characters"
              />
              <Field
                label={id ? 'Confirm New Password' : 'Confirm Password *'}
                name="confirm"
                type="password"
                required={!id}
                minLength={8}
                autoComplete="new-password"
                placeholder="Repeat password"
              />
            </div>
            <small>
              {id
                ? 'Leave both fields blank to keep the current password. Changing the role, email or password signs the user out.'
                : 'Use a test password. Sign in from this browser on the same site. No invitation email will be sent.'}
            </small>
          </div>
          <Status error>{error}</Status>
          <div className="row g16 formEnd">
            <Link className="outline wide" to="/users">
              Cancel
            </Link>
            <button className="btn wide" disabled={busy}>
              {busy ? 'Saving…' : id ? 'Save Changes' : 'Create User'}
            </button>
          </div>
        </form>
      </section>
    </Shell>
  )
}
