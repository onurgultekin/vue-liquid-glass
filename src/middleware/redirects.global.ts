export default defineNuxtRouteMiddleware(to => {
  const clean = to.path.replace(/\/$/, '')
  const path = clean.replace(/^(\/tr)?\/docs\/glass-/, '$1/docs/')
    .replace(/^(\/tr)?\/docs\/introduction$/, '$1/docs')
    .replace(/^(\/tr)?\/brand$/, '$1') || '/'
  if (path !== (clean || '/')) return navigateTo({ path, query: to.query, hash: to.hash }, { redirectCode: 301 })
})
