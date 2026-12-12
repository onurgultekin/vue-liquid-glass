<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { Bell, CalendarDays, ChevronRight, CloudUpload, Heart, Minus, Music2, Pause, Phone, Plane, Play, Wifi } from '@lucide/vue'
import { GlassDynamicIsland } from 'nuxt-vue-liquid-glass'

const activities = [
  { id: 'music', label: 'Music', icon: Music2 },
  { id: 'call', label: 'Call', icon: Phone },
  { id: 'loading', label: 'Upload', icon: CloudUpload },
  { id: 'notification', label: 'Message', icon: Bell },
  { id: 'idle', label: 'Idle', icon: Minus },
] as const
type Activity = typeof activities[number]['id']
const tracks = [
  { title: 'Amber Sky', artist: 'Mira Sol', hue: 0 },
  { title: 'Soft Focus', artist: 'August Isle', hue: 112 },
  { title: 'Drift', artist: 'Ruby Falls', hue: 223 },
]
const activity = ref<Activity>('music')
const expanded = ref(false)
const playing = ref(true)
const connected = ref(false)
const endCall = ref<HTMLButtonElement>()
const index = ref(0)
const track = computed(() => tracks[index.value]!)
const saved = ref([false, false, false])
const elapsed = ref(58)
const progress = ref(0)
const touched = ref(false)
const screen = ref<HTMLElement>()
const title = computed(() => ({
  music: track.value.title, notification: 'Meet at gate 12?', call: 'Alex Rowe',
  loading: 'Boarding pass', idle: '',
})[activity.value])
const description = computed(() => ({
  music: track.value.artist, notification: 'Juno Kim', call: connected.value ? 'Connected' : 'Incoming call',
  loading: progress.value === 100 ? 'Uploaded' : 'Uploading', idle: '',
})[activity.value])
const time = (seconds: number) => Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0')

