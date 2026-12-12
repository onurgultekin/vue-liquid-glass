---
name: liquid-glass
description: Use the Vue 3 Liquid Glass kit in a Vue or Nuxt app. Find live examples, install the npm package, configure CSS and test keyboard and motion behavior.
---

# Liquid Glass for Vue

1. Check for Vue 3.5+ in the consuming application. Install with `npm install nuxt-vue-liquid-glass@1.0.0`. For local testing, run `npm ci`, `npm run typecheck` and `npm run archive` in the kit checkout. Install the generated `public/nuxt-vue-liquid-glass-<version>.tgz` with `npm install <path-to-archive>` in the consuming application. See [README](../../README.md) for both frameworks.
2. Import `nuxt-vue-liquid-glass/style.css` once in the Vue entry point, or add it to the Nuxt `css` array. Use named imports from `nuxt-vue-liquid-glass`. Use slots for content and `v-model` for controlled values.
3. Find the relevant component in [the catalog](../../src/docs/content.ts). Its `hero` and `examples` IDs match [Vue filenames](../../src/docs/demos). Use the actual file as the API example. Adapt labels to the page language. The example layouts use Tailwind CSS 4. Icon examples use `@lucide/vue`.
4. Run `npm run docs` for local Markdown under `public/docs` or `public/tr/docs`. The full guide is `public/llms-full.txt`. For a source-only installation, `public/r/index.json` lists the bundles. Each `public/r/<slug>.json` contains file targets, sources and package dependencies. Preserve relative imports and licensing, and configure Tailwind CSS 4 to scan the copied files.
5. Check SSR and keyboard navigation, including focus return for dialogs. Verify default motion, reduced motion and the fallback with WebGL2 disabled. Test the narrowest supported viewport with real labels.

| Need | Starting point |
| --- | --- |
| Trigger an action | `GlassButton` or `GlassActionButton` for an async result |
| Keep actions nearby | `GlassFAB`, `GlassFloatingToolbar` |
| Navigate between destinations | `GlassDock`, `GlassNavbar` |
| Deliberate confirmation | `GlassSlideToConfirm` |
| Choose a view or option | `GlassTabs`, `GlassSelect` |
| Organize actions | `GlassButtonGroup`, `GlassMenu`, `GlassDropdownMenu` |
| Form controls | `GlassInput`, `GlassNumberPad`, `GlassDateReel`, `RangeSlider`, `Checkbox`, `Switch` |
| Search across collections | `GlassSearch` |
| Show information | `GlassBadge`, `GlassCard`, `GlassAccordion`, `GlassCarousel`, `GlassCounter` |
| Transient UI | `GlassDialog`, `GlassBottomSheet`, `GlassPopover`, `GlassTooltip`, `GlassToaster` |
| Track activity | `GlassProgress`, `GlassDynamicIsland` |
| Refresh a list | `GlassPullToRefresh` |
| Inspect details | `GlassMagnifier` |
| Play audio | `GlassMediaPlayer` |
| Full-page transition | `sweepPage` with a standard navigation fallback |
