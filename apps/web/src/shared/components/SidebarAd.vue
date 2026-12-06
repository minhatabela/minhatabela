<script setup lang="ts">
import AdSlot from './AdSlot.vue'

defineProps<{
  slot: string
  side?: 'left' | 'right'
}>()
</script>

<template>
  <div
    class="sidebar-ad hidden 2xl:block"
    :class="side === 'left' ? 'sidebar-ad--left' : 'sidebar-ad--right'"
  >
    <div class="sticky top-24">
      <AdSlot
        :slot="slot"
        format="vertical"
        :responsive="false"
      />
    </div>
  </div>
</template>

<style scoped>
.sidebar-ad {
  position: fixed;
  top: 0;
  bottom: 0;
  width: 160px;
  z-index: 10;
  pointer-events: none;
}
.sidebar-ad > div {
  pointer-events: auto;
}
.sidebar-ad--left {
  left: calc((100vw - 1400px) / 2 - 180px);
}
.sidebar-ad--right {
  right: calc((100vw - 1400px) / 2 - 180px);
}

@media (max-width: 1800px) {
  .sidebar-ad {
    display: none !important;
  }
}
</style>
