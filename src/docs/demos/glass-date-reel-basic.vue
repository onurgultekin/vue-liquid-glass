<script setup lang="ts">
import { computed, onMounted, ref, useId } from 'vue'
import { GlassDateReel, GlassButton } from 'nuxt-vue-liquid-glass'

const label = useId()
const value = ref<string | null>(null)
const changed = ref(false)
const pad = (n: number) => String(n).padStart(2, '0')
function setTime(days: number, hour = 9) {
  const d = new Date()
  d.setDate(d.getDate() + days)
  d.setHours(hour, 0, 0, 0)
  value.value = [d.getFullYear(), pad(d.getMonth() + 1), pad(d.getDate())].join('-') + 'T' + pad(hour) + ':00'
  changed.value = true
}
const nextMonday = () => (8 - new Date().getDay()) % 7 || 7
// Resolve the local date only after hydration.
onMounted(() => {
  setTime(1)
  changed.value = false
})
const display = computed(() => {
  if (!changed.value || !value.value) return ''
  const lang = document.documentElement.lang || undefined
  return new Date(value.value).toLocaleString(lang, {
    weekday: 'long', month: 'long', day: 'numeric', hour: lang === 'tr' ? '2-digit' : 'numeric', minute: '2-digit',
  })
})
</script>

<template>
  <div class="flex h-[26rem] w-full max-w-xl flex-col items-center justify-center gap-5">
    <span :id="label" class="sr-only">
      <span class="[&:lang(tr)]:hidden">Send at</span><span class="hidden [&:lang(tr)]:inline">Gönderim zamanı</span>
    </span>
    <GlassDateReel v-model="value" :aria-labelledby="label" :minute-step="5" @value-change="changed = true" />
    <div class="flex flex-wrap justify-center gap-2">
      <GlassButton size="sm" material="tinted" class="bg-orange-500 text-white" @click="setTime(0, Math.min(23, new Date().getHours() + 1))">
        <span class="[&:lang(tr)]:hidden">In an hour</span><span class="hidden [&:lang(tr)]:inline">Bir saat sonra</span>
      </GlassButton>
      <GlassButton size="sm" @click="setTime(1)">
        <span class="[&:lang(tr)]:hidden">Tomorrow, 9:00</span><span class="hidden [&:lang(tr)]:inline">Yarın, 09:00</span>
      </GlassButton>
      <GlassButton size="sm" material="tinted" class="bg-purple-600 text-white" @click="setTime(nextMonday())">
        <span class="[&:lang(tr)]:hidden">Monday, 9:00</span><span class="hidden [&:lang(tr)]:inline">Pazartesi, 09:00</span>
      </GlassButton>
    </div>
    <p aria-live="polite" class="h-5 text-sm text-neutral-500 tabular-nums dark:text-neutral-400">{{ display }}</p>
  </div>
</template>
