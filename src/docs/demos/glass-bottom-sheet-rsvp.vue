<script setup lang="ts">
import { ref } from 'vue'
import { ArrowUpRight, Ticket } from '@lucide/vue'
import { GlassBottomSheet } from 'nuxt-vue-liquid-glass'

const open = ref(false)
const name = ref('')
const guests = ref(1)

function save(event: SubmitEvent) {
  const data = new FormData(event.currentTarget as HTMLFormElement)
  name.value = String(data.get('name')).trim()
  guests.value = Number(data.get('guests'))
  open.value = false
}
</script>

<template>
  <GlassBottomSheet v-model="open" :snap-points="[375]" title="Night Garden" description="Friday · 7 PM · Palm House" :dim="0.45">
    <template #trigger>
      <button class="relative isolate flex w-full max-w-[350px] cursor-pointer flex-col gap-10 overflow-hidden rounded-[24px] bg-[#24205c] p-5 text-left text-white shadow-lg">
        <span aria-hidden="true" class="absolute top-[46%] right-[10%] -z-10">
          <span v-for="i in 12" :key="i" class="absolute h-28 w-8 origin-top rounded-full bg-linear-to-b from-orange-200 to-[#fd7eab]"
            :style="{ transform: `rotate(${i * 30}deg) translateX(-50%)` }" />
        </span>
        <span class="inline-flex items-center gap-2 text-sm font-medium"><Ticket aria-hidden="true" class="size-4" /> Fri · 7 PM</span>
        <strong class="text-[38px] leading-[0.94] tracking-tight">Night<br />Garden</strong>
        <span class="flex max-w-full items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-semibold text-[#24205c]">
          <span class="truncate">{{ name ? `Edit RSVP · ${name} × ${guests}` : 'RSVP' }}</span>
          <ArrowUpRight aria-hidden="true" class="size-4 shrink-0" />
        </span>
      </button>
    </template>
    <form class="grid gap-5" @submit.prevent="save">
      <label class="grid gap-1.5 text-sm font-medium">
        Name on the list
        <input name="name" autocomplete="name" required pattern=".*\S.*" maxlength="48" :value="name"
          class="h-12 rounded-2xl bg-current/8 px-4 text-base" placeholder="Your name" />
      </label>
      <fieldset class="flex gap-2">
        <legend class="mb-1.5 text-sm font-medium">Party size</legend>
        <label v-for="i in 4" :key="i" class="relative flex-1 cursor-pointer">
          <input class="peer sr-only" type="radio" name="guests" :value="i" :checked="i === guests" />
          <span class="grid h-11 place-items-center rounded-xl bg-current/8 peer-checked:bg-[#423baa] peer-checked:text-white peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2">{{ i }}</span>
        </label>
      </fieldset>
      <button class="mt-1 h-12 cursor-pointer rounded-full bg-[#24205c] font-semibold text-white">Save RSVP</button>
    </form>
  </GlassBottomSheet>
</template>
