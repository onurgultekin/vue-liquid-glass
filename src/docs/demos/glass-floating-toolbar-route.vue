<script setup lang="ts">
import { computed, h, nextTick, ref } from 'vue'
import { ArrowDown, ArrowUp, Castle, Check, Coffee, Landmark, MapPin, Music, Ship, Trees } from '@lucide/vue'
import { GlassFloatingToolbar, type GlassFloatingToolbarContext } from 'nuxt-vue-liquid-glass'

const icons = { ferry: Ship, coffee: Coffee, park: Trees, tower: Castle, museum: Landmark, music: Music }
const stops = ref<{ name: string; icon: keyof typeof icons; visited: boolean }[]>([
  { name: 'Kadıköy', icon: 'ferry', visited: true },
  { name: 'Moda', icon: 'coffee', visited: false },
  { name: 'Gülhane', icon: 'park', visited: false },
  { name: 'Galata', icon: 'tower', visited: false },
  { name: 'Pera', icon: 'museum', visited: false },
  { name: 'Beyoğlu', icon: 'music', visited: false },
])
const selected = ref('')
const index = computed(() => stops.value.findIndex(stop => stop.name === selected.value))
const tools = computed(() => [
  { value: 'up', label: 'Move earlier', icon: h(ArrowUp), disabled: index.value <= 0 },
  { value: 'down', label: 'Move later', icon: h(ArrowDown), disabled: index.value === stops.value.length - 1 },
  { value: 'visit', label: 'Visited', pressed: stops.value[index.value]?.visited },
])
function update(action: string, context: GlassFloatingToolbarContext) {
  if (context.type !== 'object') return
  const at = stops.value.findIndex(stop => stop.name === context.value)
  const stop = stops.value[at]
  if (action === 'visit') stop.visited = !stop.visited
  else {
    stops.value.splice(at, 1)
    stops.value.splice(at + (action === 'up' ? -1 : 1), 0, stop)
    nextTick(() => context.target.scrollIntoView({ block: 'nearest' }))
  }
}
</script>

<template>
  <section class="trip">
    <header>
      <MapPin aria-hidden="true" :size="22" />
      <strong>İstanbul</strong>
      <span role="status">{{ stops.filter(stop => stop.visited).length }} / {{ stops.length }}</span>
    </header>
    <GlassFloatingToolbar v-slot="{ trigger }" mode="object" :items="tools" placement="bottom" :close-on-action="false"
      aria-label="Edit stop" class="itinerary" backdrop=".trip" @action="update">
      <button v-for="(stop, i) in stops" :key="stop.name" v-bind="trigger(stop.name)"
        :aria-label="'Edit ' + stop.name" class="stop" @click="selected = stop.name">
        <span class="stamp" :class="stop.icon"><component :is="icons[stop.icon]" :size="19" aria-hidden="true" /></span>
        <span>{{ stop.name }}</span>
        <Check v-if="stop.visited" :size="18" aria-label="Visited" />
        <span v-else class="index">0{{ i + 1 }}</span>
      </button>
    </GlassFloatingToolbar>
  </section>
</template>

<style scoped>
.trip { container-type: inline-size; width: 100%; max-width: 364px; border-radius: 24px; background: #f8f8ee; color: #143e36; overflow: clip; box-shadow: 0 14px 44px #0c433921 }
header { display: flex; align-items: center; gap: 8px; padding: 18px 6%; background: #154c46; color: #f0ffd3 }
strong { font-size: 22px; font-weight: 600; letter-spacing: -.04em }
header span { margin-left: auto; font-size: 13px; font-variant-numeric: tabular-nums }
.itinerary { max-height: 266px; overflow: auto; scrollbar-width: thin; padding: 8px; overscroll-behavior: contain }
.stop { display: flex; gap: 12px; align-items: center; width: 100%; padding: 10px; border-radius: 15px; font-size: 15px; font-weight: 550; cursor: pointer }
.stop:hover { background: #e6ebde }
.stop[aria-expanded=true] { background: #daedca; box-shadow: inset 0 0 0 1px #529044 }
.stamp { display: grid; place-items: center; width: 38px; height: 38px; flex-shrink: 0; border-radius: 13px; background: #bde8fe }
.coffee { background: #ffd5ab }
.park { background: #cbef9d }
.tower { background: #f5bccf }
.museum { background: #fce691 }
.music { background: #d7ceff }
.stop > :last-child { margin-left: auto }
.index { font-size: 12px; font-variant-numeric: tabular-nums; color: #596859 }
@container (width < 240px) { .stop { gap: 7px; padding-inline: 6px } }
</style>
