import { expect, test, type Page } from '@playwright/test'

const print = (page: Page) => page.locator('[data-demo="glass-tooltip-print"]')
// The SDK leaves the previous hint inert while it fades out.
const hint = (page: Page) => page.getByRole('tooltip').and(page.locator('[data-open]'))
const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true })

async function visit(page: Page) {
  await page.goto('/docs/tooltip')
  await expect(page.locator('style[data-glass-style="glass-tooltip"]')).toHaveCount(1)
  await expect(page.locator('style#glass-critical')).toHaveCount(0)
  await expect(hint(page)).toHaveAccessibleName('Next palette')
}

test('server HTML already connects each button to a unique hint before hydration', async ({ browser, baseURL }) => {
  const page = await browser.newPage({ baseURL, javaScriptEnabled: false })
  try {
    await page.goto('/tr/docs/tooltip')
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('İpucu')
    const buttons = page.locator('[data-slot="tooltip-trigger"]')
    const ids = await buttons.evaluateAll(elements => elements.map(el => el.getAttribute('aria-describedby')))
    expect(ids).toHaveLength(6)
    expect(new Set(ids).size).toBe(ids.length)
    for (const id of ids) await expect(page.locator(`[id="${id}"][role="tooltip"]`)).toHaveCount(1)
    await expect(hint(page)).toHaveCount(0)
    await expect(button(page, 'About storage')).toHaveAccessibleDescription(/30 days/)
  } finally {
    await page.close()
  }
})

test('keyboard focus shows one hint at a time, Escape keeps focus and shortcuts edit the print', async ({ page }) => {
  await visit(page)
  const flip = button(page, 'Flip')
  const rotate = button(page, 'Rotate')
  await expect(flip).toHaveAccessibleDescription('Mirror the print')
  await expect(flip).toHaveAttribute('aria-keyshortcuts', 'F')
  await print(page).focus()
  await page.keyboard.press('Tab')
  await expect(flip).toBeFocused()
  await expect(hint(page)).toHaveAccessibleName('Mirror the print')
  await expect(hint(page).locator('[data-slot="tooltip-shortcut"]')).toHaveAttribute('aria-hidden', 'true')
  await page.keyboard.press('Escape')
  await expect(hint(page)).toHaveCount(0)
  await expect(flip).toBeFocused()
  await page.keyboard.press('Tab')
  await expect(rotate).toBeFocused()
  await expect(hint(page)).toHaveAccessibleName('Turn 45°')
  await page.keyboard.press('c')
  await expect(print(page)).toContainText('Lagoon')
  await page.keyboard.press('Enter')
  await expect(print(page).getByRole('img')).toHaveAccessibleName(/rotated 45 degrees/)
  await expect(hint(page)).toHaveCount(0)
  await expect(print(page).locator('canvas')).toHaveCount(0)
})

test('hover honours the delay, stays open over the hint and renders a refracting layer', async ({ page }) => {
  await visit(page)
  await expect(hint(page).locator('[data-glass-ready]')).toHaveCount(1)
  await page.keyboard.press('Escape')
  await expect(hint(page)).toHaveCount(0)
  // Wait for the shared SDK group to cool down before measuring the first hover.
  await page.waitForTimeout(450)
  const flip = button(page, 'Flip')
  await flip.evaluate(el => {
    el.addEventListener('pointerenter', () => {
      const start = performance.now()
      const target = document.getElementById(el.getAttribute('aria-describedby')!)!
      const observer = new MutationObserver(() => {
        if (!target.hasAttribute('data-open')) return
        performance.measure('hover', { start })
        observer.disconnect()
      })
      observer.observe(target, { attributes: true })
    }, { once: true })
  })
  await flip.hover()
  await expect(hint(page)).toHaveAccessibleName('Mirror the print')
  expect(await page.evaluate(() => performance.getEntriesByName('hover')[0].duration)).toBeGreaterThanOrEqual(300)
  await expect(flip).not.toBeFocused()
  await expect(hint(page)).toHaveCSS('transition-property', 'opacity, scale')
  await expect(hint(page).locator('[data-glass-ready]')).toHaveAttribute('data-glass-tone', 'light')
  await hint(page).hover()
  await expect(hint(page)).toHaveAttribute('data-open', '')
  await page.mouse.move(12, 12)
  await expect(hint(page)).toHaveCount(0)
  await flip.click()
  await expect(flip).toHaveAttribute('aria-pressed', 'true')
  await expect(hint(page)).toHaveCount(0)
})

