import { expect, test, type Page } from '@playwright/test'

const issues = new WeakMap<Page, string[]>()
test.beforeEach(({ page }) => {
  const errors: string[] = []
  issues.set(page, errors)
  page.on('pageerror', error => errors.push(error.message))
  page.on('console', entry => {
    if (/hydration.*mismatch|Unhandled error during execution/i.test(entry.text())) errors.push(entry.text().slice(0, 240))
  })
})
test.afterEach(({ page }) => { expect(issues.get(page)).toEqual([]) })

async function demo(page: Page, slug: string, id = 'glass-' + slug + '-basic') {
  await page.goto('/docs/' + slug)
  const stage = page.locator('[data-demo="' + id + '"]')
  await expect(stage).toBeVisible()
  // The stage is visible in the server HTML before Vue attaches event handlers.
  await expect(page.locator('#glass-critical')).toHaveCount(0)
  if (!['slider', 'switch', 'checkbox'].includes(slug)) {
    await expect(page.locator('style[data-glass-style="liquid-glass"]')).toHaveCount(1)
  }
  return stage
}

test('select opens from the keyboard, skips disabled entries and restores focus', async ({ page }) => {
  const stage = await demo(page, 'select')
  const trigger = stage.locator('button[aria-expanded]')
  await trigger.press('Enter')
  const list = page.getByRole('listbox')
  await expect(list).toBeVisible()
  await expect(list.getByRole('option', { name: /Pickup/ })).toHaveAttribute('aria-disabled', 'true')
  await page.keyboard.press('End')
  await page.keyboard.press('Enter')
  await expect(trigger).toContainText('Same day')
  await expect(trigger).toBeFocused()
  await trigger.click()
  await expect(list).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(trigger).toHaveAttribute('aria-expanded', 'false')
  await expect(trigger).toContainText('Same day')
})

test('menu supports nested keyboard navigation and persistent checkable items', async ({ page }) => {
  const stage = await demo(page, 'menu')
  await stage.getByRole('button', { name: 'More' }).click()
  await page.getByRole('menuitem', { name: 'Move to' }).press('ArrowRight')
  await expect(page.getByRole('menuitem', { name: 'Favourites' })).toBeFocused()
  await page.keyboard.press('ArrowLeft')
  await expect(page.getByRole('menuitem', { name: 'Favourites' })).toBeHidden()
  await expect(page.getByRole('menuitem', { name: 'Move to' })).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(page.getByRole('menu')).toHaveCount(0)
  const view = page.locator('[data-demo="glass-menu-options"]').getByRole('button', { name: 'View' })
  await view.click()
  const check = page.getByRole('menuitemcheckbox', { name: 'Sidebar' })
  await expect(check).toBeChecked()
  await check.click()
  await expect(check).not.toBeChecked()
  const date = page.getByRole('menuitemradio', { name: 'Date modified' })
  await date.click()
  await expect(date).toBeChecked()
  await page.keyboard.press('Escape')
  await expect(page.getByRole('menu')).toHaveCount(0)
  await view.click()
  await expect(check).not.toBeChecked()
  await expect(date).toBeChecked()
})

test('dropdown closes after selecting an action', async ({ page }) => {
  const stage = await demo(page, 'dropdown-menu')
  const trigger = stage.getByRole('button', { name: 'Options' })
  await trigger.click()
  await page.getByRole('menuitem', { name: 'Rename' }).click()
  await expect(trigger).toHaveAttribute('aria-expanded', 'false')
  await expect(page.getByRole('menu')).toHaveCount(0)
})

test('popover actions update the trigger label and close', async ({ page }) => {
  const stage = await demo(page, 'popover')
  await stage.getByRole('button', { name: 'Remind me' }).click()
  await page.getByRole('button', { name: 'Tomorrow morning' }).click()
  await expect(stage.locator('[data-slot="popover-trigger"]')).toHaveAccessibleName('Tomorrow morning')
  await expect(stage.locator('[data-slot="popover-trigger"]')).toHaveAttribute('aria-expanded', 'false')
})

