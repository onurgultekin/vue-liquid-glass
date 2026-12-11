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
  const submit = input.getByRole('button', { name: 'Subscribe' })
  await submit.tap()
  await expect(input.getByRole('textbox')).toBeFocused()
  await expect(input.locator('[aria-hidden="true"]').getByText('Enter your email address.').first()).toBeVisible()
  await input.getByRole('textbox').fill('name@example.org')
  await submit.tap()
  await expect(input.getByRole('button', { name: 'Subscribed' })).toBeVisible()

  const dialog = await visit('dialog')
  await dialog.getByRole('button', { name: 'Spring launch' }).tap()
  const sheet = page.getByRole('dialog', { name: 'Rename Board' })
  await expect(sheet).toBeVisible()
  await sheet.getByRole('button', { name: 'Cancel' }).tap()
  await expect(sheet).toBeHidden()

  const menu = await visit('menu')
  const more = menu.getByRole('button', { name: 'More' })
  await more.tap()
  await page.getByRole('menuitem', { name: 'Move to' }).tap()
  await page.getByRole('menuitem', { name: 'Favourites' }).tap()
  await expect(more).toHaveAttribute('aria-expanded', 'false')
  await expect(page.getByRole('menu')).toHaveCount(0)
  await more.tap()
  await page.getByRole('menuitem', { name: 'Download' }).tap()
  await expect(more).toHaveAttribute('aria-expanded', 'false')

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
  console.log('Mobile WebKit passed input, dialog, nested menu, select fallback, touch and hydration checks.')
} finally {
  await browser.close()
}
