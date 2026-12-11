<script setup lang="ts">
import { computed, h, ref } from 'vue'
import { Crop, Layers, MousePointer, Type } from '@lucide/vue'
import { GlassTabs } from 'nuxt-vue-liquid-glass'

// Keep labels in the page language, including the server-rendered first paint.
const say = (en: string, tr: string) => [
  h('span', { class: '[&:lang(tr)]:hidden' }, en),
  h('span', { class: 'hidden [&:lang(tr)]:inline' }, tr),
]
const tools = [
  {
    value: 'select',
    label: say('Select', 'Seç'),
    icon: h(MousePointer),
    hint: say('Move, align and resize layers', 'Katmanları taşı, hizala, boyutlandır'),
  },
  {
    value: 'crop',
    label: say('Crop', 'Kırp'),
    icon: h(Crop),
    hint: say('Trim frame to 16:9 or 4:5', 'Kareyi 16:9 ya da 4:5 olarak kırp'),
  },
  { value: 'text', label: say('Type', 'Yazı'), icon: h(Type), hint: say('Add heading or caption text', 'Başlık ya da alt yazı ekle') },
  {
    value: 'layers',
    label: say('Layers', 'Katmanlar'),
    icon: h(Layers),
    hint: say('Group, mask and reorder', 'Grupla, maskele, yeniden sırala'),
  },
]
const tool = ref('select')
const current = computed(() => tools.find((item) => item.value === tool.value)!)
const Title = () => current.value.label
const Hint = () => current.value.hint
</script>

<template>
  <div class="flex items-center gap-8">
    <GlassTabs v-model="tool" orientation="vertical" size="lg" aria-label="Tools" :options="tools" />
    <div class="w-44 rounded-2xl bg-black/[0.04] p-4 dark:bg-white/[0.06]">
      <p class="text-sm font-semibold text-neutral-900 dark:text-white"><Title /></p>
      <p class="mt-1 text-xs leading-relaxed text-neutral-500 dark:text-neutral-400"><Hint /></p>
    </div>
  </div>
</template>