test('dialog handles Escape, form submission, focus return and alert outside clicks', async ({ page }) => {
  const stage = await demo(page, 'dialog')
  const trigger = stage.getByRole('button', { name: 'Spring launch' })
  await trigger.press('Enter')
  const dialog = page.getByRole('dialog', { name: 'Rename Board' })
  await expect(dialog).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(dialog).toBeHidden()
  await expect(trigger).toBeFocused()
  await trigger.click()
  await dialog.getByRole('textbox').fill('New title')
  await dialog.getByRole('button', { name: 'Save' }).click()
  await expect(dialog).toBeHidden()
  await expect(stage.getByRole('button', { name: 'New title' })).toBeVisible()
  await page.locator('[data-demo="glass-dialog-alert"]').getByRole('button', { name: 'Empty Trash' }).click()
  const alert = page.getByRole('alertdialog')
  await expect(alert).toBeVisible()
  await expect(alert.getByRole('button', { name: 'Cancel' })).toBeFocused()
  await page.mouse.click(5, 5)
  await expect(alert).toBeVisible()
  await alert.getByRole('button', { name: 'Cancel' }).click()
  await expect(alert).toBeHidden()
})

test('input validates missing and invalid emails, then submits', async ({ page }) => {
  const stage = await demo(page, 'input')
  const input = stage.getByRole('textbox')
  const submit = stage.getByRole('button', { name: 'Subscribe' })
  await submit.click()
  await expect(stage.locator('[aria-hidden="true"]').getByText('Enter your email address.').first()).toBeVisible()
  await input.fill('invalid')
  await submit.click()
  await expect(stage.locator('[aria-hidden="true"]').getByText('Enter a valid email address.').first()).toBeVisible()
  await expect(input).toBeFocused()
  await input.fill('name@example.org')
  await submit.click()
  await expect(stage.getByRole('button', { name: 'Subscribed' })).toBeVisible()
})

test('search completes, runs actions and drops stale remote results', async ({ page }) => {
  const stage = await demo(page, 'search')
  const input = stage.locator('input')
  await input.fill('cal')
  await expect(stage.getByRole('option').first()).toContainText('Calendar')
  await expect(stage.getByRole('option').first().locator('svg')).toBeVisible()
  await input.press('Tab')
  await expect(input).toHaveValue('Calendar')
  await input.press('Enter')
  await expect(input).toHaveValue('')
  await expect(input).toHaveAttribute('placeholder', /Opened Calendar/)
  await input.fill('Ramadan')
  await input.fill('Hajj')
  await expect(stage.getByRole('option')).toHaveCount(1)
  await expect(stage.getByRole('option')).toContainText('Hajj checklist')
  await input.press('Escape')
  await expect(input).toHaveValue('')
})

test('date reel steps by five minutes, then reflects a parent update', async ({ page }) => {
  const stage = await demo(page, 'date-reel')
  const minute = stage.locator('[data-reel="minute"] input')
  await minute.press('ArrowUp')
  await expect(minute).toHaveAttribute('aria-valuenow', '5')
  await stage.getByRole('button', { name: 'In an hour' }).click()
  await expect(minute).toHaveAttribute('aria-valuenow', '0')
  await expect(stage.locator('p[aria-live]')).not.toBeEmpty()
  await stage.getByRole('button', { name: 'Tomorrow, 9:00' }).click()
  await expect(stage.locator('[data-reel="hour"] input')).toHaveAttribute('aria-valuenow', '9')
})

test('toast pile expands and clears', async ({ page }) => {
  const stage = await demo(page, 'toast')
  const notify = stage.getByRole('button', { name: 'Notify' })
  await notify.click()
  await notify.click()
  const toasts = page.locator('[data-glass-toast]')
  await expect(toasts).toHaveCount(2)
  await page.locator('[data-glass-toast][data-front]').click()
  await expect(page.locator('[data-slot="toast-region"][data-listed]')).toHaveCount(1)
  await page.getByRole('button', { name: 'Clear', exact: true }).click()
  await expect(toasts).toHaveCount(0)
})

for (const [slug, role] of [['switch', 'switch'], ['checkbox', 'checkbox']] as const) {
  test(slug + ' toggles by keyboard and pointer', async ({ page }) => {
    const stage = await demo(page, slug, slug)
    const toggle = stage.getByRole(role).first()
    await expect(toggle).toBeChecked()
    await toggle.press('Space')
    await expect(toggle).not.toBeChecked()
    await toggle.click()
    await expect(toggle).toBeChecked()
  })
}

test('slider exposes its keyboard value and tracks a pointer', async ({ page }) => {
  const stage = await demo(page, 'slider', 'range-slider')
  const input = stage.getByRole('slider')
  await input.press('ArrowRight')
  await expect(input).toHaveValue('41')
  const track = stage.locator('[data-slot="slider-track"]')
  const box = (await track.boundingBox())!
  await page.mouse.click(box.x + box.width * 0.8, box.y + box.height / 2)
  await expect(input).toHaveValue('80')
})

