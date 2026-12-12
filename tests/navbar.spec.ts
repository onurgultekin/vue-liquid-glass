import { expect, test, type Locator, type Page } from '@playwright/test'

async function visit(page: Page) {
  const errors: string[] = []
  page.on('pageerror', error => errors.push(error.message))
  page.on('console', message => {
    if (/hydration.*mismatch|\[Vue warn\]/i.test(message.text())) errors.push(message.text())
  })
  const response = await page.goto('docs/navbar/')
  expect(await response?.text()).toContain('data-glass-navbar')
  await expect(page.locator('style[data-glass-style="liquid-glass"]')).toHaveCount(1)
  await expect(page.locator('nav[data-glass-navbar]')).toHaveCount(3)
  return errors
}

const scroll = (panel: Locator, top: number) => panel.evaluate((el, y) => { el.scrollTop = y }, top)

test('the sticky bar shrinks continuously, samples the moving coast and expands on return', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 940 })
  const errors = await visit(page)
  const journal = page.locator('[data-islands]')
  const bar = journal.getByRole('navigation', { name: 'Islands' })
  await journal.scrollIntoViewIfNeeded()
  await expect(bar).toHaveAttribute('data-glass-ready', '')
  await expect(bar).toHaveCSS('height', '76px')
  const inset = () => bar.evaluate(el => el.getBoundingClientRect().top - el.parentElement!.getBoundingClientRect().top)
  const extent = await journal.evaluate(el => el.scrollHeight)
  expect(await inset()).toBeCloseTo(12)
  await scroll(journal, 64)
  await expect(bar).toHaveCSS('height', '64px')
  await scroll(journal, 128)
  await expect(bar).toHaveCSS('height', '52px')
  await expect(bar).toHaveAttribute('data-compact', 'true')
  expect(await inset()).toBeCloseTo(12)
  expect(await journal.evaluate(el => el.scrollHeight)).toBe(extent)

  // Compare the actual glass pixels at two offsets with identical bar dimensions.
  const canvas = bar.locator('canvas')
  const color = () => canvas.evaluate((el: HTMLCanvasElement) => {
    const context = el.getContext('2d')!
    const sample = context.getImageData(el.width / 2, el.height / 3, 10, 10).data
    return sample.reduce((sum, value, i) => sum + (i % 4 === 2 ? value : 0), 0) / 100
  })
  await expect.poll(color).toBeGreaterThan(0)
  const before = await color()
  await scroll(journal, 278)
  await expect.poll(async () => Math.abs(await color() - before)).toBeGreaterThan(8)
  await bar.getByRole('link', { name: 'Skye' }).click()
  await expect(bar.getByRole('link', { name: 'Skye' })).toHaveAttribute('aria-current', 'location')
  const save = bar.getByRole('button', { name: 'Save Skye' })
  await save.click()
  await expect(save).toHaveAttribute('aria-pressed', 'true')
  await bar.getByRole('link', { name: 'Milos' }).click()
  await expect(bar).toHaveCSS('height', '76px')
  await expect(bar.getByRole('button', { name: 'Save Milos' })).toHaveAttribute('aria-pressed', 'false')
  expect(errors).toEqual([])
})

test('a window-scrolling page and a ref-scoped collection respond independently', async ({ page }) => {
  // Remove only the preview's clipping containers before Vue mounts to exercise a regular document.
  await page.addInitScript(() => {
    const sheet = new CSSStyleSheet()
    sheet.replaceSync('body :has([data-islands]), [data-islands] { overflow:visible!important }')
    document.adoptedStyleSheets.push(sheet)
  })
  const errors = await visit(page)
  const hero = page.locator('[data-islands] nav')
  const collection = page.locator('[data-records]')
  const filter = collection.getByRole('navigation')
  await page.evaluate(() => window.scrollTo(0, 150))
  await expect(hero).toHaveCSS('height', '52px')
  await expect(filter).toHaveCSS('height', '68px')
  const extent = await collection.evaluate(el => el.scrollHeight)
  await scroll(collection, 120)
  await expect(filter).toHaveCSS('height', '48px')
  expect(await collection.evaluate(el => el.scrollHeight)).toBe(extent)
  await page.evaluate(() => window.scrollTo(0, 0))
  await expect(hero).toHaveCSS('height', '76px')
  await expect(filter).toHaveCSS('height', '48px')
  expect(errors).toEqual([])
})

test('a narrow bar discloses one set of links and restores keyboard focus', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 780 })
  await page.emulateMedia({ colorScheme: 'dark' })
  const errors = await visit(page)
  const panel = page.locator('[data-islands]')
  const bar = panel.getByRole('navigation')
  const toggle = bar.getByRole('button', { name: 'Choose island' })
  const first = bar.getByRole('link', { name: 'Milos' })
  await expect(toggle).toHaveAttribute('aria-expanded', 'false')
  await expect(first).toBeHidden()
  await toggle.press('Enter')
  await expect(toggle).toHaveAttribute('aria-expanded', 'true')
  await page.keyboard.press('Tab')
  await expect(first).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(toggle).toBeFocused()
  await expect(first).toBeHidden()
  await toggle.press('Space')
  await bar.getByRole('link', { name: 'Capri' }).click()
  await expect(toggle).toHaveAttribute('aria-expanded', 'false')
  await expect(bar.getByRole('button', { name: 'Save Capri' })).toBeVisible()
  await toggle.click()
  await panel.focus()
  await expect(first).toBeHidden()
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320)
  await toggle.focus()
  await page.setViewportSize({ width: 1440, height: 920 })
  await expect(first).toBeFocused()
  await expect(toggle).toHaveCount(0)
  await page.setViewportSize({ width: 390, height: 844 })
  await expect(toggle).toBeFocused()
  expect(errors).toEqual([])
})

test('reduced motion skips intermediate sizes and the CSS fallback remains usable', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext
    Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', {
      value(this: HTMLCanvasElement, kind: string, ...args: unknown[]) {
        return kind.startsWith('webgl') ? null : Reflect.apply(original, this, [kind, ...args])
      },
    })
  })
  const errors = await visit(page)
  const reader = page.locator('[data-reader]')
  const bar = reader.getByRole('navigation')
  await reader.scrollIntoViewIfNeeded()
  await expect(bar).not.toHaveAttribute('data-glass-ready')
  await expect(bar).toHaveCSS('backdrop-filter', /blur/)
  await scroll(reader, 100)
  await expect(bar).toHaveCSS('height', '78px')
  await scroll(reader, 190)
  await expect(bar).toHaveCSS('height', '48px')
  await expect(bar).toContainText('The fern')
  await bar.getByRole('button', { name: 'Back to title' }).click()
  await expect(bar).toHaveCSS('height', '78px')
  await expect(bar).toContainText('Field notes')
  expect(errors).toEqual([])
})
