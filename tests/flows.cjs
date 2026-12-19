const { chromium } = require('@playwright/test')
const assert = require('node:assert/strict')
const path = require('node:path')
const { pathToFileURL } = require('node:url')
async function run() {
  const browser = await chromium.launch({
    channel: process.env.YAQZ_BROWSER || (process.platform === 'win32' ? 'msedge' : undefined),
    headless: true,
  })
  const url =
    process.argv[2] === 'offline'
      ? pathToFileURL(path.resolve('standalone.html')).href
      : await require('./server.cjs')()
  const p = await browser.newPage({ viewport: { width: 1280, height: 900 } })
  const errors = []
  p.on('pageerror', (e) => errors.push(e.message))
  p.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text().slice(0, 250))
  })
  p.setDefaultTimeout(5500)
  let step = ''
  const find = (text) => p.getByText(text, { exact: true }).first()
  const click = async (text) => {
    step = 'Click ' + text
    await find(text).click()
  }
  const check = async (text) => {
    step = 'Verify ' + text
    await find(text).waitFor({ state: 'visible' })
  }
  const fill = async (id, value) => {
    step = 'Fill ' + id
    await p.locator('#' + id).fill(value)
  }
  const go = async (route) => {
    step = route
    await p.goto(url + '#/' + route)
  }
  const role = async (title) => {
    await go('login')
    await click(title)
  }
  try {
    await p.goto(url)
    await click('Features')
    await check('Hardware Monitoring (Where Applicable)')
    const bg = await p.locator('main').evaluate((n) => getComputedStyle(n).backgroundImage.length)
    assert(bg > 15, 'Missing Features background')
    await click('How It Works')
    await click('Step Through Flow')
    await check('Stage 2 of 5 — AI Processing')
    await click('Onboard Warning')
    await check('Stage 4 of 5 — Driver Alert')
    await click('FAQ')
    await click('How are drivers alerted?')
    await check(
      'Provides timely audible and/or visual warnings inside the bus cabin via the onboard alerting device.',
    )
    await click('Get Started')
    await fill('company', 'ABC')
    await fill('name', 'Test')
    await fill('email', 'test@example.org')
    await click('Submit Inquiry')
    await p.getByLabel('Inquiry draft').waitFor()
    console.log('PASS public navigation, fonts and background, FAQ, pipeline, inquiry draft')
    await click('Activate Code')
    await click('Expired')
    await check('This code has expired. Contact support for a new code.')
    await click('Valid')
    await click('Verify Code')
    await check('Complete Company Setup')
    for (let [k, v] of Object.entries({
      company: 'Test Bus',
      companyEmail: 'test@example.org',
      phone: '01234567890',
      address: 'Minia',
      name: 'Fleet Admin',
      email: 'admin@example.org',
      password: 'test-demo-9821',
      confirm: 'test-demo-9821',
    }))
      await fill(k, v)
    await p.getByRole('checkbox').check()
    await click('Create Company Account')
    await click('Go to Login')
    await fill('password', 'test-demo-9821')
    await click('Login')
    await check('Company IT Admin Dashboard')
    await click('Manage Drivers')
    await check('No drivers yet. Add a driver to get started.')
    await click('Account Settings')
    await fill('current', 'test-demo-9821')
    await fill('next', 'another-test-secret')
    await click('Save Settings')
    await check('Password updated in this browser.')
    await click('Back to Dashboard')
    await click('Sign Out')
    await fill('email', 'admin@example.org')
    await fill('password', 'another-test-secret')
    await click('Login')
    await check('Test Bus')
    console.log(
      'PASS activation, registration, isolated workspace, password change, sign out and sign in',
    )
    await role('Company IT Administrator')
    await click('Drivers')
    await click('Add Driver')
    await fill('name', 'Test Record')
    await fill('code', 'drv-1042')
    await click('Save Driver')
    await p.getByRole('alert').waitFor()
    await fill('code', 'DRV-1055')
    await click('Save Driver')
    await check('Test Record')
    await click('Edit')
    await fill('name', 'Edited Record')
    await click('Save Changes')
    await check('Edited Record')
    await click('Deactivate')
    await click('Confirm Deactivation')
    await p.reload()
    await check('Edited Record')
    await click('Activate')
    await click('Karim Mansour')
    await click('Karim Mansour')
    await check('Assigned Bus Unit')
    console.log('PASS duplicate prevention, add/edit, deactivate, persistence, restore, profiles')
    await role('Fleet / Operations Manager')
    await click('Incidents')
    await click('Toggle Empty State')
    await check('No incidents found')
    await click('Reset filters')
    await click('Next')
    await click('Previous')
    await p.getByLabel('Filter by event type').selectOption('Driver Drowsiness')
    await p.getByLabel('Filter by bus').selectOption('BUS-EG-402')
    await p.getByLabel('Filter by date').fill('2026-11-25')
    assert.equal(await p.locator('tbody tr').count(), 1)
    await click('View Details')
    await click('Open Operational Follow-Up')
    await fill('notes', 'Test escalation')
    await click('Escalate to Company Manager')
    await check('Test escalation')
    await role('Transportation Company Manager')
    await check('Escalated Incidents')
    await go('drivers')
    await check('Access denied')
    await click('Back to Dashboard')
    await click('Safety Reports')
    await p.getByLabel('Driver filter').selectOption('DRV-1042')
    await p.getByLabel('Event type filter').selectOption('Driver Drowsiness')
    await click('Open Full Trip Report')
    await check('Test escalation')
    await fill('comment', 'Comment A')
    await click('Save Note')
    await p.reload()
    await check('Comment A')
    await click('Inspect Incident Record')
    await click('View Trip Details')
    await check('Chronological Incident Timeline')
    await click('Back to Trips')
    await click('Full Report')
    await check('No incidents were recorded during this trip.')
    console.log(
      'PASS incident filtering and details, follow-up, manager escalation, permissions, reports, trips and notes',
    )
    await role('YAQZ System Administrator')
    await click('Inspect Technical Status')
    await check('Unavailable')
    await click('Maintenance / Updates')
    await click('Simulate Error & Recovery')
    await click('Retry Update')
    await check('Demo release v2.4.1 installed and verified.')
    await role('Maintenance / Technical Support')
    await p.getByText('Inspect', { exact: true }).nth(1).click()
    await click('Start Maintenance Workflow')
    for (const item of await p.getByRole('checkbox').all()) await item.check()
    await fill('outcome', 'Test complete')
    await click('Record Maintenance Outcome')
    await check('Test complete')
    await check('Operational')
    console.log('PASS system status, maintenance error recovery and hardware outcome')
    await p.setViewportSize({ width: 390, height: 844 })
    await go('')
    await p.getByLabel('Open menu').click()
    await click('About Us')
    await check('Our Story')
    await click('Login')
    await click('Transportation Company Manager')
    await p.getByLabel('Menu', { exact: true }).click()
    await click('Incidents')
    await check('Toggle Empty State')
    console.log('PASS mobile menu and portal drawer')
    assert.deepEqual(errors, [])
    console.log('PASS no runtime errors')
  } catch (e) {
    console.error(step, e.message.slice(0, 650), errors)
    await p.screenshot({ path: 'fail.png' })
    process.exitCode = 1
  } finally {
    await browser.close()
  }
}
run()
