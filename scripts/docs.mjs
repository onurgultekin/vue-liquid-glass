import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { posix, dirname } from 'node:path'
import { preProcessFile } from 'typescript'
import { catalog, pages } from '../src/docs/content.ts'
import { archiveName, install, isPreview, previewInstall, sections } from '../src/docs/guides.ts'
import { releases } from '../src/docs/changelog.ts'
import { LOCALES, localizedPath, resourceURL, siteBase, siteURL } from '../src/site/i18n.ts'

const baseURL = siteBase(process.env.NUXT_APP_BASE_URL)
const previewDownload = isPreview && existsSync('public/' + archiveName)
  ? '[' + archiveName + '](' + siteURL(baseURL, '/' + archiveName) + ')'
  : ''
const { version, dependencies, peerDependencies } = JSON.parse(readFileSync('package.json', 'utf8'))
const read = path => readFileSync(path, 'utf8')
function output(path, body) {
  const filename = 'public' + path
  mkdirSync(dirname(filename), { recursive: true })
  writeFileSync(filename, body + '\n')
}
const outputJSON = (path, data) => output('/r/' + path + '.json', JSON.stringify(data, null, 2))

// Every source registry entry includes its transitive relative imports.
function registryItem(slug, entries, description) {
  const files = new Map()
  const deps = new Set()
  function visit(name) {
    if (name.startsWith('../') || posix.isAbsolute(name)) throw new Error('Outside kit: ' + name)
    if (files.has(name)) return
    const path = 'components/liquid-glass/' + name + '.ts'
    const content = read('src/' + path)
    files.set(name, { path, target: path, type: 'registry:file', content })
    for (const { fileName: specifier } of preProcessFile(content, true, true).importedFiles) {
      if (specifier.startsWith('.')) visit(posix.join(posix.dirname(name), specifier.replace(/\.ts$/, '')))
      else if (specifier === 'vue') deps.add('vue@' + peerDependencies.vue)
      else if (specifier.startsWith('@ui-sdk/')) {
        for (const [dep, v] of Object.entries(dependencies)) deps.add(dep + '@' + v)
      } else throw new Error('Non-portable import in ' + name + ': ' + specifier)
    }
  }
  entries.forEach(visit)
  const item = { name: slug, type: 'registry:block', description, dependencies: [...deps], files: [...files.values()], license: read('LICENSE') }
  outputJSON(slug, item)
  return { name: slug, description, dependencies: item.dependencies, href: siteURL(baseURL, '/r/' + slug + '.json') }
}

const items = catalog.map(page => registryItem(page.slug,
  page.slug === 'tabs' ? [page.entry, 'glass-counter'] : [page.entry], page.description.en))
items.unshift(registryItem('liquid-glass', ['index'], 'Liquid Glass UI for Vue 3'))
outputJSON('index', { name: 'nuxt-vue-liquid-glass', version, items })

const code = (lang, source) => ['```' + lang, source.trimEnd(), '```'].join('\n')
const demo = id => code('vue', read('src/docs/demos/' + id + '.vue'))
const bullets = items => items.map(s => '- ' + s).join('\n')
for (const l of LOCALES) {
  const tr = l === 'tr'
  const path = url => localizedPath(url, l)
  const resource = url => resourceURL(baseURL, url, l)
  const markdown = []
  const links = []
  for (const page of pages) {
    const slug = page.slug
    const component = catalog.find(p => p.slug === slug)
    const out = ['# ' + page.title[l], page.description[l]]
    if (component) {
      const c = component
      out.push('## ' + c.name, c.signature[l])
      if (isPreview) out.push(previewInstall[l])
      if (previewDownload) out.push(previewDownload)
      out.push(code('sh', install),
        code('ts', "import 'nuxt-vue-liquid-glass/style.css'"),
        demo(c.hero), '## ' + (tr ? 'Kullanım' : 'When to use'), bullets(c.use.map(x => x[l])),
        '## ' + (tr ? 'Alternatifler' : 'Alternatives'), bullets(c.avoid.map(x => x[l])))
      for (const d of c.examples) out.push('## ' + (d.title?.[l] ?? d.id), demo(d.id))
      out.push('## API')
      for (const row of c.props) out.push('### ' + row.name + '\n\n`' + row.type + '`' +
        (row.default ? ' (' + (tr ? 'varsayılan ' : 'default ') + row.default + ')' : '') + '\n\n' + row.description[l])
      if (c.a11y) out.push('## ' + (tr ? 'Erişilebilirlik' : 'Accessibility'), c.a11y[l])
      out.push('[JSON](' + resource('/r/' + slug + '.json') + ')')
    } else {
      for (const s of sections[slug]) {
        out.push('## ' + s.title[l], s.body[l])
        if (s.download && previewDownload) out.push(previewDownload)
        if (s.code) out.push(code(s.file === 'Terminal' ? 'sh' : s.file.split('.').pop(), s.code))
        if (s.href) out.push(resource(s.href))
      }
      if (slug === 'introduction') out.push(bullets(catalog.map(c => '[' + c.name + '](' + resource('/docs/' + c.slug + '.md') + ')')))
    }
    const url = path('/docs/' + slug + '.md')
    links.push('[' + (component?.name ?? page.title[l]) + '](' + siteURL(baseURL, url) + ') — ' + page.description[l])
    const body = out.join('\n\n')
    output(url, body)
    markdown.push(body)
  }
  const title = '# Liquid Glass UI · Vue 3 · Nuxt'
  output(path('/llms.txt'), title + '\n\n' + bullets(links))
  output(path('/llms-full.txt'), title + '\n\n' + markdown.join('\n\n---\n\n'))
  output(path('/changelog.md'), releases.map(r => '# v' + r.version + '\n\n' + bullets(r.changes.map(change => change[l]))).join('\n\n'))
}
console.log('Generated ' + items.length + ' registry entries and ' + (LOCALES.length * pages.length) + ' Markdown pages.')
