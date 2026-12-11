import { docsPath, localizedPath } from './i18n'
import { UI } from './ui'

export function useSite() {
  const route = useRoute()
  const locale = computed(() => route.path.split('/')[1] === 'tr' ? 'tr' : 'en')
  const path = computed(() => route.path.replace(/^\/tr(?=\/|$)/, '').replace(/\/$/, '') || '/')
  const link = (to: string) => localizedPath(to, locale.value)
  const doc = (slug: string) => link(docsPath(slug))
  const ui = computed(() => UI[locale.value])
  return { locale, path, link, doc, ui }
}