test('the hint flips and its bead stays over the button as it approaches a viewport edge', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 820 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await visit(page)
  const trigger = button(page, 'Colours')
  await expect(hint(page)).toHaveAttribute('data-side', 'top')
  await trigger.evaluate(el => window.scrollBy({ top: el.getBoundingClientRect().top - 15, behavior: 'instant' }))
  await expect(hint(page)).toHaveAttribute('data-side', 'bottom')
  const bead = hint(page).locator('[data-slot="tooltip-arrow"]')
  await expect(bead).toHaveAttribute('data-side', 'bottom')
  const anchor = (await trigger.boundingBox())!
  const drop = (await bead.boundingBox())!
  expect(Math.abs(anchor.x + anchor.width / 2 - drop.x - drop.width / 2)).toBeLessThan(2)
  expect(drop.y).toBeGreaterThan(anchor.y + anchor.height)
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320)
})

test('an open hint can change with a press, and disabling hints preserves the action', async ({ page }) => {
  await visit(page)
  const star = button(page, 'Favourite')
  await star.hover()
  await expect(hint(page)).toHaveText('Save this print')
  await expect(hint(page).locator('[data-slot="tooltip-arrow"]')).toHaveCount(0)
  await expect(hint(page).locator('[data-glass-ready]')).toHaveAttribute('data-glass-tone', 'dark')
  await star.click()
  await expect(hint(page)).toHaveText('Saved to favourites')
  await expect(star).toHaveAttribute('aria-pressed', 'true')
  const toggle = page.getByRole('checkbox', { name: 'Show hints' })
  await toggle.uncheck()
  await expect(hint(page)).toHaveCount(0)
  await toggle.press('Tab')
  await expect(star).toBeFocused()
  await expect(hint(page)).toHaveCount(0)
  await star.press('Space')
  await expect(star).toHaveAttribute('aria-pressed', 'false')
})

test.describe('touch and the reduced-motion CSS fallback', () => {
  test.use({ viewport: { width: 320, height: 760 }, isMobile: true, hasTouch: true, reducedMotion: 'reduce', colorScheme: 'dark' })

  test('a tap edits immediately, while an info button toggles its description', async ({ page }) => {
    await page.addInitScript(() => {
      const get = HTMLCanvasElement.prototype.getContext
      HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, kind: string, ...args: unknown[]) {
        return kind === 'webgl2' ? null : Reflect.apply(get, this, [kind, ...args])
      } as typeof get
    })
    await visit(page)
    await button(page, 'Colours').tap()
    await expect(print(page)).toContainText('Lagoon')
    await expect(hint(page)).toHaveCount(0)
    const info = button(page, 'About storage')
    await info.tap()
    await expect(hint(page)).toContainText('30 days')
    await expect(hint(page)).toHaveCSS('transition-duration', '0s')
    const glass = hint(page).locator('[data-glass-host]')
    await expect(glass).not.toHaveAttribute('data-glass-ready')
    await expect(glass).toHaveCSS('backdrop-filter', /blur\(5px\)/)
    await expect(glass).toHaveCSS('color', 'rgb(255, 255, 255)')
    const box = (await hint(page).boundingBox())!
    expect(box.x).toBeGreaterThanOrEqual(7)
    expect(box.x + box.width).toBeLessThanOrEqual(313)
    await info.tap()
    await expect(hint(page)).toHaveCount(0)
    await info.tap()
    await expect(hint(page)).toBeVisible()
    await page.getByRole('heading', { name: 'Storage', exact: true }).tap()
    await expect(hint(page)).toHaveCount(0)
  })
})
