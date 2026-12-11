import { defineAsyncComponent, type Component } from 'vue'

// The code tab and Markdown both show the same .vue file that renders the preview.
const modules = import.meta.glob<{ default: Component }>('./demos/*.vue')
const sources = import.meta.glob<string>('./demos/*.vue', { query: '?raw', import: 'default', eager: true })
export const demos = Object.fromEntries(Object.entries(modules).map(([path, load]) => [
  path.slice('./demos/'.length, -'.vue'.length),
  { component: defineAsyncComponent(load), source: sources[path]!.trimEnd() },
]))
