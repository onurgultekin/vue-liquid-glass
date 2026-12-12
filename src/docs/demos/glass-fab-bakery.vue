<script setup lang="ts">
import { computed, h, reactive, ref } from 'vue'
import { Coffee, Cookie, Croissant, RotateCcw } from '@lucide/vue'
import { GlassFAB } from 'nuxt-vue-liquid-glass'

const menu = [
  { value: 'coffee', label: 'Coffee', icon: h(Coffee), price: 4, stock: 3 },
  { value: 'croissant', label: 'Croissant', icon: h(Croissant), price: 3, stock: 1 },
  { value: 'cookie', label: 'Cookie', icon: h(Cookie), price: 2, stock: 4 },
]
const open = ref(false)
const bag = reactive<Record<string, number>>({ coffee: 1, croissant: 1, cookie: 0 })
const actions = computed(() => menu.map(item => ({ ...item, disabled: bag[item.value] >= item.stock })))
const total = computed(() => menu.reduce((sum, item) => sum + bag[item.value] * item.price, 0))
function clear() {
  open.value = false
  for (const item of menu) bag[item.value] = 0
}
</script>

<template>
  <div class="relative isolate w-full max-w-[328px] rounded-[26px] bg-[#fff2d7] px-5 py-6 text-[#543823] dark:bg-[#372719] dark:text-[#fff2d7]">
    <h4 class="font-serif text-2xl tracking-tight">Little Loaf</h4>
    <p class="mt-1 text-xs font-medium">{{ open ? 'Available' : 'Takeaway order' }}</p>
    <ul class="mt-px mb-2">
      <li v-for="item in menu" :key="item.value" class="flex h-[54px] items-center gap-2 text-sm tabular-nums">
        <template v-if="open">
          <span class="sr-only">{{ item.label }}</span>
          <span class="text-xs font-medium">{{ item.stock - bag[item.value] }} left</span>
        </template>
        <template v-else>
          <span>{{ bag[item.value] }} × {{ item.label }}</span>
          <span class="flex-1 border-b border-dotted border-current/35" />
          <span>${{ bag[item.value] * item.price }}</span>
        </template>
      </li>
    </ul>
    <div class="flex items-center justify-between border-t border-dashed border-current/40 pt-3">
      <button type="button" class="flex h-10 cursor-pointer items-center gap-1 text-xs font-medium disabled:opacity-40"
        :disabled="!total" @click="clear"><RotateCcw aria-hidden="true" class="size-3.5" /> Clear</button>
      <p role="status" class="font-semibold tabular-nums">Total ${{ total }}</p>
    </div>
    <GlassFAB v-model="open" aria-label="Add to order" :actions="actions" direction="down"
      class="absolute top-4 right-4" @select="bag[$event]++" />
  </div>
</template>
