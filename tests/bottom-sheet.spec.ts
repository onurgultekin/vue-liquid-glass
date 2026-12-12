import { expect, test, type Locator, type Page } from '@playwright/test'

const trigger = (page: Page, demo: string) => page.locator(`[data-demo="glass-bottom-sheet-${demo}"] [aria-haspopup="dialog"]`)
const sheet = (page: Page) => page.locator('[data-glass-bottom-sheet]')
const handle = (page: Page) => sheet(page).getByRole('button', { name: 'Resize sheet' })

async function atHeight(panel: Locator, height: number) {
  await expect(panel).toHaveAttribute('data-snap-point', String(height))
  await expect(panel).not.toHaveAttribute('data-starting-style')
  await expect.poll(() => panel.evaluate((el, point) => {
    if (el.getAnimations().some(animation => animation.playState === 'running')) return Infinity
    const extent = point > 1 ? point : innerHeight * point
    return Math.abs(innerHeight - el.getBoundingClientRect().top - extent)
  }, height)).toBeLessThan(2)
}

async function openDocs(page: Page) {
  const response = await page.goto('/docs/bottom-sheet')
  expect(await response?.text()).toContain('data-demo="glass-bottom-sheet-trail"')
  await expect(page.locator('style#glass-critical')).toHaveCount(0)
}

test('modal naming, focus loop, keyboard resizing and scroll lock cleanup', async ({ page }) => {
  await openDocs(page)
  const button = trigger(page, 'trail')
  const dialog = sheet(page)
  const overflow = () => page.evaluate(() => document.documentElement.style.overflow)
  const old = await overflow()
  await button.focus()
  await button.press('Enter')
  await expect(page.getByRole('dialog', { name: 'Gull Point Loop' })).toHaveAttribute('aria-modal', 'true')
  await expect(dialog).toHaveAccessibleDescription(/4.2 km/)
  await expect(dialog).toBeFocused()
  await expect.poll(overflow).toBe('hidden')
  await atHeight(dialog, 0.52)
  await page.keyboard.press('Tab')
  await expect(handle(page)).toBeFocused()
  await page.keyboard.press('Shift+Tab')
  await expect(dialog.getByRole('button', { name: 'Save trail' })).toBeFocused()
  await page.keyboard.press('Tab')
  await expect(handle(page)).toBeFocused()
  await page.keyboard.press('ArrowUp')
  await atHeight(dialog, 0.9)
  await page.keyboard.press('ArrowDown')
  await atHeight(dialog, 0.52)
  await page.keyboard.press('Escape')
  await expect(dialog).toHaveCount(0)
  await expect(button).toBeFocused()
  await expect.poll(overflow).toBe(old)
  await button.click()
  await atHeight(dialog, 0.52)
  await page.mouse.click(24, 130)
  await expect(dialog).toHaveCount(0)
  await expect.poll(overflow).toBe(old)
  await button.click()
  await atHeight(dialog, 0.52)
  await dialog.getByRole('button', { name: 'Save trail' }).click()
  await expect(dialog).toHaveCount(0)
  await expect(button).toContainText('Saved')
})

test('mouse drag, controlled heights, keyboard endpoints and downward dismissal', async ({ page }) => {
  await openDocs(page)
  const dialog = sheet(page)
  const grip = handle(page)
  await trigger(page, 'queue').click()
  await atHeight(dialog, 0.6)
  await grip.press('Home')
  await atHeight(dialog, 0.36)
  await grip.press('End')
  await atHeight(dialog, 0.94)
  await grip.click()
  await atHeight(dialog, 0.36)
  await dialog.getByRole('button', { name: 'Medium' }).click()
  await atHeight(dialog, 0.6)

  async function drag(distance: number) {
    const box = (await grip.boundingBox())!
    const x = box.x + box.width / 2
    const y = box.y + box.height / 2
    await page.mouse.move(x, y)
    await page.mouse.down()
    await page.mouse.move(x, y + distance, { steps: 12 })
    await expect(dialog).toHaveAttribute('data-dragging', '')
    await page.mouse.up()
  }
  await drag(-205)
  await atHeight(dialog, 0.94)
  await expect(dialog.getByRole('button', { name: 'Large' })).toHaveAttribute('aria-pressed', 'true')
  await dialog.getByRole('button', { name: 'Small' }).click()
  await atHeight(dialog, 0.36)
  await drag(210)
  await expect(dialog).toHaveCount(0)
})

