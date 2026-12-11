<script setup lang="ts">
import { GlassDialog, GlassDialogTrigger, GlassDialogContent, GlassDialogTitle, GlassDialogDescription, GlassDialogFooter, GlassDialogClose } from 'nuxt-vue-liquid-glass'
</script>

<template>
  <GlassDialog :alert="true">
    <GlassDialogTrigger>Close Draft</GlassDialogTrigger>
    <GlassDialogContent>
      <GlassDialogTitle>Save the changes to “Spring launch”?</GlassDialogTitle>
      <GlassDialogDescription>If you don’t, they will be lost.</GlassDialogDescription>
      <GlassDialogFooter stack>
        <GlassDialogClose>Cancel</GlassDialogClose>
        <GlassDialogClose variant="destructive" value="discard">Discard</GlassDialogClose>
        <GlassDialogClose variant="solid" value="save">Save</GlassDialogClose>
      </GlassDialogFooter>
    </GlassDialogContent>
  </GlassDialog>
</template>
