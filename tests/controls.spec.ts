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
  await expect(page.getByRole('menuitem', { name: 'Favourites' })).toBeVisible()
  await page.keyboard.press('ArrowLeft')
  await expect(page.getByRole('menuitem', { name: 'Favourites' })).toBeHidden()
  await page.keyboard.press('Escape')
  await expect(page.getByRole('menu')).toHaveCount(0)
  await page.locator('[data-demo="glass-menu-options"]').getByRole('button', { name: 'View' }).click()
  const check = page.getByRole('menuitemcheckbox', { name: 'Show sidebar' })
  await expect(check).toBeChecked()
  await check.click()
  await expect(check).not.toBeChecked()
  await page.getByRole('menuitemradio', { name: 'Grid' }).click()
  await expect(page.getByRole('menuitemradio', { name: 'Grid' })).toBeChecked()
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

test('input validates, clears, restores the caret and submits', async ({ page }) => {
  const stage = await demo(page, 'input')
  const input = stage.getByRole('textbox')
  const submit = stage.getByRole('button', { name: 'Subscribe' })
  await submit.click()
  await expect(stage.locator('[aria-hidden="true"]').getByText('Enter your email address.').first()).toBeVisible()
  await input.fill('name@example.org')
  await stage.getByRole('button', { name: 'Clear' }).click()
  await expect(input).toBeFocused()
  await expect(input).toHaveValue('')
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
  await expect(stage.locator('[data-reel="hour"] input')).toHaveAttribute('aria-valuenow', '10')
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
  await stage.getByRole('button', { name: 'Share This Album' }).click()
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
