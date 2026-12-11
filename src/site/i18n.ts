export const REPO_URL = 'https://github.com/onurgultekin/vue-liquid-glass'
export const UPSTREAM_REPO_URL = 'https://github.com/bilalgursen/liquid-glass'
export const LOCALES = ['en', 'tr'] as const
export type Locale = (typeof LOCALES)[number]
export type L = Record<Locale, string>
export const DEFAULT_LOCALE = 'en'
export const THEME_KEY = 'liquid-glass-theme'
export const ENTERED_KEY = 'liquid-glass-entered'
export const localizedPath = (path: string, locale: Locale) =>
  locale === 'tr' ? '/tr' + (path === '/' ? '' : path) : path
export const docsPath = (slug: string) => slug === 'introduction' ? '/docs' : '/docs/' + slug

// NuxtLink adds the router base automatically. Static files and metadata need it explicitly.
export const siteBase = (base = '/') => base.replace(/\/*$/, '/')
export const siteURL = (base: string, path: string) => siteBase(base) + path.replace(/^\//, '')
export const iconURL = (base: string, path = '/favicon.svg') => siteURL(base, path) + '?v=2'
export const resourceURL = (base: string, path: string, locale: Locale) =>
  siteURL(base, path.startsWith('/r/') ? path : localizedPath(path, locale))