test.describe('touch, reduced motion and CSS fallback', () => {
  test.use({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, reducedMotion: 'reduce' })

  test('the footer stays in place during the fade and accepts the first tap', async ({ page }) => {
    await openDocs(page)
    const button = trigger(page, 'trail')
    const dialog = sheet(page)
    // A locator tap on Save waits for a stable box, hiding movement during entry.
    // Capture the first animation frame and send a touch to those coordinates.
    const [point] = await Promise.all([
      button.evaluate(el => new Promise<{ x: number; y: number }>(resolve => {
        el.addEventListener('click', () => requestAnimationFrame(() => {
          const save = document.querySelector('[data-glass-sheet-scroll] + * button')!
          const box = save.getBoundingClientRect()
          resolve({ x: box.left + box.width / 2, y: box.top + box.height / 2 })
        }), { once: true })
      })),
      button.tap(),
    ])
    expect(Math.abs(point.y - 804)).toBeLessThan(2)
    await page.touchscreen.tap(point.x, point.y)
    await expect(dialog).toHaveCount(0)
    await expect(button).toContainText('Saved')
    await button.tap()
    await atHeight(dialog, 0.52)
    await dialog.getByRole('button', { name: 'Remove from saved' }).tap()
    await expect(dialog).toHaveCount(0)
    await expect(button).toContainText('View trail')
  })

  test('a touch scroll reaches the top before handing off to the panel', async ({ page, context }) => {
    await openDocs(page)
    const dialog = sheet(page)
    const list = dialog.locator('[data-glass-sheet-scroll]')
    await trigger(page, 'queue').tap()
    await atHeight(dialog, 0.6)
    await dialog.getByRole('button', { name: 'Large' }).tap()
    await atHeight(dialog, 0.94)
    const cdp = await context.newCDPSession(page)
    const touch = (type: 'touchStart' | 'touchMove' | 'touchEnd', y = 0) =>
      cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x: 160, y }] })
    const scroll = () => list.evaluate(el => el.scrollTop)
    await touch('touchStart', 605)
    for (let y = 585; y >= 300; y -= 15) await touch('touchMove', y)
    await touch('touchEnd')
    await expect.poll(() => list.evaluate(el => el.scrollHeight - el.clientHeight - el.scrollTop)).toBeLessThan(1)
    await atHeight(dialog, 0.94)
    await touch('touchStart', 205)
    for (let y = 215; y <= 255; y += 10) await touch('touchMove', y)
    await expect.poll(scroll).toBeGreaterThan(0)
    await atHeight(dialog, 0.94)
    for (let y = 265; y <= 630; y += 10) await touch('touchMove', y)
    await expect.poll(scroll).toBe(0)
    await expect(dialog).toHaveAttribute('data-dragging', '')
    await expect.poll(() => dialog.evaluate(el => el.getBoundingClientRect().top)).toBeGreaterThan(130)
    await touch('touchEnd')
    await expect(dialog.locator('[data-slot="drawer-handle"][data-expanded]')).toHaveCount(0)
  })

  test('the one-height form stays usable without WebGL2 and commits only on submit', async ({ page }) => {
    await page.addInitScript(() => {
      const get = HTMLCanvasElement.prototype.getContext
      HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, kind: string, ...args: unknown[]) {
        return kind === 'webgl2' ? null : Reflect.apply(get, this, [kind, ...args])
      } as typeof get
    })
    await openDocs(page)
    const button = trigger(page, 'rsvp')
    const dialog = sheet(page)
    await button.tap()
    await atHeight(dialog, 375)
    await expect(handle(page)).toHaveCount(0)
    await expect(dialog).not.toHaveAttribute('data-glass-ready')
    await expect(dialog).toHaveCSS('backdrop-filter', /blur\(14px\)/)
    await dialog.getByRole('textbox').fill('Adela')
    await dialog.getByRole('button', { name: 'Close' }).tap()
    await expect(dialog).toHaveCount(0)
    await button.tap()
    await atHeight(dialog, 375)
    await expect(dialog.getByRole('textbox')).toHaveValue('')
    await dialog.getByRole('textbox').fill('Adela')
    await dialog.getByText('3', { exact: true }).tap()
    await dialog.getByRole('button', { name: 'Save RSVP' }).tap()
    await expect(dialog).toHaveCount(0)
    await expect(button).toContainText('Adela × 3')
  })
})
