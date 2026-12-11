<script setup lang="ts">
import { h, ref } from 'vue'
import { Pencil } from '@lucide/vue'
import { GlassDialog, GlassDialogTrigger, GlassDialogContent, GlassDialogTitle, GlassDialogDescription, GlassDialogFooter, GlassDialogClose } from 'nuxt-vue-liquid-glass'

const name = ref('Spring launch')
function save(event: SubmitEvent) {
  name.value = String(new FormData(event.currentTarget as HTMLFormElement).get('name')).trim()
}
</script>

<template>
  <GlassDialog>
    <GlassDialogTrigger size="lg" :icon="h(Pencil)" icon-position="start">{{ name }}</GlassDialogTrigger>
    <GlassDialogContent>
      <GlassDialogTitle>Rename Board</GlassDialogTitle>
      <GlassDialogDescription>Everyone on the team will see the new name.</GlassDialogDescription>
      <form method="dialog" class="flex flex-col gap-4" @submit="save">
        <input name="name" aria-label="Board name" :value="name" required autocomplete="off" class="rounded-2xl bg-black/5 px-4 py-3 dark:bg-white/10" />
        <GlassDialogFooter>
          <GlassDialogClose>Cancel</GlassDialogClose>
          <GlassDialogClose type="submit" variant="solid">Save</GlassDialogClose>
        </GlassDialogFooter>
      </form>
    </GlassDialogContent>
  </GlassDialog>
</template>
