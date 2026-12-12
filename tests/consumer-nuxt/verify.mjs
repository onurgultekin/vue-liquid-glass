import { execFileSync, spawn } from 'node:child_process'
import { copyFileSync, existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { createServer } from 'node:net'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { setTimeout as delay } from 'node:timers/promises'
import { fileURLToPath } from 'node:url'
import { chromium, expect } from '@playwright/test'
import { checkWorkspace } from '../consumer-vue/workspace.mjs'

// Install the same archive the docs offer, outside the checkout. No source aliases or Tailwind.
const root = fileURLToPath(new URL('../../', import.meta.url))
const app = mkdtempSync(join(tmpdir(), 'glass-consumer-nuxt-'))
const lock = JSON.parse(readFileSync(join(root, 'package-lock.json'), 'utf8'))
const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'))
const versions = names => Object.fromEntries(names.map(name => [name, lock.packages['node_modules/' + name].version]))
const write = (file, data) => writeFileSync(join(app, file), data + '\n')
const env = { ...process.env, NUXT_TELEMETRY_DISABLED: '1', CI: '1' }
const run = (bin, args) => execFileSync(bin, args, { cwd: app, env, stdio: 'inherit' })
const nuxt = join(app, 'node_modules/.bin/nuxt')
let server, browser
try {
  const archive = resolve(process.argv[2] || join(root, 'public', pkg.name + '-' + pkg.version + '.tgz'))
  if (!existsSync(archive)) throw new Error('Run npm run archive first or pass the path to a .tgz.')
  copyFileSync(archive, join(app, 'kit.tgz'))
  write('package.json', JSON.stringify({
    private: true, type: 'module',
    dependencies: { ...versions(['nuxt', 'vue', 'vue-router']), [pkg.name]: 'file:./kit.tgz' },
    devDependencies: versions(['typescript', 'vue-tsc', '@types/node']),
  }))
  write('nuxt.config.ts', "export default defineNuxtConfig({ compatibilityDate: '2025-07-15', typescript: { strict: true }, devtools: { enabled: false }, css: ['nuxt-vue-liquid-glass/style.css'] })")
  write('tsconfig.json', JSON.stringify({ files: [], references: ['app', 'server', 'shared', 'node'].map(name => ({ path: './.nuxt/tsconfig.' + name + '.json' })) }))
  copyFileSync(new URL('app.vue.fixture', import.meta.url), join(app, 'app.vue'))
  copyFileSync(new URL('../consumer-vue/Workspace.vue.fixture', import.meta.url), join(app, 'Workspace.vue'))
  run('npm', ['install', '--ignore-scripts', '--no-audit', '--no-fund', '--prefer-offline'])
  for (const name of ['tailwindcss', 'react', 'react-dom']) expect(existsSync(join(app, 'node_modules', name))).toBe(false)
  run(nuxt, ['typecheck'])
  run(nuxt, ['build'])
  const probe = createServer()
  await new Promise(resolve => probe.listen(0, '127.0.0.1', resolve))
  const port = String(probe.address().port)
  await new Promise(resolve => probe.close(resolve))
  server = spawn(process.execPath, ['.output/server/index.mjs'], {
    cwd: app, stdio: 'inherit', env: { ...env, NITRO_HOST: '127.0.0.1', NITRO_PORT: port },
  })
  const url = 'http://127.0.0.1:' + port
  let response
  for (let i = 0; i < 120 && server.exitCode === null; i++) {
    response = await fetch(url).catch(() => undefined)
    if (response) break
    await delay(100)
  }
  expect(response?.status).toBe(200)
  const html = await response.text()
  expect(html).toContain('data-glass-host')
  expect(html).toContain('0 / Home / low / false / 09:00 / false')
  for (const marker of [
    'data-glass-navbar', 'data-glass-dock', 'role="progressbar"', 'Sync your files', 'Settings', 'data-fab-trigger',
    'data-glass-island="music"', 'data-glass-media-player', 'First take', 'data-glass-magnifier',
    'data-glass-toolbar-target="clip"', 'data-glass-pull="idle"', 'data-glass-number-pad="decimal"',
  ]) {
    expect(html).toContain(marker)
  }
  browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] })
  const page = await browser.newPage({ reducedMotion: 'reduce', hasTouch: true })
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  page.on('console', entry => {
    if (entry.type() === 'error' || /hydration.*mismatch/i.test(entry.text())) errors.push(entry.text().slice(0, 300))
  })
  await page.goto(url)
  const button = page.getByRole('button', { name: 'Increment' })
  await expect(button).toHaveCSS('height', '40px')
  await expect(page.locator('style[data-glass-style="liquid-glass"]')).toHaveCount(1)
  await button.click()
  await page.getByRole('textbox', { name: 'Project' }).fill('Weekend')
  await page.getByRole('switch').click()
  await page.locator('[data-reel="minute"] input').press('ArrowUp')
  const trigger = page.locator('button[aria-expanded]').filter({ hasText: 'Low' })
  await trigger.press('Enter')
  await expect(page.getByRole('option', { name: 'High' })).toBeVisible()
  await page.keyboard.press('End')
  await page.keyboard.press('Enter')
  const summary = page.locator('main > output')
  await expect(summary).toHaveText('1 / Weekend / high / true / 09:05 / false')
  const data = await page.locator('form').evaluate(form => Object.fromEntries(new FormData(form)))
  expect(data).toMatchObject({ project: 'Weekend', priority: 'high', time: '09:05' })
  expect(data).toHaveProperty('reminder')
  await page.getByRole('button', { name: 'Details' }).click()
  await expect(page.getByRole('dialog', { name: 'Project details' })).toBeVisible()
  await expect(summary).toHaveText('1 / Weekend / high / true / 09:05 / true')
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog')).toBeHidden()
  await expect(summary).toHaveText('1 / Weekend / high / true / 09:05 / false')
  await checkWorkspace(page)
  expect(errors).toEqual([])
  console.log(archive, 'passed Nuxt', versions(['nuxt']).nuxt, 'type, build, SSR, hydration, keyboard, form, WebGL2 and fallback checks.')
} finally {
  await browser?.close()
  if (server && server.exitCode === null) {
    const stopped = new Promise(resolve => server.once('exit', resolve))
    server.kill('SIGTERM')
    await stopped
  }
  rmSync(app, { recursive: true, force: true })
}