test('split menu uses its button group as the anchor', async ({ page }) => {
  const stage = await demo(page, 'dropdown-menu', 'glass-dropdown-menu-group')
  const trigger = stage.getByRole('button', { name: 'More' })
  await trigger.click()
  await expect(page.getByRole('menuitem', { name: 'Mark as read' })).toBeVisible()
  await page.getByRole('menuitem', { name: 'Mute thread' }).click()
  await expect(trigger).toHaveAttribute('aria-expanded', 'false')
})

test('inline dialog stays in its frame and closes with Command-period', async ({ page }) => {
  const stage = await demo(page, 'dialog', 'glass-dialog-inline')
  await stage.getByRole('button', { name: 'Share album' }).click()
  const dialog = stage.getByRole('dialog')
  await expect(dialog).toBeVisible()
  await expect(dialog).toHaveCSS('position', 'absolute')
  await page.keyboard.press('Meta+.')
  await expect(dialog).toBeHidden()
})

test('without WebGL, the frosted select remains operable', async ({ page }) => {
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext
    Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', {
      value(this: HTMLCanvasElement, kind: string, ...args: unknown[]) {
        return kind.startsWith('webgl') ? null : Reflect.apply(original, this, [kind, ...args])
      },
    })
  })
  const stage = await demo(page, 'select')
  const trigger = stage.locator('button[aria-expanded]')
  await trigger.click()
  await expect(page.locator('[data-glass-popup][data-glass-off]')).toBeVisible()
  await page.getByRole('option', { name: 'Express' }).click()
  await expect(trigger).toContainText('Express')
})

test('menu glass follows a close reversed in flight, then hands focus back from a hovered submenu', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  const stage = await demo(page, 'menu')
  const trigger = stage.getByRole('button', { name: 'More' })
  await trigger.evaluate(el => el.scrollIntoView({ block: 'center', behavior: 'instant' }))
  await expect(trigger).toHaveAttribute('data-glass-ready', '')
  const box = (await trigger.boundingBox())!
  const open = () => page.mouse.click(box.x + box.width / 2, box.y + box.height / 2)
  // Sample the moving surface, not just aria-expanded. A reset of canvas width or
  // height on a Vue update makes the spring run invisibly until the next resize.
  const trace = await trigger.evaluateHandle(button => {
    const frames: { closing: boolean; alpha: number; zoom: number; edge: string; width: number }[] = []
    const started = performance.now()
    const record = () => {
      const popup = document.querySelector<HTMLElement>('[data-glass-popup]')
      const list = popup?.querySelector<HTMLElement>('[data-glass-list]')
      const canvas = popup?.querySelector('canvas')
      const edge = popup?.querySelector<HTMLElement>('[data-glass-card-shadow]')?.style.inset
      if (popup && list && canvas && edge) {
        const style = getComputedStyle(list)
        frames.push({
          closing: popup.hasAttribute('data-ending-style'), alpha: Number(style.opacity),
          zoom: parseFloat(style.scale), edge, width: canvas.offsetWidth,
        })
      }
      if (button.isConnected && performance.now() - started < 7500 && (popup || !frames.length)) requestAnimationFrame(record)
    }
    requestAnimationFrame(record)
    return frames
  })
  const popup = page.locator('[data-glass-popup]')
  const list = popup.locator('[data-glass-list]')
  await open()
  await expect(list).toHaveCSS('opacity', '1')
  await page.mouse.click(1, 180)
  await page.waitForFunction(() => {
    const popup = document.querySelector<HTMLElement>('[data-glass-popup][data-ending-style]')
    return popup && popup.style.getPropertyValue('--glass-out') === '0.000'
  })
  await open()
  await expect(list).toHaveCSS('opacity', '1')
  await expect(list).toHaveCSS('scale', '1')
  const frames = await trace.jsonValue()
  const closing = frames.filter(frame => frame.closing)
  expect(closing.length).toBeGreaterThan(0)
  expect(new Set(frames.map(frame => frame.edge)).size).toBeGreaterThan(4)
  expect(frames.some(frame => frame.alpha > 0 && frame.alpha < 1)).toBe(true)
  expect(frames.some(frame => frame.zoom > 1.01)).toBe(true)
  expect(frames.every(frame => frame.width > 0)).toBe(true)
  await trace.dispose()
  await page.getByRole('menuitem', { name: 'Move to' }).hover()
  const archive = page.getByRole('menuitem', { name: 'Archive' })
  await expect(archive).toBeVisible()
  await archive.hover()
  await expect(archive).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(archive).toBeHidden()
  // UI SDK restores focus to the parent menu, then its trigger on a second Escape.
  await expect(popup).toHaveAttribute('data-slot', 'menu-content')
  await expect(popup).toBeFocused()
  await expect(page.getByRole('menuitem', { name: 'Move to' })).toHaveAttribute('aria-expanded', 'false')
  await page.keyboard.press('Escape')
  await expect(popup).toHaveCount(0)
  await expect(trigger).toBeFocused()
  await expect(trigger).not.toHaveAttribute('data-glass-morphing', '')
})

