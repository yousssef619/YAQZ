import { useEffect, useState, type ReactNode } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { Menu, X } from 'lucide-react'
import { Icon, Tag } from './ui'
import { useApp } from './store'
import { landing, roleKeys, type Role } from './fixtures'
import owl from './assets/owl.png'
import './portal.css'

const navigation = {
  dashboard: ['/dashboard', 'Dashboard'],
  users: ['/users', 'User Management'],
  drivers: ['/drivers', 'Drivers'],
  incidents: ['/incidents', 'Incidents'],
  reports: ['/reports', 'Safety Reports'],
  trips: ['/trips', 'Trips'],
  profile: ['/profile', 'Profile'],
  system: ['/system', 'System Administration'],
  status: ['/status', 'System Technical Status'],
  updates: ['/updates', 'Maintenance / Updates'],
  hardware: ['/hardware', 'Hardware Monitoring'],
  device: ['/devices/ALT-118-B', 'Device Details'],
  repair: ['/maintenance/ALT-118-B', 'Hardware Maintenance'],
  follow: ['/follow/INC-2026-0412', 'Incident Follow-up'],
}
type Key = keyof typeof navigation
const menus: Record<Role, Key[]> = {
  manager: ['dashboard', 'incidents', 'reports', 'trips'],
  it: ['dashboard', 'users', 'drivers', 'incidents', 'reports', 'trips'],
  fleet: ['dashboard', 'incidents', 'follow', 'trips'],
  system: ['system', 'status', 'updates'],
  hardware: ['hardware', 'device', 'repair'],
}
const shortNames = {
  manager: 'Company Manager',
  fleet: 'Fleet / Operations',
  it: 'Company IT Admin',
  system: 'System Admin',
  hardware: 'Hardware Support',
}
function Sidebar({ close }: { close: () => void }) {
  const { role, account, switchUser, isDemo } = useApp()
  const go = useNavigate()
  const path = useLocation().pathname
  const section = path.split('/')[1]
  const active = section === 'report' ? 'reports' : section
  const long =
    ['dashboard', 'users', 'incidents', 'system', 'hardware'].includes(section) &&
    !path.startsWith('/incidents/')
  const areas = menus[role].filter((k) => isDemo || !['follow', 'device', 'repair'].includes(k))
  if (long) areas.push('profile')
  const org =
    role === 'system'
      ? ['YAQZ System Admin', 'Platform Operations']
      : role === 'hardware'
        ? ['Hardware Support', account?.company || 'Maintenance Team']
        : ['Company Workspace', account?.company || 'Horizon Transport (Demo)']
  return (
    <aside className={'side side-' + section}>
      <div className="stack">
        <Link to={landing(role)} aria-label="Workspace home" className="owl">
          <img alt="YAQZ" width="89" height="90" src={owl} />
        </Link>
        {long && (
          <div className="org">
            <div>{org[0]}</div>
            <b className="label">{org[1]}</b>
          </div>
        )}
        <nav aria-label="Portal navigation" className="stack g4">
          {areas.map((k) => (
            <Link
              key={k}
              to={navigation[k][0]}
              aria-current={active === k ? 'page' : undefined}
              onClick={close}
            >
              <Icon name={k} size={20} />
              {navigation[k][1]}
            </Link>
          ))}
        </nav>
      </div>
      <div className="sideBottom stack g4">
        {!long && (
          <Link to="/profile">
            <Icon name="profile" size={18} />
            Profile
          </Link>
        )}
        <Link to="/settings">
          <Icon name="settings" />
          Account Settings
        </Link>
        <button
          onClick={() => {
            switchUser(null)
            go('/login', { replace: true })
          }}
        >
          <Icon name="out" />
          Sign Out
        </button>
      </div>
    </aside>
  )
}
export function Access({ allowed, children }: { allowed?: Role[]; children: ReactNode }) {
  const { role, session } = useApp()
  if (!session) return <Navigate to="/login" replace />
  if (allowed && !allowed.includes(role)) return <Missing denied />
  return children
}
export function Missing({ denied = false }: { denied?: boolean }) {
  const { session, role } = useApp()
  return (
    <main className="auth sky">
      <section className="panel stack center">
        <h1 className="medium">{denied ? 'Access denied' : 'Record or page unavailable'}</h1>
        <p>
          {denied
            ? 'Your role does not have access to this section.'
            : 'Check the address or return to your workspace.'}
        </p>
        <Link className="btn" to={session ? landing(role) : '/'}>
          {session ? 'Back to Dashboard' : 'Return to Website'}
        </Link>
      </section>
    </main>
  )
}
export function RoleSwitch() {
  const { role, switchUser, account } = useApp()
  const go = useNavigate()
  return (
    <div className="row g16">
      {!account && (
        <select
          aria-label="Switch demo role view"
          className="roleSwitch label"
          value={role}
          onChange={(e) => {
            const next = e.target.value as Role
            switchUser({ role: next })
            go(landing(next))
          }}
        >
          {roleKeys.map((r) => (
            <option value={r} key={r}>
              Role: {shortNames[r]}
            </option>
          ))}
        </select>
      )}
      <UserIcon />
    </div>
  )
}
export function UserIcon() {
  const { name } = useApp()
  return (
    <Link to="/profile" className="userIcon label" aria-label="My profile">
      {name
        .split(' ')
        .slice(0, 2)
        .map((s) => s[0])
        .join('')
        .toUpperCase()}
    </Link>
  )
}
type ShellProps = {
  children: ReactNode
  title: ReactNode
  action?: ReactNode
  tag?: ReactNode
  plain?: boolean
  css?: string
  mist?: boolean
}
export function Shell({
  children,
  title,
  action,
  tag,
  plain = false,
  css = '',
  mist = false,
}: ShellProps) {
  const [drawer, showDrawer] = useState(false)
  const { toast, say } = useApp()
  useEffect(() => {
    function dismiss(e: KeyboardEvent) {
      if (e.key === 'Escape') showDrawer(false)
    }
    window.addEventListener('keydown', dismiss)
    return () => window.removeEventListener('keydown', dismiss)
  }, [])
  useEffect(() => {
    if (!toast) return
    const timer = setTimeout(() => say(''), 3200)
    return () => clearTimeout(timer)
  }, [toast, say])
  return (
    <div
      className={
        'portal ' + (plain ? 'simple ' : '') + (drawer ? 'opened ' : '') + (mist ? 'mist' : 'sky')
      }
    >
      {!plain && (
        <>
          <Sidebar close={() => showDrawer(false)} />
          {drawer && (
            <button
              className="scrim"
              aria-label="Close navigation"
              onClick={() => showDrawer(false)}
            />
          )}
        </>
      )}
      <div className="workspace">
        <header className="topBar between">
          <div className="row g16 wrap">
            {!plain && (
              <button
                className="menuToggle"
                aria-label="Menu"
                aria-expanded={drawer}
                onClick={() => showDrawer(!drawer)}
              >
                {drawer ? <X /> : <Menu />}
              </button>
            )}
            {typeof title === 'string' ? <h1 className="heading">{title}</h1> : title}
            {tag && <Tag>{tag}</Tag>}
          </div>
          {action}
        </header>
        <main className={'content stack ' + css}>{children}</main>
        {toast && (
          <div className="toast" role="status">
            {toast}
            <button aria-label="Dismiss" onClick={() => say('')}>
              <X size={16} />
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
export function Trail({ children }: { children: ReactNode }) {
  return <div className="row g16 wrap trail">{children}</div>
}
