<script setup lang="ts">
import { ref, useId } from 'vue'
import { ArrowDown, ArrowUp, Bookmark, Compass } from '@lucide/vue'
import { GlassNavbar } from 'nuxt-vue-liquid-glass'

const id = useId()
const journal = ref<HTMLElement>()
const current = ref(0)
const islands = [
  { name: 'Milos', country: 'Greece', sky: '#58c5ec', haze: '#f4f9d5', sea: '#39b6bb' },
  { name: 'Capri', country: 'Italy', sky: '#50a9ef', haze: '#ffefa9', sun: '#fffded', far: '#8ba9af', near: '#266977', sea: '#27b7b5', coast: '#074a55' },
  { name: 'Skye', country: 'Scotland', sky: '#433678', haze: '#ffa091', sun: '#ffd4be', far: '#98649e', near: '#553e78', sea: '#675bac', coast: '#291d51' },
]
const saved = ref(islands.map(() => false))

function visit(index: number) {
  const page = journal.value!
  page.scrollTo({ top: page.clientHeight * index, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' })
}

function track() {
  const page = journal.value!
  current.value = Math.max(0, Math.min(islands.length - 1, Math.round(page.scrollTop / page.clientHeight)))
}
</script>

<template>
  <div data-bleed class="w-full px-3">
    <div ref="journal" tabindex="0" role="region" aria-label="Island journal" data-islands
      class="@container isolate h-[380px] overflow-x-hidden overflow-y-auto rounded-[28px] bg-amber-50 [scrollbar-width:none] dark:bg-slate-900" @scroll.passive="track">
      <GlassNavbar overlay aria-label="Islands" menu-label="Choose island" backdrop="[data-islands]" :mobile-at="414" :blur="2">
        <template #brand>
          <span class="flex items-center gap-1.5 text-[19px] font-bold tracking-[-0.05em]"><Compass :size="22" /> Roam</span>
        </template>
        <a v-for="(island, i) in islands" :key="island.name" :href="`#${id}-island-${i}`"
          :aria-current="current === i ? 'location' : undefined" @click.prevent="visit(i)">{{ island.name }}</a>
        <template #actions>
          <button type="button" class="grid size-10 cursor-pointer place-items-center rounded-full bg-slate-950 text-white dark:bg-white dark:text-slate-950"
            :aria-label="`Save ${islands[current].name}`" :aria-pressed="saved[current]" @click="saved[current] = !saved[current]">
            <Bookmark :size="18" :fill="saved[current] ? 'currentColor' : 'none'" />
          </button>
        </template>
      </GlassNavbar>

      <section v-for="(island, i) in islands" :id="`${id}-island-${i}`" :key="island.name"
        class="relative isolate flex h-full flex-col items-start justify-end overflow-hidden p-[clamp(20px,5cqw,36px)] text-white"
        :style="{ background: `linear-gradient(${island.sky}, ${island.haze} 58%, ${island.sea})` }">
        <svg v-if="i === 0" aria-hidden="true" class="absolute inset-0 -z-10 size-full" viewBox="0 0 640 380" preserveAspectRatio="xMidYMid slice">
          <path fill="#ffffef" d="M115 85q12-24 54-20 21-48 79-18 42-6 53 24 22-3 40 14ZM342 121q11-16 30-13 22-23 50-9 18-2 39 22Z" />
          <path fill="#73b8a7" d="M0 68q76 14 128 58 87 13 156 59Q411 133 483 130 581 74 640 80v131H0Z" />
          <path fill="#418e7f" d="M0 89q71 27 103 64 80 2 144 34H0ZM640 101q-90 4-120 44-72-9-128 43h248Z" />
          <path fill="#22abb6" d="M0 186h640v108H0Z" />
          <path stroke="#b5f8e1" stroke-width="2" d="M61 189h182m-125 8h63m33 7h21m90-9h50m-216 17h128m-31 8h45m-91 9h68m-78 7h36" />
          <path fill="#669b48" d="M0 161q60 14 76 35 68 0 111 24H0ZM640 118q-77 37-123 37-93 6-150 56-48 8-88 43l-3 86h364Z" />
          <path fill="#266747" d="M640 140q-39-1-90 43-106-14-158 32-81 2-137 80h385Z" />
          <g fill="#124737">
            <path v-for="x in [397, 413, 518, 540, 597]" :key="x" d="M0 0q-21-11 0-91Q21-11 0 0Z" :transform="`translate(${x},${245 - (x - 380) / 3}) scale(${x % 2 ? 1.2 : 0.92})`" />
          </g>
          <g v-for="[x, y] in [[441, 174], [493, 205], [288, 224], [416, 237], [551, 213]]" :key="x" :transform="`translate(${x},${y})`">
            <path fill="#bdd6d5" d="M0 0h43v54H0Z" />
            <path fill="#fff9e7" d="M31 0h39v54H31Z" />
            <path fill="#1f5e9f" d="M8 11h8v12H8Zm35 6h14v37H43Z" />
          </g>
          <path fill="#fff9e7" d="M314 175h67v105h-67Z" />
          <path fill="#d1e0df" d="M314 175h23v94h-23Z" />
          <path fill="#197dc7" d="M312 175a36 38 0 0 1 72 0Z" />
          <path fill="#175590" d="M312 175a36 38 0 0 1 36-38q-17 12-16 38Zm40 23a6 6 0 0 1 12 0v15h-12Z" />
          <path fill="#fefce8" d="M369 226h47v49h-47Z" />
          <path fill="#407e44" d="M640 200q-34 5-62 50-63-21-115 23-88-38-156 23l-39 84h372Z" />
          <path fill="#0e5143" d="M0 188q130 44 240 43 89-2 132 38 140-24 268-10v121H0Z" />
          <path fill="#083c35" d="M0 206q86 8 176 74 165 21 249 80 95-86 215-83v103H0Z" />
        </svg>
        <svg v-else aria-hidden="true" class="absolute inset-0 -z-10 size-full" viewBox="0 0 640 380" preserveAspectRatio="xMidYMid slice">
          <circle cx="396" cy="116" r="78" :fill="island.sun" />
          <path d="M0 86l89 23 70 49 42-12 40 16 53 36 67 7 34-17 43-4 98-66 62-6 42-34v155H0Z" :fill="island.far" />
          <path d="M0 110l77 13 28 24 53 14 20 20 43 3 58 26H0ZM640 120l-72 4-28 31-20 4-20 28-55 26h195Z" :fill="island.near" />
          <path d="M0 206h640v174H0Z" :fill="island.sea" />
          <path d="M0 206h640M266 213h124m11 0h58m-68 9h109m-140 6h59m-120 2h28m53 9h71m-148 9h99m48 13h76m-155 8h53m-46 12h37"
            :stroke="island.sun" stroke-width="3" stroke-linecap="round" opacity=".75" />
          <path d="M0 151l102 23 26 32 63 6 37 17H0ZM640 160l-65 33-13 24-58 10-17 12h153Z" :fill="island.coast" />
          <path d="M394 204v50h-29q21-20 29-50M398 214v40h16Z" fill="#fff9e6" />
          <path d="M361 257h59l-9 7h-43ZM0 222q85 9 139 26t121 54q53 33 170 16t210-62v124H0Z" :fill="island.coast" />
          <path d="M242 116q10-2 14 6 3-9 14-9m-45 20q7-1 10 4 2-6 9-6m35-28q5 0 8 4 1-5 8-5" fill="none" :stroke="island.coast" stroke-width="2.2" stroke-linecap="round" />
        </svg>
        <span aria-hidden="true" class="absolute inset-0 -z-10" style="background: linear-gradient(30deg, #061626aa, #04182a8a 36%, transparent 58%)" />
        <p class="text-[11px] font-semibold tracking-[0.18em] uppercase">0{{ i + 1 }} &nbsp; / &nbsp; {{ island.country }}</p>
        <h4 class="mt-1 text-[clamp(52px,12cqw,80px)] leading-none font-semibold tracking-[-0.07em]">{{ island.name }}</h4>
        <button type="button" class="mt-3 inline-flex min-h-9 cursor-pointer items-center gap-2 rounded-full text-[13px] font-medium" @click="visit((i + 1) % islands.length)">
          <template v-if="i < islands.length - 1"><ArrowDown :size="16" /> Scroll to {{ islands[i + 1].name }}</template>
          <template v-else><ArrowUp :size="16" /> Back to Milos</template>
        </button>
      </section>
    </div>
  </div>
</template>
