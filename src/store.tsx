import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import {
  demoEmail,
  demoIncidents,
  demoPassword,
  demoTrips,
  drivers,
  roleKeys,
  roleName,
  type Driver,
  type Role,
} from './fixtures'

type Note = { author: string; time: string; text: string }
type Follow = Note & { action: string }
type Workspace = {
  repairs?: Record<string, Repair>
  drivers: Driver[]
  notes: Record<string, Note[]>
  follow: Record<string, Follow[]>
}
type Repair = { checks: boolean[]; outcome: string; notes: string; date: string }
type Digest = { salt: string; value: string }
type Account = {
  company: string
  companyEmail: string
  address: string
  phone: string
  name: string
  email: string
  credential: Digest
}
type Data = {
  staff?: Staff[]
  accounts: Record<string, Account>
  demoCredentials: Partial<Record<Role, Digest>>
  spaces: Record<string, Workspace>
  repairs: Record<string, Repair>
  updated: boolean
}
type Session = { role: Role; account?: string; staffId?: string; revision?: number }
const initial: Data = {
  accounts: {},
  demoCredentials: {},
  spaces: { demo: { drivers, notes: {}, follow: {} } },
  repairs: {},
  updated: false,
}
const dbKey = 'yaqz.v1',
  sessionKey = 'yaqz.user.v1'
