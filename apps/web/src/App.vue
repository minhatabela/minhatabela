<script setup lang="ts">
import { useRoute } from 'vue-router'
import { computed } from 'vue'
import DefaultLayout from '@/layouts/DefaultLayout.vue'

const route = useRoute()
const useLayout = computed(() => route.meta.layout !== false)
</script>

<template>
  <UApp>
    <DefaultLayout v-if="useLayout">
      <RouterView />
    </DefaultLayout>
    <RouterView v-else />
  </UApp>
</template>
