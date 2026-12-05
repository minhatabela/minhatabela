<script setup lang="ts">
import { ref, inject, onMounted } from 'vue'
import { seasonRepoKey } from '@/shared/infra/providers'

const repo = inject(seasonRepoKey)!
const champion = ref<{ team: string; points: number; clinched: boolean }>()
const emit = defineEmits<{ dismissed: [] }>()
const dismissed = ref(localStorage.getItem('announcement-dismissed') === '2026')

async function load() {
  try {
    const summary = await repo.getSummary(2026)
    if (summary.champion?.clinched) {
      champion.value = summary.champion
    }
  } catch {}
}

function dismiss() {
  dismissed.value = true
  localStorage.setItem('announcement-dismissed', '2026')
  emit('dismissed')
}

onMounted(() => load())
</script>

<template>
  <div
    v-if="champion && !dismissed"
    class="announcement-bar fixed left-0 right-0 top-0 z-[60] flex items-center justify-center gap-2 px-4 py-1.5 text-center text-xs sm:text-sm"
  >
    <UIcon
      name="i-lucide-trophy"
      class="text-primary text-xs"
    />
    <span>
      Temporada 2026 encerrada —
      <strong>{{ champion.team }}</strong> campeão com {{ champion.points }} pontos
    </span>
    <RouterLink
      to="/temporada"
      class="text-primary hover:underline"
    >
      Ver resumo →
    </RouterLink>
    <button
      class="ml-2 text-muted hover:text-highlighted"
      @click="dismiss"
    >
      <UIcon
        name="i-lucide-x"
        class="text-xs"
      />
    </button>
  </div>
</template>

<style scoped>
.announcement-bar {
  background: rgba(132, 204, 22, 0.08);
  border-bottom: 1px solid rgba(132, 204, 22, 0.15);
  -webkit-backdrop-filter: blur(16px) saturate(150%);
  backdrop-filter: blur(16px) saturate(150%);
  height: 32px;
}
</style>
