import { StrictMode, useEffect, type ReactNode } from 'react'
import { createRoot } from 'react-dom/client'
import { HashRouter, Routes, Route, useLocation } from 'react-router-dom'
import './base.css'
import { Provider } from './store'
import { Public } from './Public'
import { Auth } from './Auth'
import { Access, Missing } from './Layout'
import { Dashboard, Incidents, IncidentDetails, FollowUp } from './Incidents'
import { DriverForm, DriverProfile, Drivers, Profile, Settings } from './Drivers'
import { Users, UserForm } from './Users'
import { Reports, Trips, TripDetails, FullReport } from './Reports'
import { System, SystemStatus, Updates, Hardware, Device, Maintenance } from './Technical'
import type { Role } from './fixtures'

const company: Role[] = ['manager', 'fleet', 'it']
const routes: [string, ReactNode, Role[]?][] = [
  ['/dashboard', <Dashboard />, company],
  ['/incidents', <Incidents />, company],
  ['/incidents/:id', <IncidentDetails />, company],
  ['/follow/:id', <FollowUp />, ['manager', 'fleet']],
  ['/drivers', <Drivers />, ['it']],
  ['/users', <Users />, ['it']],
  ['/users/new', <UserForm />, ['it']],
  ['/users/:id/edit', <UserForm />, ['it']],
  ['/drivers/new', <DriverForm />, ['it']],
  ['/drivers/:id/edit', <DriverForm />, ['it']],
  ['/drivers/:id', <DriverProfile />, company],
  ['/driver-account/:id', <Profile driverView />, company],
  ['/trips', <Trips />, company],
  ['/trips/:id', <TripDetails />, company],
  ['/reports', <Reports />, ['it', 'manager']],
  ['/report/:id', <FullReport />, company],
  ['/profile', <Profile />],
  ['/settings', <Settings />],
  ['/system', <System />, ['system']],
  ['/status', <SystemStatus />, ['system']],
  ['/updates', <Updates />, ['system']],
  ['/hardware', <Hardware />, ['hardware']],
  ['/devices/:id', <Device />, ['hardware']],
  ['/maintenance/:id', <Maintenance />, ['hardware']],
]
function App() {
  const { pathname, search } = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
    const section = pathname.split('/')[1] || 'Home'
    document.title = section.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()) + ' · YAQZ'
  }, [pathname, search])
  return (
    <Routes key={pathname + search}>
      {['/', '/about', '/how-it-works', '/features', '/contact', '/faq', '/privacy', '/terms'].map(
        (path) => (
          <Route key={path} path={path} element={<Public />} />
        ),
      )}
      {['/activate', '/register', '/success', '/login'].map((path) => (
        <Route key={path} path={path} element={<Auth />} />
      ))}
      {routes.map(([path, page, allowed]) => (
        <Route key={path} path={path} element={<Access allowed={allowed}>{page}</Access>} />
      ))}
      <Route path="*" element={<Missing />} />
    </Routes>
  )
}
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <HashRouter>
      <Provider>
        <App />
      </Provider>
    </HashRouter>
  </StrictMode>,
)
