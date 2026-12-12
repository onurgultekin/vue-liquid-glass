import { execFileSync } from 'node:child_process'
import { copyFileSync, existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { basename, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium, expect } from '@playwright/test'
import { preview } from 'vite'
import { checkWorkspace } from './workspace.mjs'

// Build with the consumer's dependencies, outside of the source tree and its node_modules.
const root = fileURLToPath(new URL('../../', import.meta.url))
const app = mkdtempSync(join(tmpdir(), 'glass-consumer-vue-'))
const lock = JSON.parse(readFileSync(join(root, 'package-lock.json'), 'utf8'))
const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'))
const version = name => lock.packages['node_modules/' + name].version
const write = (file, content) => writeFileSync(join(app, file), content + '\n')
const run = (bin, args) => execFileSync(bin, args, { cwd: app, stdio: 'inherit' })
const tool = name => join(app, 'node_modules/.bin', name)
let server
let browser
try {
  const archive = resolve(process.argv[2] || join(root, 'public', pkg.name + '-' + pkg.version + '.tgz'))
  if (!existsSync(archive)) throw new Error('Run npm run archive first or pass the path to a .tgz.')
  copyFileSync(archive, join(app, 'kit.tgz'))
  write('package.json', JSON.stringify({
    private: true,
    type: 'module',
    dependencies: {
      vue: version('vue'),
      [pkg.name]: 'file:./kit.tgz',
    },
    devDependencies: Object.fromEntries(['@vitejs/plugin-vue', 'vite', 'typescript', 'vue-tsc'].map(name => [name, version(name)])),
  }))
  write('index.html', '<!doctype html><html lang="en"><head><title>Vue example</title></head><body><main id="app"></main><script type="module" src="/main.ts"></script></body></html>')
  write('main.ts', "import { createApp } from 'vue'\nimport App from './App.vue'\ncreateApp(App).mount('#app')")
  write('vite.config.mjs', "import vue from '@vitejs/plugin-vue'\nexport default { plugins: [vue()] }")
  write('tsconfig.json', JSON.stringify({
    compilerOptions: {
      target: 'ES2022', module: 'ESNext', moduleResolution: 'Bundler', types: ['vite/client'],
      strict: true, noEmit: true,
    },
    include: ['*.vue', 'main.ts'],
  }))
  copyFileSync(new URL('App.vue.fixture', import.meta.url), join(app, 'App.vue'))
  copyFileSync(new URL('Models.vue.fixture', import.meta.url), join(app, 'Models.vue'))
  copyFileSync(new URL('Workspace.vue.fixture', import.meta.url), join(app, 'Workspace.vue'))
  run('npm', ['install', '--ignore-scripts', '--no-audit', '--no-fund', '--prefer-offline'])
  for (const pkg of ['nuxt', 'tailwindcss', 'react', 'react-dom']) {
    expect(existsSync(join(app, 'node_modules', pkg))).toBe(false)
  }
  run(tool('vue-tsc'), ['--noEmit'])
  run(tool('vite'), ['build'])
  // The public barrel should let a bundler drop unrelated controls and their SDK code.
  write('button.js', "import { createApp, h } from 'vue'\nimport { GlassButton } from 'nuxt-vue-liquid-glass'\ncreateApp(() => h(GlassButton, null, () => 'Save')).mount('#app')")
  copyFileSync(new URL('measure.mjs', import.meta.url), join(app, 'measure.mjs'))
  run(process.execPath, ['measure.mjs'])
  server = await preview({ root: app, configFile: false, preview: { host: '127.0.0.1', port: 0 } })
  browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] })
  const page = await browser.newPage({ hasTouch: true })
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  await page.goto(server.resolvedUrls.local[0])
  const count = page.getByRole('button', { name: 'Count' })
  await expect(count).toHaveCSS('height', '40px')
  await expect(count).toHaveCSS('display', 'inline-flex')
  await expect(count).toHaveCSS('position', 'relative')
  await expect(page.locator('style[data-glass-style="liquid-glass"]')).toHaveCount(1)
  await expect(page.getByRole('link', { name: 'Details' })).toHaveAttribute('href', '#details')
  await count.click()
  await expect(page.locator('#details')).toContainText('in / 1')
  await page.getByRole('button', { name: 'Publish' }).click()
  await expect(page.locator('button[data-state="success"]')).toHaveCount(1)
  await page.getByRole('radio', { name: 'Inbox' }).press('ArrowRight')
  await expect(page.getByRole('radio', { name: 'Sent' })).toBeChecked()
  await expect(page.locator('#details')).toContainText('out / 2')
  expect(await page.locator('form').evaluate(form => new FormData(form).get('mailbox'))).toBe('out')
  // A second trip reuses the same canvas bounds. Vue must not hide them as
  // v-model updates the selected radio, even with only the packaged stylesheet.
  const mailbox = page.getByRole('radiogroup', { name: 'Mailbox' })
  const lens = mailbox.locator('canvas')
  for (const name of ['Inbox', 'Sent']) {
    const tab = mailbox.getByRole('radio', { name })
    await tab.click()
    await expect(tab).toBeChecked()
    await expect(mailbox).toHaveAttribute('data-glass-moving', '')
    await expect(tab.locator('[data-glass-highlight]')).toHaveCSS('opacity', '0')
    await expect(lens).toBeVisible()
    await expect(mailbox).not.toHaveAttribute('data-glass-moving')
    await expect(tab.locator('[data-glass-highlight]')).toHaveCSS('opacity', '1')
  }
  const toggle = page.getByRole('button', { name: 'Toggle glass' })
  await toggle.click()
  await expect(page.locator('style[data-glass-style],canvas')).toHaveCount(0)
  await toggle.click()
  await expect(page.locator('style[data-glass-style="liquid-glass"]')).toHaveCount(1)
  await expect(page.locator('#details')).toContainText('out / 2')
  await page.getByRole('button', { name: 'Show controls' }).click()
  const models = page.locator('#models')
  await page.getByRole('button', { name: 'Overview' }).click()
  await expect(models).toHaveText('1 / false / overview')
  await page.getByRole('button', { name: 'Next slide' }).click()
  await expect(models).toHaveText('2 / false / overview')
  await page.getByRole('button', { name: 'Start slide rotation' }).click()
  await expect(models).toHaveText('2 / true / overview')
  await checkWorkspace(page)
  expect(errors).toEqual([])
  console.log(basename(archive), 'passed plain Vue', version('vue'), 'type, production build, WebGL2 and fallback checks.')
} finally {
  await browser?.close()
  await server?.close()
  rmSync(app, { recursive: true, force: true })
}
