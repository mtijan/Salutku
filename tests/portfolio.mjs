import { spawn } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import path from 'node:path'
import fs from 'node:fs'
import { chromium } from 'file:///D:/Self%20Project/Salut-Cek-Pembayaran%20-%20Sisitem%20Informasi%20Akademik/Frontend-Admin/node_modules/playwright/index.mjs'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const evidenceDir = path.join(root, 'evidence', 'browser')
fs.mkdirSync(evidenceDir, { recursive: true })

const PORT = 4177
const BASE = `http://127.0.0.1:${PORT}`

function startPreview() {
  return new Promise((resolve, reject) => {
    const proc = spawn(
      process.execPath,
      [path.join(root, 'node_modules', 'vite', 'bin', 'vite.js'), 'preview', '--host', '127.0.0.1', '--port', String(PORT), '--strictPort'],
      { cwd: root, stdio: ['ignore', 'pipe', 'pipe'] },
    )
    let ready = false
    const onData = chunk => {
      const text = chunk.toString()
      if (!ready && text.includes(String(PORT))) {
        ready = true
        resolve(proc)
      }
    }
    proc.stdout.on('data', onData)
    proc.stderr.on('data', onData)
    proc.on('exit', code => {
      if (!ready) reject(new Error(`vite preview exited early with code ${code}`))
    })
  })
}

const server = await startPreview()
const browser = await chromium.launch({ channel: 'msedge' })
const errors = []

