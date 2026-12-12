import { expect, test, type Page } from '@playwright/test'

const stage = (page: Page, id: string) => page.locator(`[data-demo="glass-fab-${id}"]`)

async function visit(page: Page, id: string) {
  await page.goto('/docs/fab')
  const demo = stage(page, id)
  await expect(demo.locator('[data-fab-trigger]')).toBeVisible()
  await expect(page.locator('#glass-critical')).toHaveCount(0)
  await demo.scrollIntoViewIfNeeded()
  return demo
}

test('server renders disclosure relationships and only initially expanded actions', async ({ browser, baseURL }) => {
  const page = await browser.newPage({ baseURL, javaScriptEnabled: false })
  try {
    await page.goto('/docs/fab')
    const hero = stage(page, 'stickers')
    await expect(hero.getByRole('button', { name: 'Add sticker' })).toHaveAttribute('aria-expanded', 'false')
    await expect(hero.getByRole('button', { name: 'Heart' })).toHaveCount(0)
    const print = stage(page, 'print')
    const toggle = print.getByRole('button', { name: 'Edit print' })
    await expect(toggle).toHaveAttribute('aria-expanded', 'true')
    const group = print.getByRole('group', { name: 'Edit print' })
    await expect(group).toHaveAttribute('id', (await toggle.getAttribute('aria-controls'))!)
    await expect(group.getByRole('button')).toHaveCount(2)
  } finally {
    await page.close()
  }
})

test('glass bubbles spring apart, reverse in flight and rejoin after a single action', async ({ page }) => {
  const hero = await visit(page, 'stickers')
  const trigger = hero.getByRole('button', { name: 'Add sticker' })
  await expect(trigger).toHaveAttribute('data-glass-ready', '')
  const actions = hero.locator('[data-fab-action]')
  await trigger.click()
  await expect(trigger).toBeFocused()
  await expect(hero.locator('[data-fab-action][data-glass-ready]')).toHaveCount(3)
  await expect(actions.last()).toHaveCSS('--fab-progress', '1')
  const y = await actions.evaluateAll(nodes => nodes.map(node => node.getBoundingClientRect().y))
  expect(y[0] - y[1]).toBeCloseTo(54)
  expect(y[1] - y[2]).toBeCloseTo(54)
  await trigger.press('Space')
  await expect(hero.locator('[role=group]')).toHaveAttribute('inert', '')
  await trigger.press('Enter')
  await expect(actions.first()).toHaveCSS('--fab-progress', '1')
  // Tapping the caption activates the same button as tapping its glass.
  await hero.getByText('Heart', { exact: true }).click()
  await expect(trigger).toHaveAttribute('aria-expanded', 'false')
  await expect(hero.getByRole('status')).toHaveText('4 / 6 stickers')
  await expect(actions).toHaveCount(0)
  await expect(trigger).toHaveAttribute('data-glass-ready', '')
})

test('directional keys skip sold-out options, Escape restores focus and Tab can exit', async ({ page }) => {
  const order = await visit(page, 'bakery')
  const trigger = order.getByRole('button', { name: 'Add to order' })
  const coffee = order.getByRole('button', { name: 'Coffee' })
  const cookie = order.getByRole('button', { name: 'Cookie' })
  await trigger.press('ArrowDown')
  await expect(coffee).toBeFocused()
  await expect(order.getByRole('button', { name: 'Croissant' })).toBeDisabled()
  await page.keyboard.press('ArrowDown')
  await expect(cookie).toBeFocused()
  await page.keyboard.press('Home')
  await expect(coffee).toBeFocused()
  await page.keyboard.press('End')
  await expect(cookie).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(trigger).toBeFocused()
  await expect(trigger).toHaveAttribute('aria-expanded', 'false')
  await trigger.press('Space')
  await page.keyboard.press('Tab')
  await expect(coffee).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(trigger).toBeFocused()
  await expect(order.getByRole('status')).toHaveText('Total $11')
  await trigger.press('Enter')
  await page.keyboard.press('Shift+Tab')
  await expect(order.getByRole('button', { name: 'Clear' })).toBeFocused()
  await expect(trigger).toHaveAttribute('aria-expanded', 'false')
})

test('compact shortcuts keep names, dismiss on outside press and rotate the print', async ({ page }) => {
  const print = await visit(page, 'print')
  const trigger = print.getByRole('button', { name: 'Edit print' })
  await expect(trigger).toHaveAttribute('aria-expanded', 'true')
  await print.getByText('Orbit No. 4').click()
  await expect(trigger).toHaveAttribute('aria-expanded', 'false')
  await trigger.press('ArrowLeft')
  const rotate = print.getByRole('button', { name: 'Rotate print' })
  await expect(rotate).toBeFocused()
  await expect(rotate).toHaveText('')
  await page.keyboard.press('ArrowLeft')
  await expect(print.getByRole('button', { name: 'Change ink' })).toBeFocused()
  await page.keyboard.press('ArrowRight')
  await page.keyboard.press('Space')
  await expect(print.getByRole('status')).toContainText('90°')
  await expect(trigger).toHaveAttribute('aria-expanded', 'false')
})

test.describe('small touch screen', () => {
  test.use({ hasTouch: true, viewport: { width: 320, height: 740 }, colorScheme: 'dark', reducedMotion: 'reduce' })
  test('CSS fallback is immediate, stays inside the stage and respects disabled controls', async ({ page }) => {
    await page.addInitScript(() => {
      const original = HTMLCanvasElement.prototype.getContext
      HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, kind: string, ...args: unknown[]) {
        return kind === 'webgl2' ? null : Reflect.apply(original, this, [kind, ...args])
      } as typeof original
    })
    const hero = await visit(page, 'stickers')
    const trigger = hero.getByRole('button', { name: 'Add sticker' })
    for (const id of ['print', 'bakery', 'stickers']) {
      const demo = stage(page, id)
      const button = demo.locator('[data-fab-trigger]')
      if (await button.getAttribute('aria-expanded') === 'false') await button.tap()
      await expect(demo.getByRole('group')).toBeVisible()
      expect(await demo.evaluate(el => {
        const bounds = el.firstElementChild!.getBoundingClientRect()
        const controls = [...el.querySelectorAll('[data-fab-trigger], [data-fab-action], [data-fab-action] > span')]
        return controls.every(control => {
          const box = control.getBoundingClientRect()
          return box.left >= bounds.left && box.right <= bounds.right && box.top >= bounds.top && box.bottom <= bounds.bottom
        }) && el.scrollWidth <= el.clientWidth
      })).toBe(true)
      await expect(button).not.toHaveAttribute('data-glass-ready')
      await expect(button.locator('svg')).toHaveCSS('transition-duration', '0s')
    }
    for (let i = 0; i < 3; i++) {
      if (i) await trigger.tap()
      await hero.getByRole('button', { name: 'Star' }).tap()
      await expect(hero.locator('[data-fab-action]')).toHaveCount(0)
    }
    await expect(trigger).toBeDisabled()
    await expect(hero.getByRole('status')).toHaveText('6 / 6 stickers')
    await hero.getByRole('button', { name: 'Undo sticker' }).tap()
    await expect(trigger).toBeEnabled()
  })
})
