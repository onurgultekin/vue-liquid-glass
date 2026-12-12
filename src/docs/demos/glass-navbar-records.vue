<script setup lang="ts">
import { computed, ref } from 'vue'
import { ArrowDownAZ, ArrowUpAZ, Disc3, Heart } from '@lucide/vue'
import { GlassNavbar } from 'nuxt-vue-liquid-glass'

const collection = ref<HTMLElement>()
const descending = ref(false)
const favorites = ref(false)
const albums = ref([
  { name: 'Blue Hours', artist: 'Wilo', color: '#719fff', liked: true },
  { name: 'Cherry Sun', artist: 'Toma', color: '#ff674b', liked: false },
  { name: 'Daylight', artist: 'Helio', color: '#ffc337', liked: true },
  { name: 'Fog', artist: 'Alva', color: '#d3b5fb', liked: false },
  { name: 'Low Tide', artist: 'Reed', color: '#66d0ae', liked: true },
  { name: 'Signal', artist: 'Luma', color: '#f489bb', liked: false },
])
const rows = computed(() => {
  const visible = albums.value.filter(album => !favorites.value || album.liked)
  return descending.value ? visible.reverse() : visible
})

function filter(liked: boolean) {
  favorites.value = liked
  collection.value!.scrollTop = 0
}
</script>

<template>
  <div ref="collection" role="region" aria-label="Record collection" tabindex="0" data-records
    class="@container isolate h-80 w-full overflow-x-hidden overflow-y-auto rounded-3xl bg-[#f7f4ee] text-neutral-950 [scrollbar-width:thin] dark:bg-[#212125] dark:text-white">
    <GlassNavbar aria-label="Records" menu-label="Filter records" :scroll-target="collection" backdrop="[data-records]"
      :height="68" :compact-height="48" :collapse-distance="88" :mobile-at="400" :top="8" class="rounded-2xl">
      <template #brand><Disc3 class="me-1.5 hidden shrink-0 @min-[235px]:block" :size="19" /> Vinyl</template>
      <button type="button" :aria-pressed="!favorites" class="aria-pressed:bg-current/15" @click="filter(false)">All records</button>
      <button type="button" :aria-pressed="favorites" class="aria-pressed:bg-current/15" @click="filter(true)">Favorites</button>
      <template #actions>
        <button type="button" aria-label="Sort descending" :aria-pressed="descending" class="grid size-10 cursor-pointer place-items-center rounded-full bg-current/10" @click="descending = !descending">
          <component :is="descending ? ArrowUpAZ : ArrowDownAZ" :size="18" />
        </button>
      </template>
    </GlassNavbar>
    <div class="px-4 pt-4 pb-3">
      <div v-for="album in rows" :key="album.name" class="flex items-center gap-3 border-b border-current/10 py-3 last:border-0">
        <svg class="size-[clamp(46px,12vw,68px)] shrink-0 rounded-lg" aria-hidden="true" viewBox="0 0 72 72">
          <rect width="72" height="72" :fill="album.color" />
          <circle cx="36" cy="36" r="32" fill="#17171a" />
          <circle v-for="i in 6" :key="i" cx="36" cy="36" :r="13 + i * 3" fill="none" stroke="#fff" stroke-opacity=".16" stroke-width=".75" />
          <circle cx="36" cy="36" r="12" :fill="album.color" />
          <circle cx="36" cy="36" r="2" fill="#17171a" />
        </svg>
        <div class="min-w-0">
          <h4 class="text-sm leading-tight font-semibold tracking-tight">{{ album.name }}</h4>
          <p class="truncate text-xs opacity-70">{{ album.artist }}</p>
        </div>
        <button type="button" class="ms-auto grid size-10 shrink-0 cursor-pointer place-items-center rounded-full hover:bg-current/10" :aria-pressed="album.liked"
          :aria-label="`Favorite ${album.name}`" @click="album.liked = !album.liked">
          <Heart :size="18" :fill="album.liked ? 'currentColor' : 'none'" />
        </button>
      </div>
      <p v-if="!rows.length" class="py-10 text-center text-sm">No favorites yet.</p>
      <button type="button" class="block w-full cursor-pointer rounded-full bg-current/10 p-3 text-xs font-semibold" @click="filter(false)">Back to all records ↑</button>
    </div>
  </div>
</template>
