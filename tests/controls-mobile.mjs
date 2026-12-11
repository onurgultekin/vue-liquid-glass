import { expect, webkit } from '@playwright/test'

// Optional WebKit smoke test. Run against a local static build with Playwright WebKit installed.
const baseURL = process.env.PLAYWRIGHT_BASE_URL || 'http://127.0.0.1:3434'
const browser = await webkit.launch()
try {
  const page = await browser.newPage({
    baseURL, isMobile: true, hasTouch: true, viewport: { width: 390, height: 844 }, deviceScaleFactor: 2,
    reducedMotion: 'reduce',
  })
  page.setDefaultTimeout(10000)
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  page.on('console', entry => {
    if (/hydration.*mismatch|Unhandled error during execution/i.test(entry.text())) errors.push(entry.text().slice(0, 240))
  })
  async function visit(slug, demo = 'glass-' + slug + '-basic') {
    const response = await page.goto('/docs/' + slug)
    expect(response.ok()).toBe(true)
    const stage = page.locator('[data-demo="' + demo + '"]')
    await expect(stage).toBeVisible()
    await expect(page.locator('#glass-critical')).toHaveCount(0)
    await expect(page.locator('style[data-glass-style="liquid-glass"]')).toHaveCount(1)
    return stage
  }
  const input = await visit('input')
  await input.getByRole('textbox').fill('name@example.org')
  await input.getByRole('button', { name: 'Clear' }).tap()
  await expect(input.getByRole('textbox')).toHaveValue('')
  await expect(input.getByRole('textbox')).toBeFocused()

  const dialog = await visit('dialog')
  await dialog.getByRole('button', { name: 'Spring launch' }).tap()
  const sheet = page.getByRole('dialog', { name: 'Rename Board' })
  await expect(sheet).toBeVisible()
  await sheet.getByRole('button', { name: 'Cancel' }).tap()
  await expect(sheet).toBeHidden()

  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext = function (kind, ...args) {
      return kind.startsWith('webgl') ? null : Reflect.apply(original, this, [kind, ...args])
    }
  })
  const select = await visit('select')
  const trigger = select.locator('button[aria-expanded]')
  await trigger.tap()
  await expect(page.locator('[data-glass-popup][data-glass-off]')).toBeVisible()
  await page.getByRole('option', { name: 'Express' }).tap()
  await expect(trigger).toContainText('Express')
  expect(errors).toEqual([])
  console.log('Mobile WebKit passed input, dialog, select fallback, touch and hydration checks.')
} finally {
  await browser.close()
}
