import { expect, test, type Locator, type Page } from '@playwright/test'

const openDock = async (page: Page, demo = 'coast') => {
  await page.goto('/docs/dock')
  const dock = page.locator(`[data-demo="glass-dock-${demo}"] [data-glass-dock]`)
  await expect(dock).toBeVisible()
  await expect(page.locator('#glass-critical')).toHaveCount(0)
  await expect(page.locator('style[data-glass-style="liquid-glass"]')).toHaveCount(1)
  await dock.scrollIntoViewIfNeeded()
  return dock
}

const center = async (item: Locator) => {
  const box = (await item.boundingBox())!
  return { x: box.x + box.width / 2, y: box.y + box.height / 2 }
}

test('dock exposes a navigation landmark before hydration', async ({ browser, baseURL }) => {
  const page = await browser.newPage({ baseURL, javaScriptEnabled: false })
  try {
    await page.goto('/docs/dock')
    const nav = page.getByRole('navigation', { name: 'Coastal destinations' })
    await expect(nav.getByRole('button', { name: 'Harbour' })).toHaveAttribute('aria-current', 'page')
    await expect(nav.locator('[data-glass-dock-lens]')).toBeVisible()
    await expect(page.getByRole('link', { name: 'Beach', exact: true })).toHaveAttribute('href', '#dock-beach')
  } finally {
    await page.close()
  }
})

test('focus skips disabled items, activation and parent selection remain independent', async ({ page }) => {
  const dock = await openDock(page, 'compact')
  const buttons = dock.getByRole('button')
  const radio = buttons.nth(1)
  await expect(radio).toBeDisabled()
  await buttons.first().focus()
  await page.keyboard.press('ArrowRight')
  await expect(buttons.nth(2)).toBeFocused()
  await page.keyboard.press('End')
  await expect(buttons.last()).toBeFocused()
  await expect(buttons.nth(2)).toHaveAttribute('aria-current', 'page')
  await page.keyboard.press('Home')
  await page.keyboard.press('Space')
  await expect(buttons.first()).toHaveAttribute('aria-current', 'page')
  await page.getByRole('button', { name: 'Show liked' }).click()
  await expect(buttons.last()).toHaveAttribute('aria-current', 'page')
  const from = await center(buttons.last())
  const to = await center(radio)
  await page.mouse.move(from.x, from.y)
  await page.mouse.down()
  await page.mouse.move(to.x, to.y, { steps: 5 })
  await page.mouse.up()
  await expect(buttons.last()).toHaveAttribute('aria-current', 'page')
})

test('native links follow keyboard, browser history and drag without activating the origin', async ({ page }) => {
  const dock = await openDock(page, 'links')
  const links = dock.getByRole('link')
  await links.nth(1).press('Enter')
  await expect(page).toHaveURL(/#dock-beach$/)
  await expect(links.nth(1)).toHaveAttribute('aria-current', 'page')
  await links.last().click()
  await expect(page).toHaveURL(/#dock-music$/)
  await page.goBack()
  await expect(links.nth(1)).toHaveAttribute('aria-current', 'page')
  await dock.scrollIntoViewIfNeeded()
  const start = await center(links.nth(1))
  const finish = await center(links.first())
  await page.mouse.move(start.x, start.y)
  await page.mouse.down()
  await page.mouse.move(finish.x, finish.y, { steps: 6 })
  await page.mouse.up()
  await expect(page).toHaveURL(/#dock-coffee$/)
  await expect(links.first()).toHaveAttribute('aria-current', 'page')
})

test('drag previews a moving WebGL lens and commits once on release', async ({ page }) => {
  const dock = await openDock(page)
  await expect(dock).toHaveAttribute('data-glass-ready', '')
  const buttons = dock.getByRole('button')
  const lens = dock.locator('[data-glass-dock-lens]')
  const a = await center(buttons.first())
  const b = await center(buttons.nth(2))
  await page.mouse.move(a.x, a.y)
  await page.mouse.down()
  await page.mouse.move(b.x, b.y, { steps: 8 })
  await expect(lens).toHaveAttribute('data-glass-ready', '')
  await expect.poll(async () => Math.abs((await center(lens)).x - b.x)).toBeLessThan(2)
  await expect(buttons.first()).toHaveAttribute('aria-current', 'page')
  await page.mouse.up()
  await expect(buttons.nth(2)).toHaveAttribute('aria-current', 'page')
  await expect(lens.locator('canvas')).toHaveCount(0)
  await expect(page.locator('.coast')).toContainText('Kaputaş')
  // A vertical swipe and a captured drag released outside the bar both cancel.
  for (const x of [a.x, b.x]) {
    await page.mouse.move(a.x, a.y)
    await page.mouse.down()
    await page.mouse.move(x, a.y - 80, { steps: 5 })
    await page.mouse.up()
    await expect(buttons.nth(2)).toHaveAttribute('aria-current', 'page')
  }
})

test.describe('touch', () => {
  test.use({ hasTouch: true, viewport: { width: 360, height: 760 }, colorScheme: 'dark' })
  test('touch drags and cancellation work in reduced motion with WebGL disabled', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.addInitScript(() => {
      const original = HTMLCanvasElement.prototype.getContext
      HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, ...args: Parameters<typeof original>) {
        return args[0] === 'webgl2' ? null : original.apply(this, args)
      } as typeof original
    })
    const dock = await openDock(page)
    const buttons = dock.getByRole('button')
    await buttons.nth(1).tap()
    await expect(buttons.nth(1)).toHaveAttribute('aria-current', 'page')
    const start = await center(buttons.nth(1))
    const end = await center(buttons.last())
    const session = await page.context().newCDPSession(page)
    for (const type of ['touchCancel', 'touchEnd'] as const) {
      await session.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [start] })
      await session.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [end] })
      await session.send('Input.dispatchTouchEvent', { type, touchPoints: [] })
      await expect(type === 'touchCancel' ? buttons.nth(1) : buttons.last()).toHaveAttribute('aria-current', 'page')
    }
    await expect(dock).not.toHaveAttribute('data-glass-ready')
    const lens = dock.locator('[data-glass-dock-lens]')
    await expect(lens.locator('canvas')).toHaveCount(0)
    expect(Math.abs((await center(lens)).x - end.x)).toBeLessThan(1)
    expect(await dock.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true)
  })
})
