import { useState, type FormEvent } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Search } from 'lucide-react'
import { useApp } from './store'
import { Back, Facts, Icon, SwitchPage, Table } from './ui'
import { Missing, RoleSwitch, Shell, Trail, UserIcon } from './Layout'
import { buses, prettyTime, roles, types, type Incident } from './fixtures'

function IncidentRows({ items, recent = false }: { items: Incident[]; recent?: boolean }) {
  const { driver } = useApp()
  return (
    <Table
      columns={
        recent
          ? ['Incident ID', 'Driver', 'Bus', 'Behavior', 'Action']
          : [
              'Incident ID',
              'Driver',
              'Bus',
              'Event Type',
              'Date & Time',
              'Available Record',
              'Action',
            ]
      }
      css={recent ? 'recent' : 'incidentTable'}
    >
      {items.map((item) => (
        <tr key={item.id}>
          <td>
            <code>{item.id}</code>
          </td>
          <td>
            <Link to={'/drivers/' + item.driver}>{driver(item.driver)?.name}</Link>
          </td>
          <td>
            <code className="muted">{item.bus}</code>
          </td>
          <td>{item.type}</td>
          {!recent && (
            <td>
              <code className="muted">
                {item.date} {item.time.slice(0, 5)}
              </code>
            </td>
          )}
          {!recent && <td className="small muted">Alert triggered · {item.evidence}</td>}
          <td>
            <Link className={recent ? 'link' : 'textLink'} to={'/incidents/' + item.id}>
              View Details
            </Link>
          </td>
        </tr>
      ))}
    </Table>
  )
}
export function Dashboard() {
  const { incidents, space, role, isDemo } = useApp()
  const active = space.drivers.filter((d) => d.active).length
  const pending = incidents.slice(0, 4).filter((e) => !space.follow[e.id]?.length)
  const stats = [
    ['Recorded Incidents', incidents.length, 'Current 30-day period'],
    ['Active Drivers', active, space.drivers.length - active + ' deactivated records preserved'],
    ['Monitored Buses', isDemo ? buses.length : 0, 'Equipped with YAQZ camera units'],
    ['Pending Follow-Up', pending.length, 'Awaiting review or notes'],
  ]
  const links =
    role === 'it'
      ? [
          ['/users', 'Manage Users', 'users'],
          ['/drivers', 'Manage Drivers', 'drivers'],
          ['/reports', 'Open Safety Reports', 'arrow'],
        ]
      : role === 'fleet'
        ? [
            ['/incidents', 'Review Incidents', 'incidents'],
            ['/trips', 'Review Trip Records', 'trips'],
          ]
        : [
            ['/reports', 'Open Safety Reports', 'arrow'],
            ['/trips', 'Review Trip Records', 'trips'],
          ]
  const escalated = incidents.filter(
    (e) => space.follow[e.id]?.at(-1)?.action === 'Escalate to Company Manager',
  )
  return (
    <Shell
      title={
        (role === 'manager'
          ? 'Company Manager'
          : role === 'fleet'
            ? 'Fleet / Operations Manager'
            : 'Company IT Admin') + ' Dashboard'
      }
      tag={isDemo ? 'Demo Data' : undefined}
      action={<RoleSwitch />}
      css="g32"
    >
      <div className="grid c4 kpis">
        {stats.map(([title, number, subtitle], i) => (
          <section className="panel stack g4" key={title}>
            <span className="label muted">
              {title}
              {isDemo && ' (Demo)'}
            </span>
            <strong className={'metric ' + (i === 3 ? 'brown' : '')}>{number}</strong>
            <small>{subtitle}</small>
          </section>
        ))}
      </div>
      <div className="grid dashboard">
        <section className="panel stack g16">
          <div className="between">
            <h2 className="heading">Recent Incidents{isDemo && ' (Demo)'}</h2>
            <Link className="link" to="/incidents">
              View All Incidents
            </Link>
          </div>
          {incidents.length ? (
            <IncidentRows recent items={incidents.slice(0, 3)} />
          ) : (
            <p className="empty">No incidents are available for this company.</p>
          )}
        </section>
        <section className="panel stack g8">
          <h2 className="heading">Quick Access</h2>
          {links.map(([url, text, icon]) => (
            <Link key={url} className="quick between" to={url}>
              {text}
              <Icon name={icon} css="accent" size={18} />
            </Link>
          ))}
        </section>
      </div>
      {role === 'manager' && escalated.length > 0 && (
        <section className="panel stack g8">
          <h2 className="heading">Escalated Incidents</h2>
          {escalated.map((e) => (
            <Link className="textLink" key={e.id} to={'/follow/' + e.id}>
              {e.id} · {e.type} · {driverName(e.driver)}
            </Link>
          ))}
        </section>
      )}
    </Shell>
  )
  function driverName(id: string) {
    return space.drivers.find((d) => d.id === id)?.name
  }
}
export function Incidents() {
  const { incidents, driver, isDemo } = useApp()
  const [query, setQuery] = useState('')
  const [type, setType] = useState('')
  const [bus, setBus] = useState('')
  const [date, setDate] = useState('')
  const [empty, toggle] = useState(false)
  const [page, setPage] = useState(1)
  const list = empty
    ? []
    : incidents.filter(
        (e) =>
          (!type || e.type === type) &&
          (!bus || e.bus === bus) &&
          (!date || e.date === date) &&
          [e.id, e.bus, e.driver, driver(e.driver)?.name]
            .join(' ')
            .toLowerCase()
            .includes(query.trim().toLowerCase()),
      )
  const visible = list.slice((page - 1) * 4, page * 4)
  function clear() {
    setPage(1)
    setQuery('')
    setType('')
    setBus('')
    setDate('')
    toggle(false)
  }
  return (
    <Shell
      title="Incidents"
      tag={isDemo ? 'Demo Data' : undefined}
      action={
        <div className="row">
          {isDemo && (
            <button
              className="tiny"
              aria-pressed={empty}
              onClick={() => {
                toggle(!empty)
                setPage(1)
              }}
            >
              Toggle Empty State
            </button>
          )}
          <UserIcon />
        </div>
      }
    >
      <div className="panel filters grid c4 g16" onChange={() => setPage(1)}>
        <label className="search">
          <Search size={16} />
          <input
            aria-label="Search incidents"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search ID, driver, or bus..."
          />
        </label>
        <select
          value={type}
          aria-label="Filter by event type"
          onChange={(e) => setType(e.target.value)}
        >
          <option value="">All Event Types</option>
          {types.map((t) => (
            <option key={t}>{t}</option>
          ))}
        </select>
        <select value={bus} aria-label="Filter by bus" onChange={(e) => setBus(e.target.value)}>
          <option value="">All Buses</option>
          {Array.from(new Set(incidents.map((i) => i.bus))).map((b) => (
            <option key={b}>{b}</option>
          ))}
        </select>
        <input
          aria-label="Filter by date"
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
        />
      </div>
      <section className="panel flush">
        {visible.length ? (
          <>
            <IncidentRows items={visible} />
            <div className="between pagination">
              <small>
                Showing {visible.length} of {list.length} demonstration records
              </small>
              <SwitchPage count={Math.ceil(list.length / 4)} page={page} set={setPage} />
            </div>
          </>
        ) : (
          <div className="stack g12 center empty">
            <h2 className="heading">No incidents found</h2>
            <p>No records are available for this selection.</p>
            <button className="link" onClick={clear}>
              Reset filters
            </button>
          </div>
        )}
      </section>
    </Shell>
  )
}
export function IncidentDetails() {
  const { id } = useParams()
  const { incidents, driver, role, space } = useApp()
  const event = incidents.find((e) => e.id === id)
  if (!event) return <Missing />
  const { type, date, time, bus, trip } = event
  return (
    <Shell
      title={
        <Trail>
          <Back to="/incidents">Back to Incidents</Back>
          <span>/</span>
          <h1 className="mono">{id}</h1>
        </Trail>
      }
      action={
        role !== 'it' && (
          <Link className="btn" to={'/follow/' + id}>
            Open Operational Follow-Up
          </Link>
        )
      }
    >
      <div className="grid detailLayout">
        <div className="stack">
          <section className="panel stack g16">
            <h2 className="heading">Incident Overview</h2>
            <Facts
              items={[
                ['Event Type', type],
                [
                  'Date & Time',
                  <code>
                    {date} {time}
                  </code>,
                ],
                ['Onboard Alert Delivered', 'Audio-Visual Warning (Cabin Unit)'],
                ['Available Detection Info', 'Camera Unit CAM-' + bus.slice(-3) + '-A'],
              ]}
            />
          </section>
          <section className="panel stack g16">
            <h2 className="heading">Available Evidence</h2>
            <div className="evidence center stack g8">
              <Icon name="media" css="muted" />
              <h3 className="minor">Media Evidence Unavailable in Demo</h3>
              <p className="small">
                When onboard camera snapshots or clips are retained and synchronized, authorized
                personnel can inspect them here.
              </p>
            </div>
          </section>
        </div>
        <div className="stack">
          <section className="panel stack g8">
            <h2 className="heading">Driver Information</h2>
            <div>
              <div className="minor">{driver(event.driver)?.name}</div>
              <div className="mono muted">Driver ID: {event.driver}</div>
            </div>
            <Link className="link" to={'/drivers/' + event.driver}>
              View Driver Profile &amp; Records
            </Link>
          </section>
          <section className="panel stack g8">
            <h2 className="heading">Bus &amp; Related Trip Information</h2>
            <div className="mono muted">
              Bus: {bus}
              <br />
              Trip Identifier: {trip}
            </div>
            <Link className="link" to={'/trips/' + trip}>
              View Trip Details
            </Link>
          </section>
          {space.follow[event.id] && <Notes id={event.id} />}
        </div>
      </div>
    </Shell>
  )
}
function Notes({ id }: { id: string }) {
  const { space } = useApp()
  return (
    <section className="panel stack g12">
      <h2 className="heading">Follow-Up History</h2>
      {space.follow[id].map((note, i) => (
        <div className="divider" key={i}>
          <b>{note.action}</b>
          <p className="note">{note.text}</p>
          <small>
            {note.author} · {note.time}
          </small>
        </div>
      ))}
    </section>
  )
}
export function FollowUp() {
  const { id = '' } = useParams()
  const { incidents, driver, name, space, edit, say, role } = useApp()
  const item = incidents.find((e) => e.id === id)
  const [value, set] = useState('')
  if (!item) return <Missing />
  function save(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!value.trim()) return say('Enter a follow-up note first.')
    const action =
      ((e.nativeEvent as SubmitEvent).submitter as HTMLButtonElement)?.value ||
      'Request Additional Information'
    const entry = { text: value.trim(), time: prettyTime(), author: name, action }
    edit({ follow: { ...space.follow, [id]: [...(space.follow[id] || []), entry] } })
    set('')
    say('Follow-up saved in this workspace.')
  }
  return (
    <Shell title="Incident Follow-Up" tag={roles[role]} css="limited">
      <article className="panel stack g16">
        <div className="between">
          <div className="stack g4">
            <span className="mono brown">{item.id}</span>
            <h2 className="sub">
              {item.type} — {item.bus}
            </h2>
            <p>
              Driver: {driver(item.driver)?.name} · {item.date} {item.time.slice(0, 5)}
            </p>
          </div>
          <Link className="link" to={'/incidents/' + id}>
            Full Incident Record
          </Link>
        </div>
        <form className="stack" onSubmit={save}>
          <div className="field">
            <label htmlFor="notes">Operational Impact &amp; Follow-Up Notes</label>
            <textarea
              id="notes"
              required
              placeholder="Record operational response, schedule check, or driver communication notes..."
              value={value}
              onChange={(e) => set(e.target.value)}
            />
          </div>
          <div className="row g16 wrap">
            <button className="outline wide" value="Request Additional Information">
              Request Additional Information
            </button>
            {role === 'manager' ? (
              <button className="btn wide" value="Management decision">
                Record Decision
              </button>
            ) : (
              <button className="btn wide light" value="Escalate to Company Manager">
                Escalate to Company Manager
              </button>
            )}
          </div>
        </form>
      </article>
      {space.follow[id] && <Notes id={id} />}
    </Shell>
  )
}
