import { useState, type FormEvent } from 'react'
import { Link, useParams } from 'react-router-dom'
import { FileText, CheckCircle2 } from 'lucide-react'
import { useApp } from './store'
import { Back, Facts, Icon, SwitchPage, Table, Tag } from './ui'
import { Missing, Shell, Trail } from './Layout'
import { prettyTime, types } from './fixtures'
const demoEnd = Date.parse('2026-11-25')
const age = (date: string) => (demoEnd - Date.parse(date)) / 86400000
const countText = (n: number) => n + ' Incident' + (n === 1 ? '' : 's')

export function Reports() {
  const { trips, incidents, driver, space, isDemo } = useApp()
  const [days, setDays] = useState(30)
  const [person, setPerson] = useState('')
  const [type, setType] = useState('')
  const range = trips.filter((t) => age(t.date) < days && (!person || person === t.driver))
  const events = incidents.filter(
    (e) => range.some((t) => t.id === e.trip) && (!type || e.type === type),
  )
  const issueIds = new Set(events.map((e) => e.trip))
  const rows = type ? range.filter((t) => issueIds.has(t.id)) : range
  const stats = [
    ['Total Trips (Demo)', rows.length, 'Completed', 'gray'],
    ['Pass Trips (No Issues)', rows.length - issueIds.size, 'Pass', 'green'],
    ['Trips with Incidents', issueIds.size, 'Reviewed', 'yellow'],
    ['Recorded Incidents (Demo)', events.length, 'Last ' + days + 'd', 'orange'],
  ]
  const weekCount = days === 7 ? 7 : days === 14 ? 2 : 4
  const counts = Array.from(
    { length: weekCount },
    (_, i) =>
      events.filter(
        (e) =>
          Math.min(weekCount - 1, Math.floor(age(e.date) / (days === 7 ? 1 : 7))) ===
          weekCount - i - 1,
      ).length,
  )
  const sample = rows.find((t) => issueIds.has(t.id)) || rows[0]
  return (
    <Shell title="Safety Reports" tag={isDemo ? 'Demo Data' : undefined} mist>
      <section className="panel filters grid c3 g16">
        <select aria-label="Date range" value={days} onChange={(e) => setDays(+e.target.value)}>
          {[30, 14, 7].map((n) => (
            <option key={n} value={n}>
              Last {n} Days{isDemo && ' (Demo)'}
            </option>
          ))}
        </select>
        <select
          aria-label="Driver filter"
          value={person}
          onChange={(e) => setPerson(e.target.value)}
        >
          <option value="">All Drivers</option>
          {space.drivers.map((d) => (
            <option key={d.id} value={d.id}>
              {d.name}
            </option>
          ))}
        </select>
        <select
          aria-label="Event type filter"
          value={type}
          onChange={(e) => setType(e.target.value)}
        >
          <option value="">All Behavior Types</option>
          {types.map((label) => (
            <option key={label}>{label}</option>
          ))}
        </select>
      </section>
      {!rows.length ? (
        <div className="panel center stack g8">
          <h2 className="heading">No report available</h2>
          <p>No trips match these filters for this period.</p>
          <button
            className="link"
            onClick={() => {
              setDays(30)
              setPerson('')
              setType('')
            }}
          >
            Reset filters
          </button>
        </div>
      ) : (
        <>
          <div className="grid c4 g16 summary">
            {stats.map(([label, value, badge, color]) => (
              <section className="panel stack g4" key={label}>
                <span className="label muted">{label}</span>
                <div className="between">
                  <b className="metric">{value}</b>
                  <Tag tone={String(color)}>{badge}</Tag>
                </div>
              </section>
            ))}
          </div>
          <div className="grid c2">
            <section className="panel stack g16">
              <h2 className="heading">Incidents Over Time (Demo)</h2>
              <div className="bars">
                {counts.map((n, i) => (
                  <div key={i} title={countText(n)}>
                    <span>{n}</span>
                    <i style={{ height: (n / Math.max(...counts, 1)) * 122 }} />
                    <span>
                      {days === 7 ? 'D' : 'W'}
                      {i + 1}
                    </span>
                  </div>
                ))}
              </div>
            </section>
            <section className="panel stack g16">
              <h2 className="heading">Incidents by Behavior Type (Demo)</h2>
              <div className="stack g8">
                {types.map((kind, i) => {
                  const n = events.filter((e) => e.type === kind).length
                  return (
                    <div className="stack g4" key={kind}>
                      <div className="between small">
                        {kind}
                        <span>{n}</span>
                      </div>
                      <div className="track">
                        <div
                          style={{
                            width: (n / Math.max(events.length, 1)) * 100 + '%',
                            background: ['var(--action)', 'var(--ink)', '#202938', '#697386'][i],
                          }}
                        />
                      </div>
                    </div>
                  )
                })}
              </div>
            </section>
          </div>
          <section className="panel stack g16">
            <div className="between">
              <h2 className="heading">Driver-Associated Trip &amp; Incident Summary (Demo)</h2>
              <Link className="btn compact" to={'/report/' + sample.id}>
                <FileText size={18} />
                Open Full Trip Report
              </Link>
            </div>
            <Table
              columns={['Driver', 'Completed Trips', 'Recorded Incidents', 'Actions']}
              css="summaryTable"
            >
              {Array.from(new Set(rows.map((t) => t.driver)))
                .sort(
                  (a, b) =>
                    space.drivers.findIndex((d) => d.id === a) -
                    space.drivers.findIndex((d) => d.id === b),
                )
                .map((id) => {
                  const associated = rows.filter((t) => t.driver === id),
                    n = events.filter((e) => e.driver === id).length
                  const target = associated.find((t) => issueIds.has(t.id)) || associated[0]
                  return (
                    <tr key={id}>
                      <td>{driver(id)?.name}</td>
                      <td>
                        <code>{associated.length} Trips</code>
                      </td>
                      <td>
                        <code>{n || '0 (Pass)'}</code>
                      </td>
                      <td>
                        <div className="tableActions">
                          <Link className="link" to={'/report/' + target.id}>
                            Trip Report
                          </Link>
                          <Link className="label muted" to={'/drivers/' + id}>
                            View Driver
                          </Link>
                        </div>
                      </td>
                    </tr>
                  )
                })}
            </Table>
          </section>
        </>
      )}
    </Shell>
  )
}
export function Trips() {
  const { trips, incidents, driver, isDemo } = useApp()
  const [page, setPage] = useState(1)
  const [query, setQuery] = useState('')
  const filtered = trips.filter((t) =>
    [driver(t.driver)?.name, t.id, t.driver, t.bus, t.date]
      .join(' ')
      .toLowerCase()
      .includes(query.trim().toLowerCase()),
  )
  return (
    <Shell title="Trip Information" tag={isDemo ? 'Demo Data' : undefined} mist>
      <section className="panel flush">
        {filtered.length ? (
          <Table
            columns={[
              'Trip Identifier',
              'Driver',
              'Bus',
              'Trip Date',
              'Associated Incidents',
              'Action',
            ]}
          >
            {filtered.slice((page - 1) * 3, page * 3).map((t) => {
              const n = incidents.filter((e) => e.trip === t.id).length
              return (
                <tr key={t.id}>
                  <td>
                    <code>{t.id}</code>
                  </td>
                  <td>
                    <Link to={'/drivers/' + t.driver}>{driver(t.driver)?.name}</Link>
                  </td>
                  <td>
                    <code className="muted">{t.bus}</code>
                  </td>
                  <td>
                    <code className="muted">{t.date}</code>
                  </td>
                  <td>
                    <code className={n ? 'brown' : 'positive'}>
                      {n ? countText(n) : 'Pass (No Issues)'}
                    </code>
                  </td>
                  <td>
                    <div className="tableActions">
                      <Link className="textLink" to={'/report/' + t.id}>
                        Full Report
                      </Link>
                      <Link className="muted" to={'/trips/' + t.id}>
                        View Trip
                      </Link>
                    </div>
                  </td>
                </tr>
              )
            })}
          </Table>
        ) : (
          <p className="empty">No trips available for this selection.</p>
        )}
      </section>
      <div className="between tripTools">
        <input
          aria-label="Search trips"
          type="search"
          placeholder="Search trip, driver, bus, or date..."
          value={query}
          onChange={(e) => {
            setQuery(e.target.value)
            setPage(1)
          }}
        />
        <SwitchPage page={page} count={Math.ceil(filtered.length / 3)} set={setPage} />
      </div>
    </Shell>
  )
}
function useTrip() {
  const { id } = useParams()
  const { trips, incidents, driver } = useApp()
  const trip = trips.find((t) => t.id === id)
  const events = incidents.filter((e) => e.trip === id).reverse()
  const person = trip && driver(trip.driver)
  return { trip, events, person }
}
export function TripDetails() {
  const { trip, events, person } = useTrip()
  if (!trip || !person) return <Missing />
  return (
    <Shell
      plain
      title={
        <Trail>
          <Back to="/trips">Back to Trips</Back>
          <span>/</span>
          <h1 className="mono">{trip.id}</h1>
        </Trail>
      }
      action={<Tag />}
      css="limited"
    >
      <section className="panel">
        <Facts
          cols={3}
          items={[
            [
              'Driver',
              <Link className="minor" to={'/drivers/' + person.id}>
                {person.name}
              </Link>,
            ],
            ['Bus', <code>{trip.bus}</code>],
            ['Trip Date', <code>{trip.date}</code>],
          ]}
        />
      </section>
      <section className="panel stack g16">
        <div className="between">
          <h2 className="heading">Chronological Incident Timeline</h2>
          <Link className="link" to={'/report/' + trip.id}>
            Full Report
          </Link>
        </div>
        {events.length ? (
          events.map((e) => (
            <div className="between timeline" key={e.id}>
              <div>
                <div className="mono brown">{e.time}</div>
                <div className="minor">
                  {e.id} — {e.type}
                </div>
                <small>Audio-visual onboard alert delivered to driver.</small>
              </div>
              <Link to={'/incidents/' + e.id} className="link">
                View Incident
              </Link>
            </div>
          ))
        ) : (
          <p>Pass (No Issues)</p>
        )}
      </section>
    </Shell>
  )
}
export function FullReport() {
  const { trip, events, person } = useTrip()
  const { space, edit, say, name, role } = useApp()
  const [value, setValue] = useState('')
  if (!trip || !person) return <Missing />
  const id = trip.id
  const notes = space.notes[id] || []
  const seed =
    id === 'TRP-2026-881'
      ? [
          {
            author: 'Safety Supervisor',
            time: '2026-11-25 10:50',
            text: 'Driver responded to the onboard alert within 3 seconds. Scheduled brief rest-compliance check before next shift.',
          },
        ]
      : []
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!value.trim()) return say('Enter a comment first.')
    edit({
      notes: {
        ...space.notes,
        [id]: [...notes, { author: name, text: value.trim(), time: prettyTime() }],
      },
    })
    setValue('')
    say('Comment saved.')
  }
  const n = events.length
  return (
    <Shell
      mist
      title={
        <Trail>
          <Back to={role === 'fleet' ? '/trips' : '/reports'}>
            {role === 'fleet' ? 'Trips' : 'Safety Reports'}
          </Back>
          <span>/</span>
          <h1 className="heading">Full Trip Safety Report</h1>
        </Trail>
      }
      tag="Demo Data"
    >
      <section className={'panel between reportBanner ' + (n ? 'yellow' : 'green')}>
        <div className="row g16">
          {n ? <Icon name="alert" /> : <CheckCircle2 />}
          <div className="stack g4">
            <div className="row wrap">
              <h2 className="heading">{n ? 'Issues Recorded During Trip' : 'Pass (No Issues)'}</h2>
              <Tag tone="white">{countText(n)}</Tag>
            </div>
            <div>
              {n === 1
                ? 'One driver behavior incident was detected and alerted onboard during this trip.'
                : n
                  ? n + ' driver behavior incidents were detected during this trip.'
                  : 'No incidents were recorded during this trip.'}
            </div>
          </div>
        </div>
        <code>Report #{id.replace('TRP', 'RPT')}</code>
      </section>
      <section className="panel stack g16">
        <h2 className="heading">Trip &amp; Driver Details</h2>
        <Facts
          cols={3}
          items={[
            [
              'Driver Name',
              <Link className="minor" to={'/driver-account/' + person.id}>
                {person.name}
              </Link>,
            ],
            [
              'Trip Identifier',
              <Link to={'/trips/' + id}>
                <code>{id}</code>
              </Link>,
            ],
            ['Bus Unit', <code>{trip.bus}</code>],
            ['Route', 'Cairo Central Terminal to Alexandria Station'],
            [
              'Trip Date & Time',
              <code>
                {trip.date} · {trip.start} – {trip.end}
              </code>,
            ],
            ['Duration & Hardware', <code>3h 15m · CAM-{trip.bus.slice(-3)}-A (Online)</code>],
          ]}
        />
      </section>
      <div className="grid c2">
        <section className="panel stack g16">
          <h2 className="heading">Issues Occurred During Trip</h2>
          {events.map((e) => (
            <div className="inset stack g8" key={e.id}>
              <div className="between wrap">
                <span className="mono brown">
                  {e.time} · {e.id}
                </span>
                <Tag tone="red">{e.type}</Tag>
              </div>
              <div>
                {e.id === 'INC-2026-0412'
                  ? 'Extended eye-closure pattern detected by cab camera unit. Onboard audio-visual alert sounded immediately and driver resumed normal posture.'
                  : e.type +
                    ' was recorded by the onboard monitoring unit. An audio-visual warning was delivered to the driver.'}
              </div>
              <Link className="link" to={'/incidents/' + e.id}>
                Inspect Incident Record
              </Link>
            </div>
          ))}
          {!n && <p>No recorded incidents.</p>}
        </section>
        <section className="panel stack g16">
          <h2 className="heading">Comments &amp; Follow-Up Notes</h2>
          {[...seed, ...notes, ...events.flatMap((e) => space.follow[e.id] || [])].map(
            (note, i) => (
              <div className="inset stack g4" key={i}>
                <div className="between label wrap">
                  {note.author}
                  <span className="muted">{note.time}</span>
                </div>
                <p className="small note">{note.text}</p>
              </div>
            ),
          )}
          <form className="field g8" onSubmit={submit}>
            <label htmlFor="comment">Add Comment</label>
            <div className="row">
              <input
                id="comment"
                required
                value={value}
                onChange={(e) => setValue(e.target.value)}
                placeholder="Add a note for manager, IT, or driver..."
              />
              <button className="btn saveNote">Save Note</button>
            </div>
          </form>
        </section>
      </div>
      <section className="panel stack g16">
        <div className="between">
          <div className="stack g4">
            <h2 className="heading">Automatic Post-Trip Distribution</h2>
            <small>
              This full report is automatically dispatched immediately after every completed trip.
            </small>
          </div>
          <Tag tone="green">Auto-Sent After Trip</Tag>
        </div>
        <div className="grid c3 g16">
          {[
            ['manager', 'Company Manager', 'Portal Report & Email'],
            ['it', 'IT Administrator', 'System Log & Hardware Audit'],
            ['driver', 'Driver (' + person.name + ')', 'Post-Trip Summary Alert'],
          ].map(([icon, title, channel]) => (
            <div className="inset dispatch row" key={icon}>
              <Icon name={icon} css="muted" />
              <div className="stack g4">
                <span className="minor">{title}</span>
                <small>{channel}</small>
              </div>
              <Tag tone="green">Sent</Tag>
            </div>
          ))}
        </div>
      </section>
    </Shell>
  )
}
