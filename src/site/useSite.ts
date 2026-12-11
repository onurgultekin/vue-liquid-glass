import { DEFAULT_LOCALE, docsPath, localizedPath, resourceURL } from './i18n'
import { UI } from './ui'

export function useSite() {
  const route = useRoute()
  const { baseURL } = useRuntimeConfig().app
  const locale = computed(() => route.path.split('/')[1] === 'tr' ? 'tr' : DEFAULT_LOCALE)
  const path = computed(() => route.path.replace(/^\/tr(?=\/|$)/, '').replace(/\/$/, '') || '/')
  const link = (to: string) => localizedPath(to, locale.value)
  const resource = (to: string) => resourceURL(baseURL, to, locale.value)
  const doc = (slug: string) => link(docsPath(slug))
  const ui = computed(() => UI[locale.value])
  return { locale, path, link, doc, resource, ui }
}