try {
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 })
  const page = await context.newPage()
  page.on('pageerror', err => errors.push('pageerror: ' + err.message))
  page.on('console', msg => {
    if (msg.type() === 'error') errors.push('console.error: ' + msg.text())
  })

  // 1. Default Dark Home (ID)
  await page.goto(BASE + '/', { waitUntil: 'networkidle' })
  const defaultTheme = await page.locator('.portfolio').getAttribute('data-theme')
  if (defaultTheme !== 'dark') throw new Error(`Expected default theme dark, got ${defaultTheme}`)
  const overflowDesktop = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth)
  if (overflowDesktop) throw new Error('Horizontal overflow detected on desktop home (1440px)')
  await page.screenshot({ path: path.join(evidenceDir, 'home-1440-dark-id.png'), fullPage: true })

  // 2. Light Home (ID)
  await page.locator('button.scheme').click()
  await page.waitForTimeout(250)
  const themeLight = await page.locator('.portfolio').getAttribute('data-theme')
  if (themeLight !== 'light') throw new Error('Theme toggle did not switch to light')
  await page.screenshot({ path: path.join(evidenceDir, 'home-1440-light-id.png'), fullPage: true })

  // Switch back to dark
  await page.locator('button.scheme').click()
  await page.waitForTimeout(200)

  // 3. Language toggle -> EN
  await page.locator('button.language').click()
  await page.waitForTimeout(150)
  const langEn = await page.evaluate(() => document.documentElement.lang)
  if (langEn !== 'en') throw new Error('Language toggle did not switch to en')
  await page.getByRole('heading', { name: /Campus billing built to be audited/i }).waitFor()
  await page.locator('button.language').click()
  await page.waitForTimeout(150)

  // 4. Interactive RBAC matrix on Home
  await page.getByRole('tab', { name: 'viewer' }).click()
  await page.locator('#architecture').getByText('Tidak').first().waitFor()

  // 5. Simulator page (/demo) + edge states + tabs + ledger idempotency + live demo card
  await page.goto(BASE + '/demo', { waitUntil: 'networkidle' })
  await page.getByRole('button', { name: /Multi-Tagihan/i }).click()
  await page.getByText('Budi Santoso').waitFor()
  await page.locator('.live-demo-card').getByText('0000000001').waitFor()
  const liveHref = await page.locator('.live-demo-card a').getAttribute('href')
  if (liveHref !== 'https://salutcektagihan.web.id') throw new Error(`Unexpected live demo URL: ${liveHref}`)
  await page.getByRole('button', { name: 'Salin NIM' }).click()
  await page.locator('.live-demo-card').getByRole('button', { name: 'Disalin' }).waitFor()
  await page.screenshot({ path: path.join(evidenceDir, 'demo-1440-dark-id.png'), fullPage: true })

  // Edge state: invalid format
  await page.getByRole('button', { name: /State: Format Salah/i }).click()
  const invalidAttr = await page.locator('input.input').getAttribute('aria-invalid')
  if (invalidAttr !== 'true') throw new Error('Invalid state did not set aria-invalid=true')
  await page.getByRole('alert').filter({ hasText: /9 digit/i }).waitFor()

  // Edge state: 404
  await page.getByRole('button', { name: /State: 404/i }).click()
  await page.getByText(/Data tidak ditemukan \(404\)/i).waitFor()

  // Tab keyboard navigation -> Import
  const lookupTab = page.getByRole('tab', { name: 'Portal NIM' })
  await lookupTab.focus()
  await page.keyboard.press('ArrowRight')
  await page.getByText('044000404').waitFor()
  await page.getByText('EXISTING_BILL_IN_PERIOD').waitFor()

  // Tab -> Ledger + installment + retry + disabled state
  await page.getByRole('tab', { name: 'Ledger' }).click()
  const addBtn = page.getByRole('button', { name: /\+ Catat Cicilan/i })
  await addBtn.click()
  await page.getByRole('button', { name: /Simulasi Retry/i }).click()
  await page.getByText('Replayed').waitFor()
  await addBtn.click()
  const settledBtn = page.getByRole('button', { name: 'Tagihan Lunas' })
  if (!(await settledBtn.isDisabled())) throw new Error('Ledger add button should be disabled when settled')
  await page.getByText(/Sisa tagihan sudah Rp 0/i).waitFor()

  // 6. All documentation & story routes
  for (const route of ['/project', '/project/brd', '/project/prd', '/project/srs', '/project/diagrams', '/case-study']) {
    await page.goto(BASE + route, { waitUntil: 'networkidle' })
    const h1 = await page.locator('h1').textContent()
    if (!h1 || !h1.trim()) throw new Error(`Missing h1 on ${route}`)
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth)
    if (overflow) throw new Error(`Horizontal overflow on ${route}`)
  }

  // 7. All 4 diagrams render cleanly (no broken SVG) + zoom dialog
  await page.goto(BASE + '/project/diagrams', { waitUntil: 'networkidle' })
  for (const lang of ['id', 'en']) {
    const imgs = page.locator('.doc-diagram img')
    const count = await imgs.count()
    if (count !== 4) throw new Error(`Expected 4 diagrams for ${lang}, found ${count}`)
    for (let i = 0; i < count; i++) {
      await imgs.nth(i).scrollIntoViewIfNeeded()
      await imgs.nth(i).evaluate(img => (img.complete ? null : new Promise(r => { img.onload = r; img.onerror = r })))
      const ok = await imgs.nth(i).evaluate(img => img.complete && img.naturalWidth > 0)
      if (!ok) throw new Error(`Broken diagram image #${i + 1} (${lang})`)
    }
    if (lang === 'id') {
      await page.screenshot({ path: path.join(evidenceDir, 'diagram-3-1440-dark-id.png'), fullPage: false })
      await page.locator('button.language').click()
      await page.waitForTimeout(150)
    }
  }
  await page.locator('button.language').click()
  await page.waitForTimeout(150)
  await page.locator('.doc-diagram button').first().scrollIntoViewIfNeeded()
  await page.locator('.doc-diagram button').first().click()
  await page.locator('dialog.diagram-zoom[open]').waitFor()
  await page.locator('dialog.diagram-zoom[open] button[type="submit"]').click()
  await page.screenshot({ path: path.join(evidenceDir, 'diagrams-1440-dark-id.png'), fullPage: false })

  // 8. Tablet check (768px)
  await page.setViewportSize({ width: 768, height: 1024 })
  await page.goto(BASE + '/', { waitUntil: 'networkidle' })
  const overflowTablet = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth)
  if (overflowTablet) throw new Error('Horizontal overflow detected on tablet home (768px)')

  // 9. Mobile check (375px) + mobile drawer
  await page.setViewportSize({ width: 375, height: 812 })
  await page.goto(BASE + '/', { waitUntil: 'networkidle' })
  const overflowMobile = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth)
  if (overflowMobile) throw new Error('Horizontal overflow detected on mobile home (375px)')
  await page.screenshot({ path: path.join(evidenceDir, 'home-375-dark-id.png'), fullPage: true })
  await page.locator('button.mobile-menu-btn').click()
  await page.locator('dialog.mobile-drawer[open]').waitFor()
  await page.keyboard.press('Escape')

  // 10. 404 route
  await page.goto(BASE + '/tidak-ada', { waitUntil: 'networkidle' })
  await page.getByRole('heading', { name: /tidak ditemukan/i }).waitFor()

  if (errors.length) {
    throw new Error('Browser runtime errors:\n' + errors.join('\n'))
  }
  console.log('ALL SALUTKU-PORTFOLIO CHECKS PASSED (0 errors, 0 overflow, screenshots saved).')
} finally {
  await browser.close()
  server.kill()
}