function read<T>(storage: Storage, key: string, fallback: T): T {
  try {
    return JSON.parse(storage.getItem(key) || 'null') ?? fallback
  } catch {
    return fallback
  }
}
function getSession() {
  return (
    read<Session | null>(sessionStorage, sessionKey, null) ??
    read<Session | null>(localStorage, sessionKey, null)
  )
}
async function derive(password: string, salt: string = crypto.randomUUID()): Promise<Digest> {
  const encoder = new TextEncoder()
  const base = await crypto.subtle.importKey('raw', encoder.encode(password), 'PBKDF2', false, [
    'deriveBits',
  ])
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', salt: encoder.encode(salt), iterations: 600000, hash: 'SHA-256' },
    base,
    256,
  )
  return { salt, value: btoa(String.fromCharCode(...new Uint8Array(bits))) }
}
async function matches(password: string, digest?: Digest) {
  return digest
    ? (await derive(password, digest.salt)).value === digest.value
    : password === demoPassword
}
// The original administrator email is the stable workspace key. Existing registrations
// keep their original account, credentials and records when staff accounts are added.
export const companyRoles = ['manager', 'fleet', 'it', 'hardware'] as const
export type CompanyRole = (typeof companyRoles)[number]
export type StaffInput = { name: string; email: string; role: CompanyRole }
type Staff = StaffInput & {
  id: string
  workspace: string
  active: boolean
  credential: Digest
  revision: number
}
export type UserRow = StaffInput & { id: string; active: boolean; primary: boolean; self: boolean }
const db = () => read<Data>(localStorage, dbKey, initial)
const normalize = (email: string) => email.trim().toLowerCase()
function reserved(data: Data, email: string, except?: string) {
  return (
    Object.hasOwn(data.accounts, email) ||
    roleKeys.some((r) => demoEmail(r) === email) ||
    data.staff?.some((s) => s.email === email && s.id !== except)
  )
}
function identify(data: Data, session: Session | null) {
  if (!session) return null
  if (session.staffId) {
    const staff = data.staff?.find((s) => s.id === session.staffId)
    if (!staff?.active || !companyRoles.includes(staff.role) || staff.revision !== session.revision)
      return null
    const owner = data.accounts[staff.workspace]
    if (!data.spaces[staff.workspace] || (!owner && staff.workspace !== 'demo')) return null
    return { scope: staff.workspace, role: staff.role, staff, owner }
  }
  if (session.account) {
    const owner = data.accounts[session.account]
    if (!owner || !data.spaces[owner.email]) return null
    return { scope: owner.email, role: 'it' as const, owner, staff: undefined }
  }
  if (!roleKeys.includes(session.role)) return null
  return { scope: 'demo', role: session.role, owner: undefined, staff: undefined }
}
function useModel() {
  const [data, update] = useState(db)
  const [current, setSession] = useState(getSession)
  const [toast, say] = useState('')
  const identity = identify(data, current)
  const session = identity ? current : null
  const role = identity?.role || 'manager'
  const scope = identity?.scope || 'demo'
  const owner = identity?.owner,
    staff = identity?.staff
  const isDemo = scope === 'demo'
  const name = staff?.name || owner?.name || roleName[role]
  const company = owner?.company || 'Horizon Transport (Demo)'
  const account =
    owner || staff ? { company, name, email: staff?.email || owner!.email } : undefined
  const space = data.spaces[scope]
  const incidents = isDemo ? demoIncidents : []
  const trips = isDemo ? demoTrips : []
  const users: UserRow[] =
    role === 'it'
      ? [
          {
            id: 'primary',
            primary: true,
            self: !staff,
            active: true,
            role: 'it',
            name: owner?.name || roleName.it,
            email: owner?.email || demoEmail('it'),
          },
          ...(data.staff || [])
            .filter((s) => s.workspace === scope)
            .map(({ id, name, email, active, role }) => ({
              id,
              name,
              email,
              active,
              role,
              self: id === staff?.id,
              primary: false,
            })),
        ]
      : []

  useEffect(() => {
    function sync(e: StorageEvent) {
      if (e.key === dbKey || e.key === null) update(db())
    }
    window.addEventListener('storage', sync)
    return () => window.removeEventListener('storage', sync)
  }, [])
  useEffect(() => {
    if (current && !identity) {
      for (const storage of [sessionStorage, localStorage]) {
        const saved = read<Session | null>(storage, sessionKey, null)
        if (
          saved &&
          saved.staffId === current.staffId &&
          saved.revision === current.revision &&
          saved.account === current.account
        )
          storage.removeItem(sessionKey)
      }
      setSession(null)
    }
  }, [current, identity])

  function save(next: Data) {
    localStorage.setItem(dbKey, JSON.stringify(next))
    update(next)
  }
  function validActor(latest: Data) {
    const actor = identify(latest, current)
    return actor && actor.scope === scope && actor.role === role
  }
  function edit(changes: Partial<Workspace>) {
    const latest = db()
    if (!validActor(latest)) return
    const workspace = { ...latest.spaces[scope], ...changes }
    save({ ...latest, spaces: { ...latest.spaces, [scope]: workspace } })
  }
  function switchUser(next: Session | null, remember = true) {
    localStorage.removeItem(sessionKey)
    sessionStorage.removeItem(sessionKey)
    if (next) (remember ? localStorage : sessionStorage).setItem(sessionKey, JSON.stringify(next))
    setSession(next)
    say('')
  }
  async function login(email: string, password: string, remember: boolean) {
    const key = normalize(email)
    const snapshot = db()
    const primary = snapshot.accounts[key]
    const demo = roleKeys.find((r) => demoEmail(r) === key)
    const employee = snapshot.staff?.find((s) => s.email === key)
    let next: Session
    if (demo && (await matches(password, snapshot.demoCredentials[demo]))) {
      next = { role: demo }
    } else if (primary?.credential && (await matches(password, primary.credential))) {
      next = { role: 'it', account: key }
    } else if (
      employee?.active &&
      employee.credential &&
      (await matches(password, employee.credential))
    ) {
      next = { role: employee.role, staffId: employee.id, revision: employee.revision }
    } else return
    const latest = db()
    if (!identify(latest, next)) return
    update(latest)
    switchUser(next, remember)
    return next.role
  }
  async function changePassword(oldPass: string, newPass: string) {
    const previous = staff?.credential || owner?.credential || data.demoCredentials[role]
    if (!session || newPass.length < 8 || !(await matches(oldPass, previous))) return false
    const credential = await derive(newPass)
    const latest = db()
    if (!validActor(latest)) return false
    if (staff) {
      const revision = staff.revision + 1
      save({
        ...latest,
        staff: latest.staff?.map((s) => (s.id === staff.id ? { ...s, credential, revision } : s)),
      })
      const remembered = read<Session | null>(localStorage, sessionKey, null)?.staffId === staff.id
      switchUser({ ...session, revision }, remembered)
    } else if (owner) {
      save({ ...latest, accounts: { ...latest.accounts, [scope]: { ...owner, credential } } })
    } else save({ ...latest, demoCredentials: { ...latest.demoCredentials, [role]: credential } })
    return true
  }
  async function register(info: Omit<Account, 'credential'>, password: string) {
    const email = normalize(info.email)
    const account = { ...info, email, credential: await derive(password) }
    const latest = db()
    if (reserved(latest, email)) return false
    save({
      ...latest,
      accounts: { ...latest.accounts, [email]: account },
      spaces: { ...latest.spaces, [email]: { drivers: [], notes: {}, follow: {} } },
    })
    switchUser(null)
    return true
  }
  async function saveUser(input: StaffInput, password: string, id?: string) {
    const name = input.name.trim(),
      email = normalize(input.email)
    if (!session || role !== 'it' || !companyRoles.includes(input.role))
      return 'Only company IT administrators can manage users.'
    if (name.length < 2 || !/[\p{L}]/u.test(name)) return 'Enter the employee’s full name.'
    if (!/^[^@\s]+@[^@\s]+$/.test(email)) return 'Enter a valid email address.'
    if ((!id || password) && password.trim().length < 8)
      return 'Enter a password with at least 8 characters.'
    const credential = password ? await derive(password) : undefined
    const latest = db()
    if (!validActor(latest)) return 'Please sign in again.'
    const all = latest.staff || []
    const old = all.find((s) => s.id === id && s.workspace === scope)
    if (id && (!old || id === staff?.id)) return 'This account cannot be edited.'
    if (reserved(latest, email, id))
      return 'This email is already in use. Choose another email address.'
    const info = { name, email, role: input.role }
    if (old) {
      const invalidate = credential || old.role !== info.role || old.email !== email
      const next = {
        ...old,
        ...info,
        credential: credential || old.credential,
        revision: old.revision + (invalidate ? 1 : 0),
      }
      save({ ...latest, staff: all.map((s) => (s.id === old.id ? next : s)) })
    } else if (credential) {
      const next = {
        ...info,
        id: crypto.randomUUID(),
        active: true,
        workspace: scope,
        credential,
        revision: 1,
      }
      save({ ...latest, staff: [...all, next] })
    } else return 'A password is required.'
    return ''
  }
  function setUserActive(id: string, active: boolean) {
    const latest = db()
    if (role !== 'it' || !validActor(latest) || id === staff?.id) return false
    const target = latest.staff?.find((s) => s.id === id && s.workspace === scope)
    if (!target) return false
    save({
      ...latest,
      staff: latest.staff?.map((s) =>
        s.id === id ? { ...s, active, revision: s.revision + 1 } : s,
      ),
    })
    return true
  }
  function driver(id: string) {
    return space.drivers.find((d) => d.id === id)
  }
  function markUpdated() {
    if (role === 'system' && session) save({ ...db(), updated: true })
  }
  const repairs = isDemo ? data.repairs : space.repairs || {}
  function recordRepair(id: string, repair: Repair) {
    if (!session || role !== 'hardware') return
    if (isDemo) save({ ...db(), repairs: { ...repairs, [id]: repair } })
    else edit({ repairs: { ...repairs, [id]: repair } })
  }
  return {
    updated: data.updated,
    markUpdated,
    recordRepair,
    repairs,
    canPrefillDemo:
      !data.demoCredentials.manager && !Object.keys(data.accounts).length && !data.staff?.length,
    space,
    edit,
    session,
    role,
    account,
    name,
    company,
    isDemo,
    users,
    saveUser,
    setUserActive,
    switchUser,
    login,
    register,
    changePassword,
    incidents,
    trips,
    driver,
    toast,
    say,
  }
}
const Store = createContext<ReturnType<typeof useModel> | null>(null)
export function Provider({ children }: { children: ReactNode }) {
  const state = useModel()
  return <Store.Provider value={state}>{children}</Store.Provider>
}
export function useApp() {
  return useContext(Store)!
}
