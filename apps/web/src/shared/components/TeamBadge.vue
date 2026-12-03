<script setup lang="ts">
defineProps<{
  emblem: string
  team: string
}>()
</script>

<template>
  <div class="flex items-center gap-2">
    <img
      class="h-6 w-6"
      :src="emblem"
      :alt="team"
    />
    <span class="font-bold">{{ team }}</span>
  </div>
</template>
