const { chromium } = require('@playwright/test')

const views = [
  '',
  'about',
  'how-it-works',
  'features',
  'contact',
  'faq',
  'privacy',
  'terms',
  'activate',
  'register',
  'success',
  'login',
  'dashboard',
  'incidents',
  'incidents/INC-2026-0412',
  'drivers',
  'drivers/new',
  'drivers/DRV-1042/edit',
  'drivers/DRV-1042',
  'reports',
  'trips',
  'trips/TRP-2026-881',
  'follow/INC-2026-0412',
  'profile',
  'settings',
  'system',
  'status',
  'updates',
  'hardware',
  'devices/ALT-118-B',
  'maintenance/ALT-118-B',
  'report/TRP-2026-881',
  'driver-account/DRV-1042',
  'users',
  'users/new',
]
async function run() {
  const url = await require('./server.cjs')()
  const browser = await chromium.launch({
    channel: process.env.YAQZ_BROWSER || (process.platform === 'win32' ? 'msedge' : undefined),
    headless: true,
  })
  try {
    const page = await browser.newPage({ viewport: { width: 1280, height: 1024 } })
    page.setDefaultTimeout(4000)
    page.on('pageerror', (err) => console.log('ERROR', err.message))
    page.on('console', (msg) => {
      if (['error', 'warning'].includes(msg.type()))
        console.log(msg.type(), msg.text().slice(0, 160))
    })
    await page.goto(url)
    let total = 0
    const problems = []
    const selected = process.argv.slice(2).map(Number)
    for (let width of [1280, 390, 768, 320, 1152]) {
      await page.setViewportSize({ width, height: width === 1280 ? 1024 : 820 })
      for (let [i, route] of views.entries()) {
        const n = i + 1
        if (selected.length && !selected.includes(n)) continue
        const role =
          n > 28 && n < 32
            ? 'hardware'
            : n > 25 && n < 29
              ? 'system'
              : n === 23
                ? 'fleet'
                : (n >= 16 && n <= 19) || route.startsWith('users')
                  ? 'it'
                  : 'manager'
        await page.evaluate((role) => {
          localStorage.setItem('yaqz.user.v1', JSON.stringify({ role }))
          sessionStorage.setItem('yaqz.verified', 'yes')
        }, role)
        if (
          n === 1 ||
          n === 13 ||
          n === 16 ||
          n === 20 ||
          n === 23 ||
          n === 24 ||
          n === 26 ||
          n === 29 ||
          n === 32 ||
          n === 34 ||
          selected.length
        )
          await page.reload()
        await page.goto(url + '#/' + route)
        await page.waitForFunction(
          (r) => document.querySelector('main') && location.hash === '#/' + r,
          route,
        )
        await page.waitForFunction(() => Array.from(document.images).every((img) => img.complete))
        await page.evaluate(async () => {
          await document.fonts.ready
          await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))
        })
        const info = await page.evaluate(() => ({
          title: document.querySelector('h1')?.textContent,
          height: document.documentElement.scrollHeight,
          over: document.documentElement.scrollWidth - innerWidth,
          fail: [...document.images].filter((k) => !k.naturalWidth).length,
          subOver: [
            ...document.querySelectorAll(
              'main div,main section,main article,header,main p,main h2,main a, main h3, main button, main span',
            ),
          ]
            .filter(
              (k) =>
                k.clientWidth > 0 &&
                k.scrollWidth > k.clientWidth + 4 &&
                !k.classList.contains('tableWrap'),
            )
            .map(
              (k) =>
                k.className +
                ' ' +
                k.textContent.slice(0, 16) +
                ' ' +
                (k.scrollWidth - k.clientWidth),
            )
            .slice(-4),
          table: [...document.querySelectorAll('.tableWrap')].map(
            (t) => t.scrollWidth - t.clientWidth,
          ),
        }))
        total++
        if (
          info.over ||
          info.fail ||
          info.subOver.length ||
          !info.title ||
          info.title.includes('denied') ||
          info.title.includes('unavailable')
        )
          problems.push({ width, n, info })
        if (process.env.SCREENSHOTS && (width === 1280 || width === 390))
          await page.screenshot({
            path: 'test-results/test-' + width + '-' + n + '.png',
            fullPage: true,
          })
      }
    }
    if (problems.length) throw Error(JSON.stringify(problems))
    console.log('PASS ' + total + ' layout checks including images, titles and overflow')
  } finally {
    await browser.close()
  }
}
run().catch((e) => {
  console.error(e)
  process.exitCode = 1
})
