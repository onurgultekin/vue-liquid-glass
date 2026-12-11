<script setup lang="ts">
import CopyButton from './CopyButton.vue'
const props = defineProps<{ code: string; title?: string }>()
const parts = computed(() => props.code.split(/(\/\/[^\n]*|<!--.*?-->|"[^"\n]*"|'[^'\n]*'|<\/?[\w-]+|\b(?:const|let|function|return|import|from|export|async|await|new|default)\b)/g))
function kind(token: string) {
  if (/^\/\/|^<!--/.test(token)) return 'tok-comment'
  if (/^['"]/.test(token)) return 'tok-string'
  if (token.startsWith('<')) return 'tok-tag'
  return 'tok-keyword'
}
</script>

<template>
  <div class="min-w-0 overflow-hidden rounded-2xl border border-border bg-code">
    <div class="flex items-center justify-between border-b border-border px-3 py-1.5">
      <span class="font-mono text-caption text-muted-foreground">{{ title }}</span>
      <CopyButton :text="code" />
    </div>
    <pre tabindex="0" class="max-h-[34rem] overflow-auto p-5 font-mono text-ui leading-6"><code><span v-for="(part, i) in parts" :key="i" :class="i % 2 ? kind(part) : undefined">{{ part }}</span></code></pre>
  </div>
</template>
