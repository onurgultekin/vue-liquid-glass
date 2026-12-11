import { expect, test, type Page } from '@playwright/test'

const demo = (page: Page, id: string) => page.locator('[data-demo="glass-' + id + '"]')

async function visit(page: Page, component: string) {
  await page.goto('/docs/' + component)
  // SSR makes the controls visible before Vue wires their event handlers.
  await expect(page.locator('style[data-glass-style="liquid-glass"]')).toHaveCount(1)
}

async function disableWebGL(page: Page) {
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext
    Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', {
      value(this: HTMLCanvasElement, kind: string, ...args: unknown[]) {
        return kind.startsWith('webgl') ? null : Reflect.apply(original, this, [kind, ...args])
      },
    })
  })
}

test('a WebGL layer draws pixels, responds to hover and preserves button and link semantics', async ({ page }) => {
  await visit(page, 'button')
  const play = demo(page, 'button-clear').getByRole('button', { name: 'Play' })
  await play.scrollIntoViewIfNeeded()
  await expect(play).toHaveAttribute('data-glass-ready', '')
  await expect(play.locator(':scope > canvas:first-child')).toHaveAttribute('aria-hidden', 'true')
  const canvas = play.locator('canvas')
  await expect.poll(() => canvas.evaluate((el: HTMLCanvasElement) => {
    const ctx = el.getContext('2d')!
    return ctx.getImageData(0, 0, el.width, el.height).data.some((v, i) => i % 4 === 3 && v > 0)
  })).toBe(true)
  await play.hover()
  await expect.poll(() => play.evaluate(el => parseFloat(getComputedStyle(el).scale))).toBeGreaterThan(1)
  const examples = demo(page, 'button-props')
  await examples.getByRole('button', { name: 'Like', exact: true }).click()
  await expect(examples.getByRole('button', { name: 'Liked' })).toHaveAttribute('aria-pressed', 'true')
  await expect(examples.getByRole('button', { name: 'Disabled' })).toBeDisabled()
  await expect(demo(page, 'button-link').getByRole('link')).toHaveAttribute('href', 'https://vuejs.org/')
  await expect(page.locator('style[data-glass-style="liquid-glass"]')).toHaveCount(1)
})

test('keyboard selection updates both the traveling pill and the counter', async ({ page }) => {
  await visit(page, 'tabs')
  const range = demo(page, 'tabs-basic')
  const week = range.getByRole('radio', { name: 'Week' })
  await expect(week).toBeChecked()
  await week.press('ArrowRight')
  const month = range.getByRole('radio', { name: 'Month' })
  await expect(month).toBeChecked()
  await expect(month).toBeFocused()
  await expect(month.locator('[data-glass-highlight]')).toHaveCount(1)
  await expect(range.locator('.t-reel + .sr-only')).toHaveText('214')
  const folders = demo(page, 'tabs-vertical')
  await folders.getByRole('radio', { name: 'Inbox' }).press('ArrowDown')
  await expect(folders.getByRole('radio', { name: 'Sent' })).toBeChecked()
})

test('toolbar focus moves between items across nested groups', async ({ page }) => {
  await visit(page, 'button-group')
  const bar = demo(page, 'button-group-basic').getByRole('toolbar')
  await bar.getByRole('button', { name: 'Back' }).press('ArrowRight')
  const archive = bar.getByRole('button', { name: 'Archive' })
  await expect(archive).toBeFocused()
  await archive.press('End')
  await expect(bar.getByRole('button', { name: 'More' })).toBeFocused()
  const zoom = demo(page, 'button-group-vertical')
  await zoom.getByRole('button', { name: 'Zoom in' }).press('ArrowDown')
  await expect(zoom.getByRole('button', { name: 'Zoom out' })).toBeFocused()
})

