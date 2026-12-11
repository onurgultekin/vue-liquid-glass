<script setup lang="ts">
import { ref } from 'vue'
import { GlassDialog, GlassDialogTrigger, GlassDialogContent, GlassDialogTitle, GlassDialogDescription, GlassDialogFooter, GlassDialogClose } from 'nuxt-vue-liquid-glass'

const emptied = ref(false)
</script>

<template>
  <GlassDialog :alert="true">
    <GlassDialogTrigger>{{ emptied ? 'Trash empty' : 'Empty Trash' }}</GlassDialogTrigger>
    <GlassDialogContent>
      <GlassDialogTitle>Empty the trash?</GlassDialogTitle>
      <GlassDialogDescription>Three boards will be deleted for good. You can’t undo this.</GlassDialogDescription>
      <GlassDialogFooter>
        <GlassDialogClose>Cancel</GlassDialogClose>
        <GlassDialogClose variant="destructive" @click="emptied = true">Empty Trash</GlassDialogClose>
      </GlassDialogFooter>
    </GlassDialogContent>
  </GlassDialog>
</template>
