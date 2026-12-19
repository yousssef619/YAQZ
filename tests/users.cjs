const { chromium } = require('@playwright/test')
const assert = require('node:assert/strict')
const { pathToFileURL } = require('node:url')
const path = require('node:path')

async function run() {
  const base =
    process.argv[2] === 'offline'
      ? pathToFileURL(path.resolve('standalone.html')).href
      : await require('./server.cjs')()
  const browser = await chromium.launch({
    channel: process.env.YAQZ_BROWSER || (process.platform === 'win32' ? 'msedge' : undefined),
    headless: true,
  })
  const context = await browser.newContext({ viewport: { width: 1280, height: 860 } })
  context.setDefaultTimeout(6500)
  const errors = []
  context.on('page', (tab) => tab.on('pageerror', (e) => errors.push(e.message)))
  const admin = await context.newPage()
  const text = (tab, label) => tab.getByText(label, { exact: true }).first()
  const click = (label) => text(admin, label).click()
  const route = (tab, part) => tab.goto(base + '#/' + part)
  const fill = async (tab, fields) => {
    for (const [name, value] of Object.entries(fields)) await tab.locator('#' + name).fill(value)
  }
  const password = 'test-only-users-4321'
  const owner = 'admin@alpha.example'
  const manager = 'manager@alpha.example'
  const row = (email) => admin.getByRole('row').filter({ hasText: email })
  async function signIn(tab, email, pass, title) {
    await route(tab, 'login')
    await fill(tab, { email, password: pass })
    await tab.getByRole('checkbox').uncheck()
    await text(tab, 'Login').click()
    if (title) await text(tab, title).waitFor()
    else await tab.getByText(/Incorrect email or password/).waitFor()
  }
  async function register(company, email) {
    await route(admin, 'activate')
    await click('Valid')
    await click('Verify Code')
    await fill(admin, {
      company,
      companyEmail: 'info@' + email.split('@')[1],
      phone: '01234567890',
      address: 'Cairo',
      name: 'Company Owner',
      email,
      password,
      confirm: password,
    })
    await admin.getByRole('checkbox').check()
    await click('Create Company Account')
    await click('Go to Login')
    await signIn(admin, email, password, 'Company IT Admin Dashboard')
  }
  async function add(name, email, role) {
    await click('Add User')
    await fill(admin, { name, email, password, confirm: password })
    await admin.locator('#role').selectOption(role)
    await click('Create User')
    await row(email).waitFor()
  }
  try {
    await register('Alpha Transit', owner)
    await click('Manage Drivers')
    await click('Add Driver')
    await fill(admin, { name: 'Alpha Driver', code: 'ALPHA-01' })
    await click('Save Driver')
    await text(admin, 'Alpha Driver').waitFor()
    await admin.reload()
    await click('User Management')
    await row(owner).waitFor()
    assert.equal(await row(owner).locator('button,a').count(), 0)
    await click('Add User')
    assert.deepEqual(
      await admin.locator('#role option').evaluateAll((items) => items.map((o) => o.value)),
      ['manager', 'fleet', 'it', 'hardware'],
    )
    await fill(admin, {
      name: 'Mona Ismail',
      email: owner.toUpperCase(),
      password,
      confirm: password + 'x',
    })
    await click('Create User')
    await text(admin, 'Passwords do not match.').waitFor()
    await fill(admin, { confirm: password })
    await click('Create User')
    await admin.getByText(/email is already in use/).waitFor()
    await fill(admin, { email: manager })
    await click('Create User')
    await row(manager).waitFor()
    await add('Amr Salah', 'ops@alpha.example', 'fleet')
    await add('أحمد علي', 'it@alpha.example', 'it')
    await add('Nour Youssef', 'service@alpha.example', 'hardware')
    await admin.reload()
    await row(manager).waitFor()
    assert.equal(await admin.locator('tbody tr').count(), 5)
    assert.ok(!(await admin.evaluate((p) => localStorage.getItem('yaqz.v1').includes(p), password)))
    const editPath = await row(manager).getByText('Edit').getAttribute('href')
    if (process.env.SCREENSHOTS) {
      await admin.screenshot({ path: 'test-results/users.png' })
      await admin.setViewportSize({ width: 390, height: 840 })
      await admin.screenshot({ path: 'test-results/users-mobile.png', fullPage: true })
      await admin.setViewportSize({ width: 1280, height: 860 })
    }
    await admin.getByLabel('Filter by role').selectOption('manager')
    assert.equal(await admin.locator('tbody tr').count(), 1)
    await admin.getByLabel('Filter by role').selectOption('')
    await admin.getByLabel('Search users').fill('أحمد')
    assert.equal(await admin.locator('tbody tr').count(), 1)
    await admin.getByLabel('Search users').clear()
    console.log(
      'PASS owner protection, all four staff roles, filters, password checks and persistence',
    )
    const employee = await context.newPage()
    await signIn(employee, manager.toUpperCase(), password, 'Company Manager Dashboard')
    await employee.reload()
    await text(employee, 'Alpha Transit').waitFor()
    assert.equal(await employee.locator('.metric').nth(1).textContent(), '1')
    assert.equal(await employee.locator('[href="#/users"]').count(), 0)
    await route(employee, 'reports')
    await employee.getByLabel('Driver filter').waitFor()
    assert.deepEqual(
      await employee.getByLabel('Driver filter').locator('option').allTextContents(),
      ['All Drivers', 'Alpha Driver'],
    )
    await route(employee, 'users/new')
    await text(employee, 'Access denied').waitFor()
    await route(employee, 'profile')
    await text(employee, 'Mona Ismail').waitFor()
    await text(employee, manager).waitFor()
    await row(manager).getByText('Deactivate').click()
    await admin.getByRole('dialog').getByText('Confirm Deactivation').click()
    await admin.getByRole('dialog').waitFor({ state: 'hidden' })
    await text(employee, 'Sign in to YAQZ').waitFor()
    await signIn(employee, manager, password, null)
    await admin.getByLabel('Filter by status').selectOption('inactive')
    assert.equal(await admin.locator('tbody tr').count(), 1)
    await row(manager).getByText('Reactivate').click()
    await admin.getByLabel('Filter by status').selectOption('')
    await signIn(employee, manager, password, 'Company Manager Dashboard')
    await row(manager).getByText('Edit').click()
    await admin.locator('#role').selectOption('fleet')
    await click('Save Changes')
    await text(employee, 'Sign in to YAQZ').waitFor()
    await signIn(employee, manager, password, 'Fleet / Operations Manager Dashboard')
    await route(employee, 'reports')
    await text(employee, 'Access denied').waitFor()
    console.log(
      'PASS manager permissions, shared company drivers, deactivation, reactivation and live role changes',
    )
    const newPass = 'new-user-test-1234',
      updatedEmail = 'manager2@alpha.example'
    await row(manager).getByText('Edit').click()
    await admin.locator('#role').selectOption('manager')
    await fill(admin, {
      name: 'New Manager',
      email: updatedEmail,
      password: newPass,
      confirm: newPass,
    })
    await click('Save Changes')
    await row(updatedEmail).waitFor()
    await text(employee, 'Sign in to YAQZ').waitFor()
    await signIn(employee, manager, password, null)
    await signIn(employee, updatedEmail, password, null)
    await signIn(employee, updatedEmail, newPass, 'Company Manager Dashboard')
    await route(employee, 'settings')
    await fill(employee, { current: newPass, next: password })
    await text(employee, 'Save Settings').click()
    await text(employee, 'Password updated in this browser.').waitFor()
    await route(employee, 'dashboard')
    await text(employee, 'Sign Out').click()
    await signIn(employee, updatedEmail, password, 'Company Manager Dashboard')
    await signIn(employee, 'service@alpha.example', password, 'Onboard Hardware Monitoring')
    await text(employee, 'No devices have been linked to this company yet.').waitFor()
    await route(employee, 'devices/ALT-118-B')
    await text(employee, 'Record or page unavailable').waitFor()
    await signIn(employee, 'it@alpha.example', password, 'Company IT Admin Dashboard')
    await text(employee, 'Manage Users').click()
    await text(employee, 'أحمد علي').waitFor()
    assert.equal(
      await employee
        .getByRole('row')
        .filter({ hasText: 'it@alpha.example' })
        .locator('button')
        .count(),
      0,
    )
    await route(employee, 'users/primary/edit')
    await text(employee, 'Record or page unavailable').waitFor()
    console.log(
      'PASS IT password reset, self-service password change, hardware isolation and IT self-protection',
    )
    await click('Sign Out')
    await register('Beta Transit', 'admin@beta.example')
    await click('Manage Users')
    await row('admin@beta.example').waitFor()
    assert.equal(await admin.locator('tbody tr').count(), 1)
    await route(admin, editPath.split('#/')[1])
    await text(admin, 'Record or page unavailable').waitFor()
    await route(admin, 'drivers/ALPHA-01')
    await text(admin, 'Record or page unavailable').waitFor()
    await route(admin, 'users/new')
    await fill(admin, {
      name: 'Different User',
      email: updatedEmail.toUpperCase(),
      password,
      confirm: password,
    })
    await click('Create User')
    await admin.getByText(/email is already in use/).waitFor()
    await signIn(admin, owner, password, 'Company IT Admin Dashboard')
    await click('Manage Users')
    await row(updatedEmail).waitFor()
    assert.equal(await admin.locator('tbody tr').count(), 5)
    assert.deepEqual(errors, [])
    console.log(
      'PASS company separation, duplicate login rejection, original company and owner preserved',
    )
  } finally {
    await browser.close()
  }
}
run().catch((e) => {
  console.error(e)
  process.exitCode = 1
})