test('asynchronous actions lock, recover after errors and reset after success', async ({ page }) => {
  await disableWebGL(page)
  await visit(page, 'action-button')
  const buttons = demo(page, 'action-button-reset')
  const send = buttons.getByRole('button', { name: 'Send (fails)' })
  await send.click()
  await expect(send).toHaveAttribute('aria-busy', 'true')
  await expect(send).toBeDisabled()
  await expect(send.getByRole('status')).toHaveText('Not sent, retry')
  await expect(send).toBeEnabled()
  await expect(send).not.toHaveAttribute('data-glass-ready')
  const add = buttons.getByRole('button', { name: 'Add to cart' })
  await add.click()
  await expect(add).toHaveAttribute('data-state', 'success')
  await expect(add.getByRole('status')).toHaveText('Added')
  await expect(add).toHaveAttribute('data-state', 'idle')
})

test('CSS-only slider allows keyboard confirmation with reduced motion', async ({ page }) => {
  await disableWebGL(page)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await visit(page, 'slide-to-confirm')
  const slider = demo(page, 'slide-to-confirm-compact').getByRole('slider', { name: 'Send' })
  await slider.press('ArrowRight')
  await expect(slider).toHaveAttribute('aria-valuenow', '10')
  await slider.press('Home')
  await expect(slider).toHaveAttribute('aria-valuenow', '0')
  await slider.press('End')
  await expect(slider).toHaveAttribute('aria-valuetext', 'Sending')
  await expect(slider).toHaveAttribute('aria-valuetext', 'Sent')
  await expect(slider).toHaveAttribute('aria-valuenow', '100')
  await expect(slider).not.toHaveAttribute('data-glass-moving')
})

test('dragging the thumb commits a slide and updates the live status', async ({ page }) => {
  await visit(page, 'slide-to-confirm')
  const alarm = demo(page, 'slide-to-confirm-mirror')
  await alarm.getByRole('button', { name: 'Snooze' }).click()
  await expect(alarm).toContainText('07:09')
  const slider = alarm.getByRole('slider')
  await slider.scrollIntoViewIfNeeded()
  const rect = await slider.boundingBox()
  if (!rect) throw new Error('Slider is not displayed')
  const y = rect.y + rect.height / 2
  await page.mouse.move(rect.x + rect.height / 2, y)
  await page.mouse.down()
  await page.mouse.move(rect.x + rect.width - 5, y, { steps: 10 })
  await page.mouse.up()
  await expect(slider).toHaveAttribute('data-state', 'success')
  await expect(alarm).toContainText('07:00')
})

test('accordion controls move between cards and Escape returns focus', async ({ page }) => {
  await visit(page, 'accordion')
  const accordion = demo(page, 'accordion-basic')
  await accordion.getByRole('button', { name: 'Shahada' }).press('Enter')
  await expect(accordion.locator('[data-glass-accordion-panel][data-open]')).toBeFocused()
  const next = accordion.getByRole('button', { name: 'Next pillar' })
  await next.click()
  await expect(accordion.locator('[data-glass-accordion-item="salah"]')).toHaveAttribute('data-open', '')
  await next.press('Escape')
  await expect(accordion.getByRole('button', { name: 'Salah' })).toBeFocused()
  const tile = demo(page, 'accordion-tiles').getByRole('button', { name: 'Zakat' })
  await tile.click()
  await expect(tile).toHaveAttribute('aria-expanded', 'true')
  await tile.click()
  await expect(tile).toHaveAttribute('aria-expanded', 'false')
})

test('carousel controls select, navigate and play on both axes', async ({ page }) => {
  await visit(page, 'carousel')
  for (const name of ['carousel-basic', 'carousel-vertical']) {
    const gallery = demo(page, name)
    await gallery.scrollIntoViewIfNeeded()
    const tabs = gallery.getByRole('tab')
    await expect(tabs).toHaveCount(4)
    await expect(tabs.nth(1)).toHaveAttribute('aria-selected', 'true')
    await gallery.getByRole('button', { name: 'Next slide' }).click()
    await expect(tabs.nth(2)).toHaveAttribute('aria-selected', 'true')
    await tabs.nth(2).press('Home')
    await expect(tabs.first()).toHaveAttribute('aria-selected', 'true')
    await expect(gallery.getByRole('button', { name: 'Previous slide' })).toBeDisabled()
    await gallery.getByRole('button', { name: 'Start slide rotation' }).click()
    await expect(gallery.getByRole('button', { name: 'Pause slide rotation' })).toBeVisible()
  }
})