function skip(step: number) {
  index.value = (index.value + step + tracks.length) % tracks.length
  elapsed.value = 0
}
function select(value: Activity) {
  touched.value = true
  activity.value = value
  expanded.value = value !== 'idle'
  connected.value = false
  if (value === 'loading') progress.value = 0
}
onMounted(() => {
  // Let the compact player open once when the demo comes into view.
  watch(screen, (el, _, cleanup) => {
    if (!el || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let timer: number | undefined
    const observer = new IntersectionObserver(([entry]) => {
      clearTimeout(timer)
      if (entry?.isIntersecting) timer = window.setTimeout(() => {
        if (!touched.value) expanded.value = true
        observer.disconnect()
      }, 850)
    }, { threshold: .5 })
    observer.observe(el)
    cleanup(() => { observer.disconnect(); clearTimeout(timer) })
  }, { immediate: true })

  // Simulate playback and upload locally.
  watch([activity, playing, () => progress.value === 100], ([current, running, done], _, cleanup) => {
    if (current === 'music' && running) {
      const timer = window.setInterval(() => { if (++elapsed.value >= 180) skip(1) }, 1000)
      cleanup(() => clearInterval(timer))
    } else if (current === 'loading' && !done) {
      const timer = window.setInterval(() => { progress.value = Math.min(100, progress.value + 2) }, 80)
      cleanup(() => clearInterval(timer))
    }
  }, { immediate: true })
})
</script>

<template>
  <div data-bleed class="@container mx-auto w-full max-w-[428px] px-2">
    <div ref="screen" data-flight class="relative isolate h-[336px] overflow-hidden rounded-[54px] border-[5px] border-[#17181a] bg-[#f5f5fa] text-[#10101a] shadow-[0_15px_32px_-12px_#08081933,0_0_0_1px_#85858a] dark:bg-[#202125] dark:text-white"
      @pointerdown="touched = true" @keydown="touched = true">
      <div aria-hidden="true" class="absolute inset-x-7 top-[14px] flex h-[37px] items-center justify-between text-[15px] font-bold tracking-tight motion-safe:transition-opacity @max-[323px]:inset-x-4 @max-[260px]:inset-x-[9px] @max-[260px]:text-[11px] @max-[234px]:hidden" :class="expanded && 'opacity-0'">
        <span>9:41</span>
        <div class="flex items-center gap-1">
          <svg viewBox="0 0 18 12" class="w-[17px] fill-current @max-[336px]:hidden">
            <rect v-for="i in 4" :key="i" :x="(i-1)*4.5" :y="12-i*3" width="3.4" :height="i*3" rx=".9" />
          </svg>
          <Wifi :size="16" :stroke-width="3" class="@max-[310px]:hidden" />
          <svg viewBox="0 0 27 13" class="w-6">
            <rect x=".5" y=".5" width="23" height="12" rx="3.5" fill="none" stroke="currentColor" opacity=".45" />
            <rect x="2" y="2" width="18" height="9" rx="2" fill="currentColor" />
            <rect x="25" y="4.5" width="1.5" height="4" rx=".75" fill="currentColor" opacity=".55" />
          </svg>
        </div>
      </div>
      <div aria-hidden="true" class="px-5 pt-[70px] motion-safe:transition-[filter,opacity] motion-safe:duration-300 @max-[310px]:px-3"
        :class="expanded && 'opacity-55 blur-[1.4px]'">
        <div class="mb-3 flex items-center justify-between">
          <p class="text-[28px] leading-9 font-bold tracking-[-.045em]">My trips</p>
          <CalendarDays class="me-1 text-[#1376eb]" :size="22" />
        </div>
        <div class="rounded-[24px] bg-white p-4 shadow-sm shadow-black/5 @max-[290px]:p-3 dark:bg-[#313238]">
          <div class="mb-3 flex items-center gap-2 text-xs font-semibold">
            <span class="grid size-6 place-items-center rounded-full bg-[#1677ef] text-white"><Plane :size="14" fill="currentColor" /></span>
            Fri, 18 Sep
            <span class="ms-auto font-medium opacity-55">FL 208</span><ChevronRight :size="14" class="opacity-50" />
          </div>
          <div class="flex items-center justify-between gap-2">
            <div><p class="text-[26px] leading-8 font-semibold tracking-tight">IST</p><p class="text-xs opacity-60">Istanbul</p></div>
            <div class="flex flex-1 items-center gap-2 text-[#1677ef]">
              <span class="flex-1 border-t border-dashed border-current/40" /><Plane class="rotate-45" :size="16" fill="currentColor" /><span class="flex-1 border-t border-dashed border-current/40" />
            </div>
            <div class="text-right"><p class="text-[26px] leading-8 font-semibold tracking-tight">FCO</p><p class="text-xs opacity-60">Rome</p></div>
          </div>
          <div class="mt-4 flex justify-between border-t border-dashed border-current/15 pt-3 text-[13px] font-semibold">
            <p><span class="block text-xs font-normal opacity-60">Boarding</span>11:20</p>
            <p><span class="block text-xs font-normal opacity-60">Gate</span>B12</p>
            <p><span class="block text-xs font-normal opacity-60">Seat</span>14A</p>
          </div>
        </div>
      </div>
      <div class="absolute inset-x-[14px] top-[14px] @max-[310px]:inset-x-2">
        <GlassDynamicIsland v-model:expanded="expanded" v-model:playing="playing" :mode="activity === 'call' ? 'notification' : activity"
          :title="title" :description="description" :progress="progress" backdrop="[data-flight]"
          :style="{ '--island-wave-color': ['#ff866b', '#92d996', '#85acff'][index] }">
          <template #icon>
            <svg v-if="activity === 'music'" viewBox="0 0 60 60" class="size-full" :style="{ filter: 'hue-rotate(' + track.hue + 'deg)' }">
              <rect width="60" height="60" fill="#ff9841" />
              <circle cx="39" cy="18" r="26" fill="#ffde86" />
              <path d="M-5 56Q22 30 36-4H68V64H-5Z" fill="#ee453c" />
              <path d="M-5 61Q26 60 67 8V65H-5Z" fill="#5a1940" />
              <path d="M2 13Q30 14 55 55M-2 25Q25 18 49 65M2 7Q28 7 61 54" fill="none" stroke="#fff0cf" />
            </svg>
            <span v-else-if="activity === 'loading'" class="grid size-full place-items-center bg-[#127bfd] text-white"><Plane class="size-3/5" fill="currentColor" /></span>
            <span v-else class="grid size-full place-items-center rounded-full bg-gradient-to-b from-[#a7b8d6] to-[#5a6780] text-[15px] font-medium">{{ activity === 'call' ? 'AR' : 'JK' }}</span>
          </template>
          <template v-if="activity === 'call'" #actions>
            <div class="flex gap-3 @max-[290px]:gap-1">
              <button ref="endCall" type="button" :aria-label="connected ? 'End call' : 'Decline'" class="grid size-12 cursor-pointer place-items-center rounded-full bg-[#ff383d] @max-[290px]:size-9" @click="select('idle')">
                <Phone class="size-1/2 rotate-[135deg]" fill="currentColor" />
              </button>
              <button v-if="!connected" type="button" aria-label="Answer" class="grid size-12 cursor-pointer place-items-center rounded-full bg-[#34c759] @max-[290px]:size-9" @click="connected = true; endCall?.focus()">
                <Phone class="size-1/2" fill="currentColor" />
              </button>
            </div>
          </template>
          <template v-if="activity === 'music'" #default="{ togglePlayback }">
            <div class="flex h-6 items-center gap-2 text-[11px] font-semibold text-[#adadaf] tabular-nums">
              <span>{{ time(elapsed) }}</span>
              <div class="relative flex h-6 min-w-0 flex-1 items-center rounded-full has-[:focus-visible]:outline-2">
                <div class="h-[5px] w-full overflow-hidden rounded-full bg-white/25">
                  <div class="h-full rounded-full bg-white/90" :style="{ width: elapsed / 1.8 + '%' }" />
                </div>
                <input v-model.number="elapsed" aria-label="Playback position" type="range" min="0" max="180"
                  class="absolute inset-0 size-full cursor-pointer opacity-0" />
              </div>
              <span>−{{ time(180-elapsed) }}</span>
            </div>
            <div class="grid h-[52px] grid-cols-[1fr_3fr_1fr] items-center @max-[260px]:grid-cols-[0fr_3fr_1fr] [&_button]:grid [&_button]:size-11 [&_button]:cursor-pointer [&_button]:place-items-center [&_button]:rounded-full [&_button]:active:opacity-60 @max-[260px]:[&_button]:size-9">
              <span />
              <div class="flex items-center justify-evenly gap-2">
                <button type="button" aria-label="Previous track" @click="skip(-1)">
                  <svg aria-hidden="true" viewBox="0 0 36 24" class="h-7 w-9 rotate-180 fill-white @max-[260px]:w-8"><path d="M2 4Q2 0 6 3L17 10V4Q17 0 21 3L33 10Q36 12 33 14L21 21Q17 24 17 20V14L6 21Q2 24 2 20Z" /></svg>
                </button>
                <button type="button" :aria-label="playing ? 'Pause' : 'Play'" @click="togglePlayback">
                  <component :is="playing ? Pause : Play" aria-hidden="true" :size="32" fill="currentColor" />
                </button>
                <button type="button" aria-label="Next track" @click="skip(1)">
                  <svg aria-hidden="true" viewBox="0 0 36 24" class="h-7 w-9 fill-white @max-[260px]:w-8"><path d="M2 4Q2 0 6 3L17 10V4Q17 0 21 3L33 10Q36 12 33 14L21 21Q17 24 17 20V14L6 21Q2 24 2 20Z" /></svg>
                </button>
              </div>
              <button type="button" class="justify-self-end" aria-label="Save track" :aria-pressed="saved[index]" @click="saved[index] = !saved[index]">
                <Heart aria-hidden="true" :size="20" :fill="saved[index] ? '#ff5778' : 'none'" :color="saved[index] ? '#ff5778' : '#ccc'" />
              </button>
            </div>
          </template>
        </GlassDynamicIsland>
      </div>
    </div>

    <div role="group" aria-label="Activity" class="mt-5 flex justify-between gap-1" @pointerdown.stop>
      <button v-for="item in activities" :key="item.id" type="button" :aria-pressed="activity === item.id" :aria-label="item.label"
        class="flex min-h-12 min-w-0 flex-1 cursor-pointer flex-col items-center justify-center gap-1 rounded-xl text-xs font-medium hover:bg-current/5 aria-pressed:text-[#0a67d7] dark:aria-pressed:text-[#71b8ff]"
        @click="select(item.id)">
        <component :is="item.icon" aria-hidden="true" :size="20" :stroke-width="activity === item.id ? 2.6 : 1.8" />
        <span class="hidden @min-[286px]:inline">{{ item.label }}</span>
      </button>
    </div>
  </div>
</template>
