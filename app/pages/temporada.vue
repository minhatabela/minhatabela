<script lang="ts" setup>
const season = 2026

useSeoMeta({
  title: `Resumo do Brasileirão ${season}: campeão, vagas e rebaixados`,
  description: `Campeão, classificados para a Libertadores e a Sul-Americana, rebaixados e quem sobe da Série B no Brasileirão ${season}.`
})
</script>

<template>
  <div class="px-4 pb-8 lg:px-0">
    <SeasonSummaryView :season="season" />
  </div>
</template>
