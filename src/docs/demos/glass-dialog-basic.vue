<script setup lang="ts">
import { h, ref } from 'vue'
import { Pencil } from '@lucide/vue'
import { GlassDialog, GlassDialogTrigger, GlassDialogContent, GlassDialogTitle, GlassDialogDescription, GlassDialogFooter, GlassDialogClose } from 'nuxt-vue-liquid-glass'

const name = ref('Spring launch')
function save(event: SubmitEvent) {
  name.value = String(new FormData(event.currentTarget as HTMLFormElement).get('name')).trim()
}

// The grid makes the refraction visible against a plain background.
const rows = 7
function fade(i: number) {
  const x = (i % 13 - 6) / 6.5
  const y = (Math.floor(i / 13) - (rows - 1) / 2) / (rows / 2)
  return Math.min(1, Math.max(0, (1 - Math.hypot(x, y)) / 0.45))
}
</script>

<template>
  <div class="relative isolate flex h-[22rem] w-full max-w-xl items-center justify-center">
    <div aria-hidden="true" class="absolute top-1/2 left-1/2 -z-10 grid -translate-x-1/2 -translate-y-1/2 grid-cols-[repeat(13,40px)]">
      <span v-for="i in 13 * rows" :key="i" class="relative size-10" :style="{ opacity: fade(i - 1) }">
        <span class="absolute inset-x-0 top-0 h-px bg-black/10 dark:bg-white/10" />
        <span class="absolute inset-y-0 left-0 w-px bg-black/10 dark:bg-white/10" />
      </span>
    </div>
    <GlassDialog>
      <GlassDialogTrigger size="lg" :icon="h(Pencil)" icon-position="start">{{ name }}</GlassDialogTrigger>
      <GlassDialogContent>
        <GlassDialogTitle>Rename Board</GlassDialogTitle>
        <GlassDialogDescription>Everyone on the team will see the new name.</GlassDialogDescription>
        <form method="dialog" class="flex flex-col gap-4" @submit="save">
          <input name="name" aria-label="Board name" :value="name" required autocomplete="off" class="-mx-2 h-12 rounded-full bg-current/8 px-5 outline-none placeholder:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3291FF]" />
          <GlassDialogFooter>
            <GlassDialogClose>Cancel</GlassDialogClose>
            <GlassDialogClose type="submit" variant="solid">Save</GlassDialogClose>
          </GlassDialogFooter>
        </form>
      </GlassDialogContent>
    </GlassDialog>
  </div>
</template>
