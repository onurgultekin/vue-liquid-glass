<script setup lang="ts">
import { Check, Copy } from '@lucide/vue'
import { useSite } from './useSite'

const props = defineProps<{ text?: string; url?: string }>()
const { ui } = useSite()
const copied = ref(false)
let timer: ReturnType<typeof setTimeout>
async function copy() {
  const text = props.url ? await $fetch<string>(props.url, { responseType: 'text' }) : props.text
  if (!text) return
  try {
    await navigator.clipboard.writeText(text)
    copied.value = true
    clearTimeout(timer)
    timer = setTimeout(() => { copied.value = false }, 1800)
  } catch {
    if (props.url) window.location.assign(props.url)
    else window.prompt(ui.value.code.copy, text)
  }
}
onUnmounted(() => clearTimeout(timer))
</script>

<template>
  <button class="chrome-button px-2.5 text-caption" @click="copy">
    <Check v-if="copied" :size="14" /><Copy v-else :size="14" />
    {{ copied ? ui.code.copied : url ? ui.docs.copyPage : ui.code.copy }}
  </button>
</template>
