<script setup lang="ts">
import { onMounted, ref } from 'vue'

const props = defineProps<{
  format?: 'auto' | 'rectangle' | 'vertical' | 'horizontal'
  layout?: string
  slot: string
  responsive?: boolean
  class?: string
}>()

const loaded = ref(false)

onMounted(() => {
  if (localStorage.getItem('consent') !== 'true') return

  try {
    ;(window as any).adsbygoogle = (window as any).adsbygoogle || []
    ;(window as any).adsbygoogle.push({})
    loaded.value = true
  } catch {}
})
</script>

<template>
  <div :class="['ad-container', props.class]">
    <ins
      class="adsbygoogle"
      :style="loaded ? 'display:block' : 'display:none'"
      data-ad-client="ca-pub-8459823536205931"
      :data-ad-slot="props.slot"
      :data-ad-format="props.format ?? 'auto'"
      :data-ad-layout="props.layout"
      :data-full-width-responsive="props.responsive !== false ? 'true' : undefined"
    ></ins>
  </div>
</template>

<style scoped>
.ad-container {
  min-height: 1px;
}
</style>
