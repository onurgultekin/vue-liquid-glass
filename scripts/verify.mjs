import assert from 'node:assert/strict'
import { readFileSync, statSync } from 'node:fs'
import { catalog, pages } from '../src/docs/content.ts'
import { docsPath, LOCALES, localizedPath } from '../src/site/i18n.ts'

const root = '.output/public'
const read = path => readFileSync(root + path, 'utf8')
const { name, version } = JSON.parse(readFileSync('package.json', 'utf8'))
const archive = '/' + name + '-' + version + '.tgz'
assert.ok(statSync(root + archive).size > 1024, archive)
for (const l of LOCALES) {
  const path = url => localizedPath(url, l)
  const llms = read(path('/llms.txt'))
  const full = read(path('/llms-full.txt'))
  for (const p of pages) {
    const url = path(docsPath(p.slug))
    const html = read(url + '/index.html')
    assert.ok(html.includes('lang="' + l + '"'), url)
    assert.ok(html.includes(p.title[l]), url)
    const md = path('/docs/' + p.slug + '.md')
    assert.ok(llms.includes(md) && full.includes(read(md).trimEnd()), md)
    if (p.hero) assert.ok(html.includes('data-demo="' + p.hero + '"'), url)
    if (p.slug === 'installation') assert.ok(html.includes('href="' + archive + '"'), url)
  }
  for (const slug of ['/', '/sponsors', '/changelog']) {
    assert.ok(read(path(slug).replace(/\/$/, '') + '/index.html').includes('<h1'), slug)
  }
}
for (const slug of ['liquid-glass', ...catalog.map(p => p.slug)]) {
  const item = JSON.parse(read('/r/' + slug + '.json'))
  assert.ok(item.files.length > 0)
  for (const file of item.files) assert.equal(file.content, readFileSync('src/' + file.path, 'utf8'), file.path)
}
console.log('Verified localized HTML, Markdown, live demos, registry and package archive.')
