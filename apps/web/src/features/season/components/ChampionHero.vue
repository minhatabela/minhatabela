<script setup lang="ts">
import type { SummaryTeam } from '@minhatabela/domain'

defineProps<{
  champion: SummaryTeam
}>()
</script>

<template>
  <UCard variant="subtle">
    <div class="flex items-center gap-4">
      <img
        v-if="champion.emblem"
        :src="champion.emblem"
        :alt="champion.team"
        class="h-16 w-16"
      />
      <div class="flex-1">
        <div class="text-muted text-sm">{{ champion.clinched ? 'Campeão' : 'Líder' }}</div>
        <div
          class="text-2xl font-bold"
          style="font-family: var(--font-display)"
        >
          {{ champion.team }}
        </div>
        <div class="text-muted">{{ champion.points }} pontos — {{ champion.position }}º</div>
      </div>
      <UBadge
        v-if="champion.clinched"
        color="success"
        variant="subtle"
        size="lg"
      >
        <UIcon
          name="i-lucide-trophy"
          class="mr-1"
        />
        Campeão
      </UBadge>
      <UBadge
        v-else
        color="warning"
        variant="subtle"
        size="lg"
      >
        Em disputa
      </UBadge>
    </div>
  </UCard>
</template>
