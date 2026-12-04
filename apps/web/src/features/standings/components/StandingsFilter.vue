<script setup lang="ts">
import { ref } from 'vue'
import type { TabsItem } from '@nuxt/ui'
import { useStandingsStore } from '@/features/standings/stores/standings.store'
import { HomeAwayEnum, TurnReturnEnum } from '@minhatabela/domain'
import RoundPicker from '@/shared/components/RoundPicker.vue'

const homeAwayFilterItems = ref<TabsItem[]>([
  {
    label: 'Tudo',
    icon: 'i-lucide-circle',
    value: HomeAwayEnum.ALL
  },
  {
    label: 'Casa',
    icon: 'i-lucide-house',
    value: HomeAwayEnum.HOME
  },
  {
    label: 'Fora',
    icon: 'i-lucide-plane',
    value: HomeAwayEnum.AWAY
  }
])

const turnReturnItems = ref<TabsItem[]>([
  {
    label: 'Tudo',
    icon: 'i-lucide-circle',
    value: TurnReturnEnum.BOTH
  },
  {
    label: 'Turno',
    icon: 'i-lucide-corner-up-right',
    value: TurnReturnEnum.TURN
  },
  {
    label: 'Returno',
    icon: 'i-lucide-corner-down-left',
    value: TurnReturnEnum.RETURN
  }
])
</script>

<template>
  <div class="p-4 flex flex-col gap-2">
    <p>Mandante</p>
    <UTabs
      v-model="useStandingsStore().filters.homeAway"
      :items="homeAwayFilterItems"
      class="w-full"
      size="xs"
    />

    Fase
    <UTabs
      v-model="useStandingsStore().filters.turnReturn"
      :items="turnReturnItems"
      class="w-full"
      size="xs"
    />

    Rodada {{ useStandingsStore().filters.peakRound }}
    <RoundPicker
      v-model="useStandingsStore().filters.peakRound"
      fill-previous
    />
  </div>
</template>