test('all four menu directions align with the corresponding edge and close repeatedly', async ({ page }) => {
  const stage = await demo(page, 'menu', 'glass-menu-sides')
  await stage.evaluate(el => el.scrollIntoView({ block: 'center', behavior: 'instant' }))
  for (const [label, side] of [['above', 'top'], ['to the left', 'left'], ['to the right', 'right'], ['below', 'bottom']]) {
    const trigger = stage.getByRole('button', { name: 'Open ' + label })
    await trigger.click()
    const panel = page.locator('[data-glass-popup]')
    await expect(panel).toHaveAttribute('data-side', side)
    await expect(panel.locator('[data-glass-list]')).toHaveCSS('opacity', '1')
    await expect(panel.locator('canvas')).toBeVisible()
    const a = (await trigger.boundingBox())!
    const b = (await panel.boundingBox())!
    const gap = side === 'top' ? a.y - b.y - b.height : side === 'bottom' ? b.y - a.y - a.height
      : side === 'left' ? a.x - b.x - b.width : b.x - a.x - a.width
    expect(Math.abs(gap - 8)).toBeLessThan(2)
    await page.keyboard.press('Escape')
    await expect(panel).toHaveCount(0)
  }
})

test('a centered popover stays reachable when its trigger is against either viewport edge', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 720 })
  const stage = await demo(page, 'popover')
  const trigger = stage.locator('[data-slot="popover-trigger"]')
  for (const edge of [665, 92]) {
    await trigger.evaluate((el, position) => {
      window.scrollBy({ top: el.getBoundingClientRect().top - position, behavior: 'instant' })
    }, edge)
    await trigger.click()
    const panel = page.locator('[data-glass-popup]')
    await expect(panel.locator('[data-glass-list]')).toHaveCSS('opacity', '1')
    const rect = (await panel.boundingBox())!
    expect(rect.y).toBeGreaterThanOrEqual(7)
    expect(rect.y + rect.height).toBeLessThanOrEqual(713)
    const action = edge > 300 ? 'Tomorrow morning' : 'In an hour'
    await page.getByRole('button', { name: action }).click()
    await expect(panel).toHaveCount(0)
    await expect(trigger).toHaveAccessibleName(action)
    await expect(trigger.locator('canvas')).toBeVisible()
  }
})

test('alert previews remember suppression and return the selected result', async ({ page }) => {
  const stage = await demo(page, 'dialog', 'glass-dialog-alert')
  await stage.getByRole('button', { name: 'Empty Trash' }).click()
  const alert = page.getByRole('alertdialog')
  await alert.getByRole('checkbox', { name: 'Don’t ask again' }).click()
  await alert.getByRole('button', { name: 'Empty Trash' }).click()
  await expect(alert).toBeHidden()
  await stage.getByRole('button', { name: 'Put them back' }).click()
  await stage.getByRole('button', { name: 'Empty Trash' }).click()
  await expect(stage.getByRole('button', { name: 'Put them back' })).toBeVisible()
  const draft = page.locator('[data-demo="glass-dialog-stack"]')
  await draft.getByRole('button', { name: 'Close Draft' }).click()
  await alert.getByRole('button', { name: 'Don’t Save' }).click()
  await expect(draft.getByRole('button', { name: 'Closed without saving' })).toBeVisible()
})

test('toaster custom slot carries the sender and reply action', async ({ page }) => {
  const stage = await demo(page, 'toast', 'glass-toast-custom')
  await stage.getByRole('button', { name: 'New message' }).click()
  const toast = page.locator('[data-glass-toast][data-front]')
  await expect(toast).toContainText('Hollis Grant')
  await expect(toast).toContainText('HG')
  await toast.getByRole('button', { name: 'Reply' }).click()
  await expect(stage.getByText('Replying to Hollis Grant')).toBeVisible()
})
