<script lang="ts" setup>
const season = 2026

useSeoMeta({
  title: `Resumo do Brasileirão ${season}: campeão, Libertadores, Sul-Americana e rebaixados`,
  description: `Campeão, classificados para a Libertadores e Sul-Americana, rebaixados e quem sobe da Série B no Brasileirão ${season}.`,
  ogTitle: `Resumo do Brasileirão ${season} | minhatabela`,
  ogDescription: `Campeão, vagas continentais, rebaixados e quem sobe da Série B no Brasileirão ${season}.`,
  ogUrl: 'https://minhatabela.com/temporada'
})

useHead({
  link: [{ rel: 'canonical', href: 'https://minhatabela.com/temporada' }]
})
</script>

<template>
  <div class="px-4 pb-8 lg:px-0">
    <SeasonSummaryView :season="season" />
  </div>
</template>
