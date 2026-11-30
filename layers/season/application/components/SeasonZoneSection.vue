<script setup lang="ts">
defineProps<{
  title: string
  subtitle?: string
  icon: string
  accent: string
  count?: number
}>()
</script>

<template>
  <UCard
    variant="subtle"
    class="h-full"
  >
    <div class="flex items-start gap-3 mb-2">
      <span
        class="flex size-9 shrink-0 items-center justify-center rounded-lg"
        :class="accent"
      >
        <UIcon
          :name="icon"
          class="size-5"
        />
      </span>
      <div class="flex flex-col">
        <h3 class="font-bold text-highlighted leading-tight">
          {{ title }}
          <span
            v-if="count !== undefined"
            class="ml-1 text-muted font-medium"
            >· {{ count }}</span
          >
        </h3>
        <p
          v-if="subtitle"
          class="text-sm text-muted"
        >
          {{ subtitle }}
        </p>
      </div>
    </div>
    <slot />
  </UCard>
</template>
