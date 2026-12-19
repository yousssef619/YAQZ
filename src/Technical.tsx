import { useState, type FormEvent } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { Back, Facts, Status, Table, Tag } from './ui'
import { Shell, Trail, Missing } from './Layout'
import { useApp } from './store'
import { devices, prettyTime } from './fixtures'
const tones: Record<string, string> = {
  Operational: 'green',
  Warning: 'yellow',
  Unavailable: 'red',
  Unknown: 'gray',
}
function Indicator({ state, detail = false }: { state: string; detail?: boolean }) {
  return (
    <Tag tone={tones[state]}>
      <span className="row g4">
        <i className="dot" />
        {state}
        {detail && state === 'Warning' ? ' (Power Drop)' : ''}
      </span>
    </Tag>
  )
}
export function System() {
  const { updated } = useApp()
  return (
    <Shell
      title="System Administration Dashboard"
      tag="Demo Data"
      action={
        <Link className="btn compact dark" to="/status">
          Inspect Technical Status
        </Link>
      }
    >
      <div className="grid c3">
        <section className="panel stack g4">
          <span className="label muted">System Availability</span>
          <h2 className="sub row">
            <i className="dot ok" />
            Operational
          </h2>
          <small>Core portal &amp; ingestion services available</small>
        </section>
        <section className="panel stack g4">
          <span className="label muted">Technical Indicators</span>
          <h2 className="sub row">
            <i className="dot warn" />1 Warning
          </h2>
          <small>Sync queue latency notice (Demo)</small>
        </section>
        <section className="panel stack g4">
          <span className="label muted">Pending Updates</span>
          <h2 className="sub">{updated ? 'Up to Date' : '1 Release Available'}</h2>
          <Link className="link" to="/updates">
            Open Maintenance Console
          </Link>
        </section>
      </div>
      <section className="panel stack g16">
        <h2 className="heading">Relevant Technical Issues (Demo)</h2>
        <div className="between">
          <div>
            <h3 className="minor">Delayed Synchronization Queue</h3>
            <small>Reported when buses re-enter cellular coverage after offline segments.</small>
          </div>
          <Indicator state="Warning" />
        </div>
        <div className="between divider">
          <div>
            <h3 className="minor">Authentication &amp; Access Code Service</h3>
            <small>Responding normally across company onboarding flows.</small>
          </div>
          <Indicator state="Operational" />
        </div>
      </section>
    </Shell>
  )
}
export function SystemStatus() {
  const items = [
    [
      'Company Portal & Role Access Service',
      'Authentication, role isolation, and record queries',
      'Operational',
    ],
    [
      'Incident Synchronization Pipeline',
      'Processing delayed batches from intermittent bus connectivity',
      'Warning',
    ],
    [
      'External Fleet Integration (Optional)',
      'Optional external connector is currently unreachable',
      'Unavailable',
    ],
    ['Auxiliary Sensor Telemetry', 'Status not yet reported for optional sensor scope', 'Unknown'],
  ]
  return (
    <Shell title="System Technical Status" tag="Demo Indicators" css="g16">
      {items.map(([title, detail, state]) => (
        <section className="panel between" key={title}>
          <div>
            <h2 className="minor">{title}</h2>
            <small>{detail}</small>
          </div>
          <Indicator state={state} />
        </section>
      ))}
    </Shell>
  )
}
export function Updates() {
  const { updated, markUpdated } = useApp()
  const [failed, toggle] = useState(false)
  const [busy, wait] = useState(false)
  function apply() {
    wait(true)
    setTimeout(() => {
      markUpdated()
      wait(false)
      toggle(false)
    }, 800)
  }
  return (
    <Shell title="System Maintenance & Updates" tag="YAQZ SysAdmin" css="limited">
      <section className="panel pad32 stack">
        <div className="between">
          <div className="stack g8">
            <span className="label brown">Release v2.4.1 (Demo)</span>
            <h2 className="sub">Detection Sync &amp; Security Maintenance</h2>
            <p>Applies queued stability patches without exposing sensitive configuration values.</p>
          </div>
          <button
            className="btn wide light"
            disabled={busy || (updated && !failed)}
            onClick={apply}
          >
            {busy ? 'Verifying…' : failed ? 'Retry Update' : updated ? 'Installed' : 'Apply Update'}
          </button>
        </div>
        {failed ? (
          <Status error>
            Simulated verification failed. The previous state was restored. Retry the update to
            recover.
          </Status>
        ) : (
          updated && <Status>Demo release v2.4.1 installed and verified.</Status>
        )}
        <div>
          <button className="tiny" disabled={busy} onClick={() => toggle(!failed)}>
            {failed ? 'Cancel simulation' : 'Simulate Error & Recovery'}
          </button>
        </div>
      </section>
    </Shell>
  )
}
function useDevices() {
  const { repairs, isDemo } = useApp()
  return (isDemo ? devices : []).map((d) => {
    const repair = repairs[d.id]
    return {
      ...d,
      repair,
      state:
        repair?.outcome === 'Verified'
          ? 'Operational'
          : repair?.outcome === 'Unresolved'
            ? 'Unavailable'
            : d.state,
    }
  })
}
export function Hardware() {
  const list = useDevices()
  return (
    <Shell title="Onboard Hardware Monitoring" action={list.length ? <Tag /> : undefined}>
      <section className="panel flush">
        {list.length ? (
          <Table columns={['Device ID', 'Device Type', 'Associated Bus', 'Status', 'Action']}>
            {list.map((d) => (
              <tr key={d.id}>
                <td>
                  <code>{d.id}</code>
                </td>
                <td>{d.type}</td>
                <td>
                  <code className="muted">{d.bus}</code>
                </td>
                <td>
                  <Indicator state={d.state} detail />
                </td>
                <td>
                  <Link className="textLink" to={'/devices/' + d.id}>
                    Inspect
                  </Link>
                </td>
              </tr>
            ))}
          </Table>
        ) : (
          <p className="empty">No devices have been linked to this company yet.</p>
        )}
      </section>
    </Shell>
  )
}
export function Device() {
  const { id } = useParams()
  const d = useDevices().find((item) => item.id === id)
  if (!d) return <Missing />
  return (
    <Shell
      plain
      title={
        <Trail>
          <Back to="/hardware">Back to Hardware Monitoring</Back>
          <span>/</span>
          <h1 className="mono">{d.id}</h1>
        </Trail>
      }
      action={
        <Link className="btn light" to={'/maintenance/' + id}>
          Start Maintenance Workflow
        </Link>
      }
      css="limited"
    >
      <section className="panel pad32">
        <Facts
          items={[
            ['Device Identifier', <code>{id}</code>],
            ['Device Type', <span className="minor">{d.type}</span>],
            ['Associated Bus', <code>{d.bus}</code>],
            ['Operational Status', <Indicator state={d.state} />],
          ]}
        />
      </section>
      <section className="panel pad32 stack g8">
        <h2 className="heading">Reported Faults &amp; Diagnostic Information (Demo)</h2>
        <p>
          {d.repair?.outcome === 'Verified' ? 'Previous diagnostic record: ' : ''}
          {d.info}
        </p>
        {d.repair && (
          <div className="divider">
            <h3 className="minor">Maintenance outcome · {d.repair.outcome}</h3>
            <p className="note">{d.repair.notes}</p>
            <small>{d.repair.date}</small>
          </div>
        )}
      </section>
    </Shell>
  )
}
const checklist = [
  ['Inspect Onboard Hardware', 'Check camera mounting, vibration bracket, and cabin alert unit.'],
  [
    'Identify Physical, Electrical, or Connectivity Fault',
    'Confirm power harness, fuse, or cellular antenna fault.',
  ],
  ['Perform Corrective Action', 'Reseat connector, replace damaged cable, or swap unit onboard.'],
  [
    'Verify Repaired or Replaced Device',
    'Confirm status LED and test alert trigger inside the bus.',
  ],
]
export function Maintenance() {
  const { id = '' } = useParams()
  const { recordRepair, say } = useApp()
  const go = useNavigate()
  const d = useDevices().find((item) => item.id === id)
  const [checks, set] = useState(
    d?.repair?.checks || [id === 'ALT-118-B', id === 'ALT-118-B', false, false],
  )
  const [notes, change] = useState(d?.repair?.notes || '')
  if (!d) return <Missing />
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!notes.trim()) return say('Add maintenance outcome notes.')
    const outcome = checks.every(Boolean) ? 'Verified' : 'Unresolved'
    recordRepair(id, { checks, notes: notes.trim(), date: prettyTime(), outcome })
    say('Maintenance outcome recorded · ' + outcome)
    go('/devices/' + id)
  }
  return (
    <Shell
      plain
      title={<Back to="/hardware">Back to Hardware Monitoring</Back>}
      action={
        <code>
          {id} · {d.bus}
        </code>
      }
    >
      <article className="panel round pad32 stack maintenance">
        <div>
          <h1 className="medium">Onboard Hardware Maintenance Workflow</h1>
          <p>
            Physical inspection and verification checklist (remote hardware repair is not
            supported).
          </p>
        </div>
        <form className="stack g16" onSubmit={submit}>
          {checklist.map(([label, hint], i) => (
            <label key={label} className="row inset">
              <input
                type="checkbox"
                checked={checks[i]}
                onChange={(e) => {
                  const value = e.target.checked
                  set(checks.map((x, j) => (j === i ? value : x)))
                }}
              />
              <span className="stack g4">
                <span className="minor">
                  {i + 1}. {label}
                </span>
                <small>{hint}</small>
              </span>
            </label>
          ))}
          <div className="field">
            <label htmlFor="outcome">5. Maintenance Outcome Notes</label>
            <textarea
              id="outcome"
              required
              placeholder="Document corrective action and verification result..."
              value={notes}
              onChange={(e) => change(e.target.value)}
            />
          </div>
          <div className="row g16 wrap">
            <button className="btn light wide">Record Maintenance Outcome</button>
            {notes && (
              <small>
                {checks.every(Boolean)
                  ? 'Verified in demo'
                  : 'Incomplete checklist · Record as unresolved'}
              </small>
            )}
          </div>
        </form>
      </article>
    </Shell>
  )
}
